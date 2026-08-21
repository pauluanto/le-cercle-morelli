import {
  ACCUSE_REACTIONS,
  CHARACTERS,
  JOURNAL_PHASE,
  PA_SEEDS,
  POST_OPTIONS,
  PROTECT_REACTIONS,
  SECRETS,
  VOTES,
  getPhasePosts,
  powerLine,
  voteJournal,
} from "./data";
import { EXTRA_JOURNAL, extraNpcChoice } from "./campaign";
import { playerLine } from "./voices";
import type { CharacterId, GameData, NpcId, Phase, Post, VoteChoice, VoteRecord } from "./types";
import { INFLUENCE_MAX, npcsOf } from "./types";

export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function clampInfluence(n: number) {
  return clamp(Math.round(n), 0, INFLUENCE_MAX);
}

export function clampRel(n: number) {
  return clamp(Math.round(n), -100, 100);
}

export function voteIdForPhase(arc: number, phase: Phase): string | null {
  if (phase < 1 || phase > 3) return null;
  return `v${(arc - 1) * 3 + phase}`;
}

export function seedKey(arc: number, phase: number) {
  return `${arc}-${phase}`;
}

export function isCampaignOver(s: Pick<GameData, "arc" | "phase">) {
  return s.arc === 3 && s.phase === 4;
}

export function eligibleVoters(
  flags: Record<string, boolean>,
  voteId: string,
  playerId: CharacterId,
): NpcId[] {
  return npcsOf(playerId).filter((id) => {
    if (id === "mazoyeur" && voteId === "v1") return false;
    return true;
  });
}

export function computeNpcChoice(
  id: NpcId,
  voteId: string,
  s: Pick<GameData, "relations" | "flags" | "influence">,
): VoteChoice {
  const extra = extraNpcChoice(id, voteId, s);
  if (extra) return extra;
  const rel = s.relations[id] ?? 0;
  const f = s.flags;
  const inf = s.influence;

  if (id === "pa") {
    if (voteId === "v1") return "a";
    if (voteId === "v2") return f.wantedHonor || inf >= 40 ? "a" : "b";
    if (voteId === "v3") return "a";
    if (voteId === "v4") return "a";
    if (voteId === "v5") return rel >= 8 ? "a" : "b";
    if (voteId === "v6") return "a";
    if (voteId === "v7") return f.offeredSeat ? "a" : "b";
    if (voteId === "v8") return "a";
    return "a";
  }

  if (voteId === "v1") {
    if (id === "paul") return rel >= 28 || f.wantedClosed ? "b" : rel >= 18 && f.wantedTruth ? "a" : "b";
    if (id === "nano") return "a";
    if (id === "tiffany") return f.wantedTruth || rel >= 16 ? "a" : "b";
    if (id === "sebastien") return "b";
    if (id === "marienoel") return "a";
    if (id === "jannie") return rel >= 16 || f.wantedTruth ? "a" : "b";
    return "a";
  }

  if (voteId === "v2") {
    if (id === "paul") return f.wantedDelay ? "c" : f.pressedPaul && rel < 0 ? "a" : "b";
    if (id === "nano") return "a";
    if (id === "tiffany") return f.wantedDelay ? "c" : f.wantedHonor && rel >= 8 ? "a" : "b";
    if (id === "sebastien") return "b";
    if (id === "marienoel") return "a";
    if (id === "jannie") return rel >= 18 || f.wantedHonor ? "a" : "b";
    return "a";
  }

  // v3 — who leads
  if (id === "paul") return "b";
  if (id === "sebastien") return "b";
  if (id === "nano") return inf >= 48 && rel >= 8 ? "a" : "b";
  if (id === "tiffany") return rel >= 14 || f.claimedHeir ? "a" : "b";
  if (id === "marienoel") return f.wantedTruth || f.honoredDebt || f.wantedHonor ? "a" : "b";
  if (id === "jannie") return rel >= 20 || inf >= 58 ? "a" : "b";
  if (id === "mazoyeur") return f.honoredDebt || rel >= 8 ? "a" : "b";
  if (id === "natale") return rel >= 6 || f.wantedTruth ? "a" : "b";
  return "b";
}

export function tallyVote(vote: VoteRecord): { a: number; b: number; c: number; result: VoteChoice | "tie" } {
  let a = vote.playerChoice === "a" ? 1 : 0;
  let b = vote.playerChoice === "b" ? 1 : 0;
  let c = vote.playerChoice === "c" ? 1 : 0;
  for (const choice of Object.values(vote.npcChoices)) {
    if (choice === "a") a += 1;
    if (choice === "b") b += 1;
    if (choice === "c") c += 1;
  }
  const max = Math.max(a, b, c);
  const winners = (["a", "b", "c"] as VoteChoice[]).filter((k) => ({ a, b, c }[k] === max && max > 0));
  const result: VoteChoice | "tie" = winners.length === 1 ? winners[0] : "tie";
  return { a, b, c, result };
}

export function nextPosts(state: GameData, items: Omit<Post, "id" | "order">[]): Post[] {
  let seq = state.postSeq;
  const created: Post[] = items.map((item) => {
    seq += 1;
    return { ...item, id: `p-${seq}`, order: seq };
  });
  return created;
}

export function applyRelations(
  relations: Record<CharacterId, number>,
  delta: Partial<Record<CharacterId, number>>,
): Record<CharacterId, number> {
  const next = { ...relations };
  for (const [id, n] of Object.entries(delta)) {
    const key = id as CharacterId;
    next[key] = clampRel((next[key] ?? 0) + (n ?? 0));
  }
  return next;
}

export function standingShift(
  standing: Record<CharacterId, number>,
  delta: Partial<Record<CharacterId, number>>,
): Record<CharacterId, number> {
  const next = { ...standing };
  for (const [id, n] of Object.entries(delta)) {
    const key = id as CharacterId;
    next[key] = clamp((next[key] ?? 0) + (n ?? 0), 0, 100);
  }
  return next;
}

export function unlockSecrets(state: GameData): string[] {
  const have = new Set(state.secretsUnlocked);
  for (const secret of SECRETS) {
    if (have.has(secret.id)) continue;
    if (secret.unlock === "start") have.add(secret.id);
    if (secret.unlock === "v1" && state.votes.v1?.resolved) have.add(secret.id);
    if (secret.unlock === "v2" && state.votes.v2?.resolved) have.add(secret.id);
    if (secret.unlock === "v3" && state.votes.v3?.resolved) have.add(secret.id);
    if (secret.unlock === "v4" && state.votes.v4?.resolved) have.add(secret.id);
    if (secret.unlock === "v6" && state.votes.v6?.resolved) have.add(secret.id);
    if (secret.unlock === "v7" && state.votes.v7?.resolved) have.add(secret.id);
    if (secret.unlock === "accuse-paul" && state.flags.accusedPaul) have.add(secret.id);
    if (secret.unlock === "accuse-sebastien" && state.flags.accusedSebastien) have.add(secret.id);
  }
  return [...have];
}

export function seedPhase(state: GameData, phase: Phase): Partial<GameData> {
  const key = seedKey(state.arc, phase);
  if (state.phaseFeedSeeded.includes(key)) return {};
  const raw = getPhasePosts(state.arc, phase, state.flags);
  const filtered = raw.filter((s) => s.authorId === "system" || s.authorId !== state.playerId);
  if (state.playerId !== "pa" && phase < 4) {
    const pa = PA_SEEDS[key];
    if (pa) {
      filtered.push({ authorId: "pa", kind: pa.kind, text: pa.text });
    }
  }
  const posts = nextPosts(
    state,
    filtered.map((s) => ({
      authorId: s.authorId,
      kind: s.kind,
      text: s.text,
      phase,
      arc: state.arc,
    })),
  );
  const journalMeta =
    phase === 4
      ? null
      : EXTRA_JOURNAL[key] ?? (state.arc === 1 ? JOURNAL_PHASE[phase as 1 | 2 | 3] : null);
  const journalSeq = state.journalSeq + (journalMeta ? 1 : 0);
  const journal = journalMeta
    ? [
        ...state.journal,
        {
          id: `j-${journalSeq}`,
          title: journalMeta.title,
          body: journalMeta.body(state.flags),
          phase,
          order: journalSeq,
          arc: state.arc,
        },
      ]
    : state.journal;

  return {
    posts: [...posts, ...state.posts],
    postSeq: state.postSeq + posts.length,
    journal,
    journalSeq,
    phaseFeedSeeded: [...state.phaseFeedSeeded, key],
    secretsUnlocked: unlockSecrets(state),
  };
}

export function postOptionById(id: string) {
  return POST_OPTIONS.find((p) => p.id === id);
}

export function buildAccuseDelta(target: NpcId): {
  influence: number;
  relations: Partial<Record<NpcId, number>>;
  standing: Partial<Record<NpcId, number>>;
} {
  const baseRel: Partial<Record<NpcId, number>> = { [target]: -28 };
  let influence = 3;
  const standing: Partial<Record<NpcId, number>> = { [target]: -8 };

  if (target === "sebastien") {
    influence = 5;
    baseRel.jannie = 4;
    baseRel.nano = 2;
  } else if (target === "paul") {
    influence = 4;
    baseRel.sebastien = 6;
    baseRel.nano = -6;
    baseRel.marienoel = 4;
  } else if (target === "nano") {
    influence = -4;
    baseRel.jannie = -10;
    baseRel.paul = -4;
  } else if (target === "jannie") {
    influence = -2;
    baseRel.nano = -8;
  } else if (target === "mazoyeur") {
    influence = 1;
    baseRel.paul = 6;
    baseRel.nano = -8;
  } else if (target === "marienoel") {
    influence = -3;
    baseRel.nano = -6;
  } else if (target === "tiffany") {
    influence = 2;
    baseRel.sebastien = 4;
  } else if (target === "pa") {
    influence = 4;
    baseRel.paul = 6;
    baseRel.sebastien = 8;
    baseRel.nano = -4;
  }

  return { influence, relations: baseRel, standing };
}

export function reactionPosts(
  state: GameData,
  kind: "post" | "accuse" | "protect" | "power",
  payload: { optionId?: string; target?: NpcId; lean?: VoteChoice; voteId?: string },
): Omit<Post, "id" | "order">[] {
  const phase = state.phase;
  if (kind === "post") {
    const option = payload.optionId ? postOptionById(payload.optionId) : null;
    if (!option) return [];
    const out: Omit<Post, "id" | "order">[] = [
      { authorId: state.playerId, kind: "message", text: playerLine(state.playerId, option), phase },
    ];
    if (option.flags?.includes("claimedHeir")) {
      const speaker: CharacterId = state.playerId === "sebastien" ? "paul" : "sebastien";
      if (speaker !== state.playerId) {
        out.push({
          authorId: speaker,
          kind: "reaction",
          text:
            speaker === "paul"
              ? "Vous vous couronnez tout seul. La Table a de la mémoire. Moi aussi."
              : "Le voilà. L'héritier qui se couronne tout seul. La Table a de la mémoire.",
          phase,
        });
      }
    } else if (option.flags?.includes("wantedTruth")) {
      if (state.playerId !== "marienoel") {
        out.push({
          authorId: "marienoel",
          kind: "reaction",
          text: "Je lis. Pas demain. Ce soir. Que ceux qui craignent le papier quittent la pièce.",
          phase,
        });
      }
    } else if (option.id.startsWith("p1-calm")) {
      if (state.playerId !== "nano") {
        out.push({
          authorId: "nano",
          kind: "reaction",
          text:
            state.playerId === "pa"
              ? "Voilà une voix d'héritier. Rare, et bienvenue."
              : "Voilà une voix juste. Rare, et bienvenue.",
          phase,
        });
      }
    } else if (option.flags?.includes("wantedHonor")) {
      if (state.playerId !== "mazoyeur") {
        out.push({
          authorId: "mazoyeur",
          kind: "reaction",
          text: "Vous parlez comme un débiteur qui a compris. Continuez.",
          phase,
        });
      }
    } else if (option.flags?.includes("pressedPaul")) {
      if (state.playerId !== "paul") {
        out.push({
          authorId: "paul",
          kind: "reaction",
          text: "Ne me donnez pas de leçons de mémoire. J'y étais. Vous, vous n'étiez pas né à cette Table.",
          phase,
        });
      }
    } else if (option.flags?.includes("wantedSecondName")) {
      out.push({
        authorId: "sebastien",
        kind: "reaction",
        text: "Vous voulez un nom. Le voilà. Ce n'est pas une reddition. C'est un rappel : j'ai sauvé cette maison avant vous.",
        phase,
      });
    } else if (option.flags?.includes("pressedJannie")) {
      out.push({
        authorId: "jannie",
        kind: "reaction",
        text: "J'ai porté. Oui. Si vous me laissez un fil, je vous dirai vers qui. Si vous me coupez, vous n'aurez plus que des camps.",
        phase,
      });
    } else if (option.flags?.includes("defendedJannie")) {
      out.push({
        authorId: "jannie",
        kind: "reaction",
        text: "Vous me gardez. Je n'oublierai pas. Un pont qu'on n'incendie pas peut encore porter un héritier.",
        phase,
      });
    } else if (option.flags?.includes("wantedJannieOut")) {
      out.push({
        authorId: "nano",
        kind: "reaction",
        text: "Chasser la Tisseuse, c'est se priver de mains. Parfois c'est juste. Rarement c'est prudent.",
        phase,
      });
    } else if (option.flags?.includes("wantedUnity")) {
      out.push({
        authorId: "nano",
        kind: "reaction",
        text: "Une seule Table. Voilà une phrase d'héritier. Tenez-la jusqu'au vote.",
        phase,
      });
    } else if (option.flags?.includes("wantedSplit")) {
      out.push({
        authorId: "paul",
        kind: "reaction",
        text: "Enfin de l'honnêteté. Deux salles, deux vérités. Je prendrai la mienne.",
        phase,
      });
    } else if (option.flags?.includes("isolatedSebastien")) {
      out.push({
        authorId: "sebastien",
        kind: "reaction",
        text: "Isolez. Je n'ai plus besoin d'un fil. J'ai une signature, et de la mémoire.",
        phase,
      });
    } else if (option.flags?.includes("offeredSeat")) {
      out.push({
        authorId: "mazoyeur",
        kind: "reaction",
        text: "Un siège. Voilà un langage que je comprends. Je voterai comme un homme qui s'est assis.",
        phase,
      });
    } else if (option.flags?.includes("offeredLand")) {
      out.push({
        authorId: "tiffany",
        kind: "reaction",
        text: "Vous cédez une entrée pour acheter un silence. Comptez bien. Les silences se renégocient.",
        phase,
      });
    } else if (option.flags?.includes("wantedStrip")) {
      out.push({
        authorId: "paul",
        kind: "reaction",
        text: "Le titre n'est pas à prendre comme un manteau. Essayez. Vous verrez ce qui reste debout.",
        phase,
      });
    } else if (option.flags?.includes("wantedCrown")) {
      out.push({
        authorId: "nano",
        kind: "reaction",
        text: "Seul. Alors soyez seul jusqu'au bout — y compris dans la faute.",
        phase,
      });
    } else if (option.flags?.includes("wantedCouncil")) {
      out.push({
        authorId: "jannie",
        kind: "reaction",
        text: "Un conseil, je peux le tenir. Un roi sourd, non. Choisissez ce que vous êtes.",
        phase,
      });
    } else if (option.flags?.includes("sparedPaul")) {
      out.push({
        authorId: "paul",
        kind: "reaction",
        text: "Vous me laissez une chaise. Ce n'est pas de l'amitié. C'est de la mesure. Je m'en souviendrai.",
        phase,
      });
    }
    return out.filter((p, i) => i === 0 || p.authorId !== state.playerId);
  }

  if (kind === "accuse" && payload.target) {
    const name = CHARACTERS[payload.target].name;
    return [
      {
        authorId: state.playerId,
        kind: "position",
        text: `J'accuse ${name}. Que la Table le sache, et qu'elle cesse de faire semblant de ne pas voir.`,
        phase,
      },
      {
        authorId: payload.target,
        kind: "reaction",
        text: ACCUSE_REACTIONS[payload.target],
        phase,
      },
    ];
  }

  if (kind === "protect" && payload.target) {
    const name = CHARACTERS[payload.target].name;
    return [
      {
        authorId: state.playerId,
        kind: "position",
        text: `Je place ${name} sous ma protection. Quiconque le vise me vise.`,
        phase,
      },
      {
        authorId: payload.target,
        kind: "reaction",
        text: PROTECT_REACTIONS[payload.target],
        phase,
      },
    ];
  }

  if (kind === "power" && payload.target && payload.lean && payload.voteId) {
    const name = CHARACTERS[payload.target].name;
    return [
      {
        authorId: "system",
        kind: "system",
        text: `PA exerce le droit de parole. ${name} doit prendre position, maintenant.`,
        phase,
      },
      {
        authorId: payload.target,
        kind: "position",
        text: powerLine(payload.target, payload.lean, payload.voteId),
        phase,
      },
    ];
  }

  return [];
}

export function applyVoteFlags(voteId: string, result: VoteChoice | "tie", flags: Record<string, boolean>) {
  const next = { ...flags };
  if (voteId === "v1") {
    next.receivedMazoyeur = result === "a";
    next.refusedMazoyeur = result === "b";
  }
  if (voteId === "v2") {
    next.honoredDebt = result === "a";
    next.renegotiated = result === "b";
    next.delayedDebt = result === "c";
  }
  if (voteId === "v3") {
    next.paLeads = result === "a";
    next.paulLeads = result === "b";
  }
  if (voteId === "v4") {
    next.exposedSebastien = result === "a";
    next.sealedSecondName = result === "b";
  }
  if (voteId === "v5") {
    next.keptJannie = result === "a";
    next.jannieOut = result === "b";
  }
  if (voteId === "v6") {
    next.unityHeld = result === "a";
    next.splitTables = result === "b";
  }
  if (voteId === "v7") {
    next.mazoyeurSeated = result === "a";
    next.cededLand = result === "b";
    next.paidCash = result === "c";
  }
  if (voteId === "v8") {
    next.strippedPaul = result === "a";
    next.paulRemainsGarant = result === "b";
  }
  if (voteId === "v9") {
    next.soleMaster = result === "a";
    next.councilRule = result === "b";
    next.namedPlayer = result === "c";
  }
  return next;
}

export function influenceAfterVote(
  voteId: string,
  result: VoteChoice | "tie",
  playerChoice: VoteChoice | null,
  current: number,
  playerId: CharacterId,
): number {
  let delta = 0;
  if (!playerChoice) delta -= 6;
  if (result === "tie") delta -= 2;
  else if (playerChoice && playerChoice === result) delta += 6;
  else if (playerChoice) delta -= 3;

  if (voteId === "v1" && result === "b") delta -= playerId === "mazoyeur" ? 8 : 4;
  if (voteId === "v1" && result === "a" && playerChoice === "a") delta += playerId === "mazoyeur" ? 8 : 2;
  if (voteId === "v3" && result === "a") delta += playerId === "pa" ? 8 : playerId === "paul" ? -8 : 2;
  if (voteId === "v3" && result === "b") delta += playerId === "paul" ? 8 : playerId === "pa" ? -6 : 0;
  if (voteId === "v4" && result === "a" && playerChoice === "a") delta += playerId === "sebastien" ? -4 : 4;
  if (voteId === "v5" && result === "a") delta += playerId === "jannie" ? 8 : 0;
  if (voteId === "v5" && result === "b") delta += playerId === "jannie" ? -10 : 0;
  if (voteId === "v6" && result === "a") delta += playerId === "nano" ? 6 : 0;
  if (voteId === "v6" && result === "b") delta += playerId === "nano" ? -8 : playerId === "sebastien" ? 4 : -3;
  if (voteId === "v7" && result === "a") delta += playerId === "mazoyeur" ? 10 : 0;
  if (voteId === "v8" && result === "a") delta += playerId === "paul" ? -10 : playerId === "pa" ? 5 : 2;
  if (voteId === "v8" && result === "b") delta += playerId === "paul" ? 8 : 0;
  if (voteId === "v2" && result === "c") delta += playerId === "tiffany" ? 4 : -1;
  if (voteId === "v7" && result === "c") delta += playerId === "tiffany" ? 8 : playerId === "mazoyeur" ? -6 : 2;
  if (voteId === "v9" && result === "a") delta += playerId === "pa" ? 10 : playerId === "sebastien" ? -6 : 2;
  if (voteId === "v9" && result === "b") delta += playerId === "jannie" || playerId === "nano" ? 6 : 2;
  if (voteId === "v9" && result === "c") delta += 10;

  return clampInfluence(current + delta);
}

export function standingAfterVote(
  standing: Record<CharacterId, number>,
  vote: VoteRecord,
  result: VoteChoice | "tie",
): Record<CharacterId, number> {
  const next = { ...standing };
  for (const [id, choice] of Object.entries(vote.npcChoices) as [NpcId, VoteChoice][]) {
    if (result !== "tie" && choice === result) next[id] = clamp((next[id] ?? 0) + 4, 0, 100);
    else next[id] = clamp((next[id] ?? 0) - 2, 0, 100);
  }
  if (vote.id === "v1" && result === "a") next.mazoyeur = clamp(next.mazoyeur + 14, 0, 100);
  if (vote.id === "v3" && result === "b") next.paul = clamp(next.paul + 8, 0, 100);
  if (vote.id === "v4" && result === "a") next.sebastien = clamp(next.sebastien - 12, 0, 100);
  if (vote.id === "v5" && result === "b") next.jannie = clamp(next.jannie - 10, 0, 100);
  if (vote.id === "v7" && result === "a") next.mazoyeur = clamp(next.mazoyeur + 18, 0, 100);
  if (vote.id === "v8" && result === "a") next.paul = clamp(next.paul - 14, 0, 100);
  if (vote.id === "v9" && result === "a") next.paul = clamp(next.paul - 8, 0, 100);
  return next;
}

export type EndingTone = "win" | "strong" | "mixed" | "loss";

export interface Ending {
  tone: EndingTone;
  title: string;
  kicker: string;
  body: string;
}

export function objectiveMet(playerId: CharacterId, f: Record<string, boolean>, inf: number): boolean {
  if (playerId === "pa") return Boolean(f.soleMaster || f.namedPlayer || (f.paLeads && inf >= 55));
  if (playerId === "paul") return Boolean((f.paulLeads || f.paulRemainsGarant) && !f.strippedPaul && !f.soleMaster);
  if (playerId === "nano") return Boolean(f.unityHeld && !f.splitTables && inf >= 40);
  if (playerId === "tiffany") return Boolean((f.mazoyeurSeated || f.cededLand || f.paidCash || f.councilRule || f.namedPlayer) && inf >= 48);
  if (playerId === "sebastien") return Boolean(f.namedPlayer || (!f.soleMaster && (f.splitTables || f.paulLeads || f.councilRule) && inf >= 42));
  if (playerId === "marienoel") return Boolean(f.exposedSebastien || f.wantedTruth) && inf >= 36;
  if (playerId === "jannie") return Boolean(f.keptJannie && !f.jannieOut && inf >= 40);
  if (playerId === "natale") return Boolean(inf >= 44 && (f.councilRule || f.paLeads || f.unityHeld || f.namedNatale || f.namedPlayer));
  return Boolean(f.honoredDebt || f.mazoyeurSeated || f.cededLand || f.paidCash);
}

export function getEnding(s: Pick<GameData, "influence" | "flags" | "arc" | "playerId">): Ending {
  const inf = s.influence;
  const f = s.flags;
  const you = CHARACTERS[s.playerId];
  if (s.arc < 3) return getInterlude(s);
  const won = objectiveMet(s.playerId, f, inf);

  if (won && inf >= 62) {
    return {
      tone: "win",
      title: `${you.name} tient la Table`,
      kicker: you.role,
      body: finaleBody(s.playerId, "win", f),
    };
  }
  if (won || inf >= 52) {
    return {
      tone: "strong",
      title: "La place est prise",
      kicker: `${you.role} — presque maître.`,
      body: finaleBody(s.playerId, "strong", f),
    };
  }
  if (inf >= 40) {
    return {
      tone: "mixed",
      title: "Le Cercle n'a pas tout donné",
      kicker: you.role,
      body: finaleBody(s.playerId, "mixed", f),
    };
  }
  return {
    tone: "loss",
    title: "La maison s'est refermée",
    kicker: `${you.name} recule.`,
    body: finaleBody(s.playerId, "loss", f),
  };
}

function finaleBody(id: CharacterId, tone: EndingTone, f: Record<string, boolean>): string {
  const bodies: Record<CharacterId, Record<EndingTone, string>> = {
    pa: {
      win: f.soleMaster
        ? "Vous avez pris la Table sans partage. Paul s'est tu. Sébastien n'a plus de second paraphe à brandir. La maison a un maître. Elle n'a plus d'excuse."
        : "Vous régnez assez. Le Cercle parle en votre nom. Demain, on signera où vous direz.",
      strong: "Vous n'avez pas tout pris. Vous avez assez pris. La voix est à vous. Il reste à la faire craindre.",
      mixed: "Trois arcs, et vous n'êtes pas chassé. Ce n'est pas le trône. Le Cercle se souviendra que vous avez parlé jusqu'au bout.",
      loss: "Paul, Sébastien, le temps : l'un d'eux a gagné. Vous avez tenu trois séances. Ils ont tenu la Table.",
    },
    paul: {
      win: "Le titre tient. L'héritier a parlé, le créancier a frappé : vous êtes encore là. Un Garant qui survit à trois séances n'est plus un vieil homme. C'est une institution.",
      strong: "On vous a entamé. On ne vous a pas déposé. La Table se souvient qui a tenu quand les autres apprenaient à signer.",
      mixed: "Le nom vacille. Vous n'êtes pas chassé. Ce n'est plus la garde d'avant. C'est une chaise, et c'est déjà beaucoup.",
      loss: "Le titre est tombé. L'héritier, ou le conseil, a pris la salle. Vous restez un homme. C'est déjà trop pour certains. Ce n'est plus assez pour vous.",
    },
    nano: {
      win: "La maison n'est pas coupée. L'honneur a une salle, encore. Vous n'avez pas couronné : vous avez empêché le sacre des loups.",
      strong: "L'unité tient de justesse. Des ennemis s'y asseyent. C'est l'unité la plus chère — et la seule qui compte.",
      mixed: "Vous avez parlé juste. La Table n'a pas toujours suivi. Une mémoire qui survit n'est pas une mémoire qui gouverne.",
      loss: "Deux tables, ou un roi sourd. L'honneur n'a plus de salle commune. Vous avez tenu. Ce n'était pas assez.",
    },
    tiffany: {
      win: "Un siège, des chiffres, une voix qui reste. Le Cercle s'est modernisé malgré lui. Demain, les toits passeront par vous.",
      strong: "Vous n'avez pas tout pris. Vous avez un levier. Dans cette maison, c'est souvent la même chose.",
      mixed: "Les comptes sont plus nets. Votre chaise n'est pas encore inamovible. Continuez à conclure.",
      loss: "Les serments ont gagné les chiffres. Vous sortez avec un dossier, pas un siège. C'est un début plus dur qu'une victoire.",
    },
    sebastien: {
      win: "L'héritier n'emporte pas la salle. Vous avez une rive, un paraphe, et de la mémoire. La succession n'est plus un droit de naissance.",
      strong: "PA recule. Vous n'êtes pas maître. Vous n'êtes plus l'ombre. C'est déjà une autre maison.",
      mixed: "Le second nom a été dit. Ce n'est pas une couronne. C'est une arme. Gardez-la.",
      loss: "L'héritier a pris. Votre paraphe n'a pas suffi. Vous n'êtes pas effacé. Vous êtes reculé. La différence se joue demain.",
    },
    marienoel: {
      win: "Le papier a parlé plus fort que les fils. Le second nom, la dette, le titre : tout est lu. Le vainqueur n'effacera plus.",
      strong: "Les liasses sont ouvertes. Ce n'est pas le pouvoir. C'est mieux : c'est la contrainte.",
      mixed: "Une partie du dossier reste dans l'ombre. Vous avez assez lu pour que plus personne ne feigne.",
      loss: "On a refermé les tiroirs. Vous avez lu. Ils ont voté comme s'ils n'avaient pas entendu. Les archives, elles, n'oublient pas.",
    },
    jannie: {
      win: "Vous êtes encore au centre. Les camps existent. Ils passent par vous. Une tisseuse indispensable n'a pas besoin d'une couronne.",
      strong: "On vous a gardée. On vous surveille. Un fil qu'on n'a pas coupé peut encore porter une maison.",
      mixed: "Vous n'êtes ni chassée ni confirmée. Une tisseuse sans mandat n'est plus qu'une femme qui sait trop — et c'est déjà un métier.",
      loss: "Les ponts sont tombés. Vous n'êtes plus au secret. La Table entendra désormais tout — y compris sans vous.",
    },
    mazoyeur: {
      win: f.mazoyeurSeated
        ? "Vous avez une chaise. La dette vote. Cette maison ne s'appartient plus tout à fait — et c'est précisément ce que vous étiez venu chercher."
        : "On a payé. Terre ou honneur, la signature est honorée. Un créancier satisfait peut partir. Il peut aussi rester. Vous choisirez demain.",
      strong: "Le Cercle a plié. Pas assez pour une allégeance. Assez pour un levier. Vous reviendrez. Ils le savent.",
      mixed: "Ni tout à fait payé, ni chassé. Un crédit en suspens est plus utile qu'un crédit clos. Tenez-le.",
      loss: "Ils ont refusé la chaise et reculé le paiement. Très bien. Les murs de cette maison parlent plus vite que ses fils. Vous n'avez pas fini.",
    },
    natale: {
      win: "Vous êtes rentré. Pas comme un fantôme : comme un nom. Une chaise, une voix, plus de porte claquée. Le prodigue n'est plus une rumeur.",
      strong: "On ne vous a pas couronné. On vous a laissé entrer. C'est déjà plus que sept ans d'absence.",
      mixed: "Vous n'êtes ni chassé ni confirmé. Une chaise en suspens, c'est déjà mieux qu'un exil. Tenez-la.",
      loss: "La porte s'est refermée. Vous savez encore partir. Vous savez aussi revenir. Ils le savent. C'est leur seule inquiétude.",
    },
  };
  return bodies[id][tone];
}

export function getInterlude(s: Pick<GameData, "influence" | "flags" | "arc" | "playerId">): Ending {
  const inf = s.influence;
  const f = s.flags;
  const you = CHARACTERS[s.playerId];

  if (s.arc === 2) {
    if (f.splitTables) {
      return {
        tone: "mixed",
        title: "La maison s'est coupée",
        kicker: `${you.name} · deux tables.`,
        body: "Vous avez tranché la salle. Ce qui vient n'est plus un conseil : c'est une succession entre camps. Le créancier sourit déjà.",
      };
    }
    if (inf >= 52) {
      return {
        tone: "strong",
        title: "La fracture vous sert",
        kicker: you.role,
        body: "Les masques tombent. Le Cercle tient encore — de justesse. La couronne, maintenant, a un prix. Vous n'êtes plus un invité.",
      };
    }
    return {
      tone: "mixed",
      title: "Personne n'est innocent",
      kicker: you.role,
      body: "Jannie, Sébastien, Paul : chacun a perdu un masque. Il reste à payer, puis à nommer. C'est l'arc qui décide des maisons.",
    };
  }

  if (inf >= 58) {
    return {
      tone: "strong",
      title: "Le Cercle vous a entendu",
      kicker: `${you.role} · Arc I clos.`,
      body: f.paLeads
        ? "L'héritier a une voix. Ce n'est pas encore la couronne. La suite révélera le second paraphe — et qui saura s'en servir."
        : "La dette a un visage. Vous n'êtes plus un figurant. Le second nom va tomber. Tenez-vous prêts.",
    };
  }
  if (inf >= 40) {
    return {
      tone: "mixed",
      title: "L'ombre de la Table",
      kicker: you.role,
      body: "Vous n'avez pas emporté la nuit. Plus personne ne peut faire comme si vous n'aviez pas parlé. La fracture commence ici.",
    };
  }
  return {
    tone: "loss",
    title: "La Table vous recule",
    kicker: you.role,
    body: "Vos gestes ont coûté plus qu'ils n'ont rendu. La campagne n'est pas finie — elle devient plus étroite.",
  };
}

export function characterAt(id: string) {
  if (id === "system") return null;
  return CHARACTERS[id as keyof typeof CHARACTERS];
}

export function currentVoteDef(state: GameData) {
  const id = voteIdForPhase(state.arc, state.phase);
  if (!id) return null;
  return VOTES[id];
}

export function discoverObjectives(state: GameData): NpcId[] {
  const have = new Set(state.knownObjectives);
  have.add("nano");
  have.add("natale");
  if (state.votes.v1?.resolved) {
    have.add("paul");
    have.add("mazoyeur");
    have.add("pa");
  }
  if (state.flags.wantedTruth || state.votes.v2?.resolved) have.add("marienoel");
  if (state.flags.accusedSebastien || state.votes.v4?.resolved) have.add("sebastien");
  if (state.flags.pressedJannie || state.votes.v5?.resolved || state.protectedThisPhase.includes("jannie")) {
    have.add("jannie");
  }
  if ((state.relations.tiffany ?? 0) >= 12 || state.votes.v7?.resolved) have.add("tiffany");
  if (state.arc >= 2) have.add("jannie");
  if (state.arc >= 3) have.add("tiffany");
  return npcsOf(state.playerId).filter((id) => have.has(id));
}

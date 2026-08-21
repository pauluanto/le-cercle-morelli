import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  CHARACTERS,
  INITIAL_STANDING,
  POST_OPTIONS,
  relationsFor,
  STARTING_INFLUENCE,
  voteJournal,
} from "./data";
import {
  applyRelations,
  applyVoteFlags,
  buildAccuseDelta,
  clampInfluence,
  computeNpcChoice,
  discoverObjectives,
  eligibleVoters,
  influenceAfterVote,
  isCampaignOver,
  reactionPosts,
  seedPhase,
  standingAfterVote,
  standingShift,
  tallyVote,
  unlockSecrets,
  voteIdForPhase,
} from "./engine";
import {
  ACTIONS_PER_PHASE,
  EXTRA_ACTION_COST,
  npcsOf,
  SAVE_VERSION,
  type ActionIntent,
  type Arc,
  type CharacterId,
  type GameData,
  type NpcId,
  type Phase,
  type ScreenId,
  type VoteChoice,
  type VoteRecord,
} from "./types";
const emptyData = (): GameData => ({
  version: SAVE_VERSION,
  screen: "home",
  started: false,
  playerId: "pa",
  arc: 1,
  phase: 1,
  influence: STARTING_INFLUENCE.pa,
  actionsLeft: ACTIONS_PER_PHASE,
  powerUses: 1,
  posts: [],
  journal: [],
  relations: relationsFor("pa"),
  npcStanding: { ...INITIAL_STANDING },
  protectedThisPhase: [],
  accusedThisPhase: [],
  alliedThisPhase: [],
  boughtActionThisPhase: false,
  flags: {},
  secretsUnlocked: ["s1"],
  knownObjectives: ["nano"],
  votes: {},
  currentVoteId: null,
  actionIntent: "menu",
  phaseFeedSeeded: [],
  postSeq: 0,
  journalSeq: 0,
});

interface GameActions {
  _hydrated: boolean;
  go: (screen: ScreenId) => void;
  enterCircle: () => void;
  chooseCharacter: (id: CharacterId) => void;
  acceptRole: () => void;
  resume: () => void;
  newGame: () => void;
  setActionIntent: (intent: ActionIntent) => void;
  postMessage: (optionId: string) => boolean;
  accuse: (target: NpcId) => boolean;
  protect: (target: NpcId) => boolean;
  usePower: (target: NpcId) => boolean;
  ally: (target: NpcId) => boolean;
  buyAction: () => boolean;
  openVote: () => void;
  revealNpcVote: (id: NpcId) => void;
  castVote: (choice: VoteChoice) => void;
  abstain: () => void;
  continueAfterVote: () => void;
  startNextArc: () => void;
}

export type GameStore = GameData & GameActions;

function spendAction(state: GameData): GameData | null {
  if (state.actionsLeft <= 0) return null;
  return { ...state, actionsLeft: state.actionsLeft - 1 };
}

function appendFlags(state: GameData, extra?: string[]): Record<string, boolean> {
  if (!extra?.length) return state.flags;
  const flags = { ...state.flags };
  for (const key of extra) flags[key] = true;
  return flags;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...emptyData(),
      _hydrated: false,

      go: (screen) => {
        const state = get();
        if (screen === "table" || screen === "hub") {
          const seeded = seedPhase(state, state.phase);
          set({ ...seeded, screen });
          return;
        }
        set({ screen });
      },

      enterCircle: () => set({ screen: "character" }),

      chooseCharacter: (id) => set({ playerId: id }),

      acceptRole: () => {
        const state = get();
        const started: GameData = {
          ...state,
          started: true,
          screen: "hub",
          phase: 1,
          arc: 1,
          influence: STARTING_INFLUENCE[state.playerId],
          relations: relationsFor(state.playerId),
          npcStanding: { ...INITIAL_STANDING },
          secretsUnlocked: unlockSecrets({ ...state, started: true }),
        };
        const seeded = seedPhase(started, 1);
        set({ ...started, ...seeded, screen: "table" });
      },

      resume: () => {
        const s = get();
        if (isCampaignOver(s)) {
          set({ screen: "finale" });
          return;
        }
        if (s.phase === 4) {
          set({ screen: "interlude" });
          return;
        }
        set({ screen: s.started ? "hub" : "character" });
      },

      newGame: () => {
        set({ ...emptyData(), _hydrated: true, screen: "home" });
      },

      setActionIntent: (intent) => set({ actionIntent: intent, screen: "actions" }),

      postMessage: (optionId) => {
        const state = spendAction(get());
        if (!state) return false;
        const option = POST_OPTIONS.find((p) => p.id === optionId);
        if (!option || option.phase !== state.phase || (option.arc ?? 1) !== state.arc) return false;
        const created = reactionPosts(state, "post", { optionId });
        let seq = state.postSeq;
        const posts = created.map((item) => {
          seq += 1;
          return { ...item, id: `p-${seq}`, order: seq };
        });
        const flags = appendFlags(state, option.flags);
        set({
          ...state,
          flags,
          influence: clampInfluence(state.influence + option.influence),
          relations: applyRelations(state.relations, option.relations),
          posts: [...posts, ...state.posts],
          postSeq: seq,
          screen: "table",
          actionIntent: "menu",
          secretsUnlocked: unlockSecrets({ ...state, flags }),
          knownObjectives: discoverObjectives({ ...state, flags }),
        });
        return true;
      },

      accuse: (target) => {
        const state = spendAction(get());
        if (!state) return false;
        if (state.protectedThisPhase.includes(target)) return false;
        if (state.accusedThisPhase.includes(target)) return false;
        const delta = buildAccuseDelta(target);
        const created = reactionPosts(state, "accuse", { target });
        let seq = state.postSeq;
        const posts = created.map((item) => {
          seq += 1;
          return { ...item, id: `p-${seq}`, order: seq };
        });
        const flags = {
          ...state.flags,
          accusedPaul: state.flags.accusedPaul || target === "paul",
          accusedSebastien: state.flags.accusedSebastien || target === "sebastien",
        };
        const next: GameData = {
          ...state,
          flags,
          influence: clampInfluence(state.influence + delta.influence),
          relations: applyRelations(state.relations, delta.relations),
          npcStanding: standingShift(state.npcStanding, delta.standing),
          accusedThisPhase: [...state.accusedThisPhase, target],
          posts: [...posts, ...state.posts],
          postSeq: seq,
          screen: "table",
          actionIntent: "menu",
        };
        set({ ...next, secretsUnlocked: unlockSecrets(next), knownObjectives: discoverObjectives(next) });
        return true;
      },

      protect: (target) => {
        const state = spendAction(get());
        if (!state) return false;
        if (state.protectedThisPhase.includes(target)) return false;
        const created = reactionPosts(state, "protect", { target });
        let seq = state.postSeq;
        const posts = created.map((item) => {
          seq += 1;
          return { ...item, id: `p-${seq}`, order: seq };
        });
        set({
          ...state,
          influence: clampInfluence(state.influence + 2),
          relations: applyRelations(state.relations, { [target]: 18 }),
          npcStanding: standingShift(state.npcStanding, { [target]: 3 }),
          protectedThisPhase: [...state.protectedThisPhase, target],
          posts: [...posts, ...state.posts],
          postSeq: seq,
          screen: "table",
          actionIntent: "menu",
        });
        return true;
      },

      usePower: (target) => {
        const prev = get();
        if (prev.powerUses <= 0) return false;
        const state = spendAction(prev);
        if (!state) return false;
        const voteId = voteIdForPhase(state.arc, state.phase);
        if (!voteId) return false;
        const lean = computeNpcChoice(target, voteId, state);
        const created = reactionPosts(state, "power", { target, lean, voteId });
        let seq = state.postSeq;
        const posts = created.map((item) => {
          seq += 1;
          return { ...item, id: `p-${seq}`, order: seq };
        });
        const resent = ["paul", "sebastien", "tiffany", "mazoyeur"].includes(target);
        set({
          ...state,
          powerUses: 0,
          influence: clampInfluence(state.influence + (resent ? 1 : 3)),
          relations: applyRelations(state.relations, {
            [target]: resent ? -10 : 8,
          }),
          posts: [...posts, ...state.posts],
          postSeq: seq,
          flags: { ...state.flags, usedPower: true },
          screen: "table",
          actionIntent: "menu",
        });
        return true;
      },

      ally: (target) => {
        const prev = get();
        if (prev.alliedThisPhase.includes(target)) return false;
        const state = spendAction(prev);
        if (!state) return false;
        let seq = state.postSeq + 1;
        const you = CHARACTERS[state.playerId];
        const them = CHARACTERS[target];
        const post = {
          id: `p-${seq}`,
          order: seq,
          authorId: state.playerId,
          kind: "position" as const,
          text: `${you.name} s'allie à ${them.name} pour cette séance. Une voix, deux chaises.`,
          phase: state.phase,
          arc: state.arc,
        };
        set({
          ...state,
          alliedThisPhase: [...state.alliedThisPhase, target],
          relations: applyRelations(state.relations, { [target]: 14 }),
          posts: [post, ...state.posts],
          postSeq: seq,
          screen: "table",
          actionIntent: "menu",
        });
        return true;
      },

      buyAction: () => {
        const state = get();
        if (state.boughtActionThisPhase) return false;
        if (state.influence < EXTRA_ACTION_COST) return false;
        if (state.phase === 4) return false;
        set({
          influence: clampInfluence(state.influence - EXTRA_ACTION_COST),
          actionsLeft: state.actionsLeft + 1,
          boughtActionThisPhase: true,
        });
        return true;
      },

      openVote: () => {
        const state = get();
        const voteId = voteIdForPhase(state.arc, state.phase);
        if (!voteId || state.phase === 4) return;
        const existing = state.votes[voteId];
        if (existing?.resolved) return;
        if (existing && !existing.resolved) {
          set({ currentVoteId: voteId, screen: "table" });
          return;
        }
        const voters = eligibleVoters(state.flags, voteId, state.playerId);
        const npcChoices: VoteRecord["npcChoices"] = {};
        for (const id of voters) {
          npcChoices[id] = computeNpcChoice(id, voteId, state);
        }
        const record: VoteRecord = {
          id: voteId,
          phase: state.phase,
          playerChoice: null,
          npcChoices,
          npcRevealed: [],
          startedAt: Date.now(),
          resolved: false,
          result: null,
        };
        set({
          votes: { ...state.votes, [voteId]: record },
          currentVoteId: voteId,
          screen: "table",
        });
      },

      revealNpcVote: (id) => {
        const state = get();
        const voteId = state.currentVoteId;
        if (!voteId) return;
        const vote = state.votes[voteId];
        if (!vote || vote.resolved) return;
        if (vote.npcRevealed.includes(id)) return;
        set({
          votes: {
            ...state.votes,
            [voteId]: { ...vote, npcRevealed: [...vote.npcRevealed, id] },
          },
        });
      },

      castVote: (choice) => {
        resolveCurrentVote(set, get, choice);
      },

      abstain: () => {
        resolveCurrentVote(set, get, null);
      },

      continueAfterVote: () => {
        const state = get();
        if (state.phase === 4) {
          set({ screen: isCampaignOver(state) ? "finale" : "interlude" });
          return;
        }
        const seeded = seedPhase(state, state.phase);
        set({ ...seeded, screen: "table" });
      },

      startNextArc: () => {
        const state = get();
        if (state.arc >= 3 || state.phase !== 4) return;
        const nextArc = (state.arc + 1) as Arc;
        const base: GameData = {
          ...state,
          arc: nextArc,
          phase: 1,
          actionsLeft: ACTIONS_PER_PHASE,
          powerUses: 1,
          protectedThisPhase: [],
          accusedThisPhase: [],
          alliedThisPhase: [],
          boughtActionThisPhase: false,
          currentVoteId: null,
          actionIntent: "menu",
          screen: "hub",
        };
        const seeded = seedPhase(base, 1);
        set({ ...base, ...seeded, screen: "hub" });
      },
    }),
    {
      name: "cercle-morelli-v2",
      version: SAVE_VERSION,
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") {
          return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
          };
        }
        return localStorage;
      }),
      partialize: (state): GameData => ({
        version: state.version,
        screen: state.screen,
        started: state.started,
        playerId: state.playerId,
        arc: state.arc,
        phase: state.phase,
        influence: state.influence,
        actionsLeft: state.actionsLeft,
        powerUses: state.powerUses,
        posts: state.posts,
        journal: state.journal,
        relations: state.relations,
        npcStanding: state.npcStanding,
        protectedThisPhase: state.protectedThisPhase,
        accusedThisPhase: state.accusedThisPhase,
        alliedThisPhase: state.alliedThisPhase,
        boughtActionThisPhase: state.boughtActionThisPhase,
        flags: state.flags,
        secretsUnlocked: state.secretsUnlocked,
        knownObjectives: state.knownObjectives,
        votes: state.votes,
        currentVoteId: state.currentVoteId,
        actionIntent: state.actionIntent,
        phaseFeedSeeded: state.phaseFeedSeeded,
        postSeq: state.postSeq,
        journalSeq: state.journalSeq,
      }),
      migrate: (persisted) => {
        const p = persisted as Partial<GameData> & { phaseFeedSeeded?: Array<number | string> };
        const seeded = (p.phaseFeedSeeded ?? []).map((x) => (typeof x === "number" ? `1-${x}` : x));
        return {
          ...emptyData(),
          ...p,
          version: SAVE_VERSION,
          arc: p.arc ?? 1,
          playerId: p.playerId ?? "pa",
          relations: (() => {
            const base = relationsFor(p.playerId ?? "pa");
            return { ...base, ...(p.relations ?? {}) };
          })(),
          npcStanding: { ...INITIAL_STANDING, ...(p.npcStanding ?? {}) },
          knownObjectives: p.knownObjectives ?? ["nano"],
          alliedThisPhase: p.alliedThisPhase ?? [],
          boughtActionThisPhase: p.boughtActionThisPhase ?? false,
          phaseFeedSeeded: seeded,
        } as GameData;
      },
      skipHydration: true,
      onRehydrateStorage: () => () => {
        useGameStore.setState({ _hydrated: true });
      },
    },
  ),
);

type SetFn = (partial: Partial<GameStore>) => void;
type GetFn = () => GameStore;

function resolveCurrentVote(
  set: SetFn,
  get: GetFn,
  playerChoice: VoteChoice | null,
) {
  const state = get();
  const voteId = state.currentVoteId ?? voteIdForPhase(state.arc, state.phase);
  if (!voteId) return;
  const vote = state.votes[voteId];
  if (!vote || vote.resolved) return;

  let npcChoices = { ...vote.npcChoices };
  if (playerChoice) {
    for (const id of state.alliedThisPhase) {
      if (id in npcChoices) npcChoices[id] = playerChoice;
    }
  }

  const resolved: VoteRecord = {
    ...vote,
    npcChoices,
    playerChoice,
    resolved: true,
    npcRevealed: Object.keys(vote.npcChoices) as NpcId[],
    result: null,
  };
  const { result } = tallyVote(resolved);
  resolved.result = result;

  const flags = applyVoteFlags(voteId, result, state.flags);
  const influence = influenceAfterVote(voteId, result, playerChoice, state.influence, state.playerId);
  const npcStanding = standingAfterVote(state.npcStanding, resolved, result);

  const note = voteJournal(voteId, result);
  const journalSeq = state.journalSeq + 1;
  const journal = [
    ...state.journal,
    {
      id: `j-${journalSeq}`,
      title: note.title,
      body: note.body,
      phase: state.phase,
      order: journalSeq,
      arc: state.arc,
    },
  ];

  const isArcFinal = voteId === "v3" || voteId === "v6" || voteId === "v9";
  const nextPhase: Phase = isArcFinal ? 4 : ((state.phase + 1) as Phase);

  const next: GameData = {
    ...state,
    flags,
    influence,
    npcStanding,
    votes: { ...state.votes, [voteId]: resolved },
    journal,
    journalSeq,
    phase: nextPhase,
    actionsLeft: ACTIONS_PER_PHASE,
    protectedThisPhase: [],
    accusedThisPhase: [],
    alliedThisPhase: [],
    boughtActionThisPhase: false,
    currentVoteId: voteId,
    secretsUnlocked: unlockSecrets({ ...state, flags, votes: { ...state.votes, [voteId]: resolved } }),
    knownObjectives: discoverObjectives({ ...state, flags, votes: { ...state.votes, [voteId]: resolved } }),
  };

  set({ ...next, screen: "table" });
}

export function targetableNpcs(state: GameData): NpcId[] {
  return npcsOf(state.playerId).filter((id) => {
    if (id === "mazoyeur" && !state.flags.receivedMazoyeur && state.arc === 1 && state.phase === 1 && state.playerId !== "mazoyeur") {
      return false;
    }
    return true;
  });
}

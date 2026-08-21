import { useEffect, useMemo, useState } from "react";
import { Portrait, ScreenFrame, StickyDock, TopMeta, HowTo, MissionBar } from "@/components/game/chrome";
import { Button } from "@/components/ui/button";
import { CHARACTERS, VOTES } from "@/lib/game/data";
import { tallyVote, voteIdForPhase } from "@/lib/game/engine";
import { useGameStore } from "@/lib/game/store";
import { CHARACTER_IDS, VOTE_DURATION_MS, type NpcId } from "@/lib/game/types";
import { cn } from "@/lib/utils";

export function VoteScreen() {
  const phase = useGameStore((s) => s.phase);
  const arc = useGameStore((s) => s.arc);
  const playerId = useGameStore((s) => s.playerId);
  const votes = useGameStore((s) => s.votes);
  const currentVoteId = useGameStore((s) => s.currentVoteId);
  const openVote = useGameStore((s) => s.openVote);
  const revealNpcVote = useGameStore((s) => s.revealNpcVote);
  const castVote = useGameStore((s) => s.castVote);
  const abstain = useGameStore((s) => s.abstain);
  const continueAfterVote = useGameStore((s) => s.continueAfterVote);

  const voteId = currentVoteId ?? voteIdForPhase(arc, phase === 4 ? 3 : phase);
  const vote = voteId ? votes[voteId] : null;
  const def = voteId ? VOTES[voteId] : null;

  useEffect(() => {
    if (!vote && phase < 4) openVote();
  }, [vote, phase, openVote]);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!vote || vote.resolved || !vote.startedAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 120);
    return () => window.clearInterval(id);
  }, [vote?.resolved, vote?.startedAt]);

  const remaining = vote?.startedAt ? Math.max(0, VOTE_DURATION_MS - (now - vote.startedAt)) : VOTE_DURATION_MS;
  const progress = remaining / VOTE_DURATION_MS;

  const voters = useMemo(() => {
    if (!vote) return [];
    return (Object.keys(vote.npcChoices) as NpcId[]).sort(
      (a, b) => CHARACTER_IDS.indexOf(a) - CHARACTER_IDS.indexOf(b),
    );
  }, [vote]);

  useEffect(() => {
    if (!vote || vote.resolved || !vote.startedAt) return;
    const elapsed = now - vote.startedAt;
    voters.forEach((id, index) => {
      const delay = 900 + index * 1500;
      if (elapsed >= delay) revealNpcVote(id);
    });
  }, [now, vote, voters, revealNpcVote]);

  useEffect(() => {
    if (!vote || vote.resolved) return;
    if (remaining <= 0 && !vote.playerChoice) abstain();
  }, [remaining, vote, abstain]);

  if (!def) {
    return (
      <ScreenFrame>
        <TopMeta title="Vote" kicker="Séance" />
        <p className="text-sm text-muted">Aucun vote n'est ouvert.</p>
      </ScreenFrame>
    );
  }

  if (vote?.resolved) {
    const counts = tallyVote(vote);
    const label =
      vote.result === "tie"
        ? "Partage des voix"
        : vote.result === "a"
          ? def.optionA
          : vote.result === "c"
            ? (def.optionC ?? "Troisième voie")
            : def.optionB;
    return (
      <ScreenFrame>
        <TopMeta title={def.title} kicker="Le Cercle a tranché" />
        <p className="font-serif text-3xl leading-tight text-ivory">{label}</p>
        <div className={cn("mt-8 grid gap-3", def.optionC ? "grid-cols-3" : "grid-cols-2")}>
          <CountCard label={def.optionA} value={counts.a} active={vote.result === "a"} />
          <CountCard label={def.optionB} value={counts.b} active={vote.result === "b"} />
          {def.optionC ? <CountCard label={def.optionC} value={counts.c} active={vote.result === "c"} /> : null}
        </div>
        <p className="mt-6 text-sm leading-relaxed text-muted">{def.proposal}</p>
        <StickyDock>
          <Button size="full" onClick={continueAfterVote}>
            Continuer
          </Button>
        </StickyDock>
      </ScreenFrame>
    );
  }

  return (
    <ScreenFrame>
      <TopMeta title={def.title} kicker="Vote" />
      <MissionBar />
      <HowTo>
        Touchez UNE des options en bas. C'est votre vote. Les autres votent aussi. Le plus de voix gagne.
      </HowTo>
      <p className="text-sm leading-relaxed text-muted">{def.proposal}</p>

      <div className="mt-6">
        <div className="mb-2 flex justify-between text-[0.65rem] uppercase tracking-[0.16em] text-subtle">
          <span>Temps restant</span>
          <span className="tabular-nums text-gold">{Math.ceil(remaining / 1000)}s</span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-raised">
          <div
            className="h-full bg-gold"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      <div className="mt-8">
        <p className="mb-3 text-[0.65rem] uppercase tracking-[0.18em] text-muted">Voix déjà exprimées</p>
        <ul className="space-y-2">
          {voters.map((id) => {
            const shown = vote?.npcRevealed.includes(id);
            const ch = CHARACTERS[id];
            return (
              <li
                key={id}
                className={cn(
                  "flex min-h-12 items-center gap-3 rounded-md bg-raised px-3 transition-opacity duration-300",
                  shown ? "opacity-100" : "opacity-40",
                )}
              >
                <Portrait id={id} size="sm" />
                <span className="flex-1 font-serif text-lg text-ivory">{ch.name}</span>
                <span className="text-[0.65rem] uppercase tracking-[0.14em] text-gold">
                  {shown ? "A voté" : "En délibération"}
                </span>
              </li>
            );
          })}
          <li className="flex min-h-12 items-center gap-3 rounded-md bg-panel px-3 hairline">
            <Portrait id={playerId} size="sm" />
            <span className="flex-1 font-serif text-lg text-ivory">{CHARACTERS[playerId].name}</span>
            <span className="text-[0.65rem] uppercase tracking-[0.14em] text-gold">Votre voix</span>
          </li>
        </ul>
        <p className="mt-3 text-xs text-subtle">Les choix restent secrets jusqu'à la clôture.</p>
      </div>
      <StickyDock>
        <div className="grid grid-cols-1 gap-2">
          <Button size="full" variant="primary" onClick={() => castVote("a")}>
            {def.optionA}
          </Button>
          <Button size="full" variant="gold" onClick={() => castVote("b")}>
            {def.optionB}
          </Button>
          {def.optionC ? (
            <Button size="full" variant="ghost" onClick={() => castVote("c")}>
              {playerId === "pa" && voteId === "v9" ? "Un trio" : def.optionC}
            </Button>
          ) : null}
        </div>
      </StickyDock>
    </ScreenFrame>
  );
}

function CountCard({ label, value, active }: { label: string; value: number; active: boolean }) {
  return (
    <div className={cn("rounded-xl bg-panel p-4", active ? "hairline" : "hairline-ivory")}>
      <p className="text-xs uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-2 font-serif text-4xl tabular-nums text-ivory">{value}</p>
    </div>
  );
}

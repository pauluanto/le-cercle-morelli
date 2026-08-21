import { BookOpen, Landmark, Lock, Users, Gavel } from "lucide-react";
import { InfluenceBar, Portrait, ScreenFrame, StickyDock } from "@/components/game/chrome";
import { Button } from "@/components/ui/button";
import { STRATEGY, situation } from "@/lib/game/briefing";
import { arcLabel } from "@/lib/game/campaign";
import { CHARACTERS } from "@/lib/game/data";
import { isCampaignOver, voteIdForPhase } from "@/lib/game/engine";
import { useGameStore } from "@/lib/game/store";

export function HubScreen() {
  const arc = useGameStore((s) => s.arc);
  const phase = useGameStore((s) => s.phase);
  const actionsLeft = useGameStore((s) => s.actionsLeft);
  const playerId = useGameStore((s) => s.playerId);
  const go = useGameStore((s) => s.go);
  const openVote = useGameStore((s) => s.openVote);
  const votes = useGameStore((s) => s.votes);
  const voteId = voteIdForPhase(arc, phase);
  const vote = voteId ? votes[voteId] : null;
  const votePending = phase < 4 && (!vote || !vote.resolved);
  const closed = phase === 4;
  const you = CHARACTERS[playerId];
  const st = STRATEGY[playerId];
  const sit = situation(arc, phase);

  return (
    <ScreenFrame>
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold">{arcLabel(arc)}</p>
      <div className="mt-2 flex items-center gap-3">
        <Portrait id={playerId} size="lg" />
        <div>
          <h1 className="font-serif text-3xl font-medium leading-tight">{you.name}</h1>
          <p className="mt-1 text-sm text-muted">{you.role}</p>
        </div>
      </div>

      <article className="mt-5 rounded-xl bg-panel p-4 hairline">
        <p className="text-[0.65rem] uppercase tracking-[0.2em] text-gold">Votre objectif</p>
        <p className="mt-2 font-serif text-2xl leading-tight text-ivory">{you.objective}</p>
        <p className="mt-2 text-sm leading-relaxed text-ivory">
          Victoire : {you.winHow.charAt(0).toLowerCase() + you.winHow.slice(1)}
        </p>
      </article>

      <article className="mt-4 rounded-xl bg-raised p-4 hairline-ivory">
        <p className="text-[0.65rem] uppercase tracking-[0.2em] text-gold">Situation · {sit.title}</p>
        <p className="mt-2 text-sm leading-relaxed text-ivory">{sit.what}</p>
        <p className="mt-3 text-sm leading-relaxed text-gold">{sit.doNow}</p>
        {!closed ? (
          <ol className="mt-4 space-y-1.5 text-sm text-muted">
            <li>1. Table — lire le fil</li>
            <li>2. Agir ({actionsLeft} restante{actionsLeft > 1 ? "s" : ""})</li>
            <li>3. Voter</li>
          </ol>
        ) : null}
      </article>

      <p className="mt-4 text-sm leading-relaxed text-muted">
        <span className="text-gold">Stratégie.</span> {st.play}
      </p>
      <button
        type="button"
        onClick={() => go("briefing")}
        className="mt-2 text-[0.7rem] uppercase tracking-[0.16em] text-gold"
      >
        Relire la mission complète
      </button>

      <div className="mt-8 rounded-xl bg-panel p-5 hairline-ivory">
        <InfluenceBar />
        <div className="mt-4 flex gap-1.5">
          {([1, 2, 3] as const).map((n) => (
            <span
              key={n}
              className="h-1 flex-1 rounded-full"
              style={{
                background: n < arc ? "var(--color-gold)" : n === arc ? "color-mix(in oklab, var(--color-gold) 70%, transparent)" : "var(--color-raised)",
              }}
            />
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-subtle">
          Trois arcs. Neuf votes. Neuf visages. Chaque voix déplace le centre.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <HubCard
          icon={Landmark}
          title="Table de Famille"
          subtitle="Fil de la séance"
          onClick={() => go("table")}
        />
        <HubCard
          icon={Users}
          title="La Famille"
          subtitle="Visages et objectifs"
          onClick={() => go("family")}
        />
        <HubCard
          icon={Lock}
          title="Infos secrètes"
          subtitle="Visible par vous seul"
          onClick={() => go("secrets")}
        />
        <HubCard
          icon={BookOpen}
          title="Journal"
          subtitle="Mémoire du Cercle"
          onClick={() => go("journal")}
        />
      </div>

      {votePending ? (
        <StickyDock>
          <Button size="full" variant="gold" onClick={openVote}>
            <Gavel className="size-4" strokeWidth={1.5} />
            Ouvrir le vote
          </Button>
        </StickyDock>
      ) : null}

      {closed ? (
        <StickyDock>
          <Button size="full" onClick={() => go(isCampaignOver({ arc, phase }) ? "finale" : "interlude")}>
            Consulter le bilan
          </Button>
        </StickyDock>
      ) : null}
    </ScreenFrame>
  );
}

function HubCard({
  icon: Icon,
  title,
  subtitle,
  onClick,
}: {
  icon: typeof Landmark;
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl bg-panel p-4 text-left hairline-ivory transition-colors duration-150 hover:bg-raised"
    >
      <Icon className="size-4 text-gold" strokeWidth={1.5} />
      <p className="mt-3 font-serif text-xl text-ivory">{title}</p>
      <p className="mt-1 text-xs text-muted">{subtitle}</p>
    </button>
  );
}
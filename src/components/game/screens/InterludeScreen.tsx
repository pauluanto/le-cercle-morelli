import { Portrait, ScreenFrame, StickyDock } from "@/components/game/chrome";
import { Button } from "@/components/ui/button";
import { ARCS, arcLabel } from "@/lib/game/campaign";
import { CHARACTERS, INITIAL_STANDING } from "@/lib/game/data";
import { getInterlude } from "@/lib/game/engine";
import { useGameStore } from "@/lib/game/store";
import { npcsOf } from "@/lib/game/types";

export function InterludeScreen() {
  const arc = useGameStore((s) => s.arc);
  const influence = useGameStore((s) => s.influence);
  const standing = useGameStore((s) => s.npcStanding);
  const flags = useGameStore((s) => s.flags);
  const playerId = useGameStore((s) => s.playerId);
  const ending = getInterlude({ influence, flags, arc, playerId });
  const startNextArc = useGameStore((s) => s.startNextArc);
  const go = useGameStore((s) => s.go);
  const next = (arc + 1) as 2 | 3;
  const you = CHARACTERS[playerId];
  const ranking = npcsOf(playerId)
    .map((id) => ({
      id,
      value: standing[id] ?? 0,
      delta: (standing[id] ?? 0) - (INITIAL_STANDING[id] ?? 0),
    }))
    .sort((a, b) => b.value - a.value);

  return (
    <ScreenFrame nav={false}>
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold">{arcLabel(arc)} · Clos</p>
      <h1 className="mt-2 font-serif text-4xl font-medium leading-tight">{ending.title}</h1>
      <p className="mt-2 text-sm text-muted">{ending.kicker} Ce n'est pas la fin du Cercle.</p>

      <div className="mt-8 rounded-xl bg-panel p-5 hairline">
        <p className="text-[0.65rem] uppercase tracking-[0.18em] text-gold">Votre influence</p>
        <div className="mt-2 flex items-baseline justify-between">
          <p className="font-serif text-5xl tabular-nums leading-none text-ivory">{influence}</p>
          <p className="text-sm text-muted">{you.role}</p>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-raised">
          <div className="h-full rounded-full bg-gold" style={{ width: `${influence}%` }} />
        </div>
      </div>

      <p className="mt-6 text-[0.95rem] leading-relaxed text-muted">{ending.body}</p>
      <p className="mt-4 text-sm leading-relaxed text-gold">
        {ARCS[next].kicker} L'arc suivant s'ouvre : {ARCS[next].title}.
      </p>

      <ul className="mt-8 space-y-2">
        <li className="flex min-h-12 items-center gap-3 rounded-md bg-raised px-3 hairline">
          <Portrait id={playerId} size="sm" />
          <span className="flex-1 font-serif text-lg">{you.name}</span>
          <span className="tabular-nums text-gold">{influence}</span>
        </li>
        {ranking.slice(0, 4).map((row) => (
          <li key={row.id} className="flex min-h-12 items-center gap-3 rounded-md bg-panel px-3 hairline-ivory">
            <Portrait id={row.id} size="sm" />
            <span className="flex-1 font-serif text-lg">{CHARACTERS[row.id].name}</span>
            <span className="tabular-nums text-ivory">{row.value}</span>
          </li>
        ))}
      </ul>

      <div className="mt-10">
        <Button size="full" variant="ghost" onClick={() => go("journal")}>
          Relire le journal
        </Button>
      </div>
      <StickyDock nav={false}>
        <Button size="full" onClick={startNextArc}>
          Ouvrir l'arc {next === 2 ? "II" : "III"}
        </Button>
      </StickyDock>
    </ScreenFrame>
  );
}
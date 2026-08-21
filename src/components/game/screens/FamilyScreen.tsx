import { Portrait, ScreenFrame, TopMeta, HowTo } from "@/components/game/chrome";
import { CHARACTERS } from "@/lib/game/data";
import { useGameStore } from "@/lib/game/store";
import { npcsOf, type NpcId } from "@/lib/game/types";
import { cn } from "@/lib/utils";

export function FamilyScreen() {
  const playerId = useGameStore((s) => s.playerId);
  const relations = useGameStore((s) => s.relations);
  const standing = useGameStore((s) => s.npcStanding);
  const known = useGameStore((s) => s.knownObjectives);
  const knownSet = new Set(known);
  const you = CHARACTERS[playerId];
  const others = npcsOf(playerId);

  return (
    <ScreenFrame>
      <TopMeta title="La Famille" kicker="Dossier du Cercle" />
      <HowTo>
        Lien : ce qu'ils pensent de vous (+ allié, − ennemi). Le chiffre à droite est leur poids à la Table. Les objectifs se dévoilent quand vous agissez.
      </HowTo>

      <article className="mb-4 rounded-xl bg-panel p-4 hairline">
        <div className="flex items-center gap-3">
          <Portrait id={playerId} size="lg" />
          <div>
            <p className="font-serif text-xl leading-none text-ivory">{you.name}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-gold">{you.role}</p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">{you.objective}</p>
      </article>

      <ul className="space-y-3">
        {others.map((id) => (
          <NpcCard
            key={id}
            id={id}
            relation={relations[id] ?? 0}
            standing={standing[id] ?? 0}
            revealed={knownSet.has(id)}
          />
        ))}
      </ul>
    </ScreenFrame>
  );
}

function NpcCard({
  id,
  relation,
  standing,
  revealed,
}: {
  id: NpcId;
  relation: number;
  standing: number;
  revealed: boolean;
}) {
  const ch = CHARACTERS[id];
  const relPct = Math.round(((relation + 100) / 200) * 100);
  return (
    <li className="rounded-xl bg-raised p-4 hairline-ivory">
      <div className="flex items-start gap-3">
        <Portrait id={id} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-serif text-lg leading-none text-ivory">{ch.name}</p>
            <span className="tabular-nums text-xs text-subtle">{standing}</span>
          </div>
          <p className="mt-1 text-[0.7rem] uppercase tracking-[0.14em] text-subtle">{ch.role}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{ch.blurb}</p>
          <p className="mt-3 text-xs leading-relaxed text-gold">
            {revealed ? ch.objective : "Objectif encore voilé."}
          </p>
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-[0.62rem] uppercase tracking-[0.14em] text-subtle">
              <span>Lien</span>
              <span className="tabular-nums">{relation > 0 ? `+${relation}` : relation}</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-canvas">
              <div
                className={cn("h-full rounded-full", relation >= 0 ? "bg-gold" : "bg-danger")}
                style={{ width: `${relPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
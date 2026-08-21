import { Button } from "@/components/ui/button";
import { Portrait, ScreenFrame, StickyDock } from "@/components/game/chrome";
import { STRATEGY, situation } from "@/lib/game/briefing";
import { CHARACTERS } from "@/lib/game/data";
import { useGameStore } from "@/lib/game/store";

export function BriefingScreen() {
  const playerId = useGameStore((s) => s.playerId);
  const arc = useGameStore((s) => s.arc);
  const phase = useGameStore((s) => s.phase);
  const go = useGameStore((s) => s.go);
  const you = CHARACTERS[playerId];
  const st = STRATEGY[playerId];
  const sit = situation(arc, phase);

  return (
    <ScreenFrame nav={false}>
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold">Étape 2 · C'est tout</p>
      <div className="mt-3 flex items-center gap-3">
        <Portrait id={playerId} size="lg" />
        <div>
          <h1 className="font-serif text-3xl font-medium leading-tight">Vous êtes {you.name}</h1>
          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-gold">{you.role}</p>
        </div>
      </div>

      <article className="mt-6 rounded-xl bg-panel p-4 hairline">
        <p className="text-[0.65rem] uppercase tracking-[0.2em] text-gold">Pour gagner</p>
        <p className="mt-2 font-serif text-2xl leading-tight text-ivory">{you.objective}</p>
        <p className="mt-3 text-sm leading-relaxed text-ivory">{st.play}</p>
      </article>

      <article className="mt-4 rounded-xl bg-raised p-4 hairline-ivory">
        <p className="text-[0.65rem] uppercase tracking-[0.2em] text-gold">Ce que vous faites maintenant</p>
        <ol className="mt-3 space-y-3 text-sm text-ivory">
          <li className="flex gap-3">
            <span className="font-serif text-2xl leading-none text-gold">1</span>
            <span>Lisez les messages (comme une conversation).</span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-2xl leading-none text-gold">2</span>
            <span>
              En bas à gauche : <strong className="text-gold">Agir</strong> — deux fois.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-2xl leading-none text-gold">3</span>
            <span>
              En bas à droite : <strong className="text-gold">Voter</strong> — un choix, et c'est tout.
            </span>
          </li>
        </ol>
        <p className="mt-4 text-sm leading-relaxed text-muted">{sit.what}</p>
      </article>

      <StickyDock nav={false}>
        <Button size="full" onClick={() => go("table")}>
          C'est compris — j'y vais
        </Button>
      </StickyDock>
    </ScreenFrame>
  );
}

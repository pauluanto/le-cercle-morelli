import { Button } from "@/components/ui/button";
import { Portrait, ScreenFrame, StickyDock } from "@/components/game/chrome";
import { STORY, STRATEGY, situation } from "@/lib/game/briefing";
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
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold">Votre mission</p>
      <div className="mt-3 flex items-center gap-3">
        <Portrait id={playerId} size="lg" />
        <div>
          <h1 className="font-serif text-3xl font-medium leading-tight">{you.name}</h1>
          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-gold">{you.role}</p>
        </div>
      </div>

      <article className="mt-6 rounded-xl bg-raised p-4 hairline-ivory">
        <p className="text-[0.65rem] uppercase tracking-[0.2em] text-gold">L'histoire</p>
        <p className="mt-2 text-sm leading-relaxed text-ivory">{STORY.fact}</p>
      </article>

      <article className="mt-4 rounded-xl bg-panel p-4 hairline">
        <p className="text-[0.65rem] uppercase tracking-[0.2em] text-gold">Votre objectif</p>
        <p className="mt-2 font-serif text-2xl leading-tight text-ivory">{you.objective}</p>
        <p className="mt-3 text-sm leading-relaxed text-ivory">Vous gagnez si {you.winHow}</p>
      </article>

      <article className="mt-4 rounded-xl bg-raised p-4 hairline-ivory">
        <p className="text-[0.65rem] uppercase tracking-[0.2em] text-gold">Comment gagner</p>
        <p className="mt-2 text-sm leading-relaxed text-ivory">{st.play}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          <span className="text-gold">Avec vous.</span> {st.allies}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          <span className="text-gold">Contre vous.</span> {st.threats}
        </p>
      </article>

      <article className="mt-4 rounded-xl bg-panel p-4 hairline-ivory">
        <p className="text-[0.65rem] uppercase tracking-[0.2em] text-gold">Maintenant · {sit.title}</p>
        <p className="mt-2 text-sm leading-relaxed text-ivory">{sit.what}</p>
        <ol className="mt-4 space-y-2 text-sm text-ivory">
          <li className="flex gap-3">
            <span className="font-serif text-xl leading-none text-gold">1</span>
            Lisez ce que chacun dit à la Table.
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-xl leading-none text-gold">2</span>
            Parlez 2 fois (poster, accuser, protéger, ou pouvoir).
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-xl leading-none text-gold">3</span>
            Votez. Deux options. La majorité l'emporte.
          </li>
        </ol>
        <p className="mt-4 text-sm leading-relaxed text-gold">{sit.doNow}</p>
      </article>

      <StickyDock nav={false}>
        <Button size="full" onClick={() => go("table")}>
          Ouvrir la Table
        </Button>
      </StickyDock>
    </ScreenFrame>
  );
}

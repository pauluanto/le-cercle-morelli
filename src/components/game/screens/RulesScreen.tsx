import { Button } from "@/components/ui/button";
import { ScreenFrame, StickyDock } from "@/components/game/chrome";
import { STORY } from "@/lib/game/briefing";
import { useGameStore } from "@/lib/game/store";

const STEPS = [
  {
    n: "1",
    title: "Choisissez qui vous êtes",
    body: "Un visage, un objectif. Les autres jouent chacun pour soi. Vous gagnez selon VOTRE mission, pas celle de l'héritier.",
  },
  {
    n: "2",
    title: "Lisez, puis parlez deux fois",
    body: "À la Table, chacun parle. Vous avez 2 actions par phase : poster, accuser, protéger, ou votre pouvoir.",
  },
  {
    n: "3",
    title: "Votez",
    body: "Deux options. La majorité l'emporte. Si votre camp gagne, votre influence monte. Sinon, elle baisse.",
  },
  {
    n: "4",
    title: "Tenez jusqu'au bout",
    body: "3 arcs, 9 votes. L'influence va de 0 (ignoré) à 100 (la Table est à vous). À la fin, le jeu dit si VOUS avez gagné.",
  },
];

export function RulesScreen() {
  const started = useGameStore((s) => s.started);
  const go = useGameStore((s) => s.go);

  return (
    <ScreenFrame nav={false}>
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold">L'histoire</p>
      <h1 className="mt-1 font-serif text-4xl font-medium leading-tight">Comment jouer</h1>
      <p className="mt-4 text-sm leading-relaxed text-ivory">{STORY.fact}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted">{STORY.tonight}</p>

      <ol className="mt-8 space-y-4">
        {STEPS.map((step) => (
          <li key={step.n} className="flex gap-4 rounded-xl bg-panel p-4 hairline-ivory">
            <span className="font-serif text-3xl leading-none text-gold">{step.n}</span>
            <div>
              <p className="font-serif text-xl leading-tight text-ivory">{step.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <StickyDock nav={false}>
        <Button size="full" onClick={() => go(started ? "hub" : "character")}>
          {started ? "Retour au Cercle" : "Choisir mon visage"}
        </Button>
      </StickyDock>
    </ScreenFrame>
  );
}

import { Button } from "@/components/ui/button";
import { ScreenFrame, StickyDock } from "@/components/game/chrome";
import { useGameStore } from "@/lib/game/store";

const STEPS = [
  {
    n: "1",
    title: "Choisissez un visage",
    body: "Vous jouez un membre du Cercle. Son objectif devient le vôtre. Les autres sont des adversaires et des alliés — ils parlent et votent seuls.",
  },
  {
    n: "2",
    title: "Parlez à la Table",
    body: "Deux actions par phase : poster, accuser, protéger, ou utiliser votre pouvoir. Chaque geste coûte. Lisez d'abord ce que les autres disent.",
  },
  {
    n: "3",
    title: "Votez",
    body: "Chaque phase se clôt par un vote à deux options. La majorité l'emporte. Si votre camp gagne, votre influence monte. Sinon, elle baisse.",
  },
  {
    n: "4",
    title: "Tenez la maison",
    body: "Trois arcs, neuf votes. L'influence (0 à 100) est votre poids. À la fin, le Cercle dit qui a gagné — selon votre objectif, pas selon un score seul.",
  },
];

export function RulesScreen() {
  const started = useGameStore((s) => s.started);
  const go = useGameStore((s) => s.go);

  return (
    <ScreenFrame nav={false}>
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold">Avant d'entrer</p>
      <h1 className="mt-1 font-serif text-4xl font-medium leading-tight">Comment jouer</h1>
      <p className="mt-3 text-sm leading-relaxed text-ivory">
        Jeu solo. Une famille. Une Table. Vous prenez un siège et vous vous battez pour ce siège.
      </p>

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

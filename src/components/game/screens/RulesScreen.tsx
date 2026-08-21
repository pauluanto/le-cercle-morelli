import { Button } from "@/components/ui/button";
import { ScreenFrame, StickyDock } from "@/components/game/chrome";
import { useGameStore } from "@/lib/game/store";

const STEPS = [
  {
    n: "1",
    title: "Choisissez qui vous êtes",
    body: "Touchez une photo. Lisez « Pour gagner ». C'est votre seul but. Pas celui du voisin.",
  },
  {
    n: "2",
    title: "Lisez les messages",
    body: "Comme une conversation. Chaque personne dit ce qu'elle veut. Vous n'avez rien à taper au clavier.",
  },
  {
    n: "3",
    title: "Tapez AGIR, deux fois",
    body: "Bouton en bas à gauche. Vous parlez, vous accusez, vous protégez, ou vous vous alliez. Puis c'est tout.",
  },
  {
    n: "4",
    title: "Tapez VOTER",
    body: "Bouton en bas à droite. Deux ou trois choix. Vous en prenez un. La famille vote aussi. Le plus de voix gagne.",
  },
];

export function RulesScreen() {
  const started = useGameStore((s) => s.started);
  const go = useGameStore((s) => s.go);

  return (
    <ScreenFrame nav={false}>
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold">Mode d'emploi</p>
      <h1 className="mt-1 font-serif text-4xl font-medium leading-tight">Quatre gestes</h1>
      <p className="mt-3 text-sm leading-relaxed text-ivory">
        C'est un jeu. Pas un site. Vous n'avez rien à écrire. Seulement à toucher.
      </p>

      <ol className="mt-6 space-y-3">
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

      <p className="mt-6 text-sm leading-relaxed text-muted">
        L'histoire : il y a une vieille dette. La famille doit décider. Vous, vous jouez pour votre propre victoire.
      </p>

      <StickyDock nav={false}>
        <Button size="full" onClick={() => go(started ? "hub" : "character")}>
          {started ? "Retour" : "Suivant — qui je suis"}
        </Button>
      </StickyDock>
    </ScreenFrame>
  );
}

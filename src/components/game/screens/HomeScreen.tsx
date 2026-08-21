import { Button } from "@/components/ui/button";
import { Portrait, ScreenFrame } from "@/components/game/chrome";
import { arcLabel } from "@/lib/game/campaign";
import { isCampaignOver } from "@/lib/game/engine";
import { useGameStore } from "@/lib/game/store";
import { CHARACTER_IDS } from "@/lib/game/types";

export function HomeScreen() {
  const started = useGameStore((s) => s.started);
  const arc = useGameStore((s) => s.arc);
  const phase = useGameStore((s) => s.phase);
  const enterCircle = useGameStore((s) => s.enterCircle);
  const resume = useGameStore((s) => s.resume);
  const newGame = useGameStore((s) => s.newGame);
  const done = isCampaignOver({ arc, phase });

  return (
    <ScreenFrame nav={false} className="items-center text-center">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-8">
        <div className="anim-rise flex items-center justify-center -space-x-3">
          {CHARACTER_IDS.map((id) => (
            <Portrait key={id} id={id} size="sm" />
          ))}
        </div>
        <div className="anim-rise space-y-3" style={{ animationDelay: "80ms" }}>
          <p className="text-[0.75rem] uppercase tracking-[0.28em] text-gold">Un jeu · 20 minutes</p>
          <h1 className="font-serif text-[2.6rem] font-medium leading-[0.95] text-ivory sm:text-5xl">
            Le Cercle
            <br />
            Morelli
          </h1>
        </div>
        <ul className="anim-rise mx-auto w-full max-w-[22rem] space-y-3 text-left" style={{ animationDelay: "120ms" }}>
          <li className="rounded-xl bg-panel px-4 py-3 hairline-ivory">
            <p className="font-serif text-lg text-ivory">1. Vous choisissez qui vous êtes</p>
            <p className="mt-1 text-sm text-muted">Un membre de la famille. Les autres sont contre vous, ou avec vous.</p>
          </li>
          <li className="rounded-xl bg-panel px-4 py-3 hairline-ivory">
            <p className="font-serif text-lg text-ivory">2. Vous lisez, vous parlez, vous votez</p>
            <p className="mt-1 text-sm text-muted">Comme une discussion de famille. Deux boutons : Agir, puis Voter.</p>
          </li>
          <li className="rounded-xl bg-panel px-4 py-3 hairline-ivory">
            <p className="font-serif text-lg text-ivory">3. Vous gagnez — ou pas</p>
            <p className="mt-1 text-sm text-muted">Chacun a un but différent. Le jeu vous dit à la fin si le vôtre est atteint.</p>
          </li>
        </ul>
        <div className="anim-rise flex w-full max-w-xs flex-col gap-3" style={{ animationDelay: "160ms" }}>
          {started ? (
            <>
              <Button size="full" onClick={resume}>
                {done ? "Voir le bilan" : "Reprendre la partie"}
              </Button>
              <Button size="full" variant="gold" onClick={newGame}>
                Recommencer
              </Button>
            </>
          ) : (
            <Button size="full" onClick={enterCircle}>
              Jouer
            </Button>
          )}
        </div>
      </div>
      <p className="pb-2 text-center text-[0.65rem] uppercase tracking-[0.2em] text-subtle">
        {started ? arcLabel(arc) : "Aucune règle à connaître avant de cliquer"}
      </p>
    </ScreenFrame>
  );
}

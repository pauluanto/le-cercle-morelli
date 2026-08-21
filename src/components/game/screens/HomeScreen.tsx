import { Button } from "@/components/ui/button";
import { Portrait, ScreenFrame } from "@/components/game/chrome";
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
      <div className="flex flex-1 flex-col items-center justify-center gap-8 py-10">
        <div className="flex items-center justify-center -space-x-3">
          {CHARACTER_IDS.map((id) => (
            <Portrait key={id} id={id} size="sm" />
          ))}
        </div>
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.28em] text-gold">Un jeu</p>
          <h1 className="font-serif text-5xl font-medium leading-[0.95] text-ivory">
            Le Cercle
            <br />
            Morelli
          </h1>
          <p className="mx-auto max-w-[18rem] text-lg leading-snug text-ivory">
            Vous êtes un membre de la famille.
            <br />
            Vous lisez. Vous votez. Vous gagnez — ou pas.
          </p>
        </div>
        <div className="flex w-full max-w-xs flex-col gap-3">
          {started ? (
            <>
              <Button size="full" onClick={resume}>
                {done ? "Voir le bilan" : "Continuer"}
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
    </ScreenFrame>
  );
}

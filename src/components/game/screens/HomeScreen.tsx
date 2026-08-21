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
      <div className="flex flex-1 flex-col items-center justify-center gap-7 py-8">
        <div className="anim-rise flex items-center justify-center -space-x-3">
          {CHARACTER_IDS.map((id) => (
            <Portrait key={id} id={id} size="sm" />
          ))}
        </div>
        <div className="anim-rise space-y-3" style={{ animationDelay: "80ms" }}>
          <p className="text-[0.7rem] uppercase tracking-[0.28em] text-gold">Conseil de famille</p>
          <h1 className="font-serif text-[2.6rem] font-medium leading-[0.95] text-ivory sm:text-5xl">
            Le Cercle
            <br />
            Morelli
          </h1>
          <p className="mx-auto max-w-[22rem] text-sm leading-relaxed text-muted">
            En 1998, Paul a promis une terre et une voix au Mazoyeur. Ce soir, le créancier revient. Choisissez qui vous êtes. Neuf votes. L'influence décide.
          </p>
        </div>
        <div className="anim-rise flex w-full max-w-xs flex-col gap-3" style={{ animationDelay: "160ms" }}>
          {started ? (
            <>
              <Button size="full" onClick={resume}>
                {done ? "Voir le bilan" : phase === 4 ? "Continuer la campagne" : "Reprendre"}
              </Button>
              <Button size="full" variant="gold" onClick={newGame}>
                Nouvelle partie
              </Button>
            </>
          ) : (
            <Button size="full" onClick={enterCircle}>
              Entrer dans le Cercle
            </Button>
          )}
        </div>
      </div>
      <p className="pb-2 text-center text-[0.65rem] uppercase tracking-[0.2em] text-subtle">
        {started ? arcLabel(arc) : "Une campagne en trois arcs"}
      </p>
    </ScreenFrame>
  );
}
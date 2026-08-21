import { useState } from "react";
import { Button } from "@/components/ui/button";
import { HowTo, Portrait, ScreenFrame, StickyDock } from "@/components/game/chrome";
import { CHARACTERS } from "@/lib/game/data";
import { useGameStore } from "@/lib/game/store";
import { CHARACTER_IDS, type CharacterId } from "@/lib/game/types";
import { cn } from "@/lib/utils";

export function CharacterScreen() {
  const stored = useGameStore((s) => s.playerId);
  const chooseCharacter = useGameStore((s) => s.chooseCharacter);
  const acceptRole = useGameStore((s) => s.acceptRole);
  const [picked, setPicked] = useState<CharacterId>(stored);
  const ch = CHARACTERS[picked];

  const select = (id: CharacterId) => {
    setPicked(id);
    chooseCharacter(id);
  };

  return (
    <ScreenFrame nav={false}>
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold">Votre place</p>
      <h1 className="mt-1 font-serif text-3xl font-medium leading-tight">Choisissez</h1>
      <p className="mt-1 text-sm text-muted">Neuf visages. Une Table.</p>
      <HowTo>
        Touchez un visage. Lisez son objectif secret. Puis entrez. Vous jouerez toute la campagne dans sa peau — ses alliés, ses dettes, sa voix.
      </HowTo>

      <ul className="grid grid-cols-3 gap-2">
        {CHARACTER_IDS.map((id) => {
          const item = CHARACTERS[id];
          const active = id === picked;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => select(id)}
                className={cn(
                  "flex w-full flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 transition-colors duration-150",
                  active ? "bg-panel hairline" : "bg-raised hairline-ivory hover:bg-panel",
                )}
              >
                <Portrait id={id} />
                <span className={cn("text-center font-serif text-[0.8rem] leading-none", active ? "text-gold" : "text-ivory")}>
                  {item.name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <article className="mt-5 rounded-xl bg-panel p-4 hairline">
        <div className="flex items-center gap-3">
          <Portrait id={picked} size="lg" />
          <div className="min-w-0">
            <p className="font-serif text-2xl leading-none text-ivory">{ch.name}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-gold">{ch.role}</p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">{ch.blurb}</p>
        <p className="mt-4 text-[0.65rem] uppercase tracking-[0.2em] text-gold">Objectif</p>
        <p className="mt-1 font-serif text-xl leading-tight text-ivory">{ch.objective}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">Vous gagnez si {ch.winHow.charAt(0).toLowerCase() + ch.winHow.slice(1)}</p>
      </article>

      <StickyDock nav={false}>
        <Button size="full" onClick={acceptRole}>
          Entrer comme {ch.name}
        </Button>
      </StickyDock>
    </ScreenFrame>
  );
}
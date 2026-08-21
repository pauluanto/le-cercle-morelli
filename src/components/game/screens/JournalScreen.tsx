import { ScreenFrame, TopMeta, HowTo } from "@/components/game/chrome";
import { phaseTitle } from "@/lib/game/campaign";
import { useGameStore } from "@/lib/game/store";
import type { Arc, Phase } from "@/lib/game/types";

export function JournalScreen() {
  const journal = useGameStore((s) => s.journal);
  const entries = [...journal].sort((a, b) => b.order - a.order);

  return (
    <ScreenFrame>
      <HowTo>
        Mémoire du Cercle : votes, révélations, séances. Rien ne s'efface. Relisez avant de trancher.
      </HowTo>
      {entries.length === 0 ? (
        <p className="text-sm text-muted">La séance n'a pas encore laissé de traces.</p>
      ) : (
        <ol className="relative space-y-6 border-l border-border pl-5">
          {entries.map((entry) => (
            <li key={entry.id} className="relative">
              <span className="absolute -left-[1.45rem] top-1.5 size-2 rounded-full bg-gold" />
              <p className="text-[0.65rem] uppercase tracking-[0.16em] text-gold">
                Arc {["I", "II", "III"][(entry.arc ?? 1) - 1]} ·{" "}
                {phaseTitle((entry.arc ?? 1) as Arc, entry.phase as Phase)}
              </p>
              <h2 className="mt-1 font-serif text-2xl text-ivory">{entry.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{entry.body}</p>
            </li>
          ))}
        </ol>
      )}
    </ScreenFrame>
  );
}
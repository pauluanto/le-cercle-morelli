import { Portrait, ScreenFrame, StickyDock } from "@/components/game/chrome";
import { Button } from "@/components/ui/button";
import { CHARACTERS, INITIAL_STANDING, SECRETS, VOTES } from "@/lib/game/data";
import { getEnding } from "@/lib/game/engine";
import { useGameStore } from "@/lib/game/store";
import { npcsOf } from "@/lib/game/types";

export function FinaleScreen() {
  const influence = useGameStore((s) => s.influence);
  const standing = useGameStore((s) => s.npcStanding);
  const secretsUnlocked = useGameStore((s) => s.secretsUnlocked);
  const flags = useGameStore((s) => s.flags);
  const playerId = useGameStore((s) => s.playerId);
  const votes = useGameStore((s) => s.votes);
  const ending = getEnding({ influence, flags, arc: 3, playerId });
  const newGame = useGameStore((s) => s.newGame);
  const go = useGameStore((s) => s.go);
  const you = CHARACTERS[playerId];
  const ranking = npcsOf(playerId)
    .map((id) => ({
      id,
      value: standing[id] ?? 0,
      delta: (standing[id] ?? 0) - (INITIAL_STANDING[id] ?? 0),
    }))
    .sort((a, b) => b.value - a.value);

  const revelations = SECRETS.filter((s) => secretsUnlocked.includes(s.id)).slice(-4);
  const recap = Object.keys(VOTES)
    .sort()
    .map((id) => {
      const def = VOTES[id];
      const rec = votes[id];
      const label =
        rec?.result === "a"
          ? def.optionA
          : rec?.result === "b"
            ? def.optionB
            : rec?.result === "c"
              ? (def.optionC ?? "Troisième voie")
              : rec?.result === "tie"
                ? "Partage"
                : "—";
      return { id, title: def.title, label };
    });

  return (
    <ScreenFrame nav={false}>
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold">Campagne close · {you.role}</p>
      <div className="mt-4">
        <Portrait id={playerId} size="xl" />
      </div>
      <h1 className="mt-4 font-serif text-4xl font-medium leading-tight">{ending.title}</h1>
      <p className="mt-2 text-sm text-muted">{ending.kicker}</p>

      <div className="mt-8 rounded-xl bg-panel p-5 hairline">
        <p className="text-[0.65rem] uppercase tracking-[0.18em] text-gold">Votre influence</p>
        <div className="mt-2 flex items-baseline justify-between">
          <p className="font-serif text-5xl tabular-nums leading-none text-ivory">{influence}</p>
          <p className="text-sm text-muted">{you.name}</p>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-raised">
          <div className="h-full rounded-full bg-gold" style={{ width: `${influence}%` }} />
        </div>
      </div>

      <p className="mt-6 text-[0.95rem] leading-relaxed text-muted">{ending.body}</p>

      <h2 className="mt-10 font-serif text-2xl text-ivory">Qui a gagné</h2>
      <ul className="mt-4 space-y-2">
        <li className="flex min-h-12 items-center gap-3 rounded-md bg-raised px-3 hairline">
          <Portrait id={playerId} size="sm" />
          <span className="flex-1 font-serif text-lg">{you.name}</span>
          <span className="tabular-nums text-gold">{influence}</span>
        </li>
        {ranking.map((row) => (
          <li key={row.id} className="flex min-h-12 items-center gap-3 rounded-md bg-panel px-3 hairline-ivory">
            <Portrait id={row.id} size="sm" />
            <span className="flex-1 font-serif text-lg">{CHARACTERS[row.id].name}</span>
            <span className="text-xs tabular-nums text-subtle">
              {row.delta > 0 ? `+${row.delta}` : row.delta}
            </span>
            <span className="w-8 text-right tabular-nums text-ivory">{row.value}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 font-serif text-2xl text-ivory">Les neuf votes</h2>
      <ul className="mt-4 space-y-2">
        {recap.map((row) => (
          <li key={row.id} className="flex items-baseline justify-between gap-3 rounded-md bg-raised px-3 py-3 hairline-ivory">
            <span className="font-serif text-lg text-ivory">{row.title}</span>
            <span className="text-right text-xs text-gold">{row.label}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 font-serif text-2xl text-ivory">Révélations</h2>
      <ul className="mt-4 space-y-3">
        {revelations.map((secret) => (
          <li key={secret.id} className="rounded-xl bg-raised p-4 hairline-ivory">
            <p className="font-serif text-lg text-ivory">{secret.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{secret.body}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col gap-3">
        <Button size="full" variant="ghost" onClick={() => go("journal")}>
          Relire le journal
        </Button>
      </div>
      <StickyDock nav={false}>
        <Button size="full" onClick={newGame}>
          Rejouer · autre visage
        </Button>
      </StickyDock>
    </ScreenFrame>
  );
}
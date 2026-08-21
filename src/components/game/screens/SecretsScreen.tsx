import { ScreenFrame, TopMeta, HowTo } from "@/components/game/chrome";
import { CHARACTERS, SECRETS } from "@/lib/game/data";
import { useGameStore } from "@/lib/game/store";

export function SecretsScreen() {
  const unlocked = useGameStore((s) => s.secretsUnlocked);
  const playerId = useGameStore((s) => s.playerId);
  const have = new Set(unlocked);
  const visible = SECRETS.filter((s) => have.has(s.id));
  const hidden = SECRETS.length - visible.length;
  const you = CHARACTERS[playerId];

  return (
    <ScreenFrame>
      <TopMeta title="Infos secrètes" kicker="Dossier privé" />
      <HowTo>
        Ce dossier est le vôtre. Les indices s'ouvrent selon vos accusations, vos votes, vos lectures. Personne d'autre ne les voit.
      </HowTo>

      <article className="mb-4 rounded-xl bg-panel p-5 hairline">
        <p className="text-[0.65rem] uppercase tracking-[0.18em] text-gold">Objectif · {you.role}</p>
        <p className="mt-2 font-serif text-2xl leading-snug text-ivory">{you.objective}</p>
      </article>

      <ul className="space-y-3">
        {visible.map((secret) => (
          <li key={secret.id} className="rounded-xl bg-raised p-4 hairline-ivory">
            <p className="font-serif text-lg text-ivory">{secret.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{secret.body}</p>
          </li>
        ))}
      </ul>

      {hidden > 0 ? (
        <p className="mt-6 text-center text-xs text-subtle">
          {hidden} indice{hidden > 1 ? "s" : ""} encore scellé{hidden > 1 ? "s" : ""} — agissez à la Table.
        </p>
      ) : (
        <p className="mt-6 text-center text-xs text-subtle">Le dossier est complet. Reste à s'en servir.</p>
      )}
    </ScreenFrame>
  );
}
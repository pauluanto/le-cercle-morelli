import { ArrowLeft } from "lucide-react";
import { Portrait, ScreenFrame, TopMeta, HowTo } from "@/components/game/chrome";
import { Button } from "@/components/ui/button";
import { CHARACTERS, POST_OPTIONS } from "@/lib/game/data";
import { playerLine } from "@/lib/game/voices";
import { useGameStore, targetableNpcs } from "@/lib/game/store";
import { EXTRA_ACTION_COST, type ActionIntent, type NpcId } from "@/lib/game/types";
import { cn } from "@/lib/utils";

export function ActionScreen() {
  const intent = useGameStore((s) => s.actionIntent);
  const setActionIntent = useGameStore((s) => s.setActionIntent);
  const go = useGameStore((s) => s.go);
  const phase = useGameStore((s) => s.phase);
  const actionsLeft = useGameStore((s) => s.actionsLeft);
  const powerUses = useGameStore((s) => s.powerUses);
  const playerId = useGameStore((s) => s.playerId);
  const influence = useGameStore((s) => s.influence);
  const bought = useGameStore((s) => s.boughtActionThisPhase);
  const buyAction = useGameStore((s) => s.buyAction);
  const you = CHARACTERS[playerId];

  if (intent !== "menu") {
    return (
      <ScreenFrame>
        <button
          type="button"
          onClick={() => setActionIntent("menu")}
          className="mb-4 flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ivory"
        >
          <ArrowLeft className="size-4" strokeWidth={1.5} />
          Toutes les actions
        </button>
        {intent === "post" ? <PostPicker /> : <TargetPicker intent={intent} />}
      </ScreenFrame>
    );
  }

  const items: { id: ActionIntent; title: string; hint: string; locked?: string }[] = [
    {
      id: "post",
      title: "Poster un message",
      hint: "Une déclaration publique, choisie avec soin.",
    },
    {
      id: "accuse",
      title: "Accuser",
      hint: "Désigner un visage. La Table n'oublie pas.",
    },
    {
      id: "protect",
      title: "Protéger",
      hint: "Couvrir un nom — et vous lier à lui.",
    },
    {
      id: "ally",
      title: "S'allier",
      hint: "Pour ce vote, cette voix copiera la vôtre.",
    },
    {
      id: "power",
      title: you.power,
      hint: "Forcer un membre à prendre position.",
      locked: powerUses <= 0 ? "Pouvoir déjà exercé" : undefined,
    },
  ];

  return (
    <ScreenFrame>
      <TopMeta title="Actions" kicker={phase < 4 ? `${actionsLeft} restante${actionsLeft > 1 ? "s" : ""}` : "Séance close"} />
      <HowTo>
        Deux actions par phase — plus une si vous payez {EXTRA_ACTION_COST} d'influence. Poster, accuser, protéger, allier (cette voix votera comme vous), ou votre pouvoir (une fois par arc).
      </HowTo>
      <ul className="space-y-3">
        {items.map((item) => {
          const disabled = phase === 4 || actionsLeft <= 0 || Boolean(item.locked);
          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => setActionIntent(item.id)}
                className={cn(
                  "w-full rounded-xl bg-panel p-4 text-left hairline-ivory transition-colors duration-150 hover:bg-raised disabled:opacity-40",
                )}
              >
                <p className="font-serif text-xl text-ivory">{item.title}</p>
                <p className="mt-1 text-sm text-muted">{item.locked ?? item.hint}</p>
              </button>
            </li>
          );
        })}
      </ul>
      {phase < 4 && !bought ? (
        <button
          type="button"
          disabled={influence < EXTRA_ACTION_COST}
          onClick={() => buyAction()}
          className="mt-4 w-full rounded-xl bg-raised p-4 text-left hairline-ivory disabled:opacity-40"
        >
          <p className="font-serif text-xl text-ivory">Acheter une 3e action</p>
          <p className="mt-1 text-sm text-gold">
            {influence < EXTRA_ACTION_COST
              ? `Il faut ${EXTRA_ACTION_COST} d'influence (${influence} maintenant).`
              : `−${EXTRA_ACTION_COST} influence. Une intervention de plus.`}
          </p>
        </button>
      ) : null}
      <div className="mt-8">
        <Button size="full" variant="ghost" onClick={() => go("table")}>
          Retour à la Table
        </Button>
      </div>
    </ScreenFrame>
  );
}

function PostPicker() {
  const phase = useGameStore((s) => s.phase);
  const arc = useGameStore((s) => s.arc);
  const playerId = useGameStore((s) => s.playerId);
  const postMessage = useGameStore((s) => s.postMessage);
  const options = POST_OPTIONS.filter((p) => p.phase === phase && (p.arc ?? 1) === arc);

  return (
    <div>
      <TopMeta title="Poster" kicker="Choisissez vos mots" />
      <ul className="space-y-3">
        {options.map((option) => (
          <li key={option.id}>
            <button
              type="button"
              onClick={() => postMessage(option.id)}
              className="w-full rounded-xl bg-panel p-4 text-left hairline-ivory transition-colors duration-150 hover:bg-raised"
            >
              <p className="font-serif text-lg text-ivory">{option.label}</p>
              <p className="mt-1 text-xs text-gold">{option.hint}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{playerLine(playerId, option)}</p>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TargetPicker({ intent }: { intent: Exclude<ActionIntent, "menu" | "post"> }) {
  const state = useGameStore();
  const accuse = useGameStore((s) => s.accuse);
  const protect = useGameStore((s) => s.protect);
  const usePower = useGameStore((s) => s.usePower);
  const ally = useGameStore((s) => s.ally);
  const targets = targetableNpcs(state);
  const you = CHARACTERS[state.playerId];

  const title =
    intent === "accuse"
      ? "Accuser"
      : intent === "protect"
        ? "Protéger"
        : intent === "ally"
          ? "S'allier"
          : you.power;

  const onPick = (id: NpcId) => {
    if (intent === "accuse") accuse(id);
    else if (intent === "protect") protect(id);
    else if (intent === "ally") ally(id);
    else usePower(id);
  };

  return (
    <div>
      <TopMeta title={title} kicker="Choisissez une cible" />
      <ul className="space-y-2">
        {targets.map((id) => {
          const ch = CHARACTERS[id];
          const protectedNow = state.protectedThisPhase.includes(id);
          const accusedNow = state.accusedThisPhase.includes(id);
          const alliedNow = state.alliedThisPhase.includes(id);
          const blocked =
            (intent === "accuse" && (protectedNow || accusedNow)) ||
            (intent === "protect" && protectedNow) ||
            (intent === "ally" && alliedNow);
          return (
            <li key={id}>
              <button
                type="button"
                disabled={blocked}
                onClick={() => onPick(id)}
                className="flex min-h-16 w-full items-center gap-3 rounded-xl bg-panel px-3 py-3 text-left hairline-ivory transition-colors duration-150 hover:bg-raised disabled:opacity-40"
              >
                <Portrait id={id} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-lg leading-none text-ivory">{ch.name}</p>
                  <p className="mt-1 text-xs text-muted">{ch.role}</p>
                </div>
                {blocked ? (
                  <span className="text-[0.65rem] uppercase tracking-[0.12em] text-subtle">
                    {intent === "ally" && alliedNow
                      ? "Déjà allié"
                      : protectedNow && intent === "accuse"
                        ? "Protégé"
                        : "Déjà visé"}
                  </span>
                ) : (
                  <span className="text-[0.65rem] uppercase tracking-[0.12em] text-gold">Choisir</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

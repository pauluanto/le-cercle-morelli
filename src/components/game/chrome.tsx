import type { ReactNode } from "react";
import {
  BookOpen,
  Eye,
  Landmark,
  Lock,
  Scale,
} from "lucide-react";
import { CHARACTERS } from "@/lib/game/data";
import { useGameStore } from "@/lib/game/store";
import type { CharacterDef } from "@/lib/game/data";
import type { CharacterId, ScreenId } from "@/lib/game/types";
import { cn } from "@/lib/utils";

export function Emblem({ className, size = 88 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 88 88"
      fill="none"
      className={cn("text-gold", className)}
      aria-hidden="true"
    >
      <circle cx="44" cy="44" r="41" stroke="currentColor" strokeWidth="0.75" opacity="0.55" />
      <circle cx="44" cy="44" r="32" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="44" cy="44" r="6" fill="currentColor" opacity="0.9" />
    </svg>
  );
}

function Mark({ mark }: { mark: CharacterDef["mark"] }) {
  const common = "text-gold";
  if (mark === "heir") {
    return (
      <svg viewBox="0 0 24 24" className={cn("size-5", common)} aria-hidden>
        <circle cx="12" cy="12" r="6" fill="currentColor" />
      </svg>
    );
  }
  if (mark === "square") {
    return (
      <svg viewBox="0 0 24 24" className={cn("size-5", common)} aria-hidden>
        <rect x="7" y="7" width="10" height="10" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
    );
  }
  if (mark === "diamond") {
    return (
      <svg viewBox="0 0 24 24" className={cn("size-5", common)} aria-hidden>
        <path d="M12 5.5 L18.5 12 L12 18.5 L5.5 12 Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
    );
  }
  if (mark === "ring") {
    return (
      <svg viewBox="0 0 24 24" className={cn("size-5", common)} aria-hidden>
        <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
    );
  }
  if (mark === "triangle") {
    return (
      <svg viewBox="0 0 24 24" className={cn("size-5", common)} aria-hidden>
        <path d="M12 6.5 L18.5 17.5 H5.5 Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
    );
  }
  if (mark === "bar") {
    return (
      <svg viewBox="0 0 24 24" className={cn("size-5", common)} aria-hidden>
        <rect x="11" y="6" width="2" height="12" fill="currentColor" />
      </svg>
    );
  }
  if (mark === "dots") {
    return (
      <svg viewBox="0 0 24 24" className={cn("size-5", common)} aria-hidden>
        <circle cx="8" cy="12" r="1.6" fill="currentColor" />
        <circle cx="16" cy="12" r="1.6" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={cn("size-5", common)} aria-hidden>
      <rect x="6.5" y="6.5" width="11" height="11" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <rect x="9.5" y="9.5" width="5" height="5" stroke="currentColor" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

export function Portrait({
  id,
  size = "md",
}: {
  id: CharacterId | "system";
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const dim =
    size === "sm" ? "size-10" : size === "lg" ? "size-16" : size === "xl" ? "size-24" : "size-12";
  if (id === "system") {
    return (
      <div
        className={cn(
          dim,
          "flex items-center justify-center rounded-full text-gold",
        )}
        style={{ boxShadow: "0 0 0 1px color-mix(in oklab, var(--color-gold) 40%, transparent)" }}
      >
        <Scale className="size-4" strokeWidth={1.5} />
      </div>
    );
  }
  const playerId = useGameStore((s) => s.playerId);
  return (
    <div
      className={cn(
        dim,
        "overflow-hidden rounded-full bg-raised",
        id === playerId ? "hairline" : "hairline-ivory",
      )}
      aria-hidden
    >
      <img
        src={`/portraits/${id}.jpg?v=4`}
        alt=""
        className="size-full object-cover object-[center_20%]"
      />
    </div>
  );
}

export function HowTo({ children }: { children: ReactNode }) {
  return (
    <div className="mb-5 rounded-xl bg-panel px-4 py-3.5 hairline">
      <p className="mb-1.5 text-[0.65rem] uppercase tracking-[0.2em] text-gold">À faire</p>
      <p className="text-sm leading-relaxed text-ivory">{children}</p>
    </div>
  );
}

export function MissionBar() {
  const playerId = useGameStore((s) => s.playerId);
  const you = CHARACTERS[playerId];
  return (
    <div className="mb-4 flex items-center gap-3 rounded-xl bg-raised px-3 py-2.5 hairline">
      <Portrait id={playerId} size="sm" />
      <div className="min-w-0">
        <p className="font-serif text-lg leading-none text-ivory">Vous : {you.name}</p>
        <p className="mt-1 truncate text-xs text-gold">Gagner = {you.objective}</p>
      </div>
    </div>
  );
}

export function InfluenceBar({ compact = false }: { compact?: boolean }) {
  const influence = useGameStore((s) => s.influence);
  return (
    <div className={cn("w-full", compact ? "" : "space-y-2")}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[0.7rem] uppercase tracking-[0.18em] text-muted">Influence</span>
        <span className="font-serif text-xl tabular-nums text-ivory leading-none">{influence}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-raised">
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: `${influence}%` }}
        />
      </div>
      {compact ? null : (
        <p className="text-[0.7rem] leading-relaxed text-subtle">
          0 ignoré · 50 écouté · 100 la Table est à vous
        </p>
      )}
    </div>
  );
}

export function ScreenFrame({
  children,
  nav = true,
  className,
}: {
  children: ReactNode;
  nav?: boolean;
  className?: string;
}) {
  return (
    <div className="relative min-h-dvh bg-canvas text-ivory">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 45% at 50% -8%, color-mix(in oklab, var(--color-gold) 7%, transparent), transparent 70%)",
        }}
      />
      <div
        className={cn(
          "relative mx-auto flex min-h-dvh w-full max-w-lg flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))]",
          nav
            ? "pb-[calc(12.5rem+env(safe-area-inset-bottom))]"
            : "pb-[calc(8rem+env(safe-area-inset-bottom))]",
          className,
        )}
      >
        {children}
      </div>
      {nav ? <BottomNav /> : null}
    </div>
  );
}

export function StickyDock({
  children,
  nav = true,
}: {
  children: ReactNode;
  nav?: boolean;
}) {
  return (
    <div
      className="fixed inset-x-0 z-30"
      style={{
        bottom: nav
          ? "calc(3.5rem + 4.5rem + env(safe-area-inset-bottom))"
          : "calc(4.5rem + env(safe-area-inset-bottom))",
      }}
    >
      <div className="mx-auto max-w-lg border-t border-border bg-canvas/95 px-5 py-3 backdrop-blur-md">
        {children}
      </div>
    </div>
  );
}

const NAV: { id: ScreenId; label: string; icon: typeof Landmark }[] = [
  { id: "table", label: "Messages", icon: Landmark },
  { id: "hub", label: "Moi", icon: Scale },
  { id: "journal", label: "Histoire", icon: BookOpen },
  { id: "secrets", label: "Infos", icon: Lock },
];

export function BottomNav() {
  const screen = useGameStore((s) => s.screen);
  const go = useGameStore((s) => s.go);
  const voteOpen = useGameStore((s) => {
    const id = s.currentVoteId;
    return Boolean(id && s.votes[id] && !s.votes[id].resolved && s.phase < 4);
  });

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-canvas/95 backdrop-blur-md"
      style={{ paddingBottom: "calc(4.5rem + env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto grid max-w-lg grid-cols-4">
        {NAV.map((item) => {
          const active = screen === item.id || (item.id === "table" && screen === "vote");
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className={cn(
                "relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.65rem] uppercase tracking-[0.14em] transition-colors duration-150",
                active ? "text-gold" : "text-subtle hover:text-ivory",
              )}
            >
              <Icon className="size-4" strokeWidth={1.5} />
              {item.label}
              {item.id === "table" && voteOpen ? (
                <span className="absolute top-2 right-[calc(50%-1.4rem)] size-1.5 rounded-full bg-gold" />
              ) : null}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function TopMeta({ title, kicker }: { title: string; kicker?: string }) {
  const influence = useGameStore((s) => s.influence);
  return (
    <header className="mb-6 flex items-start justify-between gap-4">
      <div>
        {kicker ? (
          <p className="mb-1 text-[0.65rem] uppercase tracking-[0.22em] text-gold">{kicker}</p>
        ) : null}
        <h1 className="font-serif text-3xl font-medium leading-tight text-ivory">{title}</h1>
      </div>
      <div className="flex items-center gap-2 pt-1 text-muted">
        <Eye className="size-3.5 text-gold" strokeWidth={1.5} />
        <span className="font-serif text-lg tabular-nums text-ivory">{influence}</span>
      </div>
    </header>
  );
}

export function KindLabel({ kind }: { kind: string }) {
  const map: Record<string, string> = {
    system: "Séance",
    message: "Déclaration",
    position: "Position",
    reaction: "Réaction",
  };
  return (
    <span className="text-[0.62rem] uppercase tracking-[0.16em] text-gold-dim">{map[kind] ?? kind}</span>
  );
}

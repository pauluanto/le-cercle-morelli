import { Gavel, MessageSquare } from "lucide-react";
import { KindLabel, HowTo, Portrait, ScreenFrame, StickyDock, TopMeta } from "@/components/game/chrome";
import { situation } from "@/lib/game/briefing";
import { Button } from "@/components/ui/button";
import { CHARACTERS } from "@/lib/game/data";
import { phaseTitle } from "@/lib/game/campaign";
import { isCampaignOver, voteIdForPhase } from "@/lib/game/engine";
import { useGameStore } from "@/lib/game/store";
import type { Post } from "@/lib/game/types";
import { cn } from "@/lib/utils";

export function TableScreen() {
  const posts = useGameStore((s) => s.posts);
  const arc = useGameStore((s) => s.arc);
  const phase = useGameStore((s) => s.phase);
  const actionsLeft = useGameStore((s) => s.actionsLeft);
  const setActionIntent = useGameStore((s) => s.setActionIntent);
  const openVote = useGameStore((s) => s.openVote);
  const go = useGameStore((s) => s.go);
  const votes = useGameStore((s) => s.votes);
  const voteId = voteIdForPhase(arc, phase);
  const vote = voteId ? votes[voteId] : null;
  const votePending = phase < 4 && (!vote || !vote.resolved);
  const feed = [...posts]
    .filter((p) => (p.arc ?? 1) === arc)
    .sort((a, b) => b.order - a.order);
  const campaignDone = isCampaignOver({ arc, phase });
  const sit = situation(arc, phase);

  return (
    <ScreenFrame>
      <TopMeta title="Les messages" kicker={phaseTitle(arc, phase)} />

      <HowTo>
        {actionsLeft > 0 && phase < 4
          ? `Maintenant : lisez, puis tapez AGIR en bas à gauche (encore ${actionsLeft}). Ensuite VOTER, à droite.`
          : phase < 4
            ? "Vous avez assez parlé. Tapez VOTER en bas à droite. Choisissez une option."
            : "Cette séance est finie. Ouvrez le bilan."}
      </HowTo>
      {phase < 4 ? (
        <p className="mb-4 text-sm leading-relaxed text-muted">{sit.what}</p>
      ) : null}

      <ol className="flex flex-col gap-3">
        {feed.map((post, i) => (
          <li key={post.id} className="anim-rise" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
            <FeedPost post={post} />
          </li>
        ))}
      </ol>

      {phase < 4 ? (
        <StickyDock>
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="full"
              variant="outline"
              disabled={actionsLeft <= 0}
              onClick={() => setActionIntent("menu")}
            >
              <MessageSquare className="size-4" strokeWidth={1.5} />
              Agir
            </Button>
            {votePending ? (
              <Button size="full" variant="gold" onClick={openVote}>
                <Gavel className="size-4" strokeWidth={1.5} />
                Voter
              </Button>
            ) : (
              <Button size="full" variant="outline" onClick={() => go("hub")}>
                Cercle
              </Button>
            )}
          </div>
        </StickyDock>
      ) : (
        <StickyDock>
          <Button size="full" onClick={() => go(campaignDone ? "finale" : "interlude")}>
            {campaignDone ? "Voir le bilan final" : "Clore l'arc"}
          </Button>
        </StickyDock>
      )}
    </ScreenFrame>
  );
}

function FeedPost({ post }: { post: Post }) {
  if (post.kind === "system" || post.authorId === "system") {
    return (
      <div className="px-3 py-4 text-center">
        <p className="text-[0.65rem] uppercase tracking-[0.18em] text-gold">Séance</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">{post.text}</p>
      </div>
    );
  }
  const author = CHARACTERS[post.authorId];
  const playerId = useGameStore((s) => s.playerId);
  const isYou = post.authorId === playerId;
  return (
    <article
      className={cn(
        "rounded-xl bg-panel p-4",
        isYou ? "hairline" : "hairline-ivory",
      )}
    >
      <div className="flex items-start gap-3">
        <Portrait id={post.authorId} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate font-serif text-lg leading-none text-ivory">{author.name}</p>
            <KindLabel kind={post.kind} />
          </div>
          <p className="mt-1 text-[0.7rem] uppercase tracking-[0.14em] text-subtle">{author.role}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">{post.text}</p>
        </div>
      </div>
    </article>
  );
}

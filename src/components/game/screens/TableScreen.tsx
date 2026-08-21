import { Gavel, MessageSquare } from "lucide-react";
import { HowTo, MissionBar, Portrait, ScreenFrame, StickyDock, TopMeta } from "@/components/game/chrome";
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
    .sort((a, b) => a.order - b.order);
  const campaignDone = isCampaignOver({ arc, phase });
  const sit = situation(arc, phase);

  return (
    <ScreenFrame>
      <TopMeta title="La conversation" kicker={phaseTitle(arc, phase)} />
      <MissionBar />
      <HowTo>
        {actionsLeft > 0 && phase < 4
          ? "Lisez comme des SMS. Puis le bouton or : VOTER. Parler n'est pas obligatoire."
          : phase < 4
            ? "Tapez VOTER. Choisissez une option. C'est tout."
            : "Séance finie."}
      </HowTo>
      {phase < 4 ? <p className="mb-4 text-sm text-muted">{sit.what}</p> : null}

      <ol className="flex flex-col gap-3">
        {feed.map((post, i) => (
          <li key={post.id} className="anim-rise" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
            <FeedPost post={post} />
          </li>
        ))}
      </ol>

      {phase < 4 ? (
        <StickyDock>
          <div className="flex flex-col gap-2">
            {votePending ? (
              <Button size="full" variant="gold" onClick={openVote}>
                <Gavel className="size-4" strokeWidth={1.5} />
                Voter maintenant
              </Button>
            ) : null}
            <Button
              size="full"
              variant={votePending ? "outline" : "gold"}
              disabled={actionsLeft <= 0}
              onClick={() => setActionIntent("menu")}
            >
              <MessageSquare className="size-4" strokeWidth={1.5} />
              Parler (optionnel)
            </Button>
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
      <div className="px-2 py-3 text-center">
        <p className="text-sm leading-relaxed text-gold">{post.text}</p>
      </div>
    );
  }
  const author = CHARACTERS[post.authorId];
  const playerId = useGameStore((s) => s.playerId);
  const isYou = post.authorId === playerId;
  return (
    <article className={cn("flex gap-2", isYou ? "flex-row-reverse" : "flex-row")}>
      <Portrait id={post.authorId} size="sm" />
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-3.5 py-2.5",
          isYou ? "bg-panel hairline" : "bg-raised hairline-ivory",
        )}
      >
        <p className={cn("text-[0.7rem] font-medium", isYou ? "text-gold" : "text-muted")}>
          {isYou ? "Vous" : author.name}
        </p>
        <p className="mt-1 text-[0.95rem] leading-snug text-ivory">{post.text}</p>
      </div>
    </article>
  );
}

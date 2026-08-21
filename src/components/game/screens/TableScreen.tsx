import { HowTo, MissionBar, Portrait, ScreenFrame, StickyDock, TopMeta } from "@/components/game/chrome";
import { Button } from "@/components/ui/button";
import { CHARACTERS, VOTES } from "@/lib/game/data";
import { isCampaignOver, tallyVote, voteIdForPhase } from "@/lib/game/engine";
import { useGameStore } from "@/lib/game/store";
import type { Post, VoteChoice } from "@/lib/game/types";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

export function TableScreen() {
  const posts = useGameStore((s) => s.posts);
  const arc = useGameStore((s) => s.arc);
  const phase = useGameStore((s) => s.phase);
  const votes = useGameStore((s) => s.votes);
  const openVote = useGameStore((s) => s.openVote);
  const castVote = useGameStore((s) => s.castVote);
  const continueAfterVote = useGameStore((s) => s.continueAfterVote);
  const go = useGameStore((s) => s.go);
  const setActionIntent = useGameStore((s) => s.setActionIntent);
  const actionsLeft = useGameStore((s) => s.actionsLeft);

  const voteId = voteIdForPhase(arc, phase);
  const vote = voteId ? votes[voteId] : null;
  const def = voteId ? VOTES[voteId] : null;
  const campaignDone = isCampaignOver({ arc, phase });

  useEffect(() => {
    if (phase < 4 && voteId && !vote) openVote();
  }, [phase, voteId, vote, openVote]);

  const feed = [...posts]
    .filter((p) => (p.arc ?? 1) === arc)
    .sort((a, b) => a.order - b.order)
    .slice(-6);

  if (phase === 4) {
    return (
      <ScreenFrame>
        <MissionBar />
        <h1 className="font-serif text-4xl leading-tight">Séance terminée</h1>
        <p className="mt-3 text-lg text-ivory">Le vote est clos. Voyez qui a gagné.</p>
        <StickyDock>
          <Button size="full" onClick={() => go(campaignDone ? "finale" : "interlude")}>
            {campaignDone ? "Voir qui a gagné" : "Suite"}
          </Button>
        </StickyDock>
      </ScreenFrame>
    );
  }

  if (vote?.resolved && def) {
    const counts = tallyVote(vote);
    const label =
      vote.result === "tie"
        ? "Égalité"
        : vote.result === "a"
          ? def.optionA
          : vote.result === "c"
            ? (def.optionC ?? "")
            : def.optionB;
    return (
      <ScreenFrame>
        <MissionBar />
        <p className="text-sm uppercase tracking-[0.2em] text-gold">Résultat</p>
        <h1 className="mt-2 font-serif text-4xl leading-tight text-ivory">{label}</h1>
        <p className="mt-4 text-lg text-ivory">
          {def.optionA} : {counts.a}
          <br />
          {def.optionB} : {counts.b}
          {def.optionC ? (
            <>
              <br />
              {def.optionC} : {counts.c}
            </>
          ) : null}
        </p>
        <StickyDock>
          <Button size="full" onClick={continueAfterVote}>
            Continuer
          </Button>
        </StickyDock>
      </ScreenFrame>
    );
  }

  return (
    <ScreenFrame>
      <MissionBar />
      <HowTo>Lisez la question. Touchez UNE réponse. C'est le jeu.</HowTo>

      {def ? (
        <article className="rounded-2xl bg-panel p-5 hairline">
          <p className="text-sm uppercase tracking-[0.18em] text-gold">Question</p>
          <h1 className="mt-2 font-serif text-[2rem] leading-tight text-ivory">{def.title}</h1>
          <p className="mt-3 text-lg leading-snug text-ivory">{def.proposal}</p>
        </article>
      ) : (
        <TopMeta title="La conversation" kicker="" />
      )}

      <div className="mt-5 space-y-2">
        {def && vote && !vote.resolved ? (
          <>
            <Choice onClick={() => castVote("a")}>{def.optionA}</Choice>
            <Choice onClick={() => castVote("b")} gold>
              {def.optionB}
            </Choice>
            {def.optionC ? <Choice onClick={() => castVote("c")}>{def.optionC}</Choice> : null}
          </>
        ) : null}
      </div>

      <p className="mt-8 text-sm uppercase tracking-[0.18em] text-gold">Ce que dit la famille</p>
      <ol className="mt-3 flex flex-col gap-2">
        {feed.map((post) => (
          <li key={post.id}>
            <FeedPost post={post} />
          </li>
        ))}
      </ol>

      {actionsLeft > 0 ? (
        <button
          type="button"
          onClick={() => setActionIntent("menu")}
          className="mt-6 min-h-12 w-full text-center text-sm text-gold"
        >
          Parler avant de voter (optionnel)
        </button>
      ) : null}
    </ScreenFrame>
  );
}

function Choice({
  children,
  onClick,
  gold,
}: {
  children: string;
  onClick: () => void;
  gold?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "min-h-16 w-full rounded-2xl px-5 py-4 text-left font-serif text-2xl leading-tight text-ivory",
        gold ? "bg-gold/15 hairline" : "bg-raised hairline-ivory",
      )}
    >
      {children}
    </button>
  );
}

function FeedPost({ post }: { post: Post }) {
  if (post.kind === "system" || post.authorId === "system") {
    return <p className="px-1 py-2 text-center text-sm text-gold">{post.text}</p>;
  }
  const author = CHARACTERS[post.authorId];
  const playerId = useGameStore((s) => s.playerId);
  const isYou = post.authorId === playerId;
  return (
    <article className={cn("flex gap-2", isYou ? "flex-row-reverse" : "flex-row")}>
      <Portrait id={post.authorId} size="sm" />
      <div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2.5", isYou ? "bg-panel hairline" : "bg-raised")}>
        <p className="text-sm text-gold">{isYou ? "Vous" : author.name}</p>
        <p className="mt-0.5 text-base leading-snug text-ivory">{post.text}</p>
      </div>
    </article>
  );
}

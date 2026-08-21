import { ARCS } from "./campaign";
import type { Arc, CharacterId, Phase } from "./types";

/** Ce que tout le monde doit comprendre avant de jouer. */
export const STORY = {
  fact: "En 1998, la maison allait sombrer. Paul a promis au Mazoyeur — un créancier, pas un Morelli — une terre et une voix au Cercle. La dette n'a jamais été payée.",
  tonight: "Ce soir, le Mazoyeur revient. Trois séances. Neuf votes. Vous êtes un membre. Les autres jouent contre vous, ou avec vous — chacun pour soi.",
  loop: "Chaque phase : lisez la Table, parlez deux fois, votez. L'influence (0 à 100) est votre poids. À la fin, le Cercle dit si vous avez gagné — selon VOTRE objectif, pas celui de PA.",
};

export const STRATEGY: Record<
  CharacterId,
  { play: string; allies: string; threats: string }
> = {
  pa: {
    play: "Parlez comme le successeur. Faites lire les papiers. Au dernier vote, poussez votre nom. Victoire = vous êtes maître, ou plus influent que Paul.",
    allies: "Marie-Noël (les papiers), NanÔ (l'honneur), parfois Jannie.",
    threats: "Paul ne lâchera pas le titre. Sébastien veut votre place. Le Mazoyeur n'aide que si on le paie.",
  },
  paul: {
    play: "Niez le scandale. Gardez le titre. Un héritier trop fort, c'est votre chute. Victoire = vous restez Garant, PA n'est pas seul maître.",
    allies: "NanÔ, Jannie. Tiffany si les comptes vous arrangent.",
    threats: "PA veut votre chaise. Le Mazoyeur brandit 1998. Sébastien a aussi signé — il peut vous brûler.",
  },
  nano: {
    play: "Une seule Table. Pas deux camps. L'honneur avant les couronnes. Victoire = la famille n'est pas coupée.",
    allies: "Jannie, Marie-Noël, PA s'il reste juste.",
    threats: "Sébastien et Tiffany poussent à casser. Un roi sourd vaut deux tables.",
  },
  tiffany: {
    play: "Tout se chiffre. Un siège se gagne en concluant : le créancier assis, une terre cédée, un conseil où vous comptez. Victoire = une place durable, pas un sermon.",
    allies: "Le Mazoyeur, parfois Sébastien. Marie-Noël pour les pièces.",
    threats: "NanÔ et Paul parlent d'honneur. L'honneur ne vous donne pas de chaise.",
  },
  sebastien: {
    play: "Empêchez PA d'être seul maître. Votre signature de 1998 est une arme : lisez-la ou gardez-la. Victoire = PA n'emporte pas la salle, un conseil vous porte.",
    allies: "Le Mazoyeur, parfois Tiffany. Jannie si elle penche vers vous.",
    threats: "PA et Marie-Noël. Si votre nom est crié trop tôt, on vous brûle avant de vous écouter.",
  },
  marienoel: {
    play: "Faites lire. La dette, le second nom, les archives. Victoire = la vérité est sur la Table, quel que soit le maître.",
    allies: "NanÔ, parfois PA. Votre camp, c'est le papier.",
    threats: "Paul et Jannie veulent sceller. Un dossier fermé, c'est votre défaite.",
  },
  jannie: {
    play: "Restez au centre. Recousez. Si on vous écarte, vous avez perdu. Victoire = les camps passent encore par vous.",
    allies: "NanÔ, Natale, souvent Paul.",
    threats: "Marie-Noël veut tout dire. Sébastien peut vous jeter. Un fil coupé ne se renoue pas.",
  },
  mazoyeur: {
    play: "Faites payer. Siège au Cercle, ou la terre. Victoire = on honore 1998, ou vous avez une chaise.",
    allies: "Tiffany, Sébastien.",
    threats: "Paul nie. NanÔ sermonnera. Une Table qui vous laisse à la porte.",
  },
  natale: {
    play: "On parle de la maison comme si vous n'étiez pas là. Gardez une chaise. Victoire = le Cercle ne se ferme pas sur vous.",
    allies: "Jannie, NanÔ. PA s'il dit votre nom.",
    threats: "Paul range les enfants. Une succession d'adultes sans vous, c'est l'oubli.",
  },
};

export function situation(arc: Arc, phase: Phase): { title: string; what: string; doNow: string } {
  if (phase === 4) {
    return {
      title: "Séance close",
      what: "Le vote est fait. Lisez qui a gagné de l'influence, puis passez à la suite.",
      doNow: "Ouvrez le bilan.",
    };
  }
  const map: Record<string, { title: string; what: string; doNow: string }> = {
    "1-1": {
      title: "Le créancier à la porte",
      what: "Le Mazoyeur a sauvé la maison en 1998. Il veut entrer ce soir pour réclamer sa dette. Le laisser entrer : il vote avec vous. Le laisser dehors : il attaque par la rumeur.",
      doNow: "Lisez la Table. Parlez 2 fois. Votez : le laisser entrer, ou le laisser dehors.",
    },
    "1-2": {
      title: "Qu'est-ce qui est dû ?",
      what: "La lettre de 1998 n'est pas un prêt d'argent. Paul a promis une terre et une voix au Cercle. Honorer : on paie (cher). Renégocier : on offense le créancier, on garde la maison.",
      doNow: "Lisez. Parlez 2 fois. Votez : honorer la promesse, ou renégocier.",
    },
    "1-3": {
      title: "Qui porte la dette ?",
      what: "Quelqu'un doit répondre au Mazoyeur. PA (l'héritier) ou Paul (qui a signé). Celui qu'on nomme portera les conséquences — et demain, la maison.",
      doNow: "Dernier vote de l'arc I. Parlez 2 fois. Choisissez : PA ou Paul.",
    },
    "2-1": {
      title: "Sébastien a aussi signé",
      what: "Marie-Noël a le second paraphe : Sébastien, à 22 ans, a signé avec Paul. Le lire à voix haute : Sébastien est brûlé, la vérité gagne. Le cacher : il garde un levier secret.",
      doNow: "Lisez. Parlez 2 fois. Votez : lire le nom, ou le cacher.",
    },
    "2-2": {
      title: "Jannie savait",
      what: "Jannie a porté des messages entre les camps sans tout dire. La garder : elle recoud encore, mais on accepte le secret. L'écarter : plus de pont, plus de double jeu.",
      doNow: "Parlez 2 fois. Votez : garder Jannie au centre, ou l'écarter.",
    },
    "2-3": {
      title: "Une maison, ou deux ?",
      what: "La famille se fend. Rester un seul Cercle : ennemis à la même table. Couper en deux : guerre ouverte, plus d'unité.",
      doNow: "Ce vote décide l'arc III. Un seul Cercle, ou deux tables.",
    },
    "3-1": {
      title: "On paie, ou on l'assoit",
      what: "Le Mazoyeur ne part pas sans paiement. Un siège au Cercle : il vote pour toujours. La terre promise : on le paie et on le renvoie — si la maison peut encore la céder.",
      doNow: "Parlez 2 fois. Votez : lui donner un siège, ou céder la terre.",
    },
    "3-2": {
      title: "Paul reste-t-il Garant ?",
      what: "Lui retirer le titre : la succession s'ouvre. Le lui laisser : on gouverne encore dans son ombre.",
      doNow: "Parlez 2 fois. Votez : retirer le titre, ou le laisser Garant.",
    },
    "3-3": {
      title: "Qui parle demain ?",
      what: "Dernier vote. PA seul maître : une seule voix. Un conseil restreint : plusieurs têtes, personne n'est roi. C'est ici que se joue la victoire de chacun.",
      doNow: "Parlez 2 fois. Dernier vote : PA seul, ou un conseil.",
    },
  };
  return (
    map[`${arc}-${phase}`] ?? {
      title: ARCS[arc].title,
      what: ARCS[arc].kicker,
      doNow: "Lisez la Table, parlez 2 fois, votez.",
    }
  );
}

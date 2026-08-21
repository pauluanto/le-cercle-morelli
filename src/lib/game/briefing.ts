import { ARCS } from "./campaign";
import type { Arc, CharacterId, Phase } from "./types";

export const STRATEGY: Record<
  CharacterId,
  { play: string; allies: string; threats: string }
> = {
  pa: {
    play: "Parlez en héritier, pas en invité. Exigez les papiers. Au dernier vote, poussez votre nom. L'influence au-dessus de Paul, ou la couronne : c'est la victoire.",
    allies: "Marie-Noël (la vérité), NanÔ (l'honneur), parfois Jannie.",
    threats: "Paul tient encore la Table. Sébastien veut votre place. Le Mazoyeur ne vous aide que si on le paie.",
  },
  paul: {
    play: "Fermez les portes. Étouffez le scandale. Gardez le titre. Un héritier trop fort, c'est votre chute. Votez pour rester Garant.",
    allies: "NanÔ, Jannie. Tiffany si les comptes vous arrangent.",
    threats: "PA veut votre chaise. Le Mazoyeur brandit 1998. Sébastien a signé — il peut vous brûler.",
  },
  nano: {
    play: "Tenez l'unité. Un seul Cercle. Pas deux tables. L'honneur avant les couronnes. Empêchez la scission, même s'il faut payer.",
    allies: "Jannie, souvent PA s'il reste juste, Marie-Noël si la vérité recoud.",
    threats: "Sébastien et Tiffany poussent à casser. Un roi sourd vaut deux tables.",
  },
  tiffany: {
    play: "Chiffrez tout. Un siège durable se gagne en concluant : créancier assis, terre cédée, conseil où vous comptez. Pas de sermons.",
    allies: "Le Mazoyeur (les comptes), parfois Sébastien. Marie-Noël pour les pièces.",
    threats: "NanÔ et Paul parlent d'honneur. L'honneur ne vous donne pas de chaise.",
  },
  sebastien: {
    play: "Écartez l'héritier. Votre paraphe est une arme : lisez-le ou gardez-le. Un conseil vous sert mieux qu'un seul maître nommé PA.",
    allies: "Le Mazoyeur, parfois Tiffany. Jannie si elle recoud vers vous.",
    threats: "PA et Marie-Noël. Si le second nom est crié trop tôt, on vous brûle avant de vous couronner.",
  },
  marienoel: {
    play: "Faites lire. Le second nom, la dette, les archives. Vous gagnez si la vérité est sur la Table, quel que soit le maître.",
    allies: "NanÔ, parfois PA. Personne n'est un camp : le papier l'est.",
    threats: "Paul et Jannie veulent sceller. Un dossier fermé, c'est votre défaite.",
  },
  jannie: {
    play: "Restez au centre. Recousez. Si on vous écarte du secret, vous avez perdu. Les camps doivent encore passer par vous.",
    allies: "NanÔ, Natale, souvent Paul. PA s'il ne vous accuse pas.",
    threats: "Marie-Noël (tout dire) et Sébastien (vous jeter). Un fil coupé ne se renoue pas.",
  },
  mazoyeur: {
    play: "Faites payer. Siège ou terre. L'honneur sans signature ne vous nourrit pas. Une chaise au Cercle, c'est la victoire la plus nette.",
    allies: "Tiffany, Sébastien. Qui a besoin d'un prêt, demain.",
    threats: "Paul qui nie, NanÔ qui sermonnera, une Table qui vous laisse à la porte.",
  },
  natale: {
    play: "Gardez une chaise. Jannie est votre porte. Un Cercle uni vous laisse entrer. Deux tables, ou un roi sourd, vous rangent.",
    allies: "Jannie, NanÔ. PA s'il parle de vous comme d'un nom, pas d'un oubli.",
    threats: "Paul range les enfants. Une succession d'adultes sans vous, c'est l'exil dans la maison.",
  },
};

export function situation(arc: Arc, phase: Phase): { title: string; what: string; doNow: string } {
  if (phase === 4) {
    return {
      title: "Séance close",
      what: "Le vote est fait. Lisez le bilan, puis ouvrez l'arc suivant — ou la fin.",
      doNow: "Consultez le bilan.",
    };
  }
  const map: Record<string, { title: string; what: string; doNow: string }> = {
    "1-1": {
      title: "La convocation",
      what: "Le Mazoyeur frappe. Une dette de 1998 revient. L'admettre, c'est lui donner une voix. L'écarter, c'est lui laisser la rumeur.",
      doNow: "Lisez la Table. Agissez deux fois. Puis votez : le recevoir, ou l'écarter.",
    },
    "1-2": {
      title: "La révélation",
      what: "La lettre n'est pas un prêt. C'est une promesse d'honneur — terre, place, regard. L'honorer coûte. La renégocier offense.",
      doNow: "Lisez ce que chacun dit. Agissez. Votez : honorer, ou renégocier.",
    },
    "1-3": {
      title: "Le partage",
      what: "Le Cercle doit nommer qui portera les conséquences. PA ou Paul. Ce vote penche déjà la succession.",
      doNow: "Dernière phase de l'arc. Deux actions, puis le vote : l'héritier, ou le Garant.",
    },
    "2-1": {
      title: "Le second nom",
      what: "Marie-Noël tient un paraphe effacé : Sébastien a signé en 1998. Le lire le brûle. Le sceller lui laisse un levier.",
      doNow: "Lisez. Agissez. Votez : lire à la Table, ou sceller.",
    },
    "2-2": {
      title: "La tisseuse",
      what: "Jannie savait. Elle a tu les rencontres. L'écarter, c'est perdre celle qui recoud. La garder, c'est accepter le double fil.",
      doNow: "Décidez le sort de Jannie. Deux actions, puis le vote.",
    },
    "2-3": {
      title: "Deux tables",
      what: "La maison ne tient plus d'une voix. Scinder, c'est la guerre. Tenir unie, c'est forcer des ennemis à s'asseoir.",
      doNow: "Votez l'unité ou la fracture. Cela décide l'arc III.",
    },
    "3-1": {
      title: "Le prix",
      what: "Le créancier ne part pas sans paiement. Un siège au Cercle, ou la terre promise.",
      doNow: "Lisez. Agissez. Votez le prix : siège, ou terre.",
    },
    "3-2": {
      title: "Le Garant",
      what: "Paul a trop longtemps porté le titre. Le lui retirer ouvre la succession. Le lui laisser, c'est gouverner dans son ombre.",
      doNow: "Votez le titre de Paul. Dépouiller, ou laisser.",
    },
    "3-3": {
      title: "La couronne",
      what: "Dernier vote. Seul maître, ou conseil restreint. Ici se joue la victoire.",
      doNow: "Deux actions, puis le dernier vote. Trancher selon votre objectif.",
    },
  };
  return (
    map[`${arc}-${phase}`] ?? {
      title: ARCS[arc].title,
      what: ARCS[arc].kicker,
      doNow: "Lisez la Table, agissez deux fois, votez.",
    }
  );
}

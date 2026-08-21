import type { Arc, CharacterId, NpcId, Phase, VoteChoice } from "./types";

export const ARCS: Record<
  Arc,
  { id: Arc; title: string; kicker: string; phases: Record<Phase, string> }
> = {
  1: {
    id: 1,
    title: "La Dette",
    kicker: "1998 revient. On paie, ou on nie.",
    phases: { 1: "Le créancier à la porte", 2: "Qu'est-ce qui est dû ?", 3: "Qui porte la dette ?", 4: "Le bilan" },
  },
  2: {
    id: 2,
    title: "La Fracture",
    kicker: "Sébastien a signé. Jannie savait. La maison se fend.",
    phases: { 1: "Le second nom", 2: "Jannie savait", 3: "Une maison, ou deux ?", 4: "Le bilan" },
  },
  3: {
    id: 3,
    title: "La Succession",
    kicker: "On paie le créancier. On tranche Paul. On nomme demain.",
    phases: { 1: "Le prix", 2: "Le titre de Paul", 3: "Qui parle demain ?", 4: "Le bilan" },
  },
};

export function phaseTitle(arc: Arc, phase: Phase) {
  return ARCS[arc].phases[phase];
}

export function arcLabel(arc: Arc) {
  return `Arc ${["I", "II", "III"][arc - 1]} — ${ARCS[arc].title}`;
}

export const EXTRA_VOTES: Record<
  string,
  { id: string; phase: 1 | 2 | 3; title: string; proposal: string; optionA: string; optionB: string; optionC?: string }
> = {
  v4: {
    id: "v4",
    phase: 1,
    title: "Lire le nom de Sébastien ?",
    proposal:
      "Marie-Noël a la preuve : Sébastien a signé la dette en 1998, avec Paul. Lire le nom à voix haute : tout le monde sait, Sébastien est brûlé. Cacher : il garde un secret — et un levier.",
    optionA: "Lire le nom",
    optionB: "Cacher le nom",
  },
  v5: {
    id: "v5",
    phase: 2,
    title: "Garder Jannie ?",
    proposal:
      "Jannie savait pour Sébastien et le Mazoyeur. Elle n'a pas tout dit. La garder : elle recoud encore les camps. L'écarter : plus de pont, plus de double jeu.",
    optionA: "La garder au centre",
    optionB: "L'écarter",
  },
  v6: {
    id: "v6",
    phase: 3,
    title: "Une maison, ou deux ?",
    proposal:
      "La famille se fend. Un seul Cercle : tout le monde reste à la même table, même les ennemis. Deux tables : on admet la guerre, NanÔ a perdu.",
    optionA: "Un seul Cercle",
    optionB: "Couper en deux",
  },
  v7: {
    id: "v7",
    phase: 1,
    title: "Comment payer le Mazoyeur ?",
    proposal:
      "Il ne part pas sans paiement. Un siège : il vote pour toujours. La terre : on le paie et on le renvoie. L'argent : Tiffany préfère, le Mazoyeur méprise un chèque.",
    optionA: "Lui donner un siège",
    optionB: "Lui céder la terre",
    optionC: "Payer en argent",
  },
  v8: {
    id: "v8",
    phase: 2,
    title: "Paul reste-t-il Garant ?",
    proposal:
      "Retirer le titre : la succession s'ouvre, Paul recule. Le lui laisser : on gouverne encore dans son ombre.",
    optionA: "Retirer le titre",
    optionB: "Le laisser Garant",
  },
  v9: {
    id: "v9",
    phase: 3,
    title: "Qui parle demain ?",
    proposal:
      "Dernier vote. PA seul : une voix. Un conseil : plusieurs têtes. Ou vous : la Table dit votre nom. C'est ici que chacun gagne ou perd.",
    optionA: "PA, seul maître",
    optionB: "Un conseil (plusieurs)",
    optionC: "Me nommer",
  },
};

export const EXTRA_SECRETS: {
  id: string;
  title: string;
  body: string;
  unlock: string;
}[] = [
  {
    id: "s6",
    title: "Sébastien a signé",
    body: "À 22 ans, Sébastien a signé sous Paul. Il n'était pas un témoin : il était déjà débiteur. C'est pour cela qu'il a vu le Mazoyeur en premier.",
    unlock: "v3",
  },
  {
    id: "s7",
    title: "Jannie entre les camps",
    body: "Depuis des années, Jannie porte des messages entre Paul et Sébastien. Elle n'a pas menti. Elle n'a pas tout dit. C'est plus dangereux qu'un mensonge.",
    unlock: "v4",
  },
  {
    id: "s8",
    title: "La terre promise",
    body: "La parcelle n'est pas un symbole. C'est un cadastre, une entrée, un droit de regard sur ce que la maison construira. Tiffany le sait. Paul fait semblant d'oublier.",
    unlock: "v6",
  },
  {
    id: "s9",
    title: "Si on ne paie pas",
    body: "Si vous prenez la Table sans payer le Mazoyeur, il ne criera pas. Il attendra que vos alliés aient besoin d'un prêt. C'est ainsi qu'on reprend une maison sans y entrer.",
    unlock: "v7",
  },
];

export const EXTRA_POSTS: {
  id: string;
  arc: 1 | 2 | 3;
  phase: 1 | 2 | 3;
  label: string;
  hint: string;
  text: string;
  influence: number;
  relations: Partial<Record<NpcId, number>>;
  flags?: string[];
}[] = [
  {
    id: "p4-read",
    arc: 2,
    phase: 1,
    label: "Exiger le second nom",
    hint: "Marie-Noël vous doit cette lecture.",
    text: "Assez d'encre effacée. Marie-Noël, le second paraphe, à voix haute. Que Sébastien s'entende nommé.",
    influence: 4,
    relations: { marienoel: 10, sebastien: -16, paul: -8, nano: 6 },
    flags: ["wantedSecondName"],
  },
  {
    id: "p4-seal",
    arc: 2,
    phase: 1,
    label: "Proposer le silence",
    hint: "Paul et Jannie respirent.",
    text: "Un nom effacé n'a pas besoin d'être crié. Scellez. Nous réglerons entre nous, pas devant un créancier.",
    influence: 1,
    relations: { paul: 10, jannie: 8, sebastien: 8, marienoel: -12, nano: -6 },
    flags: ["wantedSeal"],
  },
  {
    id: "p4-jannie",
    arc: 2,
    phase: 1,
    label: "Interroger Jannie",
    hint: "Elle a porté plus que des paroles.",
    text: "Jannie, vous saviez. Dites ce que vous avez porté, et vers qui. Je n'accuse pas encore. J'écoute.",
    influence: 3,
    relations: { jannie: 6, nano: 4, sebastien: -6, paul: -4 },
    flags: ["pressedJannie"],
  },
  {
    id: "p4-heir",
    arc: 2,
    phase: 1,
    label: "Rappeler qui hérite",
    hint: "Tiffany penche. Paul se ferme.",
    text: "Le second paraphe ne change pas l'héritier. Il change seulement ceux qui devront s'expliquer.",
    influence: 3,
    relations: { tiffany: 8, paul: -10, sebastien: -10, mazoyeur: 4 },
    flags: ["claimedHeir"],
  },
  {
    id: "p5-keep",
    arc: 2,
    phase: 2,
    label: "Défendre Jannie",
    hint: "La Tisseuse s'ancre à vous.",
    text: "Jannie a tenu ce que d'autres déchiraient. Je ne chasse pas celle qui sait recoudre. Pas ce soir.",
    influence: 3,
    relations: { jannie: 16, nano: 8, paul: 4, marienoel: -6 },
    flags: ["defendedJannie"],
  },
  {
    id: "p5-cut",
    arc: 2,
    phase: 2,
    label: "Exiger son écart",
    hint: "La vérité avant le fil.",
    text: "On ne tisse pas deux tables à la fois. Jannie s'écarte du secret, ou je le fais lire malgré elle.",
    influence: 2,
    relations: { marienoel: 8, tiffany: 6, jannie: -18, nano: -8, paul: -6 },
    flags: ["wantedJannieOut"],
  },
  {
    id: "p5-unity",
    arc: 2,
    phase: 2,
    label: "Appeler à l'unité",
    hint: "NanÔ vous suit.",
    text: "Si nous scindons maintenant, il n'y aura plus de maison à hériter. Un Cercle, ou rien.",
    influence: 3,
    relations: { nano: 12, jannie: 8, paul: 2, sebastien: -8 },
    flags: ["wantedUnity"],
  },
  {
    id: "p5-split",
    arc: 2,
    phase: 2,
    label: "Assumer la fracture",
    hint: "Tiffany calcule déjà les sièges.",
    text: "Deux tables valent mieux qu'une salle qui se ment. Que chacun prenne son camp. Je prends le mien.",
    influence: 3,
    relations: { tiffany: 10, sebastien: -6, nano: -12, jannie: -8 },
    flags: ["wantedSplit"],
  },
  {
    id: "p6-one",
    arc: 2,
    phase: 3,
    label: "Imposer un seul Cercle",
    hint: "Le geste d'un maître, encore.",
    text: "Il n'y aura pas deux Morelli. Il y aura une Table. Ceux qui s'en vont ne reviendront pas par la grande porte.",
    influence: 4,
    relations: { nano: 10, jannie: 6, paul: -8, sebastien: -14 },
    flags: ["wantedUnity"],
  },
  {
    id: "p6-two",
    arc: 2,
    phase: 3,
    label: "Offrir la scission",
    hint: "Paul pourrait accepter pour garder une moitié.",
    text: "Gardez votre table, Paul. Je prendrai l'autre. Mieux vaut un ennemi nommé qu'un frère qui sourit.",
    influence: 2,
    relations: { paul: 6, tiffany: 8, nano: -10, mazoyeur: 4 },
    flags: ["wantedSplit"],
  },
  {
    id: "p6-maz",
    arc: 2,
    phase: 3,
    label: "Parler au créancier",
    hint: "Il votera pour qui paie.",
    text: "Mazoyeur, vous serez payé. Choisissez seulement si vous préférez une maison entière ou deux débiteurs.",
    influence: 2,
    relations: { mazoyeur: 12, paul: -6, nano: -4 },
  },
  {
    id: "p6-seb",
    arc: 2,
    phase: 3,
    label: "Isoler Sébastien",
    hint: "Le rival, enfin à nu.",
    text: "Sébastien a signé, menti, et visité le créancier. Qu'il parle encore, s'il ose. Sans filet.",
    influence: 3,
    relations: { sebastien: -18, marienoel: 8, tiffany: 4, jannie: -4 },
    flags: ["isolatedSebastien"],
  },
  {
    id: "p7-seat",
    arc: 3,
    phase: 1,
    label: "Offrir le siège",
    hint: "Un ennemi dans la salle est un ennemi visible.",
    text: "Un siège, Mazoyeur. Pas d'amitié. Une voix. Vous cesserez de frapper aux murs.",
    influence: 3,
    relations: { mazoyeur: 16, nano: -8, paul: -10, tiffany: 4 },
    flags: ["offeredSeat"],
  },
  {
    id: "p7-land",
    arc: 3,
    phase: 1,
    label: "Céder la terre",
    hint: "Tiffany grimace. Le cadastre parle.",
    text: "La terre, pas la Table. Partez payé. Ne revenez pas comme un frère.",
    influence: 2,
    relations: { mazoyeur: 8, tiffany: -10, paul: 6, nano: 4 },
    flags: ["offeredLand"],
  },
  {
    id: "p7-refuse",
    arc: 3,
    phase: 1,
    label: "Refuser encore",
    hint: "Dangereux. Parfois nécessaire.",
    text: "Ni siège, ni terre, pas ce soir. Un Cercle qui se vend n'a plus rien à transmettre.",
    influence: 1,
    relations: { mazoyeur: -16, nano: 6, paul: 4, marienoel: 4 },
    flags: ["refusedPrice"],
  },
  {
    id: "p7-truth",
    arc: 3,
    phase: 1,
    label: "Faire chiffrer Tiffany",
    hint: "Les chiffres avant la couronne.",
    text: "Tiffany, le prix réel. Si nous cédons, que cédons-nous. Si nous l'asseyons, que gagne-t-il.",
    influence: 3,
    relations: { tiffany: 12, marienoel: 6, mazoyeur: 2 },
    flags: ["wantedTruth"],
  },
  {
    id: "p8-strip",
    arc: 3,
    phase: 2,
    label: "Demander le titre",
    hint: "Paul ne pardonnera pas.",
    text: "Paul, le nom de Garant n'est plus le vôtre. Rendez-le. La maison a assez payé votre durée.",
    influence: 4,
    relations: { paul: -20, sebastien: -8, tiffany: 8, mazoyeur: 4, nano: -4 },
    flags: ["wantedStrip"],
  },
  {
    id: "p8-keep",
    arc: 3,
    phase: 2,
    label: "Laisser Paul debout",
    hint: "Un Garant à côté, pas au-dessus.",
    text: "Gardez le titre, Paul. Pas la main. Je gouvernerai. Vous resterez le nom que les vieux saluent.",
    influence: 2,
    relations: { paul: 10, nano: 8, jannie: 6, tiffany: -4 },
    flags: ["keptPaul"],
  },
  {
    id: "p8-nano",
    arc: 3,
    phase: 2,
    label: "S'adresser à NanÔ",
    hint: "La Mémoire peut couronner.",
    text: "NanÔ, si l'honneur a une voix ce soir, que ce soit la vôtre. Dites qui doit porter la suite.",
    influence: 3,
    relations: { nano: 14, jannie: 6, paul: -6 },
  },
  {
    id: "p8-seb",
    arc: 3,
    phase: 2,
    label: "Briser Sébastien",
    hint: "Plus de rival, plus de second paraphe.",
    text: "Sébastien n'héritera pas. Pas d'une moitié, pas d'une ombre. Qu'il s'asseye, ou qu'il sorte.",
    influence: 3,
    relations: { sebastien: -20, marienoel: 4, tiffany: 6, paul: -4 },
    flags: ["isolatedSebastien"],
  },
  {
    id: "p9-crown",
    arc: 3,
    phase: 3,
    label: "Prendre seul",
    hint: "Le dernier geste.",
    text: "Je ne partagerai pas la Table. Ceux qui m'ont suivi savent pourquoi. Les autres apprendront.",
    influence: 5,
    relations: { paul: -14, sebastien: -14, tiffany: 6, mazoyeur: 4, nano: -4 },
    flags: ["claimedHeir", "wantedCrown"],
  },
  {
    id: "p9-council",
    arc: 3,
    phase: 3,
    label: "Offrir un conseil",
    hint: "NanÔ et Jannie peuvent encore vous porter.",
    text: "Un conseil. Pas une dilution. NanÔ, Jannie, moi. Paul s'il accepte de ne plus commander. C'est assez de rois seuls.",
    influence: 3,
    relations: { nano: 12, jannie: 12, paul: 4, tiffany: -4 },
    flags: ["wantedCouncil"],
  },
  {
    id: "p9-force",
    arc: 3,
    phase: 3,
    label: "Forcer le vote",
    hint: "Assez de nuits.",
    text: "Votez. La maison n'a plus de lendemain à vendre. Ceux qui s'abstiennent auront choisi Paul malgré eux.",
    influence: 2,
    relations: { tiffany: 6, marienoel: 4, jannie: -4 },
  },
  {
    id: "p9-mercy",
    arc: 3,
    phase: 3,
    label: "Épargner Paul",
    hint: "Un maître qui laisse un siège n'a pas peur.",
    text: "Paul restera à cette Table. Sans le sceptre. Un Cercle qui humilie ses vieux n'en mérite pas de jeunes.",
    influence: 3,
    relations: { paul: 12, nano: 10, jannie: 6, sebastien: -6 },
    flags: ["sparedPaul"],
  },
  {
    id: "p7-cash",
    arc: 3,
    phase: 1,
    label: "Payer en argent",
    hint: "Tiffany approuve. Le Mazoyeur non.",
    text: "Un chèque. Pas une terre. Pas une chaise. Vous serez payé comme un créancier, pas installé comme un frère.",
    influence: 2,
    relations: { tiffany: 12, mazoyeur: -8, paul: 6, nano: -4 },
    flags: ["offeredCash"],
  },
  {
    id: "p9-self",
    arc: 3,
    phase: 3,
    label: "Avancer votre nom",
    hint: "Ni PA seul, ni un conseil anonyme. Vous.",
    text: "Nommez-moi. Pas l'héritier par droit. Pas un comité. Un visage qui a tenu trois séances.",
    influence: 5,
    relations: { tiffany: 6, jannie: 4, paul: -8, sebastien: -6 },
    flags: ["wantedSelf"],
  },
];

type SeedPost = {
  authorId: CharacterId | "system";
  kind: "system" | "message" | "position" | "reaction";
  text: string;
};

export function getArcPosts(arc: Arc, phase: Phase, flags: Record<string, boolean>): SeedPost[] | null {
  if (arc === 1) return null;

  if (arc === 2 && phase === 1) {
    return [
      {
        authorId: "system",
        kind: "system",
        text: "La Table se rouvre. Marie-Noël a posé l'original au centre : le second paraphe n'est plus une rumeur.",
      },
      {
        authorId: "marienoel",
        kind: "position",
        text: "C'est Sébastien. Vingt-deux ans, la même encre que Paul. Il n'était pas témoin. Il était partie.",
      },
      {
        authorId: "sebastien",
        kind: "reaction",
        text: "J'ai signé pour que cette maison reste debout. Vous n'étiez pas né à cette Table. Ne faites pas de ma jeunesse un crime.",
      },
      {
        authorId: "paul",
        kind: "position",
        text: "N'ouvrez pas ce tiroir. Ce qui est effacé l'a été pour tenir. Pas pour offrir un spectacle à l'héritier.",
      },
      {
        authorId: "jannie",
        kind: "message",
        text: "Je savais. Les rencontres, les copies, le silence. C'était mon métier. Jusqu'à cette nuit, où ça ne l'est plus.",
      },
      {
        authorId: "nano",
        kind: "message",
        text: "Une maison qui cache ses fils les perdra tous les deux. Lisez, ou assumez le mensonge jusqu'au bout.",
      },
      {
        authorId: "tiffany",
        kind: "message",
        text: "Deux signatures, deux dettes. Ne me racontez plus que 1998 n'est qu'un serment. C'est un bilan.",
      },
      {
        authorId: "mazoyeur",
        kind: "position",
        text: "Je recouvre auprès de qui a signé. L'un, l'autre, les deux. Je ne suis pas sentimental.",
      },
      {
        authorId: "natale",
        kind: "message",
        text: "Vous dites second nom. Vous dites fils. Moi aussi j'ai un nom.",
      },
    ];
  }

  if (arc === 2 && phase === 2) {
    const read = flags.exposedSebastien;
    return [
      {
        authorId: "system",
        kind: "system",
        text: read
          ? "Le nom a été lu. Sébastien n'a plus de tiroir. Reste Jannie — qui savait, et qui a porté."
          : "Le nom reste scellé. Mais la Table a vu Jannie baisser les yeux. Le silence a un visage, maintenant.",
      },
      {
        authorId: "jannie",
        kind: "position",
        text: read
          ? "Vous m'avez forcée à la lumière. Très bien. Je peux encore recoudre, si vous me laissez un fil."
          : "Sceller n'efface pas ce que je sais. Écartez-moi, et vous écarterez la seule qui parle encore aux deux bords.",
      },
      {
        authorId: "nano",
        kind: "message",
        text: "La Tisseuse n'est pas innocente. Elle n'est pas non plus superflue. Choisissez avec mesure, pas avec fièvre.",
      },
      {
        authorId: "sebastien",
        kind: "position",
        text: read
          ? "Jannie m'a couvert. C'est vrai. Chassez-la, et il ne vous restera que des ennemis francs — à commencer par moi."
          : "Gardez-la. Elle vous sera plus utile que vos sermons. Un héritier qui chasse ses ponts nage mal.",
      },
      {
        authorId: "paul",
        kind: "message",
        text: "Jannie a servi la maison, pas un camp. Ceux qui veulent la jeter veulent surtout se retrouver seuls à décider.",
      },
      {
        authorId: "marienoel",
        kind: "message",
        text: "Les papiers n'ont pas besoin d'une tisseuse. Ils ont besoin qu'on cesse de les plier.",
      },
    ];
  }

  if (arc === 2 && phase === 3) {
    return [
      {
        authorId: "system",
        kind: "system",
        text: flags.keptJannie
          ? "Jannie reste. Les camps aussi. La question n'est plus qui sait — c'est si cette Table peut encore n'en être qu'une."
          : "Jannie n'est plus au secret. Les fils tombent. Deux tables se dessinent déjà dans les regards.",
      },
      {
        authorId: "tiffany",
        kind: "position",
        text: "Scinder, c'est chiffrable. Unir, c'est un vœu. Dites-moi lequel de vos vœux a payé un toit, ces dix dernières années.",
      },
      {
        authorId: "nano",
        kind: "position",
        text: "Deux Morelli, c'est plus de Morelli. C'est zéro. Je voterai pour une seule Table, quitte à y asseoir des ennemis.",
      },
      {
        authorId: "paul",
        kind: "message",
        text: "Gardez-moi une salle et je n'empêcherai pas la vôtre. C'est plus honnête que votre unité de papier.",
      },
      {
        authorId: "mazoyeur",
        kind: "message",
        text: "Deux débiteurs, c'est deux dossiers. Un Cercle, c'est une signature. Je m'adapte. Dépêchez-vous.",
      },
      {
        authorId: "sebastien",
        kind: "position",
        text: "Donnez-moi une table, même petite. Je ne rentrerai pas dans la vôtre pour applaudir l'héritier.",
      },
    ];
  }

  if (arc === 3 && phase === 1) {
    return [
      {
        authorId: "system",
        kind: "system",
        text: flags.splitTables
          ? "La maison est fendue. Le Mazoyeur sourit : deux portes, un seul créancier. Il réclame son prix avant la couronne."
          : "Le Cercle a tenu. Le Mazoyeur n'en est pas moins là. Siège ou terre — il ne partira pas sur une promesse.",
      },
      {
        authorId: "mazoyeur",
        kind: "position",
        text: "Un siège, et je deviens votre problème visible. Une terre, et je m'éloigne avec vos clés. Choisissez. Le crédit, lui, est épuisé.",
      },
      {
        authorId: "tiffany",
        kind: "message",
        text: "La parcelle n'est pas un symbole. C'est une entrée, un cadastre, un droit de regard. Lisez avant de signer.",
      },
      {
        authorId: "paul",
        kind: "position",
        text: "On ne donne pas une chaise à celui qui a fait plier cette maison. Payez-le. Ne l'adoptez pas.",
      },
      {
        authorId: "nano",
        kind: "message",
        text: "Un créancier à la Table, c'est l'honneur qui s'assoit trop près de la dette. Une terre cédée, c'est une amputation. Les deux coûtent.",
      },
      {
        authorId: "jannie",
        kind: "message",
        text: flags.keptJannie
          ? "Je peux encore parler aux deux bords. Dites-moi seulement ce que vous voulez qu'il entende."
          : "Je n'ai plus de fil. Décidez sans moi. Ce sera plus net — et plus dur.",
      },
    ];
  }

  if (arc === 3 && phase === 2) {
    return [
      {
        authorId: "system",
        kind: "system",
        text: flags.mazoyeurSeated
          ? "Le Mazoyeur a une chaise. Paul sent la sienne bouger. Le titre de Garant n'a jamais été aussi lourd — ni aussi fragile."
          : "Le prix a été tranché. Reste le nom que Paul porte. Tant qu'il l'a, la succession n'est qu'un discours.",
      },
      {
        authorId: "paul",
        kind: "position",
        text: "Vous voulez mon titre comme on veut une clé. Je l'ai porté quand vos mains tremblaient. Ce n'est pas un bijou. C'est une garde.",
      },
      {
        authorId: "sebastien",
        kind: "message",
        text: "Ôtez-lui le nom, et l'héritier n'aura plus d'excuse. Laissez-le, et vous gouvernerez à genoux — même debout.",
      },
      {
        authorId: "nano",
        kind: "message",
        text: "Un Garant humilié devient un martyr. Un Garant trop longtemps assis devient une statue. Choisissez la maison, pas la vengeance.",
      },
      {
        authorId: "tiffany",
        kind: "position",
        text: "Le titre a une valeur de signature. Sans lui, Paul ne bloque plus les actes. Avec lui, chaque toit passera encore par sa main.",
      },
      {
        authorId: "marienoel",
        kind: "message",
        text: "Les statuts sont clairs : le Garant se désigne, ou se dépose, par la Table. Pas par l'usure. Votez.",
      },
    ];
  }

  if (arc === 3 && phase === 3) {
    return [
      {
        authorId: "system",
        kind: "system",
        text: "Dernière séance. Les masques sont usés. Il reste une couronne — ou un conseil — et plus aucun lendemain à reculer.",
      },
      {
        authorId: "nano",
        kind: "position",
        text: flags.wantedCrown
          ? "Vous voulez seul. Alors soyez seul jusqu'au bout — et portez ce que seuls portent : la faute, aussi."
          : "Un conseil n'est pas une faiblesse si celui qui le propose sait encore trancher. Montrez-le.",
      },
      {
        authorId: "jannie",
        kind: "message",
        text: flags.keptJannie
          ? "Je peux tenir un conseil. Je ne peux pas tenir un roi qui n'écoute plus. Dites ce que vous êtes."
          : "Vous m'avez écartée. Très bien. Je voterai selon l'honneur, pas selon votre faveur.",
      },
      {
        authorId: "paul",
        kind: "position",
        text: flags.strippedPaul
          ? "Vous m'avez pris le nom. Ne me prenez pas la dernière voix. Un conseil, au moins, me laisse une chaise."
          : "Je suis encore Garant. Un maître unique fera de moi un spectre. Un conseil fera de moi un frein. Choisissez votre poison.",
      },
      {
        authorId: "mazoyeur",
        kind: "message",
        text: flags.mazoyeurSeated
          ? "J'ai une voix. Je l'emploierai. Un seul maître est plus facile à recouvrer. Un conseil, plus long à plier."
          : "Payé ou non, je regarderai qui s'assoit au bout. Les débiteurs seuls sont plus honnêtes que les comités.",
      },
      {
        authorId: "sebastien",
        kind: "position",
        text: "Seul, il nous écrase. En conseil, il nous dilue. Dans les deux cas, il gagne — sauf si vous votez comme des hommes, pas comme des héritiers de ses discours.",
      },
    ];
  }

  return [];
}

export const EXTRA_JOURNAL: Record<
  string,
  { title: string; body: (flags: Record<string, boolean>) => string }
> = {
  "2-1": {
    title: "Le second nom",
    body: () =>
      "Le paraphe effacé a un visage : Sébastien. La jeunesse n'est plus une excuse. C'est une signature.",
  },
  "2-2": {
    title: "La Tisseuse",
    body: (f) =>
      f.keptJannie
        ? "Jannie reste au centre. Elle a avoué le double fil. La Table l'a gardée — par besoin, ou par calcul."
        : "Jannie n'est plus au secret. Les ponts tombent. Ce qui se dit maintenant se dit sans elle.",
  },
  "2-3": {
    title: "La ligne de faille",
    body: (f) =>
      f.splitTables
        ? "Deux tables. La maison a choisi de se regarder en ennemie. C'est plus net. Ce n'est pas plus fort."
        : "Un seul Cercle, encore. Les ennemis s'y asseyent. C'est l'unité la plus chère.",
  },
  "3-1": {
    title: "Le prix",
    body: (f) =>
      f.mazoyeurSeated
        ? "Le créancier a une chaise. Il ne frappe plus aux murs. Il vote."
        : f.offeredLand || f.cededLand
          ? "La terre a été mise sur la table. Un cadastre contre une paix. Reste à voir si la paix tient."
          : "Le prix n'a pas été soldé. Le Mazoyeur a de la mémoire. Plus que certains fils.",
  },
  "3-2": {
    title: "Le Garant",
    body: (f) =>
      f.strippedPaul
        ? "Paul n'est plus Garant. Le nom est tombé. L'homme, lui, est encore dans la salle."
        : "Paul garde le titre. La succession avance avec un ombre officielle.",
  },
  "3-3": {
    title: "La couronne",
    body: (f) =>
      f.soleMaster
        ? "La Table a nommé un seul maître. Demain, il n'y aura plus de partage — seulement des conséquences."
        : "Un conseil. Personne ne s'en va roi. Personne ne s'en va innocent.",
  },
};

export const EXTRA_VOTE_JOURNAL: Record<string, Partial<Record<VoteChoice | "tie", { title: string; body: string }>>> = {
  v4: {
    a: {
      title: "Le nom lu",
      body: "Sébastien a été nommé à voix haute. Le paraphe n'est plus une ombre. C'est une plaie ouverte — et une arme.",
    },
    b: {
      title: "Le nom scellé",
      body: "Le second paraphe rentre dans le tiroir. Ceux qui savent savent. Ceux qui ignorent voteront plus tard, plus fort.",
    },
    tie: {
      title: "Ni lu ni caché",
      body: "La Table n'a pas choisi. Le nom flotte. C'est la pire des publicités : inachevée.",
    },
  },
  v5: {
    a: {
      title: "Jannie demeure",
      body: "La Tisseuse reste. Elle devra prouver que le double fil peut encore servir une seule Table.",
    },
    b: {
      title: "Jannie écartée",
      body: "Plus de pont. Plus de messages doux. La Table entendra désormais tout — y compris ce qu'on ne voulait pas dire.",
    },
    tie: {
      title: "Jannie en suspens",
      body: "Ni chassée, ni confirmée. Une tisseuse sans mandat n'est plus qu'une femme qui sait trop.",
    },
  },
  v6: {
    a: {
      title: "Un seul Cercle",
      body: "La maison refuse de se couper. Les ennemis garderont la même porte. C'est un courage. Ou une prison.",
    },
    b: {
      title: "Deux tables",
      body: "La fracture est votée. Demain, on parlera de « eux » et de « nous ». Les toits, eux, ne se fendent pas tout seuls — on les y aide.",
    },
    tie: {
      title: "Sans ligne",
      body: "Ni unité ni scission. Une maison qui ne tranche pas se tranche toute seule, plus tard, plus mal.",
    },
  },
  v7: {
    a: {
      title: "Le siège accordé",
      body: "Le Mazoyeur s'assoit. Le créancier a une voix. La dette change de nature : elle vote.",
    },
    b: {
      title: "La terre sur la table",
      body: "On paie en cadastre. Le Mazoyeur s'éloigne avec une clé. La Table reste entre le sang — si le sang tient.",
    },
    tie: {
      title: "Prix en suspens",
      body: "Ni chaise ni terre. Le crédit, lui, n'attend pas un second tour.",
    },
    c: {
      title: "Payé en argent",
      body: "Un chèque. Le Mazoyeur n'a ni terre ni chaise. Tiffany sourit. Le créancier, lui, n'oublie pas qu'on l'a traité en fournisseur.",
    },
  },
  v8: {
    a: {
      title: "Paul déposé",
      body: "Le titre de Garant tombe. Paul reste un homme. C'est déjà trop pour certains. Ce n'est plus assez pour lui.",
    },
    b: {
      title: "Paul confirmé",
      body: "Le Garant demeure. La succession devra se faire malgré le nom, pas contre lui.",
    },
    tie: {
      title: "Titre flottant",
      body: "Paul n'est ni confirmé ni déposé. Un Garant en sursis signe encore — et plus personne n'est sûr de quoi.",
    },
  },
  v9: {
    a: {
      title: "Le maître seul",
      body: "PA prend la Table, sans partage. C'est la fin du Cercle tel qu'il fut. C'est le début d'un nom.",
    },
    b: {
      title: "Le conseil",
      body: "Nul n'emporte la salle seul. Un conseil restreint portera la suite — et ses désaccords.",
    },
    tie: {
      title: "Sans couronne",
      body: "La Table n'a pas nommé. Une maison sans tête n'est plus une maison : c'est une attente armée.",
    },
    c: {
      title: "Un autre nom",
      body: "Ce n'est pas l'héritier. Ce n'est pas un comité. La Table a nommé celui qui a parlé jusqu'au bout.",
    },
  },
};

export function extraNpcChoice(
  id: NpcId,
  voteId: string,
  s: { relations: Record<NpcId, number>; flags: Record<string, boolean>; influence: number },
): VoteChoice | null {
  const rel = s.relations[id];
  const f = s.flags;
  const inf = s.influence;

  if (voteId === "v4") {
    if (id === "sebastien") return "b";
    if (id === "paul") return "b";
    if (id === "marienoel") return "a";
    if (id === "nano") return "a";
    if (id === "jannie") return f.pressedJannie || rel >= 20 ? "a" : "b";
    if (id === "tiffany") return f.wantedSecondName || rel >= 12 ? "a" : "b";
    if (id === "mazoyeur") return "a";
    if (id === "natale") return "a";
  }
  if (voteId === "v5") {
    if (id === "jannie") return "a";
    if (id === "nano") return "a";
    if (id === "paul") return "a";
    if (id === "marienoel") return "b";
    if (id === "tiffany") return f.wantedJannieOut ? "b" : rel >= 10 ? "a" : "b";
    if (id === "sebastien") return f.exposedSebastien ? "a" : "b";
    if (id === "mazoyeur") return "b";
    if (id === "natale") return "a";
  }
  if (voteId === "v6") {
    if (id === "nano") return "a";
    if (id === "sebastien") return "b";
    if (id === "paul") return inf >= 60 ? "b" : rel >= 20 ? "a" : "b";
    if (id === "tiffany") return f.wantedSplit || rel < 8 ? "b" : "a";
    if (id === "jannie") return f.keptJannie || rel >= 16 ? "a" : "b";
    if (id === "marienoel") return "a";
    if (id === "mazoyeur") return "b";
    if (id === "natale") return rel >= 8 ? "a" : "b";
  }
  if (voteId === "v7") {
    if (id === "mazoyeur") return "a";
    if (id === "paul") return "b";
    if (id === "nano") return "b";
    if (id === "tiffany") return f.offeredCash ? "c" : f.offeredSeat || rel >= 16 ? "a" : "b";
    if (id === "jannie") return rel >= 18 ? "a" : "b";
    if (id === "marienoel") return "b";
    if (id === "sebastien") return "a";
    if (id === "natale") return "a";
  }
  if (voteId === "v8") {
    if (id === "paul") return "b";
    if (id === "sebastien") return f.isolatedSebastien ? "b" : "a";
    if (id === "nano") return inf >= 55 && rel >= 10 ? "a" : "b";
    if (id === "tiffany") return f.wantedStrip || rel >= 14 ? "a" : "b";
    if (id === "marienoel") return "a";
    if (id === "jannie") return f.keptPaul || rel < 12 ? "b" : "a";
    if (id === "mazoyeur") return f.mazoyeurSeated ? "a" : "b";
    if (id === "natale") return rel >= 12 ? "a" : "b";
  }
  if (voteId === "v9") {
    if (id === "paul") return "b";
    if (id === "sebastien") return "b";
    if (id === "nano") return inf >= 52 && rel >= 8 ? "a" : "b";
    if (id === "jannie") return f.wantedSelf && rel >= 10 ? "c" : f.wantedCouncil || !f.keptJannie ? "b" : rel >= 18 ? "a" : "b";
    if (id === "tiffany") return f.wantedSelf && rel >= 12 ? "c" : f.wantedCrown || rel >= 16 ? "a" : "b";
    if (id === "marienoel") return f.wantedTruth || inf >= 58 ? "a" : "b";
    if (id === "mazoyeur") return f.mazoyeurSeated || f.honoredDebt ? "a" : "b";
    if (id === "natale") return inf >= 40 || rel >= 10 ? "a" : "b";
  }
  return null;
}

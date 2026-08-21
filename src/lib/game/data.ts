import type { Arc, CharacterId, NpcId, Phase, VoteChoice } from "./types";
import { EXTRA_POSTS, EXTRA_SECRETS, EXTRA_VOTES, EXTRA_VOTE_JOURNAL, getArcPosts } from "./campaign";

export interface CharacterDef {
  id: CharacterId;
  name: string;
  role: string;
  mark: "ring" | "square" | "diamond" | "bar" | "triangle" | "dots" | "hollow" | "heir";
  blurb: string;
  objective: string;
  intro: string;
  power: string;
  winHow: string;
}

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  pa: {
    id: "pa",
    name: "PA",
    role: "L'Héritier",
    mark: "heir",
    blurb: "Successeur désigné. Pas encore maître de la Table.",
    objective: "Prendre le contrôle du Cercle et maximiser votre influence.",
    intro: "Vous n'avez pas été invité pour observer. Vous avez été désigné pour succéder — et personne, autour de cette Table, n'est pressé de vous laisser faire.",
    power: "Droit de parole",
    winHow: "Le Cercle vous nomme maître, ou vous finissez plus influent que Paul.",
  },
  paul: {
    id: "paul",
    name: "Paul",
    role: "Le Garant",
    mark: "square",
    blurb: "Il tient la Table depuis trop longtemps pour la céder sans combat.",
    objective: "Préserver l'autorité du Garant et étouffer le scandale.",
    intro: "Vous tenez cette maison depuis trop d'hivers. L'héritier veut votre place. Le créancier veut votre signature. La Table veut que vous teniez encore — ou que vous tombiez net.",
    power: "Sceau du Garant",
    winHow: "Vous restez Garant. L'héritier n'est pas seul maître.",
  },
  nano: {
    id: "nano",
    name: "NanÔ",
    role: "La Mémoire",
    mark: "diamond",
    blurb: "Elle mesure l'honneur plus que le pouvoir.",
    objective: "Protéger l'unité de la famille, quitte à payer le prix.",
    intro: "Vous n'êtes pas là pour couronner. Vous êtes là pour que la maison reste une maison. L'honneur a une voix ce soir. Si personne ne la prend, elle se taira pour des années.",
    power: "Convoquer la mémoire",
    winHow: "La famille reste une. Pas deux tables. L'honneur a encore une salle.",
  },
  tiffany: {
    id: "tiffany",
    name: "Tiffany",
    role: "La Calculatrice",
    mark: "ring",
    blurb: "Elle convertit chaque silence en opportunité.",
    objective: "Moderniser le Cercle et y prendre un siège durable.",
    intro: "Les serments ne paient pas les toits. Vous entrez avec des chiffres, pas des souvenirs. Un siège durable se gagne en concluant — pas en héritant.",
    power: "Exiger les chiffres",
    winHow: "Un siège durable : le créancier assis, une terre cédée, ou un conseil où vous comptez.",
  },
  sebastien: {
    id: "sebastien",
    name: "Sébastien",
    role: "Le Rival",
    mark: "triangle",
    blurb: "Il estime que l'héritage aurait dû lui revenir.",
    objective: "Écarter l'héritier et recueillir la succession.",
    intro: "Vous avez signé quand l'héritier n'était pas né à cette Table. La couronne qu'on lui tend, vous l'avez déjà payée. Ce soir, vous la reprenez — ou vous la brisez.",
    power: "Forcer l'aveu",
    winHow: "PA n'est pas seul maître. Vous avez une rive, ou le conseil vous porte.",
  },
  marienoel: {
    id: "marienoel",
    name: "Marie-Noël",
    role: "L'Archiviste",
    mark: "bar",
    blurb: "Elle préfère les papiers aux serments.",
    objective: "Faire éclater la vérité, quel que soit le vainqueur.",
    intro: "Les versions circulent. L'original est dans votre sac. Vous n'êtes pas venue pour un camp. Vous êtes venue pour que le papier parle plus fort que les fils.",
    power: "Lire à voix haute",
    winHow: "La vérité est lue : le second nom, la dette. Le vainqueur n'efface plus.",
  },
  jannie: {
    id: "jannie",
    name: "Jannie",
    role: "La Tisseuse",
    mark: "dots",
    blurb: "Elle relie ce que les autres déchirent.",
    objective: "Rester indispensable en maintenant les alliances.",
    intro: "Vous avez porté des messages entre des rives qui se haïssent. Ce soir, le double fil se voit. On vous gardera si vous recousez. On vous chassera si vous savez trop.",
    power: "Tirer le fil",
    winHow: "On vous garde. Les camps passent encore par vous.",
  },
  mazoyeur: {
    id: "mazoyeur",
    name: "Le Mazoyeur",
    role: "Le Créancier",
    mark: "hollow",
    blurb: "Il n'entre pas pour s'asseoir. Il entre pour être payé.",
    objective: "Faire honorer la dette — ou s'en servir comme levier.",
    intro: "Vous n'êtes pas de la maison. Vous l'avez tenue en 1998. Une terre, une voix : c'était écrit. Vous entrez chercher la signature, pas l'amitié.",
    power: "Rappeler la créance",
    winHow: "La dette est honorée, une terre cédée, ou vous avez un siège.",
  },
  natale: {
    id: "natale",
    name: "Natale",
    role: "L'Enfant prodigue",
    mark: "ring",
    blurb: "Le plus jeune. La maison se joue aussi pour lui — même s'ils parlent comme s'il n'écoutait pas.",
    objective: "Qu'on lui garde une place réelle dans le Cercle, pas une chaise d'enfant qu'on range après le vote.",
    intro: "Vous êtes le plus jeune à cette Table. Ils décident la maison ce soir. Votre nom est déjà dans leurs bouches. Une chaise, ou un oubli : c'est ce que vous jouez.",
    power: "Rentrer sans frapper",
    winHow: "On vous garde une chaise. Le Cercle ne se ferme pas sur vous.",
  },
};

export function playerOf(id: CharacterId) {
  return CHARACTERS[id];
}

export interface VoteDef {
  id: string;
  phase: 1 | 2 | 3;
  title: string;
  proposal: string;
  optionA: string;
  optionB: string;
}

export const VOTES: Record<string, VoteDef> = {
  v1: {
    id: "v1",
    phase: 1,
    title: "L'audience",
    proposal:
      "Le Mazoyeur demande à être reçu. L'admettre à la Table, c'est lui donner une voix. L'écarter, c'est lui laisser la rumeur.",
    optionA: "Le recevoir",
    optionB: "L'écarter",
  },
  v2: {
    id: "v2",
    phase: 2,
    title: "La nature de la dette",
    proposal:
      "La lettre de 1998 n'est pas un prêt. C'est une promesse d'honneur — un droit, une terre, une place. L'honorer coûte. La renégocier offense.",
    optionA: "Honorer la dette",
    optionB: "Renégocier",
  },
  v3: {
    id: "v3",
    phase: 3,
    title: "Qui porte l'honneur",
    proposal:
      "Le Cercle doit désigner celui qui tranchera, parlera, et portera les conséquences. La Table n'attend plus.",
    optionA: "PA, L'Héritier",
    optionB: "Paul, Le Garant",
  },
  ...EXTRA_VOTES,
};

export const PHASE_TITLES: Record<Phase, string> = {
  1: "La convocation",
  2: "La révélation",
  3: "Le partage",
  4: "Le bilan",
};

export interface SecretDef {
  id: string;
  title: string;
  body: string;
  unlock: string;
}

export const SECRETS: SecretDef[] = [
  {
    id: "s1",
    title: "La dette de 1998",
    body: "Une promesse a été scellée il y a près de trente ans. Paul en était. Vous n'en tenez que des fragments — assez pour comprendre que le silence actuel n'est pas de la dignité, c'est de la peur.",
    unlock: "start",
  },
  {
    id: "s2",
    title: "Ce que veut Le Mazoyeur",
    body: "Il ne réclame pas seulement de l'argent. Il réclame une place : un droit de regard, une terre promise, une voix au Cercle. Un créancier d'honneur ne se paie pas en traites.",
    unlock: "v1",
  },
  {
    id: "s3",
    title: "La rencontre secrète",
    body: "Sébastien a vu Le Mazoyeur avant l'ouverture de la Table. Jannie le sait et n'en a rien dit. Un rival trop informé n'est plus seulement un rival : c'est une fuite.",
    unlock: "v2",
  },
  {
    id: "s4",
    title: "La signature",
    body: "Paul a signé. Il peut encore défaire ce qu'il a fait — ou vous y laisser seul. L'accuser publiquement vous donne une arme. Cela vous donne aussi un ennemi définitif.",
    unlock: "accuse-paul",
  },
  {
    id: "s5",
    title: "Le double jeu",
    body: "Sébastien a promis au Mazoyeur de faire échouer toute issue qui vous renforcerait. S'il vote avec vous, méfiez-vous : ce n'est pas une alliance, c'est un piège.",
    unlock: "accuse-sebastien",
  },
  {
    id: "s10",
    title: "Le plus jeune",
    body: "Natale est le plus jeune à cette Table. On parle de lui comme d'une chaise à confirmer — ou à ranger. Jannie le protège. Paul le range. Une place qu'on ne dit pas ce soir ne reviendra pas.",
    unlock: "start",
  },
  ...EXTRA_SECRETS,
];

export interface PostOption {
  id: string;
  arc?: 1 | 2 | 3;
  phase: 1 | 2 | 3;
  label: string;
  hint: string;
  text: string;
  influence: number;
  relations: Partial<Record<NpcId, number>>;
  flags?: string[];
}

export const POST_OPTIONS: PostOption[] = [
  {
    id: "p1-calm",
    phase: 1,
    label: "Appeler au calme",
    hint: "NanÔ et Jannie vous entendent.",
    text: "La Table n'a pas peur d'un nom. Écoutons avant de trancher. Le silence, lui, nous a déjà assez servis.",
    influence: 2,
    relations: { nano: 10, jannie: 8, paul: 4, sebastien: -6 },
  },
  {
    id: "p1-heir",
    phase: 1,
    label: "Revendiquer l'héritage",
    hint: "Vous prenez de la hauteur. Paul se raidit.",
    text: "Je parlerai le dernier. C'est mon droit. L'héritier n'est pas un invité à cette Table.",
    influence: 4,
    relations: { paul: -12, sebastien: -10, tiffany: 8, jannie: -4 },
    flags: ["claimedHeir"],
  },
  {
    id: "p1-truth",
    phase: 1,
    label: "Exiger les archives",
    hint: "Marie-Noël lève les yeux.",
    text: "Avant toute voix, les papiers. Marie-Noël, ouvrez 1998. Je ne voterai pas sur une ombre.",
    influence: 3,
    relations: { marienoel: 14, mazoyeur: 6, paul: -8, tiffany: 4 },
    flags: ["wantedTruth"],
  },
  {
    id: "p1-dismiss",
    phase: 1,
    label: "Tenir l'étranger à distance",
    hint: "Paul approuve. Le Mazoyeur s'en souviendra.",
    text: "Nous n'avons rien à nous reprocher. Qu'il attende dehors. Le Cercle ne s'ouvre pas à la première lettre.",
    influence: 1,
    relations: { paul: 10, mazoyeur: -16, nano: -8, marienoel: -6 },
    flags: ["wantedClosed"],
  },
  {
    id: "p2-honor",
    phase: 2,
    label: "Honorer maintenant",
    hint: "NanÔ vous suit. Tiffany calcule.",
    text: "Une dette d'honneur se paie. Pas demain. Ici. Le Cercle qui recule n'est plus un Cercle.",
    influence: 4,
    relations: { nano: 12, mazoyeur: 12, paul: -10, tiffany: -4 },
    flags: ["wantedHonor"],
  },
  {
    id: "p2-reneg",
    phase: 2,
    label: "Refuser la légende",
    hint: "Paul souffle. Marie-Noël se ferme.",
    text: "On ne cède pas une maison pour une légende. Renégociez, ou cette Table n'aura plus rien à transmettre.",
    influence: 2,
    relations: { paul: 10, tiffany: 8, mazoyeur: -14, nano: -10, marienoel: -6 },
    flags: ["wantedReneg"],
  },
  {
    id: "p2-read",
    phase: 2,
    label: "Faire lire la lettre",
    hint: "La vérité à voix haute.",
    text: "Que Marie-Noël lise la lettre à voix haute. Plus de versions. Plus de couloirs.",
    influence: 3,
    relations: { marienoel: 12, jannie: 4, paul: -6, sebastien: -4 },
    flags: ["wantedTruth"],
  },
  {
    id: "p2-paul",
    phase: 2,
    label: "Interroger Paul",
    hint: "Vous le mettez face à sa signature.",
    text: "Paul, vous étiez là. Dites-le. Ce n'est pas à moi de porter seul ce que vous avez signé.",
    influence: 3,
    relations: { paul: -14, marienoel: 8, nano: 6, sebastien: 4 },
    flags: ["pressedPaul"],
  },
  {
    id: "p3-take",
    phase: 3,
    label: "Prendre la dette — et la Table",
    hint: "Le geste d'un maître. Ou d'un prétendant.",
    text: "Je prends cette dette. Et la Table avec. Celui qui recule ce soir n'aura plus à parler demain.",
    influence: 5,
    relations: { paul: -16, sebastien: -12, tiffany: 8, mazoyeur: 8, nano: 4 },
    flags: ["claimedHeir"],
  },
  {
    id: "p3-share",
    phase: 3,
    label: "Imposer un partage",
    hint: "Jannie peut encore tisser.",
    text: "Le Cercle ne se dirige pas seul. Mais il ne se dirige plus sans moi. Partagez, ou perdez-moi.",
    influence: 3,
    relations: { jannie: 10, nano: 8, paul: -6, tiffany: 6 },
  },
  {
    id: "p3-vote",
    phase: 3,
    label: "Forcer le vote",
    hint: "Assez de silences.",
    text: "Assez de silences. Votez. Ceux qui s'abstiennent auront choisi, malgré eux.",
    influence: 2,
    relations: { tiffany: 6, marienoel: 4, jannie: -6, paul: -4 },
  },
  {
    id: "p3-jannie",
    phase: 3,
    label: "S'adresser à Jannie",
    hint: "La Tisseuse peut basculer la salle.",
    text: "Jannie, reliez ce qui peut encore l'être. Je n'ai pas besoin de tous. J'ai besoin des justes.",
    influence: 2,
    relations: { jannie: 14, nano: 6, sebastien: -8 },
  },
  ...EXTRA_POSTS,
];

export interface SeedPost {
  authorId: CharacterId | "system";
  kind: "system" | "message" | "position" | "reaction";
  text: string;
}

export function getPhasePosts(arc: Arc, phase: Phase, flags: Record<string, boolean>): SeedPost[] {
  const extra = getArcPosts(arc, phase, flags);
  if (extra) return extra;
  if (phase === 1) {
    return [
      {
        authorId: "system",
        kind: "system",
        text: "La Table est ouverte. Une lettre de Le Mazoyeur a été déposée — cachet noir, sans formule de politesse.",
      },
      {
        authorId: "paul",
        kind: "position",
        text: "On ne reçoit pas un étranger à cette Table. Point. Nous avons déjà trop parlé aux murs.",
      },
      {
        authorId: "nano",
        kind: "message",
        text: "Un silence trop long devient une faute. Écoutons. L'honneur n'a jamais craint une voix de trop.",
      },
      {
        authorId: "tiffany",
        kind: "message",
        text: "Si c'est une affaire d'argent, je veux les chiffres avant les discours. Les serments ne paient pas les toits.",
      },
      {
        authorId: "sebastien",
        kind: "position",
        text: "PA a trop à gagner d'un scandale. Surveillez-le. L'héritier qui ouvre la porte n'est jamais innocent.",
      },
      {
        authorId: "marienoel",
        kind: "message",
        text: "J'ai retrouvé une mention dans les archives. 1998. Une promesse. Pas un prêt. Je peux la lire, si la Table le permet.",
      },
      {
        authorId: "jannie",
        kind: "message",
        text: "Personne n'a intérêt à une guerre ouverte. Pas ce soir. Tenez vos accusations pour la fin, pas pour l'entrée.",
      },
      {
        authorId: "natale",
        kind: "message",
        text: "Je suis là. Vous parlez de la maison. Ma chaise aussi.",
      },
    ];
  }

  if (phase === 2) {
    if (flags.receivedMazoyeur) {
      return [
        {
          authorId: "system",
          kind: "system",
          text: "Le Mazoyeur s'assoit. Il ne retire pas ses gants. La lettre est déjà au centre.",
        },
        {
          authorId: "mazoyeur",
          kind: "position",
          text: "En 1998, votre maison allait sombrer. Nous l'avons tenue. En échange : une terre, et une voix. Vous avez signé. Je suis venu chercher la signature, pas l'amitié.",
        },
        {
          authorId: "paul",
          kind: "reaction",
          text: "Une terre, ce n'était pas cela. C'était une aide. Un temps. Vous déformez ce que le feu a déjà consumé.",
        },
        {
          authorId: "nano",
          kind: "message",
          text: "Si c'est écrit, c'est dû. Le Cercle n'est pas une auberge de marchands.",
        },
        {
          authorId: "marienoel",
          kind: "message",
          text: "La lettre existe. La formule est nette : « dette d'honneur, non remboursable en argent ». Paul a paraphé. Il y a un second paraphe, presque effacé.",
        },
        {
          authorId: "sebastien",
          kind: "position",
          text: "Voilà exactement le piège. Qu'on honore, et PA se drape en sauveur. Qu'on refuse, et il nous accusera de lâcheté.",
        },
        {
          authorId: "tiffany",
          kind: "message",
          text: "Une voix au Cercle a un prix. Chiffrons-le, ou nous offrirons une légende à un homme qui sait compter.",
        },
      ];
    }

    return [
      {
        authorId: "system",
        kind: "system",
        text: "La porte est restée close. À minuit, la lettre circule quand même — copie, annotations, un nom en marge : le vôtre.",
      },
      {
        authorId: "mazoyeur",
        kind: "message",
        text: "Vous m'avez refusé une chaise. Très bien. Les murs de cette maison parlent plus vite que ses fils. 1998. Une terre. Une voix. Paul a signé.",
      },
      {
        authorId: "nano",
        kind: "position",
        text: "Nous avons choisi la rumeur plutôt que la face. C'est une faute. Réparons avant que d'autres ne s'en chargent.",
      },
      {
        authorId: "paul",
        kind: "reaction",
        text: "Il fuit par les couloirs parce que nous lui avons fermé la grande porte. C'est précisément ce qu'il voulait.",
      },
      {
        authorId: "marienoel",
        kind: "message",
        text: "La copie est exacte. Je tiens l'original. « Dette d'honneur, non remboursable en argent. »",
      },
      {
        authorId: "jannie",
        kind: "message",
        text: "On peut encore reprendre la main. Mais plus en niant. Plus en chuchotant.",
      },
      {
        authorId: "sebastien",
        kind: "position",
        text: "Remarquez qui a poussé à l'écarter — et qui en paie le prix. L'héritier joue, la maison brûle.",
      },
    ];
  }

  if (phase === 3) {
    const honor = flags.honoredDebt;
    return [
      {
        authorId: "system",
        kind: "system",
        text: honor
          ? "La dette est reconnue. Reste à savoir qui la portera — et qui, demain, tiendra la Table."
          : "La dette est contestée. Reste à savoir qui parlera au nom du Cercle — et qui en subira l'affront.",
      },
      {
        authorId: "paul",
        kind: "position",
        text: "J'ai tenu cette maison quand vous appreniez à signer. Ce n'est pas à l'héritier de la solder comme un trophée.",
      },
      {
        authorId: "nano",
        kind: "message",
        text: honor
          ? "Celui qui paie doit aussi pouvoir parler. Sinon ce n'est plus de l'honneur, c'est de la servitude."
          : "Nous avons reculé. Si Paul retient encore la Table, qu'il assume l'offense jusqu'au bout.",
      },
      {
        authorId: "tiffany",
        kind: "message",
        text: "Je suivrai celui qui sait conclure. Le Cercle n'a pas besoin d'un martyr. Il a besoin d'une issue.",
      },
      {
        authorId: "jannie",
        kind: "message",
        text: "Deux camps, déjà. Je peux encore les faire s'asseoir. Après le vote, plus rien ne se recoud.",
      },
      {
        authorId: "mazoyeur",
        kind: "position",
        text: honor
          ? "Vous avez reconnu. Bien. Désignez celui qui me fera foi — je n'accepte pas un conseil pour débiteur."
          : "Renégocier, c'est déjà avouer. Choisissez un visage. J'aimerais savoir à qui m'adresser quand je reviendrai.",
      },
      {
        authorId: "sebastien",
        kind: "position",
        text: "Donnez la Table à PA et vous donnerez la maison à son ambition. Paul n'est pas aimable. Il est prévisible.",
      },
    ];
  }

  return [];
}

export const ACCUSE_REACTIONS: Record<CharacterId, string> = {
  pa: "Vous accusez l'héritier à sa propre succession. Très bien. La Table a de la mémoire — et moi aussi.",
  paul: "Vous m'accusez à ma propre Table. Souvenez-vous-en le jour où vous n'aurez plus que votre nom pour vous couvrir.",
  nano: "Si vous me visez, visez juste. L'honneur n'est pas une arme d'apparat.",
  tiffany: "Accusez. Cela ne change pas les chiffres. Cela change seulement qui paiera le prochain silence.",
  sebastien: "Enfin. Montrez votre vrai visage. La Table verra lequel de nous deux tremble.",
  marienoel: "Mes archives n'ont pas besoin d'être défendues. Elles n'ont besoin que d'être lues.",
  jannie: "Vous déchirez ce que je tente de tenir. C'est votre droit. Ce n'est pas votre intérêt.",
  mazoyeur: "Accusez le créancier. C'est original. Cela n'efface pas la signature.",
  natale: "Vous accusez celui qui est déjà parti une fois. Très bien. Je sais m'en aller. Je sais aussi rester.",
};

export const PROTECT_REACTIONS: Record<CharacterId, string> = {
  pa: "L'héritier sous votre aile. Un geste qu'on n'oublie pas — surtout venant de cette chaise.",
  paul: "Vous me protégez. Étrange. Ou habile. Je n'oublie pas les gestes utiles.",
  nano: "Merci. Ce n'est pas de la faiblesse que d'accepter un bouclier — c'est de la mesure.",
  tiffany: "Un allié, enfin. Tenez votre protection jusqu'au vote. Les paroles, elles, s'évaporent.",
  sebastien: "Me protéger ? Pour mieux me tenir. Je vois le fil. Je le couperai plus tard.",
  marienoel: "Protégez-moi si vous voulez. Protégez surtout ce que les papiers disent.",
  jannie: "Vous me donnez de l'air. J'en ferai un pont — ou une sortie, selon le vent.",
  mazoyeur: "Inhabituel. Couvrir le créancier. Nous reparlerons, vous et moi.",
  natale: "Me protéger. Après m'avoir laissé la porte. C'est un début. Ce n'est pas encore une chaise.",
};

export const POWER_RESENT: CharacterId[] = ["pa", "paul", "sebastien", "tiffany", "mazoyeur"];

export function powerLine(id: CharacterId, lean: VoteChoice, voteId: string): string {
  const def = VOTES[voteId];
  const side = lean === "a" ? def.optionA : def.optionB;
  const openings: Record<CharacterId, string> = {
    pa: `Vous me tirez la langue comme à un enfant. Voici : « ${side} ». Que la Table voie qui mène qui.`,
    paul: `Puisque vous m'y forcez : je tranche pour « ${side} ». N'exigez plus ma voix comme un dû.`,
    nano: `Vous voulez une position. La voici, sans ornement : « ${side} ». Que la Table s'en souvienne.`,
    tiffany: `Très bien. Cartes sur table : « ${side} ». J'attends maintenant que les autres cessent de feindre.`,
    sebastien: `Vous me tirez la langue. Voici donc : « ${side} ». Que chacun voie qui mène qui.`,
    marienoel: `Je n'aime pas les injonctions. Les faits, eux, disent « ${side} ». C'est tout ce que je dois.`,
    jannie: `Vous me mettez au milieu. Soit. « ${side} ». Que personne ne prétende n'avoir pas entendu.`,
    mazoyeur: `Vous ordonnez au créancier. Amusant. Ma voix : « ${side} ». Elle n'était déjà pas un secret.`,
    natale: `Vous me tirez de l'ombre. Soit. « ${side} ». Un prodigue qui vote, c'est déjà un fils qui revient.`,
  };
  return openings[id];
}

export const JOURNAL_PHASE: Record<1 | 2 | 3, { title: string; body: (flags: Record<string, boolean>) => string }> =
  {
    1: {
      title: "La lettre",
      body: () =>
        "Le Mazoyeur a écrit. La Table s'est ouverte plus tôt que prévu. Chacun a déjà choisi un masque.",
    },
    2: {
      title: "1998",
      body: (flags) =>
        flags.receivedMazoyeur
          ? "Le Mazoyeur a parlé à visage découvert. La dette n'est pas de l'argent — c'est une place. Paul nie la portée, pas la signature."
          : "Écarter Le Mazoyeur n'a rien étouffé. La lettre circule. La maison sait, et sait que vous avez fermé la porte.",
    },
    3: {
      title: "Le partage",
      body: (flags) =>
        flags.honoredDebt
          ? "La dette est reconnue. Le Cercle se fend sur une seule question : qui la portera, et qui commandera après."
          : "La dette est contestée. Il faut un visage pour l'offense — ou pour la suite. Le Cercle ne peut plus rester sans tête.",
    },
  };

export function voteJournal(
  voteId: string,
  result: VoteChoice | "tie",
): { title: string; body: string } {
  const extra = EXTRA_VOTE_JOURNAL[voteId];
  if (extra) return extra[result];
  if (voteId === "v1") {
    if (result === "a")
      return {
        title: "Audience accordée",
        body: "Le Cercle reçoit Le Mazoyeur. La porte s'ouvre. Ce qui entre ne ressortira pas par la rumeur.",
      };
    if (result === "b")
      return {
        title: "Porte close",
        body: "Le Mazoyeur n'aura pas de chaise. Il aura les couloirs. L'honneur, lui, attendra dans le courant d'air.",
      };
    return {
      title: "Partage",
      body: "La Table s'est divisée à parts égales. L'indecision, ce soir, est déjà un choix.",
    };
  }
  if (voteId === "v2") {
    if (result === "a")
      return {
        title: "La dette reconnue",
        body: "Honorer. Le mot est tombé. Reste à le payer sans se perdre, et à désigner celui qui parlera ensuite.",
      };
    if (result === "b")
      return {
        title: "La dette contestée",
        body: "Renégocier. Un affront calculé. Certains y voient de la prudence. D'autres, la fin d'une maison.",
      };
    return {
      title: "Sans majorité",
      body: "Ni honneur ni marchandage. Le vide, au Cercle, se remplira tout seul — et rarement en votre faveur.",
    };
  }
  if (voteId === "v3") {
    if (result === "a")
      return {
        title: "L'héritier désigné",
        body: "Le Cercle vous remet la voix. Ce n'est pas encore le pouvoir. C'est le droit de le prendre.",
      };
    if (result === "b")
      return {
        title: "Paul demeure",
        body: "La Table reste à Paul. Vous n'êtes pas vaincu — vous êtes reculé. La différence se joue demain.",
      };
    return {
      title: "Table partagée",
      body: "Personne n'emporte la salle. Un Cercle sans tête n'est plus un Cercle : c'est une attente.",
    };
  }
  return {
    title: "Le Cercle a tranché",
    body: "La Table a parlé. La suite s'écrira avec ce qui vient d'être voté.",
  };
}

export const INITIAL_RELATIONS: Record<CharacterId, number> = {
  pa: 0,
  paul: 8,
  nano: 12,
  tiffany: 4,
  sebastien: -18,
  marienoel: 6,
  jannie: 10,
  mazoyeur: -4,
  natale: 2,
};

export const INITIAL_STANDING: Record<CharacterId, number> = {
  pa: 42,
  paul: 58,
  nano: 44,
  tiffany: 36,
  sebastien: 40,
  marienoel: 28,
  jannie: 34,
  mazoyeur: 22,
  natale: 24,
};

const LOADOUT_REL: Record<CharacterId, Record<CharacterId, number>> = {
  pa: { pa: 0, paul: 8, nano: 12, tiffany: 4, sebastien: -18, marienoel: 6, jannie: 10, mazoyeur: -4, natale: 6 },
  paul: { pa: -6, paul: 0, nano: 14, tiffany: 6, sebastien: -8, marienoel: 4, jannie: 12, mazoyeur: -16, natale: -8 },
  nano: { pa: 10, paul: 10, nano: 0, tiffany: 2, sebastien: -4, marienoel: 8, jannie: 18, mazoyeur: 0, natale: 10 },
  tiffany: { pa: 8, paul: 4, nano: 2, tiffany: 0, sebastien: 6, marienoel: 8, jannie: 4, mazoyeur: 8, natale: 2 },
  sebastien: { pa: -20, paul: -10, nano: -2, tiffany: 8, sebastien: 0, marienoel: -4, jannie: 10, mazoyeur: 12, natale: 8 },
  marienoel: { pa: 6, paul: -4, nano: 10, tiffany: 6, sebastien: -8, marienoel: 0, jannie: 4, mazoyeur: 2, natale: 4 },
  jannie: { pa: 8, paul: 12, nano: 16, tiffany: 4, sebastien: 8, marienoel: 4, jannie: 0, mazoyeur: 0, natale: 14 },
  mazoyeur: { pa: 4, paul: -14, nano: 6, tiffany: 10, sebastien: 12, marienoel: 8, jannie: 4, mazoyeur: 0, natale: 6 },
  natale: { pa: 4, paul: -12, nano: 10, tiffany: 2, sebastien: 6, marienoel: 4, jannie: 16, mazoyeur: 4, natale: 0 },
};

export const STARTING_INFLUENCE: Record<CharacterId, number> = {
  pa: 38,
  paul: 52,
  nano: 44,
  tiffany: 40,
  sebastien: 36,
  marienoel: 34,
  jannie: 42,
  mazoyeur: 28,
  natale: 32,
};

export function relationsFor(playerId: CharacterId): Record<CharacterId, number> {
  return { ...LOADOUT_REL[playerId] };
}

export const PA_SEEDS: Record<string, { kind: "message" | "position"; text: string }> = {
  "1-1": {
    kind: "message",
    text: "Je n'ai pas demandé cette lettre. Je demande qu'on cesse de faire semblant.",
  },
  "1-2": {
    kind: "position",
    text: "Si la dette est vraie, je la porterai. Si elle est un piège, je le nommerai. Choisissez.",
  },
  "1-3": {
    kind: "position",
    text: "La Table a besoin d'une voix. La mienne est prête. Celle de Paul a assez duré.",
  },
  "2-1": {
    kind: "message",
    text: "Le second paraphe ne me fait pas peur. Lisez. Je saurai m'en servir.",
  },
  "2-2": {
    kind: "message",
    text: "Jannie a servi deux rives. Une seule me suffit — si elle est la mienne.",
  },
  "2-3": {
    kind: "position",
    text: "Un Cercle, ou deux : je ne partagerai pas une couronne pour acheter la paix.",
  },
  "3-1": {
    kind: "message",
    text: "Payez le créancier si vous voulez. Ne lui donnez pas ma Table.",
  },
  "3-2": {
    kind: "position",
    text: "Paul, le nom de Garant n'est plus un toit. Rendez-le. La maison a assez payé votre durée.",
  },
  "3-3": {
    kind: "position",
    text: "Dernière séance. Je ne suis pas venu pour un conseil. Je suis venu pour une Table.",
  },
};

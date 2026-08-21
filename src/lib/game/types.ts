export type ScreenId =
  | "home"
  | "rules"
  | "character"
  | "briefing"
  | "hub"
  | "secrets"
  | "table"
  | "actions"
  | "vote"
  | "journal"
  | "family"
  | "interlude"
  | "finale";

export type CharacterId =
  | "pa"
  | "paul"
  | "nano"
  | "tiffany"
  | "sebastien"
  | "marienoel"
  | "jannie"
  | "mazoyeur"
  | "natale";

export type NpcId = CharacterId;

export type PostKind = "system" | "message" | "position" | "reaction";

export type VoteChoice = "a" | "b" | "c";

export type ActionIntent = "menu" | "post" | "accuse" | "protect" | "power" | "ally";

export type Phase = 1 | 2 | 3 | 4;
export type Arc = 1 | 2 | 3;

export interface Post {
  id: string;
  authorId: CharacterId | "system";
  kind: PostKind;
  text: string;
  phase: number;
  order: number;
  arc?: Arc;
}

export interface JournalEntry {
  id: string;
  title: string;
  body: string;
  phase: number;
  order: number;
  arc?: Arc;
}

export interface VoteRecord {
  id: string;
  phase: number;
  playerChoice: VoteChoice | null;
  npcChoices: Partial<Record<NpcId, VoteChoice>>;
  npcRevealed: NpcId[];
  startedAt: number | null;
  resolved: boolean;
  result: VoteChoice | "tie" | null;
}

export interface GameData {
  version: number;
  screen: ScreenId;
  started: boolean;
  playerId: CharacterId;
  arc: Arc;
  phase: Phase;
  influence: number;
  actionsLeft: number;
  powerUses: number;
  posts: Post[];
  journal: JournalEntry[];
  relations: Record<CharacterId, number>;
  npcStanding: Record<CharacterId, number>;
  protectedThisPhase: NpcId[];
  accusedThisPhase: NpcId[];
  alliedThisPhase: NpcId[];
  boughtActionThisPhase: boolean;
  flags: Record<string, boolean>;
  secretsUnlocked: string[];
  knownObjectives: NpcId[];
  votes: Record<string, VoteRecord>;
  currentVoteId: string | null;
  actionIntent: ActionIntent;
  phaseFeedSeeded: string[];
  postSeq: number;
  journalSeq: number;
}

export const CHARACTER_IDS: CharacterId[] = [
  "pa",
  "paul",
  "nano",
  "tiffany",
  "sebastien",
  "marienoel",
  "jannie",
  "mazoyeur",
  "natale",
];

export const NPC_IDS = CHARACTER_IDS;

export function npcsOf(playerId: CharacterId): CharacterId[] {
  return CHARACTER_IDS.filter((id) => id !== playerId);
}

export const SAVE_VERSION = 6;
export const ACTIONS_PER_PHASE = 2;
export const EXTRA_ACTION_COST = 12;
export const VOTE_DURATION_MS = 120_000;
export const INFLUENCE_MAX = 100;

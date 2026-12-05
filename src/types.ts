export type LanguageCode = 'id' | 'en';

export type PokemonType =
  | 'normal'
  | 'fire'
  | 'water'
  | 'grass'
  | 'electric'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export type MoveCategory = 'physical' | 'special' | 'status';
export type MoveTargetType = 'single_opponent' | 'all_opponents' | 'self' | 'ally';
export type StatusCondition = 'none' | 'burn' | 'poison' | 'paralysis' | 'sleep' | 'freeze';
export type GrowthRate =
  | 'fast'
  | 'medium_fast'
  | 'medium_slow'
  | 'slow'
  | 'erratic'
  | 'fluctuating';

export type WeatherType = 'none' | 'rain' | 'sun' | 'sandstorm' | 'snow' | 'strong_winds';
export type TerrainType = 'none' | 'grassy' | 'electric' | 'psychic' | 'misty';

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spAtk: number;
  spDef: number;
  speed: number;
}

export interface MoveData {
  id: string;
  nameId: string;
  nameEn: string;
  type: PokemonType;
  category: MoveCategory;
  power: number;
  accuracy: number; // 1-100, or 0 for always hits
  maxPp: number;
  priority: number;
  target: MoveTargetType;
  statusEffect?: {
    condition: Exclude<StatusCondition, 'none'>;
    chance: number; // 0..1
  };
  statChange?: {
    target: 'self' | 'opponent';
    stat: 'atk' | 'def' | 'spAtk' | 'spDef' | 'speed';
    stages: number;
    chance: number;
  };
  drainRatio?: number;
  sfxKey?: string;
}

export interface MoveSlot {
  moveId: string;
  pp: number;
  maxPp: number;
}

export interface SpeciesData {
  id: string;
  dexNumber: number;
  name: string;
  types: [PokemonType] | [PokemonType, PokemonType];
  baseStats: BaseStats;
  growthRate: GrowthRate;
  baseExpYield: number;
  catchRate: number; // 3..255
  learnset: Array<{ level: number; moveId: string }>;
  evolution?: {
    level: number;
    intoSpeciesId: string;
  };
  frontSprite: string;
  backSprite: string;
  descriptionId: string;
  descriptionEn: string;
}

export interface PokemonInstance {
  uid: string;
  speciesId: string;
  nickname?: string;
  level: number;
  experience: number;
  growthRate: GrowthRate;
  maxHp: number;
  currentHp: number;
  stats: BaseStats;
  moves: MoveSlot[];
  status: StatusCondition;
  isFainted: boolean;
  isAllyNpc?: boolean;
}

export type TrainerDifficulty = 'easy' | 'normal' | 'strong' | 'rival' | 'gym' | 'boss';

export interface TrainerScalingConfig {
  enabled: boolean;
  fixedLevel?: boolean;
  referencePartyAverage: number;
  scalingFactor: number;
  difficulty: TrainerDifficulty;
  storyMinimum: number;
  storyMaximum: number;
}

export interface TrainerPokemonSpec {
  speciesId: string;
  baseLevel: number;
  moves?: string[];
}

export interface TrainerData {
  id: string;
  name: string;
  titleId: string;
  titleEn: string;
  isDoubleBattle: boolean;
  characterIds: string[]; // 1 for single, 2 for double trainers (e.g. ['kenny', 'eci'])
  allyCharacterId?: string; // e.g. 'dito' in opening partner battle
  allyTeam?: TrainerPokemonSpec[];
  bgmTrackId: string;
  victoryBgmTrackId: string;
  terrain?: TerrainType;
  weather?: WeatherType;
  rewardMoney: number;
  badgeId?: string;
  scaling: TrainerScalingConfig;
  team: TrainerPokemonSpec[];
  introDialogueId: string[];
  introDialogueEn: string[];
  defeatDialogueId: string[];
  defeatDialogueEn: string[];
}

export type CharacterVariant = 'fullbody' | 'chibi';
export type FacingDirection = 'left' | 'right';
export type StagePosition = 'left' | 'center' | 'right';
export type Direction = 'up' | 'down' | 'left' | 'right';

export interface CharacterPresentationConfig {
  id: string;
  displayName: string;
  roleId: string;
  roleEn: string;
  fullBodySprite?: string;
  fullBodySheet?: {
    path: string;
    frameWidth: number;
    frameHeight: number;
    frames: number;
    frameRate: number;
  };
  chibiSprite?: string;
  chibiSheet?: {
    path: string;
    frameWidth: number;
    frameHeight: number;
    cols: number;
    rows: number;
  };
  battleSprite: string;
  defaultOrientation: FacingDirection;
  supportedVariants: CharacterVariant[];
  hasApprovedOriginalArt: boolean;
  sourceArchivePath?: string;
}

export interface InventoryState {
  potion: number;
  super_potion: number;
  pokeball: number;
  greatball: number;
  antidote: number;
}

export type PlayerAppearance = 'male' | 'female';

export interface StoryFlags {
  prologueCompleted: boolean;
  starterChosen: boolean;
  starterSpeciesId?: string;
  ditoOpeningBattleDone: boolean;
  michaelRoute1BattleDone: boolean;
  alvaroRoute1EncounterDone: boolean;
  verdantGymDefeated: boolean;
  shatteredPlainsDone?: boolean;
  dunecrestGymDefeated?: boolean;
  solarisGymDefeated?: boolean;
  coralbayGymDefeated?: boolean;
  nocturneGymDefeated?: boolean;
  frostpeakGymDefeated?: boolean;
  hanamoriGymDefeated?: boolean;
  kingsguardGymDefeated?: boolean;
  e4PieterDefeated?: boolean;
  e4RicoDefeated?: boolean;
  e4YerikhoDefeated?: boolean;
  e4EstherDefeated?: boolean;
  championDefeated?: boolean;
  rayquazaEncountered?: boolean;
  knowsPokemon?: boolean;
}

export interface GameSettings {
  language: LanguageCode;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  soundEnabled: boolean;
}

export interface SaveDataV1 {
  version: 1;
  savedAt: string;
  playerName: string;
  appearance: PlayerAppearance;
  currentMapId: string;
  playerTileX: number;
  playerTileY: number;
  playerFacing: 'down' | 'up' | 'left' | 'right';
  money: number;
  badges: string[];
  party: PokemonInstance[];
  pcBox: PokemonInstance[];
  inventory: InventoryState;
  storyFlags: StoryFlags;
  defeatedTrainers: string[];
  pokedexSeen: string[];
  pokedexCaught: string[];
  checksum: string;
}

export interface BattleRewardSummary {
  battleId: string;
  expReward: number;
  moneyReward: number;
  levelUps: Array<{
    uid: string;
    speciesName: string;
    fromLevel: number;
    toLevel: number;
    learnedMoves: string[];
    evolvedInto?: string;
  }>;
}

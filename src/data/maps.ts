export type TileKind =
  | 'grass'
  | 'tall_grass'
  | 'path'
  | 'water'
  | 'tree'
  | 'wall'
  | 'floor_wood'
  | 'floor_lab'
  | 'floor_gym'
  | 'door'
  | 'roof_red'
  | 'roof_blue'
  | 'roof_green'
  | 'carpet'
  | 'table'
  | 'bed'
  | 'heal_pad'
  | 'sign'
  | 'flower'
  | 'pillar';

export interface MapWarp {
  x: number;
  y: number;
  targetMapId: string;
  targetX: number;
  targetY: number;
  targetFacing: 'down' | 'up' | 'left' | 'right';
  requiresStarter?: boolean;
}

export interface MapNpc {
  id: string;
  characterId: string;
  x: number;
  y: number;
  facing: 'down' | 'up' | 'left' | 'right';
  kind: 'story_dito' | 'starter_table' | 'healer' | 'rival_michael' | 'boss_alvaro' | 'gym_kenny_eci' | 'villager' | 'sign_map' | 'diary_save';
  nameId: string;
  nameEn: string;
  dialogueId?: string[];
  dialogueEn?: string[];
}

export interface WildEncounterEntry {
  speciesId: string;
  minLevel: number;
  maxLevel: number;
  weight: number; // Common 70%, Uncommon 25%, Rare 5%
}

export interface GameMapData {
  id: string;
  nameId: string;
  nameEn: string;
  isOutdoor: boolean;
  bgmTrackId: string;
  width: number;
  height: number;
  legend: Record<string, TileKind>;
  rows: string[];
  warps: MapWarp[];
  npcs: MapNpc[];
  wildEncounters?: WildEncounterEntry[];
}

export const SOLID_TILES: Set<TileKind> = new Set([
  'water',
  'tree',
  'wall',
  'roof_red',
  'roof_blue',
  'roof_green',
  'table',
  'bed',
  'sign',
  'pillar',
]);

export const MAPS: Record<string, GameMapData> = {
  player_bedroom: {
    id: 'player_bedroom',
    nameId: 'Kamar Pemain — Verdant Town',
    nameEn: "Player's Bedroom — Verdant Town",
    isOutdoor: false,
    bgmTrackId: 'bw_nuvema_town',
    width: 10,
    height: 8,
    legend: {
      '#': 'wall',
      '.': 'floor_wood',
      'B': 'bed',
      'T': 'table',
      'D': 'door',
      'C': 'carpet',
    },
    rows: [
      '##########',
      '#B..TT...#',
      '#........#',
      '#...CC...#',
      '#...CC...#',
      '#........#',
      '#....D...#',
      '##########',
    ],
    warps: [
      {
        x: 5,
        y: 6,
        targetMapId: 'verdant_town',
        targetX: 4,
        targetY: 9,
        targetFacing: 'down',
      },
    ],
    npcs: [
      {
        id: 'bedroom_diary',
        characterId: 'healer',
        x: 4,
        y: 1,
        facing: 'down',
        kind: 'diary_save',
        nameId: 'Buku Catatan',
        nameEn: 'Journey Diary',
        dialogueId: ['Kamu menuliskan catatan perjalananmu. Kunjungi Lab Profesor Dito di timur Verdant Town!'],
        dialogueEn: ["You jot down notes for your journey. Visit Professor Dito's Lab on the east side of Verdant Town!"],
      },
    ],
  },

  verdant_town: {
    id: 'verdant_town',
    nameId: 'Verdant Town',
    nameEn: 'Verdant Town',
    isOutdoor: true,
    bgmTrackId: 'bw_nuvema_town',
    width: 22,
    height: 16,
    legend: {
      'T': 'tree',
      ',': 'grass',
      '.': 'path',
      '~': 'water',
      'f': 'flower',
      'R': 'roof_red',
      'B': 'roof_blue',
      'G': 'roof_green',
      '#': 'wall',
      'D': 'door',
      'S': 'sign',
    },
    rows: [
      'TTTTTTTTTT..TTTTTTTTTT',
      'T,,f,,,,,,..,,,,,,f,,T',
      'T,GGGG,,,,..,,,BBBB,,T',
      'T,G##G,,,,..,,,B##B,,T',
      'T,#D##,,,,..,,,##D#,,T',
      'T,,..,,,,,..,,,,,..,,T',
      'T,,................,,T',
      'T,,.RRRR,,S,,BBBB..,,T',
      'T,,.R##R,,,,,B##B..,,T',
      'T,,.#D##,,,,,##D#..,,T',
      'T,,..,,,,,..,,,,,..,,T',
      'T,,f,............,f,,T',
      'T,,,,....~~~~....,,,,T',
      'T,,,,...~~~~~~...,,,,T',
      'T,,,,,,,~~~~~~,,,,,,,T',
      'TTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [
      // North exit to Everlight Route 1
      { x: 10, y: 0, targetMapId: 'everlight_route_1', targetX: 9, targetY: 14, targetFacing: 'up', requiresStarter: true },
      { x: 11, y: 0, targetMapId: 'everlight_route_1', targetX: 10, targetY: 14, targetFacing: 'up', requiresStarter: true },
      // Verdant Gym (top-left green roof)
      { x: 3, y: 4, targetMapId: 'verdant_gym', targetX: 6, targetY: 10, targetFacing: 'up', requiresStarter: true },
      // Professor Dito's Lab (top-right blue roof)
      { x: 17, y: 4, targetMapId: 'dito_lab', targetX: 6, targetY: 10, targetFacing: 'up' },
      // Player's House (bottom-left red roof)
      { x: 4, y: 9, targetMapId: 'player_bedroom', targetX: 5, targetY: 5, targetFacing: 'up' },
      // Healing Station / Pokémon Center door (bottom-right blue roof -> heal directly or Lab? Let's make a dedicated Healer NPC outside too + indoor lab)
      { x: 17, y: 9, targetMapId: 'dito_lab', targetX: 6, targetY: 10, targetFacing: 'up' },
    ],
    npcs: [
      {
        id: 'town_map_sign',
        characterId: 'healer',
        x: 10,
        y: 7,
        facing: 'down',
        kind: 'sign_map',
        nameId: 'Papan Peta Aetheria',
        nameEn: 'Aetheria Region Map Board',
      },
      {
        id: 'verdant_healer',
        characterId: 'healer',
        x: 15,
        y: 10,
        facing: 'down',
        kind: 'healer',
        nameId: 'Perawat Pusat Pokémon',
        nameEn: 'Pokémon Center Healer',
      },
      {
        id: 'verdant_villager',
        characterId: 'eci',
        x: 7,
        y: 6,
        facing: 'down',
        kind: 'villager',
        nameId: 'Warga Verdant',
        nameEn: 'Verdant Resident',
        dialogueId: [
          'Langit di atas Verdant Town belakangan terasa aneh... angin seolah berhenti sesaat.',
          'Profesor Dito menunggumu di Laboratorium di timur laut! Setelah memilih Pokémon, kamu bisa menantang Verdant Gym di barat laut.',
        ],
        dialogueEn: [
          'The sky above Verdant Town has felt strange lately... the winds pause unnaturally.',
          "Professor Dito is waiting at his Lab to the northeast! Once you choose a Pokémon, you can challenge Verdant Gym to the northwest.",
        ],
      },
    ],
  },

  dito_lab: {
    id: 'dito_lab',
    nameId: 'Laboratorium Riset Profesor Dito',
    nameEn: "Professor Dito's Research Lab",
    isOutdoor: false,
    bgmTrackId: 'bw_juniper_lab',
    width: 13,
    height: 12,
    legend: {
      '#': 'wall',
      '.': 'floor_lab',
      'T': 'table',
      'C': 'carpet',
      'D': 'door',
      'H': 'heal_pad',
    },
    rows: [
      '#############',
      '#TT.......TT#',
      '#...........#',
      '#....TTT....#',
      '#...........#',
      '#...........#',
      '#....CCC....#',
      '#....CCC....#',
      '#..H.....T..#',
      '#...........#',
      '#.....D.....#',
      '#############',
    ],
    warps: [
      {
        x: 6,
        y: 10,
        targetMapId: 'verdant_town',
        targetX: 17,
        targetY: 5,
        targetFacing: 'down',
      },
    ],
    npcs: [
      {
        id: 'lab_dito',
        characterId: 'dito',
        x: 6,
        y: 2,
        facing: 'down',
        kind: 'story_dito',
        nameId: 'Profesor Dito',
        nameEn: 'Professor Dito',
      },
      {
        id: 'starter_table',
        characterId: 'dito',
        x: 6,
        y: 3,
        facing: 'down',
        kind: 'starter_table',
        nameId: 'Meja Poké Ball Starter',
        nameEn: 'Starter Poké Ball Table',
      },
      {
        id: 'lab_healer',
        characterId: 'healer',
        x: 3,
        y: 8,
        facing: 'right',
        kind: 'healer',
        nameId: 'Mesin Pemulihan Lab',
        nameEn: 'Lab Healing Station',
      },
    ],
  },

  everlight_route_1: {
    id: 'everlight_route_1',
    nameId: 'Everlight Route 1',
    nameEn: 'Everlight Route 1',
    isOutdoor: true,
    bgmTrackId: 'bw_route_1',
    width: 20,
    height: 16,
    legend: {
      'T': 'tree',
      ',': 'grass',
      'w': 'tall_grass',
      '.': 'path',
      'f': 'flower',
      '~': 'water',
      'P': 'pillar',
    },
    rows: [
      'TTTTTTTTTTTTTTTTTTTT',
      'T,,,,P........P,,,,T',
      'T,wwww........wwww,T',
      'T,wwww...ff...wwww,T',
      'T,,,,,,,,..,,,,,,,,T',
      'T,wwww,,,..,,,wwww,T',
      'T,wwww,,,..,,,wwww,T',
      'T,,,,,,,,..,,,,,,,,T',
      'T,,,~~,,,..,,,ww,,,T',
      'T,,,~~,,,..,,,ww,,,T',
      'T,,,,,,,,..,,,,,,,,T',
      'T,wwww,,,..,,,wwww,T',
      'T,wwww,,,..,,,wwww,T',
      'T,,f,,,,,..,,,,,f,,T',
      'T,,,,,,,,..,,,,,,,,T',
      'TTTTTTTTT..TTTTTTTTT',
    ],
    warps: [
      { x: 9, y: 15, targetMapId: 'verdant_town', targetX: 10, targetY: 1, targetFacing: 'down' },
      { x: 10, y: 15, targetMapId: 'verdant_town', targetX: 11, targetY: 1, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'route1_michael',
        characterId: 'michael',
        x: 9,
        y: 8,
        facing: 'down',
        kind: 'rival_michael',
        nameId: 'Rival Michael',
        nameEn: 'Rival Michael',
      },
      {
        id: 'route1_alvaro',
        characterId: 'alvaro',
        x: 10,
        y: 2,
        facing: 'down',
        kind: 'boss_alvaro',
        nameId: 'Alvaro (Shattered)',
        nameEn: 'Alvaro (Shattered)',
      },
    ],
    // Matches Database_Wild_Pokemon_Aetheria.pdf (Verdant Town & Everlight Plains)
    // Common 70%, Uncommon 25%, Rare 5%
    wildEncounters: [
      { speciesId: 'pidgey', minLevel: 4, maxLevel: 6, weight: 25 },
      { speciesId: 'sentret', minLevel: 4, maxLevel: 6, weight: 23 },
      { speciesId: 'hoppip', minLevel: 4, maxLevel: 7, weight: 22 },
      { speciesId: 'caterpie', minLevel: 4, maxLevel: 6, weight: 25 },
      { speciesId: 'eevee', minLevel: 6, maxLevel: 8, weight: 5 },
    ],
  },

  verdant_gym: {
    id: 'verdant_gym',
    nameId: 'Verdant Gym — Tipe Grass (Ganda)',
    nameEn: 'Verdant Gym — Grass Type (Double)',
    isOutdoor: false,
    bgmTrackId: 'fan_mystery_puzzle',
    width: 13,
    height: 12,
    legend: {
      '#': 'wall',
      '.': 'floor_gym',
      'f': 'flower',
      'P': 'pillar',
      'C': 'carpet',
      'D': 'door',
      '~': 'water',
    },
    rows: [
      '#############',
      '#fP.......Pf#',
      '#....CCC....#',
      '#....CCC....#',
      '#..f.....f..#',
      '#P..~...~..P#',
      '#...~...~...#',
      '#....CCC....#',
      '#....CCC....#',
      '#fP.......Pf#',
      '#.....D.....#',
      '#############',
    ],
    warps: [
      {
        x: 6,
        y: 10,
        targetMapId: 'verdant_town',
        targetX: 3,
        targetY: 5,
        targetFacing: 'down',
      },
    ],
    npcs: [
      {
        id: 'gym_kenny',
        characterId: 'kenny',
        x: 5,
        y: 2,
        facing: 'down',
        kind: 'gym_kenny_eci',
        nameId: 'Kenny & Eci',
        nameEn: 'Kenny & Eci',
      },
      {
        id: 'gym_eci',
        characterId: 'eci',
        x: 7,
        y: 2,
        facing: 'down',
        kind: 'gym_kenny_eci',
        nameId: 'Kenny & Eci',
        nameEn: 'Kenny & Eci',
      },
    ],
  },
};

export function getMap(mapId: string): GameMapData {
  return MAPS[mapId] ?? MAPS.verdant_town;
}

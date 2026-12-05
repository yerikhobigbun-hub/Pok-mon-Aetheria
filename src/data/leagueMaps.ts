import type { GameMapData } from './maps';

function makeGymInterior(opts: {
  id: string;
  nameId: string;
  nameEn: string;
  bgmTrackId: string;
  returnMapId: string;
  returnX: number;
  returnY: number;
  wallTile: 'wall' | 'sandstone' | 'ice_wall' | 'castle_wall';
  floorTile: 'floor_lab' | 'floor_gym' | 'floor_sand' | 'floor_ice' | 'floor_dark' | 'floor_marble';
  leaderId: string;
  leaderNameId: string;
  leaderNameEn: string;
  trainerId: string;
}): GameMapData {
  return {
    id: opts.id,
    nameId: opts.nameId,
    nameEn: opts.nameEn,
    isOutdoor: false,
    bgmTrackId: opts.bgmTrackId,
    width: 13,
    height: 12,
    legend: {
      '#': opts.wallTile,
      '.': opts.floorTile,
      'P': 'pillar',
      'C': 'carpet',
      'D': 'door',
    },
    rows: [
      '#############',
      '#P.........P#',
      '#....CCC....#',
      '#....CCC....#',
      '#..P.....P..#',
      '#...........#',
      '#..P.....P..#',
      '#....CCC....#',
      '#....CCC....#',
      '#P.........P#',
      '#.....D.....#',
      '#############',
    ],
    warps: [
      {
        x: 6,
        y: 10,
        targetMapId: opts.returnMapId,
        targetX: opts.returnX,
        targetY: opts.returnY,
        targetFacing: 'down',
      },
    ],
    npcs: [
      {
        id: `${opts.id}_leader`,
        characterId: opts.leaderId,
        x: 6,
        y: 2,
        facing: 'down',
        kind: 'trainer_battle',
        trainerId: opts.trainerId,
        nameId: opts.leaderNameId,
        nameEn: opts.leaderNameEn,
      },
    ],
  };
}

function makeCityHub(opts: {
  id: string;
  nameId: string;
  nameEn: string;
  bgmTrackId: string;
  borderTile: 'tree' | 'sandstone' | 'ice_wall' | 'castle_wall' | 'water';
  groundTile: 'grass' | 'sand' | 'snow' | 'floor_dark' | 'floor_marble';
  roofTile: 'roof_blue' | 'roof_amber' | 'roof_green' | 'roof_red' | 'roof_purple';
  southMapId: string;
  northMapId: string;
  gymMapId: string;
  guideCharId: string;
  guideNameId: string;
  guideNameEn: string;
  guideId: string[];
  guideEn: string[];
  wildEncounters: GameMapData['wildEncounters'];
}): GameMapData {
  return {
    id: opts.id,
    nameId: opts.nameId,
    nameEn: opts.nameEn,
    isOutdoor: true,
    bgmTrackId: opts.bgmTrackId,
    width: 20,
    height: 15,
    legend: {
      'B': opts.borderTile,
      ',': opts.groundTile,
      'w': 'tall_grass',
      '.': 'path',
      'R': opts.roofTile,
      'M': 'roof_blue',
      '#': 'wall',
      'D': 'door',
      'K': 'pc_terminal',
      'S': 'sign',
    },
    rows: [
      'BBBBBBBBB..BBBBBBBBB',
      'B,www,,,,..,,,,www,B',
      'B,RRRR,,,..,,,MMMM,B',
      'B,R##R,,,..,,,M##M,B',
      'B,#D##,,,..,,,##D#,B',
      'B,,..,,,,..,,,,..,,B',
      'B,,..............,,B',
      'B,,.....S..K.....,,B',
      'B,,..............,,B',
      'B,www,,,,..,,,,www,B',
      'B,www,,,,..,,,,www,B',
      'B,,,,,,,,..,,,,,,,,B',
      'B,,,,,,,,..,,,,,,,,B',
      'B,,,,,,,,..,,,,,,,,B',
      'BBBBBBBBB..BBBBBBBBB',
    ],
    warps: [
      { x: 9, y: 0, targetMapId: opts.northMapId, targetX: 9, targetY: 13, targetFacing: 'up' },
      { x: 10, y: 0, targetMapId: opts.northMapId, targetX: 10, targetY: 13, targetFacing: 'up' },
      { x: 9, y: 14, targetMapId: opts.southMapId, targetX: 9, targetY: 1, targetFacing: 'down' },
      { x: 10, y: 14, targetMapId: opts.southMapId, targetX: 10, targetY: 1, targetFacing: 'down' },
      // Gym door at (3, 4)
      { x: 3, y: 4, targetMapId: opts.gymMapId, targetX: 6, targetY: 9, targetFacing: 'up' },
      // Center decorative door stays in town
      { x: 16, y: 4, targetMapId: opts.id, targetX: 16, targetY: 5, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: `${opts.id}_healer`,
        characterId: 'healer',
        x: 15,
        y: 6,
        facing: 'down',
        kind: 'healer',
        nameId: 'Perawat Pusat Pokémon',
        nameEn: 'Pokémon Center Healer',
      },
      {
        id: `${opts.id}_mart`,
        characterId: 'mart_clerk',
        x: 13,
        y: 6,
        facing: 'down',
        kind: 'mart_clerk',
        nameId: 'Poké Mart',
        nameEn: 'Poké Mart',
      },
      {
        id: `${opts.id}_pc`,
        characterId: 'healer',
        x: 11,
        y: 7,
        facing: 'down',
        kind: 'pc_terminal',
        nameId: 'Terminal PC Box',
        nameEn: 'PC Box Terminal',
      },
      {
        id: `${opts.id}_sign`,
        characterId: 'healer',
        x: 8,
        y: 7,
        facing: 'down',
        kind: 'sign_map',
        nameId: 'Papan Peta & Fast Travel',
        nameEn: 'Region Map & Fast Travel',
      },
      {
        id: `${opts.id}_guide`,
        characterId: opts.guideCharId,
        x: 6,
        y: 6,
        facing: 'down',
        kind: 'villager',
        nameId: opts.guideNameId,
        nameEn: opts.guideNameEn,
        dialogueId: opts.guideId,
        dialogueEn: opts.guideEn,
      },
    ],
    wildEncounters: opts.wildEncounters,
  };
}

export const LEAGUE_AND_GYM_MAPS: Record<string, GameMapData> = {
  // === GYM 3: SOLARIS CITY (ELECTRIC — WILLIAM) ===
  solaris_city: makeCityHub({
    id: 'solaris_city',
    nameId: 'Solaris City — Kota Energi',
    nameEn: 'Solaris City — Energy Hub',
    bgmTrackId: 'bw_juniper_lab',
    borderTile: 'castle_wall',
    groundTile: 'floor_marble',
    roofTile: 'roof_amber',
    southMapId: 'dunecrest_city',
    northMapId: 'coralbay_city',
    gymMapId: 'solaris_gym',
    guideCharId: 'william',
    guideNameId: 'Teknisi Solaris',
    guideNameEn: 'Solaris Technician',
    guideId: ['Solaris Gym (Electric) dipimpin William! Gunakan tipe Ground untuk meredam Electric Terrain.'],
    guideEn: ['Solaris Gym (Electric) is led by William! Ground-types excel against his Electric Terrain.'],
    wildEncounters: [
      { speciesId: 'pikachu', minLevel: 17, maxLevel: 21, weight: 40 },
      { speciesId: 'magnemite', minLevel: 18, maxLevel: 21, weight: 40 },
      { speciesId: 'magneton', minLevel: 21, maxLevel: 23, weight: 20 },
    ],
  }),
  solaris_gym: makeGymInterior({
    id: 'solaris_gym',
    nameId: 'Solaris Gym — Tipe Electric',
    nameEn: 'Solaris Gym — Electric Type',
    bgmTrackId: 'fan_vs_electric_gym',
    returnMapId: 'solaris_city',
    returnX: 3,
    returnY: 5,
    wallTile: 'wall',
    floorTile: 'floor_lab',
    leaderId: 'william',
    leaderNameId: 'Pemimpin Gym William',
    leaderNameEn: 'Gym Leader William',
    trainerId: 'solaris_gym_william',
  }),

  // === GYM 4: CORALBAY CITY (WATER — AREL) ===
  coralbay_city: makeCityHub({
    id: 'coralbay_city',
    nameId: 'Coralbay City — Pelabuhan Karang',
    nameEn: 'Coralbay City — Coral Harbor',
    bgmTrackId: 'fan_abyssal_trench',
    borderTile: 'water',
    groundTile: 'sand',
    roofTile: 'roof_blue',
    southMapId: 'solaris_city',
    northMapId: 'nocturne_city',
    gymMapId: 'coralbay_gym',
    guideCharId: 'arel',
    guideNameId: 'Pelaut Coralbay',
    guideNameEn: 'Coralbay Sailor',
    guideId: ['Coralbay Gym (Water) dipimpin Arel! Hujan deras di akuarium meningkatkan jurus Air sebesar 1,5×.'],
    guideEn: ['Coralbay Gym (Water) is led by Arel! Heavy rain inside boosts Water moves by 1.5×.'],
    wildEncounters: [
      { speciesId: 'squirtle', minLevel: 22, maxLevel: 25, weight: 35 },
      { speciesId: 'wartortle', minLevel: 24, maxLevel: 27, weight: 35 },
      { speciesId: 'lapras', minLevel: 25, maxLevel: 28, weight: 30 },
    ],
  }),
  coralbay_gym: makeGymInterior({
    id: 'coralbay_gym',
    nameId: 'Coralbay Gym — Tipe Water',
    nameEn: 'Coralbay Gym — Water Type',
    bgmTrackId: 'fan_abyssal_trench',
    returnMapId: 'coralbay_city',
    returnX: 3,
    returnY: 5,
    wallTile: 'wall',
    floorTile: 'floor_lab',
    leaderId: 'arel',
    leaderNameId: 'Pemimpin Gym Arel',
    leaderNameEn: 'Gym Leader Arel',
    trainerId: 'coralbay_gym_arel',
  }),

  // === GYM 5: NOCTURNE CITY (GHOST — DION) ===
  nocturne_city: makeCityHub({
    id: 'nocturne_city',
    nameId: 'Nocturne City — Kota Berkabut',
    nameEn: 'Nocturne City — Hollowmist Town',
    bgmTrackId: 'fan_nocturne_hollowmist',
    borderTile: 'tree',
    groundTile: 'floor_dark',
    roofTile: 'roof_purple',
    southMapId: 'coralbay_city',
    northMapId: 'frostpeak_city',
    gymMapId: 'nocturne_gym',
    guideCharId: 'dion',
    guideNameId: 'Penjaga Nocturne',
    guideNameEn: 'Nocturne Watcher',
    guideId: ['Mansion Nocturne Gym (Ghost) dipimpin Dion! Hati-hati terhadap Gengar & Banette miliknya.'],
    guideEn: ['Nocturne Gym’s Ghost mansion is led by Dion! Beware his swift Gengar and Banette.'],
    wildEncounters: [
      { speciesId: 'shuppet', minLevel: 28, maxLevel: 31, weight: 40 },
      { speciesId: 'banette', minLevel: 31, maxLevel: 34, weight: 35 },
      { speciesId: 'gengar', minLevel: 32, maxLevel: 35, weight: 25 },
    ],
  }),
  nocturne_gym: makeGymInterior({
    id: 'nocturne_gym',
    nameId: 'Nocturne Gym — Tipe Ghost',
    nameEn: 'Nocturne Gym — Ghost Type',
    bgmTrackId: 'fan_nocturne_hollowmist',
    returnMapId: 'nocturne_city',
    returnX: 3,
    returnY: 5,
    wallTile: 'castle_wall',
    floorTile: 'floor_dark',
    leaderId: 'dion',
    leaderNameId: 'Pemimpin Gym Dion',
    leaderNameEn: 'Gym Leader Dion',
    trainerId: 'nocturne_gym_dion',
  }),

  // === GYM 6: FROSTPEAK CITY (ICE — FIDEL) ===
  frostpeak_city: makeCityHub({
    id: 'frostpeak_city',
    nameId: 'Frostpeak City — Puncak Salju',
    nameEn: 'Frostpeak City — Frozen Summit',
    bgmTrackId: 'fan_vs_ice_gym',
    borderTile: 'ice_wall',
    groundTile: 'snow',
    roofTile: 'roof_blue',
    southMapId: 'nocturne_city',
    northMapId: 'hanamori_city',
    gymMapId: 'frostpeak_gym',
    guideCharId: 'fidel',
    guideNameId: 'Pendaki Frostpeak',
    guideNameEn: 'Frostpeak Climber',
    guideId: ['Fidel menjaga segel gunung di Frostpeak Gym (Ice)! Jurus Fire, Fighting, dan Steel sangat efektif.'],
    guideEn: ['Fidel guards the mountain seal at Frostpeak Gym (Ice)! Fire, Fighting, and Steel excel here.'],
    wildEncounters: [
      { speciesId: 'snorunt', minLevel: 34, maxLevel: 37, weight: 50 },
      { speciesId: 'glalie', minLevel: 37, maxLevel: 40, weight: 30 },
      { speciesId: 'lapras', minLevel: 36, maxLevel: 39, weight: 20 },
    ],
  }),
  frostpeak_gym: makeGymInterior({
    id: 'frostpeak_gym',
    nameId: 'Frostpeak Gym — Tipe Ice',
    nameEn: 'Frostpeak Gym — Ice Type',
    bgmTrackId: 'fan_vs_ice_gym',
    returnMapId: 'frostpeak_city',
    returnX: 3,
    returnY: 5,
    wallTile: 'ice_wall',
    floorTile: 'floor_ice',
    leaderId: 'fidel',
    leaderNameId: 'Pemimpin Gym Fidel (Ice)',
    leaderNameEn: 'Gym Leader Fidel (Ice)',
    trainerId: 'frostpeak_gym_fidel',
  }),

  // === GYM 7: HANAMORI CITY (PSYCHIC — CESSA) ===
  hanamori_city: makeCityHub({
    id: 'hanamori_city',
    nameId: 'Hanamori City — Kuil Bunga',
    nameEn: 'Hanamori City — Blossom Shrine',
    bgmTrackId: 'fan_vs_psychic_gym',
    borderTile: 'tree',
    groundTile: 'grass',
    roofTile: 'roof_purple',
    southMapId: 'frostpeak_city',
    northMapId: 'kingsguard_city',
    gymMapId: 'hanamori_gym',
    guideCharId: 'cessa',
    guideNameId: 'Penjaga Kuil Hanamori',
    guideNameEn: 'Hanamori Shrine Keeper',
    guideId: ['Hanamori Gym (Psychic) dipimpin Cessa! Psychic Terrain memperkuat serangan psikis 1,3×.'],
    guideEn: ['Hanamori Gym (Psychic) is led by Cessa! Psychic Terrain boosts Psychic attacks by 1.3×.'],
    wildEncounters: [
      { speciesId: 'baltoy', minLevel: 40, maxLevel: 43, weight: 35 },
      { speciesId: 'espeon', minLevel: 42, maxLevel: 45, weight: 35 },
      { speciesId: 'gardevoir', minLevel: 44, maxLevel: 46, weight: 30 },
    ],
  }),
  hanamori_gym: makeGymInterior({
    id: 'hanamori_gym',
    nameId: 'Hanamori Gym — Tipe Psychic',
    nameEn: 'Hanamori Gym — Psychic Type',
    bgmTrackId: 'fan_vs_psychic_gym',
    returnMapId: 'hanamori_city',
    returnX: 3,
    returnY: 5,
    wallTile: 'castle_wall',
    floorTile: 'floor_marble',
    leaderId: 'cessa',
    leaderNameId: 'Pemimpin Gym Cessa',
    leaderNameEn: 'Gym Leader Cessa',
    trainerId: 'hanamori_gym_cessa',
  }),

  // === GYM 8: KINGSGUARD CITY (DRAGON — LEVIN) ===
  kingsguard_city: makeCityHub({
    id: 'kingsguard_city',
    nameId: 'Kingsguard City — Kastil Naga',
    nameEn: 'Kingsguard City — Dragon Citadel',
    bgmTrackId: 'fan_mystery_puzzle',
    borderTile: 'castle_wall',
    groundTile: 'floor_marble',
    roofTile: 'roof_red',
    southMapId: 'hanamori_city',
    northMapId: 'aetheria_league',
    gymMapId: 'kingsguard_gym',
    guideCharId: 'levin',
    guideNameId: 'Ksatria Kingsguard',
    guideNameEn: 'Kingsguard Knight',
    guideId: [
      'Kingsguard Gym adalah Gym ke-8 (Dragon) yang dipimpin Levin!',
      'Setelah meraih Royal Badge, lanjutkan ke utara menuju Liga Pokémon Aetheria!',
    ],
    guideEn: [
      'Kingsguard Gym is the 8th Gym (Dragon), led by Levin!',
      'Once you win the Royal Badge, march north into the Aetheria Pokémon League!',
    ],
    wildEncounters: [
      { speciesId: 'altaria', minLevel: 46, maxLevel: 50, weight: 45 },
      { speciesId: 'charizard', minLevel: 48, maxLevel: 51, weight: 30 },
      { speciesId: 'dragonite', minLevel: 50, maxLevel: 53, weight: 25 },
    ],
  }),
  kingsguard_gym: makeGymInterior({
    id: 'kingsguard_gym',
    nameId: 'Kingsguard Gym — Tipe Dragon',
    nameEn: 'Kingsguard Gym — Dragon Type',
    bgmTrackId: 'bw_trainer_battle',
    returnMapId: 'kingsguard_city',
    returnX: 3,
    returnY: 5,
    wallTile: 'castle_wall',
    floorTile: 'floor_marble',
    leaderId: 'levin',
    leaderNameId: 'Pemimpin Gym Levin',
    leaderNameEn: 'Gym Leader Levin',
    trainerId: 'kingsguard_gym_levin',
  }),

  // === AETHERIA POKÉMON LEAGUE (ELITE FOUR: PIETER, RICO, YERIKHO, ESTHER + CHAMPION) ===
  aetheria_league: {
    id: 'aetheria_league',
    nameId: 'Liga Pokémon Aetheria — Elite Four & Champion',
    nameEn: 'Aetheria Pokémon League — Elite Four & Champion',
    isOutdoor: false,
    bgmTrackId: 'fan_vs_elite_four_champion',
    width: 19,
    height: 16,
    legend: {
      '#': 'castle_wall',
      '.': 'floor_marble',
      'C': 'carpet',
      'P': 'pillar',
      'D': 'door',
      'K': 'pc_terminal',
      'H': 'heal_pad',
    },
    rows: [
      '#########.#########',
      '#P......C........P#',
      '#.......C.........#',
      '#...P..CCC..P.....#',
      '#.......C.........#',
      '#..P....C....P....#',
      '#.......C.........#',
      '#..P....C....P....#',
      '#.......C.........#',
      '#..P....C....P....#',
      '#.......C.........#',
      '#..H....C....K....#',
      '#.......C.........#',
      '#.......C.........#',
      '#.......D.........#',
      '###################',
    ],
    warps: [
      { x: 9, y: 0, targetMapId: 'skybound_pillar', targetX: 6, targetY: 11, targetFacing: 'up' },
      { x: 8, y: 14, targetMapId: 'kingsguard_city', targetX: 9, targetY: 1, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'league_healer',
        characterId: 'healer',
        x: 3,
        y: 11,
        facing: 'right',
        kind: 'healer',
        nameId: 'Pemulihan Liga',
        nameEn: 'League Healer',
      },
      {
        id: 'league_mart',
        characterId: 'mart_clerk',
        x: 5,
        y: 12,
        facing: 'down',
        kind: 'mart_clerk',
        nameId: 'Poké Mart Liga',
        nameEn: 'League Poké Mart',
      },
      {
        id: 'league_pc',
        characterId: 'healer',
        x: 13,
        y: 11,
        facing: 'down',
        kind: 'pc_terminal',
        nameId: 'Terminal PC Liga',
        nameEn: 'League PC Terminal',
      },
      // Elite Four 1 — Pieter (Fire)
      {
        id: 'league_pieter',
        characterId: 'pieter',
        x: 5,
        y: 9,
        facing: 'right',
        kind: 'trainer_battle',
        trainerId: 'e4_pieter',
        nameId: 'Elite Four Pieter (Fire)',
        nameEn: 'Elite Four Pieter (Fire)',
      },
      // Elite Four 2 — Rico (Dark)
      {
        id: 'league_rico',
        characterId: 'rico',
        x: 11,
        y: 9,
        facing: 'left',
        kind: 'trainer_battle',
        trainerId: 'e4_rico',
        nameId: 'Elite Four Rico (Dark)',
        nameEn: 'Elite Four Rico (Dark)',
      },
      // Elite Four 3 — Yerikho (Steel)
      {
        id: 'league_yerikho',
        characterId: 'yerikho',
        x: 5,
        y: 6,
        facing: 'right',
        kind: 'trainer_battle',
        trainerId: 'e4_yerikho',
        nameId: 'Elite Four Yerikho (Steel)',
        nameEn: 'Elite Four Yerikho (Steel)',
      },
      // Elite Four 4 — Esther (Fairy)
      {
        id: 'league_esther',
        characterId: 'esther',
        x: 11,
        y: 6,
        facing: 'left',
        kind: 'trainer_battle',
        trainerId: 'e4_esther',
        nameId: 'Elite Four Esther (Fairy)',
        nameEn: 'Elite Four Esther (Fairy)',
      },
      // Aetheria Champion
      {
        id: 'league_champion',
        characterId: 'champion',
        x: 8,
        y: 3,
        facing: 'down',
        kind: 'trainer_battle',
        trainerId: 'aetheria_champion',
        nameId: 'Champion Aetheria',
        nameEn: 'Aetheria Champion',
      },
    ],
  },

  // === SKYBOUND PILLAR (LEGENDARY RAYQUAZA FINALE!) ===
  skybound_pillar: {
    id: 'skybound_pillar',
    nameId: 'Skybound Pillar — Puncak Rayquaza',
    nameEn: 'Skybound Pillar — Summit of Rayquaza',
    isOutdoor: true,
    bgmTrackId: 'fan_vs_legendary',
    width: 13,
    height: 13,
    legend: {
      '~': 'water',
      '.': 'floor_marble',
      'P': 'pillar',
      'C': 'carpet',
      'D': 'door',
    },
    rows: [
      '~~~~~~~~~~~~~',
      '~P.........P~',
      '~....CCC....~',
      '~....CCC....~',
      '~..P.....P..~',
      '~.....C.....~',
      '~..P..C..P..~',
      '~.....C.....~',
      '~..P..C..P..~',
      '~.....C.....~',
      '~P....C....P~',
      '~.....D.....~',
      '~~~~~~~~~~~~~',
    ],
    warps: [
      { x: 6, y: 11, targetMapId: 'aetheria_league', targetX: 9, targetY: 1, targetFacing: 'down' },
    ],
    npcs: [
      {
        id: 'skybound_rayquaza',
        characterId: 'dito',
        x: 6,
        y: 2,
        facing: 'down',
        kind: 'legendary_rayquaza',
        nameId: 'Rayquaza (Lv. 70)',
        nameEn: 'Rayquaza (Lv. 70)',
      },
    ],
  },
};

export interface FastTravelDestination {
  mapId: string;
  x: number;
  y: number;
  labelId: string;
  labelEn: string;
}

export const FAST_TRAVEL_DESTINATIONS: FastTravelDestination[] = [
  { mapId: 'verdant_town', x: 10, y: 6, labelId: '1. Verdant Town (Gym 1 Grass)', labelEn: '1. Verdant Town (Gym 1 Grass)' },
  { mapId: 'dunecrest_city', x: 10, y: 6, labelId: '2. Dunecrest City (Gym 2 Ground)', labelEn: '2. Dunecrest City (Gym 2 Ground)' },
  { mapId: 'solaris_city', x: 9, y: 6, labelId: '3. Solaris City (Gym 3 Electric)', labelEn: '3. Solaris City (Gym 3 Electric)' },
  { mapId: 'coralbay_city', x: 9, y: 6, labelId: '4. Coralbay City (Gym 4 Water)', labelEn: '4. Coralbay City (Gym 4 Water)' },
  { mapId: 'nocturne_city', x: 9, y: 6, labelId: '5. Nocturne City (Gym 5 Ghost)', labelEn: '5. Nocturne City (Gym 5 Ghost)' },
  { mapId: 'frostpeak_city', x: 9, y: 6, labelId: '6. Frostpeak City (Gym 6 Ice)', labelEn: '6. Frostpeak City (Gym 6 Ice)' },
  { mapId: 'hanamori_city', x: 9, y: 6, labelId: '7. Hanamori City (Gym 7 Psychic)', labelEn: '7. Hanamori City (Gym 7 Psychic)' },
  { mapId: 'kingsguard_city', x: 9, y: 6, labelId: '8. Kingsguard City (Gym 8 Dragon)', labelEn: '8. Kingsguard City (Gym 8 Dragon)' },
  { mapId: 'aetheria_league', x: 8, y: 13, labelId: '★ Liga Pokémon (Pieter, Rico, Yerikho, Esther & Champion)', labelEn: '★ Pokémon League (Pieter, Rico, Yerikho, Esther & Champion)' },
  { mapId: 'skybound_pillar', x: 6, y: 10, labelId: '✦ Skybound Pillar (Rayquaza)', labelEn: '✦ Skybound Pillar (Rayquaza)' },
];

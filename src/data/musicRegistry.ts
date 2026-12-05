export type TrackOrigin = 'fanmade' | 'black_white';
export type TrackAssignmentStatus =
  | 'confirmed'
  | 'placeholder'
  | 'proposed_pending_creator_approval'
  | 'cataloged_archive_only';

export interface MusicTrackEntry {
  id: string;
  title: string;
  origin: TrackOrigin;
  moment: string;
  bundledPath?: string;
  archiveFilename: string;
  status: TrackAssignmentStatus;
  loop: boolean;
  notes?: string;
}

export interface SfxEntry {
  id: string;
  bundledPath: string;
  category: 'battle' | 'ability' | 'environment' | 'move' | 'ui';
}

export const FANMADE_TRACKS: MusicTrackEntry[] = [
  {
    id: 'fan_abyssal_trench',
    title: 'Abyssal Trench',
    origin: 'fanmade',
    moment: 'abyssal_trench',
    bundledPath: 'assets/audio/bgm/fanmade/Abyssaltrench.mp3',
    archiveFilename: 'Abyssaltrench.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_mystery_puzzle',
    title: 'Mystery & Puzzle',
    origin: 'fanmade',
    moment: 'mystery_puzzle',
    bundledPath: 'assets/audio/bgm/fanmade/Mystery-Puzzle.mp3',
    archiveFilename: 'Mystery-Puzzle.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_nocturne_hollowmist',
    title: 'Nocturne / Hollowmist City',
    origin: 'fanmade',
    moment: 'nocturne_hollowmist',
    bundledPath: 'assets/audio/bgm/fanmade/Nocturne-Hollowmist-city.mp3',
    archiveFilename: 'Nocturne-Hollowmist-city.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_rival_encounter',
    title: 'Rival Encounter (Michael)',
    origin: 'fanmade',
    moment: 'rival_encounter',
    bundledPath: 'assets/audio/bgm/fanmade/Rival-ecounter.mp3',
    archiveFilename: 'Rival-ecounter.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_shattered_encounter',
    title: 'Shattered Encounter',
    origin: 'fanmade',
    moment: 'shattered_encounter',
    bundledPath: 'assets/audio/bgm/fanmade/Shattered-Ecounter.mp3',
    archiveFilename: 'Shattered-Ecounter.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_vs_shattered',
    title: 'Battle vs Shattered / Alvaro',
    origin: 'fanmade',
    moment: 'battle_shattered',
    bundledPath: 'assets/audio/bgm/fanmade/Vs-shattered.mp3',
    archiveFilename: 'Vs-shattered.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_vs_elite_four_champion',
    title: 'Battle vs Elite Four & Champion',
    origin: 'fanmade',
    moment: 'battle_elite_four_champion',
    bundledPath: 'assets/audio/bgm/fanmade/Vs-ELITEFOURCHAMPION.mp3',
    archiveFilename: 'Vs-ELITEFOURCHAMPION.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_vs_legendary',
    title: 'Legendary Encounter (Rayquaza)',
    origin: 'fanmade',
    moment: 'battle_legendary',
    bundledPath: 'assets/audio/bgm/fanmade/Vs-LAGENDARY.mp3',
    archiveFilename: 'Vs-LAGENDARY.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_vs_electric_gym',
    title: 'Battle vs Electric Gym (William)',
    origin: 'fanmade',
    moment: 'battle_gym_electric',
    bundledPath: 'assets/audio/bgm/fanmade/Vs-Electric-GYM.mp3',
    archiveFilename: 'Vs-Electric-GYM.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_vs_ground_gym',
    title: 'Battle vs Ground Gym (Fidel)',
    origin: 'fanmade',
    moment: 'battle_gym_ground',
    bundledPath: 'assets/audio/bgm/fanmade/Vs-Ground-GYM.mp3',
    archiveFilename: 'Vs-Ground-GYM.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_vs_ice_gym',
    title: 'Battle vs Ice Gym (Fidel)',
    origin: 'fanmade',
    moment: 'battle_gym_ice',
    bundledPath: 'assets/audio/bgm/fanmade/Vs-Ice-GYM.mp3',
    archiveFilename: 'Vs-Ice-GYM.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_vs_psychic_gym',
    title: 'Battle vs Psychic Gym (Cessa)',
    origin: 'fanmade',
    moment: 'battle_gym_psychic',
    bundledPath: 'assets/audio/bgm/fanmade/Vs-Physic-GYM.mp3',
    archiveFilename: 'Vs-Physic-GYM.mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'fan_vs_steel_gym_proposed',
    title: 'Vs Steel (Proposed: Yerikho / Iron Citadel)',
    origin: 'fanmade',
    moment: 'proposed_steel_yerikho_iron_citadel',
    bundledPath: 'assets/audio/bgm/fanmade/Vs-Steel-GYM.mp3',
    archiveFilename: 'Vs-Steel-GYM.mp3',
    status: 'proposed_pending_creator_approval',
    loop: true,
    notes: 'UNRESOLVED: Proposed assignment for Elite Four Steel specialist Yerikho / Iron Citadel. Awaiting creator confirmation.',
  },
];

export const BUNDLED_BW_TRACKS: MusicTrackEntry[] = [
  {
    id: 'bw_title_screen',
    title: 'Title Screen (B&W)',
    origin: 'black_white',
    moment: 'title_screen',
    bundledPath: 'assets/audio/bgm/bw/bw-title-screen.mp3',
    archiveFilename: 'Title Screen - Pokémon Black and White (Restored) [sT5ZBEr_-kw].mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'bw_nuvema_town',
    title: 'Verdant Town (Nuvema Town Placeholder)',
    origin: 'black_white',
    moment: 'verdant_town',
    bundledPath: 'assets/audio/bgm/bw/bw-nuvema-town-placeholder.mp3',
    archiveFilename: 'Nuvema Town - Pokémon Black and White (Restored) [3CsnRs-kph0].mp3',
    status: 'placeholder',
    loop: true,
    notes: 'Explicitly marked placeholder town BGM until creator selects final Verdant Town theme.',
  },
  {
    id: 'bw_juniper_lab',
    title: "Professor Dito's Lab (Juniper Lab B&W)",
    origin: 'black_white',
    moment: 'dito_lab',
    bundledPath: 'assets/audio/bgm/bw/bw-juniper-lab.mp3',
    archiveFilename: 'Juniper Pokémon Lab - Pokémon Black and White (Restored) [809xk92MIec].mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'bw_unwavering_heart',
    title: 'Prologue / Emotional Theme (An Unwavering Heart B&W)',
    origin: 'black_white',
    moment: 'prologue',
    bundledPath: 'assets/audio/bgm/bw/bw-unwavering-heart.mp3',
    archiveFilename: 'An Unwavering Heart - Pokémon Black and White (Restored) [fBt9maz_s0g].mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'bw_route_1',
    title: 'Everlight Route 1 (Route 1 B&W)',
    origin: 'black_white',
    moment: 'route_1',
    bundledPath: 'assets/audio/bgm/bw/bw-route-1.mp3',
    archiveFilename: 'Route 1 [Alt.] - Pokémon Black and White (Restored) [meFX21VQThM].mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'bw_wild_battle',
    title: 'Wild Pokémon Battle (B&W)',
    origin: 'black_white',
    moment: 'battle_wild',
    bundledPath: 'assets/audio/bgm/bw/bw-wild-battle.mp3',
    archiveFilename: 'Battle! (Wild Pokémon) - Pokémon Black and White (Restored) [G6uPZvwUeF4].mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'bw_trainer_battle',
    title: 'Trainer / Verdant Gym Battle (B&W)',
    origin: 'black_white',
    moment: 'battle_trainer',
    bundledPath: 'assets/audio/bgm/bw/bw-trainer-battle.mp3',
    archiveFilename: 'Battle! (Trainer) - Pokémon Black and White (Restored) [ZaoaL6HKdp8].mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'bw_pokemon_center',
    title: 'Pokémon Center (B&W)',
    origin: 'black_white',
    moment: 'pokemon_center',
    bundledPath: 'assets/audio/bgm/bw/bw-pokemon-center.mp3',
    archiveFilename: 'Pokémon Center - Pokémon Black and White (Restored) [kv28inHL9Oo].mp3',
    status: 'confirmed',
    loop: true,
  },
  {
    id: 'bw_victory_wild',
    title: 'Victory! Wild Pokémon (B&W)',
    origin: 'black_white',
    moment: 'victory_wild',
    bundledPath: 'assets/audio/bgm/bw/bw-victory-wild.mp3',
    archiveFilename: 'Victory! (Wild Pokémon) - Pokémon Black and White (Restored) [NRzBc7HBIA0].mp3',
    status: 'confirmed',
    loop: false,
  },
  {
    id: 'bw_victory_trainer',
    title: 'Victory! Trainer (B&W)',
    origin: 'black_white',
    moment: 'victory_trainer',
    bundledPath: 'assets/audio/bgm/bw/bw-victory-trainer.mp3',
    archiveFilename: 'Victory! (Trainer) - Pokémon Black and White (Restored) [7Qm1GeQbRyo].mp3',
    status: 'confirmed',
    loop: false,
  },
  {
    id: 'bw_victory_gym',
    title: 'Victory! Gym Leader (B&W)',
    origin: 'black_white',
    moment: 'victory_gym',
    bundledPath: 'assets/audio/bgm/bw/bw-victory-gym.mp3',
    archiveFilename: 'Victory! (Gym Leader) - Pokémon Black and White (Restored) [J933ej1msLc].mp3',
    status: 'confirmed',
    loop: false,
  },
  {
    id: 'bw_level_up',
    title: 'Level Up! Fanfare (B&W)',
    origin: 'black_white',
    moment: 'level_up',
    bundledPath: 'assets/audio/bgm/bw/bw-level-up.mp3',
    archiveFilename: 'Level Up! - Pokémon Black and White (Restored) [p97CMdPo9m0].mp3',
    status: 'confirmed',
    loop: false,
  },
  {
    id: 'bw_evolution',
    title: 'Evolution Theme (B&W)',
    origin: 'black_white',
    moment: 'evolution',
    bundledPath: 'assets/audio/bgm/bw/bw-evolution.mp3',
    archiveFilename: 'Evolution  - Pokémon Black and White (Restored) [HkDS1FeDfdI].mp3',
    status: 'confirmed',
    loop: true,
  },
];

// Archive-only catalog of additional B&W tracks verified in _archive_manifest.txt
export const BW_ARCHIVE_CATALOG_COUNT = 97;

export const ALL_BUNDLED_BGM: MusicTrackEntry[] = [...FANMADE_TRACKS, ...BUNDLED_BW_TRACKS];

export const SFX_REGISTRY: SfxEntry[] = [
  // UI & Menu SFX (exact filename match: ui-click / ui-select / ui-cancel / emerald-start)
  { id: 'sfx_ui_click', bundledPath: 'assets/audio/sfx/ui-click.wav', category: 'ui' },
  { id: 'sfx_ui_select', bundledPath: 'assets/audio/sfx/ui-select.wav', category: 'ui' },
  { id: 'sfx_ui_cancel', bundledPath: 'assets/audio/sfx/ui-cancel.wav', category: 'ui' },
  { id: 'sfx_emerald_start', bundledPath: 'assets/audio/sfx/emerald-start.wav', category: 'ui' },
  { id: 'sfx_pokeball_catch', bundledPath: 'assets/audio/sfx/pokeball-catch.wav', category: 'battle' },
  { id: 'sfx_level_up', bundledPath: 'assets/audio/bgm/bw/bw-level-up.mp3', category: 'battle' },
  // Battle, Ability, Environment & Move SFX (strict 1:1 with exact archive filenames)
  { id: 'sfx_hit_normal', bundledPath: 'assets/audio/sfx/hit-normal-damage.mp3', category: 'battle' },
  { id: 'sfx_hit_super', bundledPath: 'assets/audio/sfx/hit-super-effective.mp3', category: 'battle' },
  { id: 'sfx_hit_weak', bundledPath: 'assets/audio/sfx/hit-weak-not-very-effective.mp3', category: 'battle' },
  { id: 'sfx_faint', bundledPath: 'assets/audio/sfx/in-battle-faint-no-health.mp3', category: 'battle' },
  { id: 'sfx_heal_hp', bundledPath: 'assets/audio/sfx/in-battle-heal-hp-restore.mp3', category: 'battle' },
  { id: 'sfx_heal_status', bundledPath: 'assets/audio/sfx/in-battle-heal-status-refresh.mp3', category: 'battle' },
  { id: 'sfx_low_hp', bundledPath: 'assets/audio/sfx/in-battle-health-low.mp3', category: 'battle' },
  { id: 'sfx_switch', bundledPath: 'assets/audio/sfx/in-battle-recall-switch-pokeball.mp3', category: 'battle' },
  { id: 'sfx_flee', bundledPath: 'assets/audio/sfx/in-battle-switch-flee-run.mp3', category: 'battle' },
  { id: 'sfx_stat_rise', bundledPath: 'assets/audio/sfx/stat-rise-up.mp3', category: 'battle' },
  { id: 'sfx_stat_fall', bundledPath: 'assets/audio/sfx/stat-fall.mp3', category: 'battle' },
  { id: 'sfx_status_burn', bundledPath: 'assets/audio/sfx/status-burned.mp3', category: 'battle' },
  { id: 'sfx_status_freeze', bundledPath: 'assets/audio/sfx/status-frozen.mp3', category: 'battle' },
  { id: 'sfx_status_para', bundledPath: 'assets/audio/sfx/status-paralyzed.mp3', category: 'battle' },
  { id: 'sfx_status_poison', bundledPath: 'assets/audio/sfx/status-poisoned.mp3', category: 'battle' },
  { id: 'sfx_ability', bundledPath: 'assets/audio/sfx/in-battle-ability-activate.mp3', category: 'ability' },
  { id: 'sfx_item', bundledPath: 'assets/audio/sfx/in-battle-held-item-activate.mp3', category: 'ability' },
  { id: 'sfx_door', bundledPath: 'assets/audio/sfx/door-opening.mp3', category: 'environment' },
  { id: 'sfx_grass', bundledPath: 'assets/audio/sfx/tall-grass.mp3', category: 'environment' },
  { id: 'sfx_move_tackle', bundledPath: 'assets/audio/sfx/moves/tackle.mp3', category: 'move' },
  { id: 'sfx_move_scratch', bundledPath: 'assets/audio/sfx/moves/scratch.mp3', category: 'move' },
  { id: 'sfx_move_quick_attack', bundledPath: 'assets/audio/sfx/moves/quick-attack.mp3', category: 'move' },
  { id: 'sfx_move_growl', bundledPath: 'assets/audio/sfx/moves/growl.mp3', category: 'move' },
  { id: 'sfx_move_bite', bundledPath: 'assets/audio/sfx/moves/bite.mp3', category: 'move' },
  { id: 'sfx_move_ember', bundledPath: 'assets/audio/sfx/moves/ember.mp3', category: 'move' },
  { id: 'sfx_move_flamethrower', bundledPath: 'assets/audio/sfx/moves/flamethrower.mp3', category: 'move' },
  { id: 'sfx_move_vine_whip', bundledPath: 'assets/audio/sfx/moves/vine-whip.mp3', category: 'move' },
  { id: 'sfx_move_razor_leaf', bundledPath: 'assets/audio/sfx/moves/razor-leaf.mp3', category: 'move' },
  { id: 'sfx_move_leaf_blade', bundledPath: 'assets/audio/sfx/moves/leaf-blade.mp3', category: 'move' },
  { id: 'sfx_move_water_gun', bundledPath: 'assets/audio/sfx/moves/water-gun.mp3', category: 'move' },
  { id: 'sfx_move_surf', bundledPath: 'assets/audio/sfx/moves/surf.mp3', category: 'move' },
  { id: 'sfx_move_thunderbolt', bundledPath: 'assets/audio/sfx/moves/thunderbolt.mp3', category: 'move' },
  { id: 'sfx_move_ice_beam', bundledPath: 'assets/audio/sfx/moves/ice-beam.mp3', category: 'move' },
  { id: 'sfx_move_earthquake', bundledPath: 'assets/audio/sfx/moves/earthquake.mp3', category: 'move' },
  { id: 'sfx_move_psychic', bundledPath: 'assets/audio/sfx/moves/psychic.mp3', category: 'move' },
  { id: 'sfx_move_shadow_ball', bundledPath: 'assets/audio/sfx/moves/shadow-ball.mp3', category: 'move' },
  { id: 'sfx_move_dragon_breath', bundledPath: 'assets/audio/sfx/moves/dragon-breath.mp3', category: 'move' },
  { id: 'sfx_move_air_slash', bundledPath: 'assets/audio/sfx/moves/air-slash.mp3', category: 'move' },
  { id: 'sfx_move_solar_beam', bundledPath: 'assets/audio/sfx/moves/solar-beam.mp3', category: 'move' },
];

export function getBgmById(id: string): MusicTrackEntry | undefined {
  return ALL_BUNDLED_BGM.find((t) => t.id === id);
}

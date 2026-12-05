import type { TrainerData } from '../types';

export const TRAINERS: Record<string, TrainerData> = {
  shattered_lab_raid: {
    id: 'shattered_lab_raid',
    name: 'Pasukan Shattered',
    titleId: 'Penyergapan Pembuka — Bersama Profesor Dito',
    titleEn: 'Opening Ambush — Alongside Professor Dito',
    isDoubleBattle: true,
    characterIds: ['shattered_grunt', 'shattered_grunt'],
    allyCharacterId: 'dito',
    allyTeam: [{ speciesId: 'riolu', baseLevel: 6, moves: ['quick_attack', 'force_palm'] }],
    bgmTrackId: 'fan_vs_shattered',
    victoryBgmTrackId: 'bw_victory_trainer',
    rewardMoney: 500,
    scaling: {
      enabled: true,
      fixedLevel: true, // Opening tutorial partner battle stays fixed at Lv. 4-5
      referencePartyAverage: 5,
      scalingFactor: 0.5,
      difficulty: 'easy',
      storyMinimum: 4,
      storyMaximum: 6,
    },
    team: [
      { speciesId: 'shuppet', baseLevel: 4, moves: ['night_shade', 'bite'] },
      { speciesId: 'sandile', baseLevel: 4, moves: ['sand_attack', 'bite'] },
    ],
    introDialogueId: [
      'Anggota Shattered: Serahkan catatan Ancient Relic itu, Profesor Dito!',
      'Profesor Dito: ...Sepertinya aku tidak punya pilihan. Berdirilah di sampingku.',
    ],
    introDialogueEn: [
      'Shattered Grunts: Hand over the Ancient Relic notes, Professor Dito!',
      'Professor Dito: ...It seems we have no choice. Stand beside me.',
    ],
    defeatDialogueId: [
      'Anggota Shattered: Tch! Pemimpin Alvaro akan mendengar hal ini!',
      'Profesor Dito: ...Kerja bagus. Kamu punya insting bertarung yang tenang.',
    ],
    defeatDialogueEn: [
      'Shattered Grunts: Tch! Leader Alvaro will hear about this!',
      'Professor Dito: ...Well done. You have calm battle instincts.',
    ],
  },
  rival_michael_route1: {
    id: 'rival_michael_route1',
    name: 'Michael',
    titleId: 'Rival Michael',
    titleEn: 'Rival Michael',
    isDoubleBattle: false,
    characterIds: ['michael'],
    bgmTrackId: 'fan_rival_encounter',
    victoryBgmTrackId: 'bw_victory_trainer',
    rewardMoney: 650,
    scaling: {
      enabled: true,
      referencePartyAverage: 6,
      scalingFactor: 0.8,
      difficulty: 'rival',
      storyMinimum: 5,
      storyMaximum: 14,
    },
    team: [
      { speciesId: 'pidgey', baseLevel: 6 },
      { speciesId: 'riolu', baseLevel: 7 },
    ],
    introDialogueId: [
      'Michael: Hei! Aku tidak akan kalah darimu dalam perjalanan menjelajahi Aetheria!',
      'Michael: Tunjukkan hasil latihanmu sejak dari Lab Profesor Dito!',
    ],
    introDialogueEn: [
      "Michael: Hey! I won't lose to you on our journey across Aetheria!",
      "Michael: Show me what you've learned since leaving Professor Dito's Lab!",
    ],
    defeatDialogueId: [
      'Michael: Wah... kamu benar-benar kuat! Lain kali aku pasti melampauimu.',
      'Michael: Ngomong-ngomong, aku melihat sosok berjubah gelap di ujung utara rute ini...',
    ],
    defeatDialogueEn: [
      "Michael: Whoa... you're seriously strong! Next time I'll surpass you.",
      'Michael: By the way, I spotted a cloaked figure at the northern end of this route...',
    ],
  },
  alvaro_route1: {
    id: 'alvaro_route1',
    name: 'Alvaro',
    titleId: 'Pemimpin Shattered Alvaro',
    titleEn: 'Shattered Leader Alvaro',
    isDoubleBattle: false,
    characterIds: ['alvaro'],
    bgmTrackId: 'fan_vs_shattered',
    victoryBgmTrackId: 'bw_victory_trainer',
    rewardMoney: 1200,
    scaling: {
      enabled: true,
      referencePartyAverage: 8,
      scalingFactor: 0.85,
      difficulty: 'boss',
      storyMinimum: 7,
      storyMaximum: 18,
    },
    team: [
      { speciesId: 'shuppet', baseLevel: 8 },
      { speciesId: 'sandile', baseLevel: 9 },
    ],
    introDialogueId: [
      'Alvaro: Langit Aetheria terlalu lama bergantung pada satu Naga Legendaris.',
      'Alvaro: Dengan Ancient Relic, manusia yang akan menentukan nasib atmosfer. Mari kita uji tekadmu!',
    ],
    introDialogueEn: [
      'Alvaro: Aetheria’s sky has depended on a single Legendary Dragon for far too long.',
      'Alvaro: With the Ancient Relic, humanity will command the atmosphere. Let me test your resolve!',
    ],
    defeatDialogueId: [
      'Alvaro: Menarik... Profesor Dito memilih murid yang tidak biasa.',
      'Alvaro: Ini baru permulaan. Langit Aetheria tidak akan menunggu selamanya.',
    ],
    defeatDialogueEn: [
      'Alvaro: Intriguing... Professor Dito chose an unusual protégé.',
      'Alvaro: This is only the beginning. The skies of Aetheria will not wait forever.',
    ],
  },
  verdant_gym_kenny_eci: {
    id: 'verdant_gym_kenny_eci',
    name: 'Kenny & Eci',
    titleId: 'Pemimpin Verdant Gym (Pertarungan Ganda)',
    titleEn: 'Verdant Gym Leaders (Double Battle)',
    isDoubleBattle: true,
    characterIds: ['kenny', 'eci'],
    bgmTrackId: 'bw_trainer_battle',
    victoryBgmTrackId: 'bw_victory_gym',
    terrain: 'grassy',
    rewardMoney: 1600,
    badgeId: 'verdant_badge',
    scaling: {
      enabled: true,
      referencePartyAverage: 9,
      scalingFactor: 0.8,
      difficulty: 'gym',
      storyMinimum: 8,
      storyMaximum: 18,
    },
    team: [
      { speciesId: 'hoppip', baseLevel: 8 },
      { speciesId: 'bulbasaur', baseLevel: 9 },
      { speciesId: 'swablu', baseLevel: 9 },
      { speciesId: 'ivysaur', baseLevel: 10 },
    ],
    introDialogueId: [
      'Kenny: Selamat datang di Verdant Gym! Kami menjaga hutan dan ukiran naga kuno di sini.',
      'Eci: Di gym kami, keseimbangan diuji lewat Pertarungan Ganda 2 lawan 2! Siap menghadapi kami?',
    ],
    introDialogueEn: [
      'Kenny: Welcome to Verdant Gym! We protect the forest and its ancient dragon carvings.',
      'Eci: Here, balance is tested in a true 2-on-2 Double Battle! Ready to face us?',
    ],
    defeatDialogueId: [
      'Kenny: Luar biasa! Kamu memahami harmoni pertarungan ganda dengan sempurna.',
      'Eci: Terimalah Verdant Badge! Kami juga menyalin ukiran naga kuno untuk Profesor Dito.',
    ],
    defeatDialogueEn: [
      'Kenny: Incredible! You truly understand the harmony of Double Battles.',
      'Eci: Take the Verdant Badge! We also preserved a copy of the ancient dragon inscription for Professor Dito.',
    ],
  },
  shattered_plains_scout: {
    id: 'shattered_plains_scout',
    name: 'Pengintai Shattered',
    titleId: 'Unit Penggalian Shattered — Everlight Plains',
    titleEn: 'Shattered Excavation Scout — Everlight Plains',
    isDoubleBattle: false,
    characterIds: ['shattered_grunt'],
    bgmTrackId: 'fan_vs_shattered',
    victoryBgmTrackId: 'bw_victory_trainer',
    weather: 'sun',
    rewardMoney: 900,
    scaling: {
      enabled: true,
      referencePartyAverage: 12,
      scalingFactor: 0.85,
      difficulty: 'normal',
      storyMinimum: 10,
      storyMaximum: 22,
    },
    team: [
      { speciesId: 'numel', baseLevel: 12 },
      { speciesId: 'baltoy', baseLevel: 13 },
    ],
    introDialogueId: [
      'Pengintai Shattered: Berhenti! Pemimpin Alvaro memerintahkan kami memetakan getaran bawah tanah menuju Dunecrest!',
      'Pengintai Shattered: Jangan ganggu penggalian ruang Ancient Relic!',
    ],
    introDialogueEn: [
      'Shattered Scout: Halt! Leader Alvaro ordered us to map the underground tremors leading to Dunecrest!',
      'Shattered Scout: Stay out of our Ancient Relic excavation!',
    ],
    defeatDialogueId: [
      'Pengintai Shattered: Gawat! Pemimpin Gym Fidel pasti sudah mendeteksi getaran ini di Dunecrest City!',
    ],
    defeatDialogueEn: [
      'Shattered Scout: Blast it! Gym Leader Fidel must have already detected these tremors in Dunecrest City!',
    ],
  },
  dunecrest_gym_fidel: {
    id: 'dunecrest_gym_fidel',
    name: 'Fidel',
    titleId: 'Pemimpin Dunecrest Gym (Ground)',
    titleEn: 'Dunecrest Gym Leader (Ground)',
    isDoubleBattle: false,
    characterIds: ['fidel'],
    bgmTrackId: 'fan_vs_ground_gym',
    victoryBgmTrackId: 'bw_victory_gym',
    weather: 'sandstorm',
    rewardMoney: 2400,
    badgeId: 'dune_badge',
    scaling: {
      enabled: true,
      referencePartyAverage: 15,
      scalingFactor: 0.85,
      difficulty: 'gym',
      storyMinimum: 13,
      storyMaximum: 28,
    },
    team: [
      { speciesId: 'hippopotas', baseLevel: 14, moves: ['sand_tomb', 'bite', 'bulldoze'] },
      { speciesId: 'trapinch', baseLevel: 15, moves: ['sand_tomb', 'bulldoze', 'bite'] },
      { speciesId: 'krokorok', baseLevel: 17, moves: ['bulldoze', 'crunch', 'rock_slide'] },
    ],
    introDialogueId: [
      'Fidel: Aku Fidel, penjaga rute geologi Dunecrest. Penggalian Shattered mengguncang lempeng bawah tanah.',
      'Fidel: Sebelum kita menghentikan mereka, tunjukkan apakah timmu mampu bertahan di tengah Badai Pasir Dunecrest Gym!',
    ],
    introDialogueEn: [
      "Fidel: I'm Fidel, guardian of Dunecrest's geological routes. Shattered's excavation is shaking the bedrock.",
      'Fidel: Before we stop them, prove your team can endure the Sandstorm of Dunecrest Gym!',
    ],
    defeatDialogueId: [
      'Fidel: Ketangguhan yang luar biasa! Kamu pantas menerima Dune Badge!',
      'Fidel: Aku akan mengirim sampel mineral penggalian Shattered ke Profesor Dito segera.',
    ],
    defeatDialogueEn: [
      'Fidel: Extraordinary resilience! You have earned the Dune Badge!',
      'Fidel: I will send mineral samples from Shattered’s excavation site to Professor Dito right away.',
    ],
  },
};

export function getTrainer(id: string): TrainerData {
  return TRAINERS[id];
}

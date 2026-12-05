# Changelog — POKÉMON AETHERIA

## [v0.6.1] — 2026-12-04 (Authentic Gen 5 Media, Emerald Title Screen, VN Close-Up & Exact SFX)
### Changed & Fixed
- **Pokémon Emerald-Style Title Screen (`src/scenes/TitleScene.ts`)**: Replaced the character-cluttered title screen with an authentic Pokémon Emerald opening featuring deep emerald storm skies, drifting clouds, lightning glints, official Black & White **Rayquaza** centerpiece, metallic `POKÉMON AETHERIA` emblem, blinking **"Press any button to continue" / "Tekan tombol apa saja untuk lanjut"**, white flash transition, and B&W-inspired main menu.
- **Official Pokémon Black & White Sprites (38 Pokémon + 20 Trainers)**: Replaced all placeholder Pokémon & non-Dito/Alvaro Trainer sprites with genuine Gen 5 **Pokémon Black & White** front/back `96×96` Pokémon sprites and official Gen 5 Trainer battle/portrait sprites (`hilbert`, `hilda`, `cheren`, `cilan`, `gardenia`, `plasmagrunt`, `nurse`, `clerk`, `clay`, `brycen`, `volkner`, `marlon`, `morty`, `caitlin`, `drayden`, `flint`, `grimsley`, `steven`, `valerie`, `cynthia`).
- **Professor Dito & Alvaro Visual Novel Close-Up (`src/systems/VisualNovelStage.ts`, `src/scenes/OverworldScene.ts`)**: Re-extracted Dito (`idle_loop_512.gif`) and Alvaro (`Alvaro Sprite.gif`) at crisp `320×480` (12 frames, nearest-neighbor) and zoomed Visual Novel framing closer to the camera (`scale 1.32×`, `yRatio 1.12`) so Dito & Alvaro present cleanly in authentic Visual Novel style.
- **Strict 1:1 Filename-Matched Sound Effects (`src/data/musicRegistry.ts`, `src/systems/audioManager.ts`)**: Fixed wrong SFX mappings (UI clicks previously played `in-battle-ability-activate.mp3` / `stat-fall.mp3`); added dedicated crisp Pokémon-style UI SFX (`ui-click.wav`, `ui-select.wav`, `ui-cancel.wav`, `emerald-start.wav`, `pokeball-catch.wav`) and mapped every archive `.mp3` strictly to its exact filename & event (`bw-level-up.mp3` for level up, `hit-*.mp3` for damage effectiveness, `door-opening.mp3` for doors, `tall-grass.mp3` for grass, etc.).

## [v0.6.0] — 2026-12-04
### Fixed
- **Live Preview Canvas Collapse & Unstyled Controls Bug:** Unified `index.html`, `src/style.css`, and `src/systems/inputBridge.ts` to use matching `#game-shell`, `#game-container` (`position: fixed; inset: 0; height: 100dvh;`), and `#touch-controls.hidden`, preventing the Phaser `<canvas>` from collapsing to `0px` and hiding touch controls until active gameplay.

### Added
- **Complete 8-Gym Region, Pokémon League & Skybound Pillar Finale (14 New Connected Maps → 22 Total):**
  - **Gym 3 — Solaris City & Solaris Gym** (`solaris_city`, `solaris_gym`): Electric Gym led by **William** (`Solar Badge`, `Vs-Electric-GYM.mp3`, Electric Terrain).
  - **Gym 4 — Coralbay City & Coralbay Gym** (`coralbay_city`, `coralbay_gym`): Water Gym led by **Arel** (`Coral Badge`, Rain).
  - **Gym 5 — Nocturne City & Nocturne Gym** (`nocturne_city`, `nocturne_gym`): Ghost Gym led by **Dion** (`Phantom Badge`, `Nocturne-Hollowmist-city.mp3`).
  - **Gym 6 — Frostpeak City & Frostpeak Gym** (`frostpeak_city`, `frostpeak_gym`): Ice Gym led by **Fidel** (`Frost Badge`, `Vs-Ice-GYM.mp3`, Snow).
  - **Gym 7 — Hanamori City & Hanamori Gym** (`hanamori_city`, `hanamori_gym`): Psychic Gym led by **Cessa** (`Mind Badge`, `Vs-Physic-GYM.mp3`, Psychic Terrain).
  - **Gym 8 — Kingsguard City & Kingsguard Gym** (`kingsguard_city`, `kingsguard_gym`): Dragon Gym led by **Levin** (`Royal Badge`).
  - **Aetheria Pokémon League** (`aetheria_league`): Canonical **Elite Four — Pieter (Fire), Rico (Dark), Yerikho (Steel), Esther (Fairy)** + **Champion Aetheria** (`Vs-ELITEFOURCHAMPION.mp3`).
  - **Skybound Pillar** (`skybound_pillar`): Legendary **Rayquaza (Lv. 70)** finale encounter (`Vs-LAGENDARY.mp3`).
- **Region Map Fast Travel (Fly):** Open the Region Map (`M` / Peta) to fast-travel directly to any of the 8 Gym Cities, the Pokémon League, or Skybound Pillar once you have chosen your starter Pokémon.
- **Expanded Roster & Sprites:** 38 playable Pokémon species (`public/assets/sprites/pokemon/`), 21 character sprite sets (`public/assets/sprites/characters/`), 12 new moves, and 208/208 verified asset paths (`missing=0`).
- **Automated Tests:** Expanded Vitest suite to **6 files / 20 tests passing** (`tests/allGymsAndLeague.test.ts` verifies all 8 Badges, canonical Elite Four names Pieter/Rico/Yerikho/Esther, Champion, Rayquaza, and all map warps & Fast Travel destinations).

## [v0.5.0] — 2026-12-04
### Added
- **Chapter 2 — Beneath the Earth (3 New Connected Maps → 8 Total):**
  - **Everlight Plains** (`everlight_plains`): Sunlit plain north of Everlight Route 1 with wild Sandile, Numel, Trapinch, Swablu, Hippopotas, and the **Shattered Excavation Scout** (`shattered_plains_scout`).
  - **Dunecrest City** (`dunecrest_city`): Desert oasis hub with sandstone terrain, cacti, Oasis Healer, Poké Mart, PC Box Terminal, and entrance to Dunecrest Gym.
  - **Dunecrest Gym** (`dunecrest_gym`): Ground-type 2nd Gym led by **Fidel** (`dunecrest_gym_fidel`), featuring your fan-made **`Vs-Ground-GYM.mp3`** theme, **Sandstorm weather**, and the **Dune Badge** reward.
- **5 New Official Dunecrest Pokémon Species (22 Total) & 7 New Moves:**
  - Added `trapinch`, `hippopotas`, `numel`, `baltoy`, and `krokorok` (with Sandile → Krokorok evolution at Lv. 18), plus `96×96` front/back pixel-art sprites and Fidel / Mart Clerk character sprite sets.
  - Added `mud_slap`, `sand_tomb`, `bulldoze`, `rock_slide`, `lava_plume`, `psybeam`, and `crunch`.
- **Poké Mart Shop & PC Box Storage (`src/systems/shopAndPc.ts`, `src/ui/OverlayManager.ts`):**
  - Buy Poké Balls, Great Balls, Potions, Super Potions, and Antidotes from Mart Clerks in Verdant Town & Dunecrest City.
  - Deposit and withdraw Pokémon between Active Party (1–6 enforced) and PC Box via HUD or PC Terminals.
- **Trainer Rematch System + Live Dynamic Level Scaling:** Defeated trainers (Michael, Kenny & Eci, Shattered Scout, Fidel) now offer Rematches that recalculate their team levels from your current active party average.
- **Sandstorm Weather & Elemental Battle VFX (`src/systems/battleEngine.ts`, `src/scenes/BattleScene.ts`):**
  - Sandstorm applies 1/16 end-of-turn chip to non-Rock/Ground/Steel Pokémon, 1.5× SpDef to Rock types, and renders blowing desert sand streaks.
  - Added type-tailored elemental hit VFX rings/particles and earthquake screen shake for Ground/Rock moves.
- **Canon & QA:** Locked Elite Four original names (`Pieter`, `Rico`, `Yerikho`, `Esther`); expanded Vitest suite to **17/17 passing tests**.

## [v0.4.0] — 2026-12-04
### Added
- **Project Audit & Asset Integration (Parts 1 & 2):** Imported untouched design documents, approved animated sprites (`Alvaro Sprite.gif`, `Profesor Dito/idle_loop_512.gif`), `Map Aetheria.png`, all 13 fan-made BGMs, 13 core Pokémon Black & White restored BGMs (with full 97-track archive cataloged), and 40 battle/environment/move SFX from Release `Pokemon.Aetheria22.zip`.
- **Part 2.5 Character & Visual Novel Presentation:**
  - Reproducible `scripts/prepare_assets.py` extracting clean transparent full-body PNGs & 8-frame idle sheets for Professor Dito and Alvaro (preserving interior whites with zero halos) alongside separate Gen V chibi portraits & 3×4 walk sheets.
  - Reusable `VisualNovelStageController` & `PhaserVisualNovelStage` supporting full-body/chibi switching, enter/exit transitions, left/center/right slots, horizontal movement, non-destructive `flipX` mirroring, automatic orientation restoration, multi-character speaker focus, and responsive scaling.
- **Complete Playable Vertical Slice (Parts 3–8):**
  - **5 Connected Maps:** Player's Bedroom, Verdant Town, Professor Dito's Research Lab, Everlight Route 1 (with wild tall-grass encounters), and Verdant Gym.
  - **Canon Story Flow:** Official 7-scene Professor Dito Opening Prologue, Starter Picker (Charmander / Bulbasaur / Squirtle), Shattered Lab Ambush Partner Double Battle alongside Professor Dito, Rival Michael Battle, Multi-Character Dito vs. Alvaro Visual Novel Confrontation & Boss Battle, and Verdant Gym 2v2 Double Battle vs. Kenny & Eci (Grassy Terrain + Verdant Badge).
  - **Core Progression (`src/systems/progression.ts`):** Level 100 hard cap, all 6 classic EXP curves, mandatory non-splitting EXP ALL with duplicate-award guard, sequential multi-level learnset & evolution, and Dynamic Trainer Level scaling with area bounds & fixed exceptions.
  - **Headless Battle Engine (`src/systems/battleEngine.ts`) & Battle Arena (`src/scenes/BattleScene.ts`):** Single, Wild Capture, Partner Double, and 2v2 Gym Double Battles.
  - **Bilingual Localization (`src/i18n/`):** Indonesian default (`id`) with live English (`en`) switching in Settings.
  - **Audio, Settings & Save System:** Non-overlapping `AudioManager`, persistent `Settings` with Esc/X race-condition close guard, and checksum-validated `SaveDataV1`.
  - **Automated Testing:** 14 Vitest tests covering progression, EXP ALL, Lv. 100 cap, Dynamic Trainer Levels, Single/Partner/2v2 Double Battles, Visual Novel Presentation, Save integrity, Settings guard, and Bilingual parity.
  - **Android APK CI Workflow:** Added `.github/workflows/android-apk.yml` and `BUILD_ANDROID_GITHUB.md` for Capacitor 7 APK builds on GitHub Actions.

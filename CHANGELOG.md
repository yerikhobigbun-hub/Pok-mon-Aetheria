# Changelog — POKÉMON AETHERIA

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

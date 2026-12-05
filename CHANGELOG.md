# Changelog — POKÉMON AETHERIA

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

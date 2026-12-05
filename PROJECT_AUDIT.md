# POKÉMON AETHERIA — Project Audit (Part 1)

**Audit Date:** 2026-12-04  
**Repository:** `yerikhobigbun-hub/Pok-mon-Aetheria`  
**Working Branch:** `arena/6208c729-pok-mon-aetheria`  
**Build Version:** `v0.4.0`

---

## 1. Source Archives & Repository Inspection Summary

### What Was Found
1. **GitHub Repository (`yerikhobigbun-hub/Pok-mon-Aetheria`)**:
   - Initially contained only `.github/workflows/blank.yml` on `main`.
   - Contained published Release `Pokemon` with asset `Pokemon.Aetheria22.zip` (`1,237,935,073` bytes, 975 zip entries across 7 folders) plus 2 empty/unattached draft releases.
   - **Important finding:** `aetheria-android-github-v0.3.0.zip` (referenced as 51 MB, SHA-256 `977e867a5ebcbfbec0ef403cc0bdf942b9d2e32932be1beb5dd1c7da7b953ab6`) was **not present** inside Google Drive or inside `Pokemon.Aetheria22.zip`. Therefore, the TypeScript + Phaser 3 + Vite + Vitest + Capacitor 7 codebase was rebuilt cleanly as `v0.4.0` while preserving and directly integrating all real assets from `Pokemon.Aetheria22.zip`.
2. **Google Drive Audit (Read-Only)**:
   - Inspected My Drive root (`24` items: 2 folders `Refrensi edit`, `Tempa5`, and 22 loose files) and recent items.
   - Confirmed `Pokèmon Aetheria.zip` (`1af0t27b3a4H7JNScYkm97aZBmyE8cnYW`, 2.09 GB) exceeds the 100 MB Google Drive connector download limit.
   - Zero Drive files were modified, moved, or renamed (waiting for explicit user confirmation on Drive organization scheme).

### Contents of `Pokemon.Aetheria22.zip` (975 Entries)
All design documents, sprites, maps, and curated audio were imported cleanly via GitHub Actions into `_imported_archive/` (untouched originals) and `public/assets/`:

| Category | Archive Count | Imported / Bundled Status |
|---|---:|---|
| Official Design & Canon PDFs | 12 | All 12 preserved in `_imported_archive/` & extracted/read in full |
| Approved Character Animated GIFs (`Alvaro Sprite.gif`, `Profesor Dito/idle_loop_512.gif`) | 2 | Preserved untouched in `_imported_archive/`; clean transparent full-body PNGs & 8-frame sheets extracted to `public/assets/sprites/characters/` |
| Region Map (`Map Aetheria.png`, `1535×1024`) | 1 | Preserved untouched in `_imported_archive/` & copied untouched to `public/assets/maps/map_aetheria.png` |
| Reference Sheets & Art Images | 44 | Preserved untouched in `_imported_archive/` and visually audited |
| Fan-Made Original BGM Tracks (`Background music yang akan dimasukan/`) | 13 | All 13 bundled in `public/assets/audio/bgm/fanmade/` |
| Pokémon Black & White Restored BGM Tracks | 97 | 13 core vertical-slice tracks bundled in `public/assets/audio/bgm/bw/`; full 97-track archive cataloged in `_archive_manifest.txt` |
| Battle / Environment / Move SFX | 400+ | 20 core Battle/Env SFX + 20 curated Move SFX bundled in `public/assets/audio/sfx/` |

---

## 2. Canon & Design Continuity Audit (12 PDFs)

### Approved Story & Gameplay Canon (Verified Across PDFs)
- **Title:** `POKÉMON AETHERIA`
- **Opening Prologue:** 7-scene introduction led by **Professor Dito** (introverted, calm, mysterious male professor), ending in the player's bedroom in Verdant Town (`Pokemon_Aetheria_Professor_Dito_Opening_Prologue.pdf`).
- **Main Conflict:** **Alvaro**, leader of antagonist organization **Shattered**, seeks the **Ancient Relic** which can deactivate atmospheric activity—preventing **Rayquaza** from descending to maintain Aetheria's sky balance (`Pokemon_Aetheria_Storyline_English.pdf`).
- **Gameplay Pillars:** Max Level **100** (never 101), all 6 classic Pokémon EXP curves, **mandatory EXP ALL without splitting EXP**, **Dynamic Trainer Levels** with story/area bounds & fixed-level exceptions, **actual playable 2v2 Double Battles** (Verdant Gym Leaders Kenny & Eci + opening Partner Double Battle with Professor Dito), Indonesian default dialogue + full English UI translation.

### Documented Conflicts / Unresolved Items (Flagged — Not Silently Invented)
1. **Steel Music Track Assignment (`Vs-Steel-GYM.mp3`)**: Still **unresolved** (`proposed_pending_creator_approval` for Elite Four Steel specialist Yerikho / Iron Citadel). Not finalized without creator approval.
2. **Verdant Town BGM (`bw-nuvema-town-placeholder.mp3`)**: Explicitly marked `placeholder` pending final creator track choice.
3. **Gym 2 vs. Gym 6 Leader Name**: Both Dunecrest (Ground) and Frostpeak (Ice) list `Fidel` in the Gym PDF (`00`); flagged for creator confirmation before Chapter 2–6 implementation.
4. **Elite Four Naming**: `Pokemon_Aetheria_Storyline_English.pdf` and the Gym/League PDF use dual naming pairs (`Pieter / Pyra`, `Rico / Umbra`, `Yerikho / Ferrum`, `Esther / Seraphine`); preserved as an explicit note rather than picking one arbitrarily.

---

## 3. Architecture Overview (`v0.4.0`)

```
src/
├── main.ts                  # Phaser 3 bootstrap (pixelArt: true, FIT scaling)
├── types.ts                 # Shared domain types
├── data/                    # Pure game databases (typeChart, moves, pokemon, characters, musicRegistry, trainers, maps)
├── i18n/                    # Bilingual localization (id.ts default, en.ts, i18n.ts)
├── systems/                 # Headless engine systems
│   ├── progression.ts       # Lv 100 cap, 6 EXP curves, EXP ALL, Dynamic Trainer Levels
│   ├── battleEngine.ts      # Single, Wild, Partner Double, 2v2 Gym Double turn engine
│   ├── VisualNovelStage.ts  # Part 2.5 VN Presentation Controller + Phaser renderer
│   ├── audioManager.ts      # Non-overlapping BGM switcher + SFX + autoplay unlock
│   ├── settings.ts          # Persistent settings + Esc/X reopen cooldown guard
│   ├── saveSystem.ts        # Versioned SaveDataV1 + FNV-1a checksum validation
│   ├── gameState.ts         # Runtime session state store
│   └── inputBridge.ts       # Desktop keyboard + Mobile D-Pad/A/B/Menu bridge
├── ui/
│   └── OverlayManager.ts    # Bilingual HUD, Dialogue, Settings, Party, Region Map, Starter Picker
└── scenes/
    ├── BootScene.ts         # Asset loader & animation registration
    ├── TitleScene.ts        # Atmospheric title screen + Dito/Alvaro staging
    ├── PrologueScene.ts     # Official 7-scene Professor Dito opening prologue
    ├── OverworldScene.ts    # 5 connected tile maps, collisions, warps, NPCs, wild grass, cutscenes
    └── BattleScene.ts       # Gen V 1v1 & 2v2 battle arena + full-body Dito/Alvaro integration
```

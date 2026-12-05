# POKÉMON AETHERIA — Master Development Specification (v0.4.0)

---

## 1. Official Approved Canon (Never Contradict)
- **Title:** `POKÉMON AETHERIA`
- **Opening Prologue Professor:** **Professor Dito** (male, calm, introverted, mysterious researcher of Pokémon and atmospheric anomalies).
- **Main Antagonist:** **Alvaro**, leader of **Shattered**, seeking the **Ancient Relic** to control the sky.
- **Core Conflict:** The Ancient Relic can deactivate atmospheric activity; atmospheric disruption prevents **Rayquaza** from descending. Rayquaza is central to the main story conflict.
- **Elite Four Canonical Names (Confirmed by Creator — Never Rename):** **Pieter** (Fire), **Rico** (Dark), **Yerikho** (Steel), **Esther** (Fairy).
- **Language Policy:** Player-facing dialogue defaults to **Indonesian (`id`)**, with full live toggle to **English (`en`)** in Settings via centralized translation dictionaries (`src/i18n/`).

### Explicitly Unresolved / Pending Creator Approval
- **Steel Track (`Vs-Steel-GYM.mp3`)**: Marked `proposed_pending_creator_approval` (proposed for Elite Four Steel specialist Yerikho / Iron Citadel).
- **Verdant Town Theme**: Marked `placeholder` (`bw-nuvema-town-placeholder.mp3`).
- **Gym 2 / Gym 6 Shared Name (`Fidel`)**: Documented in `PROJECT_AUDIT.md` awaiting creator decision.

---

## 2. Core Gameplay Systems & Formulas

### 2.1 Level Cap & Classic EXP Curves (`src/systems/progression.ts`)
- **Hard Cap:** `MIN_LEVEL = 1`, `MAX_LEVEL = 100` (never 101; EXP clamps strictly to Lv. 100 endpoint).
- **All 6 Classic Gen III–V Growth Rates Implemented:**
  - `fast`: $\lfloor 4n^3 / 5 \rfloor$ (Lv. 100 = `800,000`)
  - `medium_fast`: $n^3$ (Lv. 100 = `1,000,000`)
  - `medium_slow`: $\lfloor \frac{6}{5}n^3 - 15n^2 + 100n - 140 \rfloor$ (Lv. 100 = `1,059,860`)
  - `slow`: $\lfloor 5n^3 / 4 \rfloor$ (Lv. 100 = `1,250,000`)
  - `erratic`: Piecewise Gen III–V formula (Lv. 100 = `600,000`)
  - `fluctuating`: Piecewise Gen III–V formula (Lv. 100 = `1,640,000`)

### 2.2 Mandatory EXP ALL (No Splitting)
- Upon victory, every **active, non-fainted player party Pokémon** below Lv. 100 receives **100% of the full battle EXP reward** (`distributeExpAll`).
- EXP is **never divided** among party members.
- Fainted Pokémon, Ally NPC guest Pokémon (e.g., Professor Dito's Riolu), and PC Box Pokémon do not gain EXP.
- Protected against duplicate EXP awards via battle reward tokens.
- Multi-level-ups sequentially process stat recalculation, learnset moves, and evolution checks.

### 2.3 Dynamic Trainer Level Scaling
```
dynamicLevel = clamp(
  baseLevel + round((playerPartyAverage - referencePartyAverage) * scalingFactor) + difficultyModifier,
  storyMinimum,
  storyMaximum
)
```
- Difficulty modifiers: `easy: -3`, `normal: 0`, `rival: +1`, `gym: +1`, `strong: +2`, `boss: +2`.
- Fixed-level exceptions (`fixedLevel: true`, e.g., Opening Shattered Lab Ambush) preserve exact configured base levels.
- Trainer levels are computed **once at battle initialization** and locked for the entire encounter.

### 2.4 Playable Battle Engine (`src/systems/battleEngine.ts`)
- Completely decoupled headless turn engine supporting:
  1. **Single Wild Battles** (damage, STAB, 18-type chart, status conditions, stat stages, Poké Ball / Great Ball capture, fleeing)
  2. **Single Trainer Battles** (Rival Michael, Shattered Leader Alvaro)
  3. **Opening Partner Double Battle** (Player + Professor Dito's AI-controlled Riolu vs. Shattered Grunts)
  4. **Full 2v2 Gym Double Battles** (Verdant Gym Leaders Kenny & Eci with independent slot targeting, spread-move 0.75× scaling, Grassy Terrain 1.3× Grass boost + 1/16 end-of-turn recovery, bench switching, and auto-retargeting if a target faints).

---

## 3. Part 2.5 Visual Novel Presentation Architecture (`src/systems/VisualNovelStage.ts`)
- **Two-Layer Design:** Pure unit-testable `VisualNovelStageController` + `PhaserVisualNovelStage` renderer.
- **Capabilities:**
  - Seamless `'fullbody'` and `'chibi'` variant selection per character (`src/data/characters.ts`)
  - Animated idle loops for full-body Dito & Alvaro spritesheets
  - Enter & exit fade/slide transitions
  - `'left'`, `'center'`, `'right'` stage slots with smooth `moveHorizontal()` tweening
  - Non-destructive `setMirrored(id, boolean)` (`sprite.setFlipX`) and `restoreOrientation(id)`
  - Simultaneous multi-character display with `focusSpeaker(id)` highlight/dim sync
  - Responsive viewport scaling for desktop (`960×640`) and mobile screens.

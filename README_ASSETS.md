# POKÉMON AETHERIA — Asset Guidelines & Trainer Sprite Catalog

## 1. Asset Preservation Rules
1. **Never overwrite or delete approved originals.** Original archive files stay untouched under `_imported_archive/Pokemon Aetheria22/`.
2. **Never blur, stretch, or casually recolor pixel art.** Phaser runs with `pixelArt: true` and `roundPixels: true`, and CSS enforces `image-rendering: pixelated`.
3. **Full-Body vs. Chibi Separation (Part 2.5):**
   - Original full-body sprites (`dito_fullbody*.png`, `alvaro_fullbody*.png`) are preserved and used for the Opening Prologue, Opening Allied Battle with Professor Dito, and dramatic story confrontations.
   - Separate matching Gen V chibi sprites (`dito_chibi*.png`, `alvaro_chibi*.png`) are used for overworld exploration and casual visual novel dialogues.
4. **Non-Destructive Horizontal Mirroring:**
   - Facing flips are ALWAYS applied at runtime via Phaser's `sprite.setFlipX(true/false)` through `PhaserVisualNovelStage.setMirrored()` and reset via `restoreOrientation()`. Source PNGs are never flipped on disk.

---

## 2. Reproducible Asset Pipeline
To regenerate all extracted sheets and pixel-art placeholders cleanly from `_imported_archive/`:

```bash
python3 scripts/prepare_assets.py
```

The script uses edge-connected white background flood-fill (preserving interior whites such as Professor Dito's white lab coat and cuffs with zero white-halo artifacts) and nearest-neighbor scaling.

---

## 3. Trainer Sprite Catalog (Fulfilling `Trainer Sprite Aetheria/README.md`)

| Character | Visual Verification Summary (From Original Archive) | Full-Body Asset | Chibi Asset | Walk Sheet |
|---|---|---|---|---|
| **Professor Dito** | Split-tone long wavy hair (black right / pale silver-ice left), half-lidded purple-grey eyes, flowing white lab coat with rolled sleeves, dark charcoal shirt, maroon cravat with circular brooch, dark grey belted trousers, palm-up dramatic stance | `dito_fullbody.png` & `dito_fullbody_sheet.png` (from `idle_loop_512.gif`) | `dito_chibi.png` | `dito_chibi_sheet.png` (3×4) |
| **Alvaro** | Pale sage-green spiky hair with two curved horn-like side locks & top cowlick, dark red rectangular monocle/visor over right eye, high-collared dark charcoal cloak with dark oval motifs, grey buttoned strap, black glove with two yellow wristbands | `alvaro_fullbody.png` & `alvaro_fullbody_sheet.png` (from `Alvaro Sprite.gif`) | `alvaro_chibi.png` | `alvaro_chibi_sheet.png` (3×4) |
| **Protagonist (Male / Female)** | Gen V Black & White chibi proportions (`32×40` walk frame, `128×160` portrait) | — | `player_male_battle.png`, `player_female_battle.png` | `player_male_sheet.png`, `player_female_sheet.png` |
| **Michael (Rival)** | Energetic rival palette (blue/gold jacket, spiky dark hair) | — | `michael_battle.png` | `michael_sheet.png` |
| **Kenny & Eci (Verdant Gym)** | Grass-type Double Battle co-leaders (verdant forest accents) | — | `kenny_battle.png`, `eci_battle.png` | `kenny_sheet.png`, `eci_sheet.png` |
| **Shattered Grunt** | Dark charcoal/purple uniform echoing Alvaro's Shattered aesthetic | — | `shattered_grunt_battle.png` | `shattered_grunt_sheet.png` |
| **Pokémon Center Healer** | Clean white/coral clinic uniform | — | `healer_battle.png` | `healer_sheet.png` |

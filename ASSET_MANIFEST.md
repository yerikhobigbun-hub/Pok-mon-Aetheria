# POKÉMON AETHERIA — Asset Manifest

All original assets imported from `Pokemon.Aetheria22.zip` are preserved untouched inside `_imported_archive/Pokemon Aetheria22/`. Runtime game assets are served from `public/assets/`.

---

## 1. Character Sprites (`public/assets/sprites/characters/`)

| Character | Variant | Path | Size / Layout | Status |
|---|---|---|---|---|
| **Professor Dito** | Original Full-Body Static | `dito_fullbody.png` | `256×384` RGBA | **Approved Original** (clean flood-fill alpha from `idle_loop_512.gif`) |
| **Professor Dito** | Original Full-Body Idle Sheet | `dito_fullbody_sheet.png` | `2048×384` (8f × `256×384`) | **Approved Original** (frame timing preserved) |
| **Professor Dito** | Custom Gen V Chibi Portrait | `dito_chibi.png` | `128×160` RGBA | **New Matching Chibi** (separate file; original untouched) |
| **Professor Dito** | Custom Gen V Chibi Walk Sheet | `dito_chibi_sheet.png` | `96×160` (3×4 × `32×40`) | **New Matching Chibi** (Down/Left/Right/Up) |
| **Alvaro** | Original Full-Body Static | `alvaro_fullbody.png` | `256×366` RGBA | **Approved Original** (clean flood-fill alpha from `Alvaro Sprite.gif`) |
| **Alvaro** | Original Full-Body Idle Sheet | `alvaro_fullbody_sheet.png` | `2048×366` (8f × `256×366`) | **Approved Original** |
| **Alvaro** | Custom Gen V Chibi Portrait | `alvaro_chibi.png` | `128×160` RGBA | **New Matching Chibi** (separate file; original untouched) |
| **Alvaro** | Custom Gen V Chibi Walk Sheet | `alvaro_chibi_sheet.png` | `96×160` (3×4 × `32×40`) | **New Matching Chibi** (Down/Left/Right/Up) |
| **Player (Male/Female)** | Battle & Walk Sheets | `player_male_*.png`, `player_female_*.png` | `128×160` & `96×160` | Generated Pixel-Art Placeholder (Gen V style) |
| **Rival Michael** | Battle & Walk Sheets | `michael_battle.png`, `michael_sheet.png` | `128×160` & `96×160` | Generated Pixel-Art Placeholder (Gen V style) |
| **Verdant Gym Kenny & Eci** | Battle & Walk Sheets | `kenny_*.png`, `eci_*.png` | `128×160` & `96×160` | Generated Pixel-Art Placeholder (Gen V style) |
| **Shattered Grunt** | Battle & Walk Sheets | `shattered_grunt_*.png` | `128×160` & `96×160` | Generated Pixel-Art Placeholder (Gen V style) |
| **Pokémon Center Healer** | Battle & Walk Sheets | `healer_battle.png`, `healer_sheet.png` | `128×160` & `96×160` | Generated Pixel-Art Placeholder (Gen V style) |
| **Dunecrest Gym Leader Fidel** | Battle & Walk Sheets | `fidel_battle.png`, `fidel_sheet.png` | `128×160` & `96×160` | Generated Pixel-Art Placeholder (Gen V style) |
| **Poké Mart Clerk** | Battle & Walk Sheets | `mart_clerk_battle.png`, `mart_clerk_sheet.png` | `128×160` & `96×160` | Generated Pixel-Art Placeholder (Gen V style) |

---

## 2. Pokémon Sprites (`public/assets/sprites/pokemon/`)
22 species (`96×96` nearest-neighbor pixel-art front & back pairs, 44 files total):  
`charmander`, `charmeleon`, `bulbasaur`, `ivysaur`, `squirtle`, `wartortle`, `pidgey`, `sentret`, `hoppip`, `caterpie`, `eevee`, `shuppet`, `sandile`, `riolu`, `magnemite`, `swablu`, `rayquaza`, `trapinch`, `hippopotas`, `numel`, `baltoy`, `krokorok`.

---

## 3. World Map (`public/assets/maps/`)
- `map_aetheria.png` (`1535×1024`) — Untouched pixel-art copy of `Map Aetheria.png` displayed in the in-game Region Map overlay (`M` key / Map HUD button).

---

## 4. Audio Registry (`public/assets/audio/`)

### Fan-Made Original BGM (`bgm/fanmade/` — 13/13 Bundled)
| Track ID | Filename | Assigned Moment | Status |
|---|---|---|---|
| `fan_abyssal_trench` | `Abyssaltrench.mp3` | Abyssal Trench | Confirmed |
| `fan_mystery_puzzle` | `Mystery-Puzzle.mp3` | Mystery / Puzzle / Verdant Gym Interior | Confirmed |
| `fan_nocturne_hollowmist` | `Nocturne-Hollowmist-city.mp3` | Nocturne / Hollowmist City | Confirmed |
| `fan_rival_encounter` | `Rival-ecounter.mp3` | Rival Michael Encounter & Battle | Confirmed |
| `fan_shattered_encounter` | `Shattered-Ecounter.mp3` | Shattered / Alvaro Cutscene Encounter | Confirmed |
| `fan_vs_shattered` | `Vs-shattered.mp3` | Battle vs Shattered / Alvaro | Confirmed |
| `fan_vs_elite_four_champion` | `Vs-ELITEFOURCHAMPION.mp3` | Elite Four & Champion Battle | Confirmed |
| `fan_vs_legendary` | `Vs-LAGENDARY.mp3` | Legendary Battle (Rayquaza) | Confirmed |
| `fan_vs_electric_gym` | `Vs-Electric-GYM.mp3` | Electric Gym (William) | Confirmed |
| `fan_vs_ground_gym` | `Vs-Ground-GYM.mp3` | Ground Gym (Fidel) | Confirmed |
| `fan_vs_ice_gym` | `Vs-Ice-GYM.mp3` | Ice Gym (Fidel) | Confirmed |
| `fan_vs_psychic_gym` | `Vs-Physic-GYM.mp3` | Psychic Gym (Cessa) | Confirmed |
| `fan_vs_steel_gym_proposed` | `Vs-Steel-GYM.mp3` | Proposed: Elite Four Steel (Yerikho / Iron Citadel) | **`proposed_pending_creator_approval` (UNRESOLVED)** |

### Pokémon Black & White Restored BGM (`bgm/bw/` — 13 Core Bundled / 97 Cataloged in Archive)
- `bw-title-screen.mp3` (`confirmed` — Title Screen)
- `bw-nuvema-town-placeholder.mp3` (`placeholder` — Verdant Town / Bedroom)
- `bw-juniper-lab.mp3` (`confirmed` — Professor Dito's Lab)
- `bw-unwavering-heart.mp3` (`confirmed` — Opening Prologue)
- `bw-route-1.mp3` (`confirmed` — Everlight Route 1)
- `bw-wild-battle.mp3` (`confirmed` — Wild Pokémon Battle)
- `bw-trainer-battle.mp3` (`confirmed` — Trainer & Verdant Gym Battle)
- `bw-pokemon-center.mp3` (`confirmed` — Pokémon Center)
- `bw-victory-wild.mp3`, `bw-victory-trainer.mp3`, `bw-victory-gym.mp3` (`confirmed`)
- `bw-level-up.mp3`, `bw-evolution.mp3` (`confirmed`)

### Sound Effects (`sfx/` — 40 Bundled)
- 20 Battle, Status, Ability, & Environment SFX (`public/assets/audio/sfx/`)
- 20 Curated Move SFX (`public/assets/audio/sfx/moves/`)

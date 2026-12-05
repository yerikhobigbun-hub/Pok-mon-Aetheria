#!/usr/bin/env python3
"""
Pokémon Aetheria Asset Preparation Pipeline
- Extracts transparent full-body frames from approved Professor Dito and Alvaro GIFs
  using border flood-fill (preserving Dito's white lab coat and black outlines).
- Generates faithful pixel-art Chibi sprites & 4-direction walk sheets for Dito and Alvaro
  matching their exact approved palettes, hairstyles, outfits, and accessories.
- Generates crisp Gen V-inspired pixel-art sprites for protagonist (M/F), Michael, Kenny & Eci,
  Shattered Grunt, and Aetheria's starter/wild/story Pokémon (front & back).
- Copies Map Aetheria.png into public/assets/maps/ without modifying any original archive file.
"""

import os
import shutil
from collections import deque
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARCHIVE = os.path.join(ROOT, '_imported_archive', 'Pokemon Aetheria22')
OUT_CHAR = os.path.join(ROOT, 'public', 'assets', 'sprites', 'characters')
OUT_POKE = os.path.join(ROOT, 'public', 'assets', 'sprites', 'pokemon')
OUT_MAPS = os.path.join(ROOT, 'public', 'assets', 'maps')

for d in (OUT_CHAR, OUT_POKE, OUT_MAPS):
    os.makedirs(d, exist_ok=True)


def remove_outer_white_bg(rgba_img: Image.Image, threshold: int = 236) -> Image.Image:
    """Flood-fill remove exterior near-white background without touching interior white (like Dito's lab coat)."""
    img = rgba_img.convert('RGBA')
    w, h = img.size
    px = img.load()
    visited = [[False] * w for _ in range(h)]
    q = deque()

    def is_bg(r, g, b, a):
        if a == 0:
            return True
        # Near-white and low saturation
        return r >= threshold and g >= threshold and b >= threshold and max(r, g, b) - min(r, g, b) <= 22

    # Seed from all 4 borders
    for x in range(w):
        for y in (0, h - 1):
            if is_bg(*px[x, y]):
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x] and is_bg(*px[x, y]):
                visited[y][x] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                if is_bg(*px[nx, ny]):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    # Also clean isolated pure-white trapped gaps between legs/arms only if touching bottom margin
    # (already covered by bottom-border seed!)
    # Defringe 1px near-white halo adjacent to newly transparent pixels
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a > 0 and r >= 225 and g >= 225 and b >= 225 and max(r, g, b) - min(r, g, b) <= 18:
                # Check if adjacent to transparent AND not adjacent to pure white coat interior
                adj_trans = sum(1 for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)) if px[nx, ny][3] == 0)
                if adj_trans >= 2:
                    px[x, y] = (0, 0, 0, 0)

    return img


def extract_gif_sheet(gif_path: str, out_single: str, out_sheet: str, target_w: int, target_h: int, num_frames: int = 8):
    with Image.open(gif_path) as im:
        total = getattr(im, 'n_frames', 1)
        indices = [int(i * total / num_frames) for i in range(num_frames)]
        frames = []
        for idx in indices:
            im.seek(idx)
            rgba = im.convert('RGBA')
            clean = remove_outer_white_bg(rgba, threshold=236)
            # Resize with nearest-neighbor to keep crisp pixel-art edges
            resized = clean.resize((target_w, target_h), Image.Resampling.NEAREST)
            frames.append(resized)

        frames[0].save(out_single)
        sheet = Image.new('RGBA', (target_w * len(frames), target_h), (0, 0, 0, 0))
        for i, fr in enumerate(frames):
            sheet.paste(fr, (i * target_w, 0))
        sheet.save(out_sheet)
        print(f"Extracted {os.path.basename(out_single)} ({target_w}x{target_h}) & {len(frames)}-frame sheet from {os.path.basename(gif_path)}")


def draw_pixel_grid(grid: list[str], palette: dict[str, tuple[int, int, int, int]], scale: int = 1) -> Image.Image:
    h = len(grid)
    w = max(len(r) for r in grid)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    px = im.load()
    for y, row in enumerate(grid):
        for x, ch in enumerate(row):
            if ch in palette:
                px[x, y] = palette[ch]
    if scale > 1:
        im = im.resize((w * scale, h * scale), Image.Resampling.NEAREST)
    return im


def build_chibi_dito_frame(facing: str = 'down', step: int = 0) -> Image.Image:
    """
    24x32 crisp Gen V chibi pixel-art Professor Dito:
    - Split wavy hair: left half dark black/charcoal, right half pale silver-white/ice-blue
    - Serious half-lidded violet-grey eyes
    - White lab coat with rolled sleeves, dark charcoal inner shirt, maroon cravat + silver brooch
    - Dark grey pants & shoes
    """
    pal = {
        'O': (22, 20, 32, 255),      # dark colored outline
        'K': (38, 38, 52, 255),      # black hair base
        'k': (64, 66, 86, 255),      # black hair highlight
        'W': (226, 232, 245, 255),   # silver-white hair base
        'w': (184, 194, 218, 255),   # silver-white hair shadow
        'S': (246, 216, 198, 255),   # skin
        's': (218, 178, 158, 255),   # skin shadow
        'E': (102, 102, 146, 255),   # half-lidded purple-grey eye
        'C': (248, 250, 255, 255),   # white lab coat
        'c': (206, 212, 232, 255),   # lab coat shadow
        'D': (56, 56, 68, 255),      # dark shirt / trousers
        'd': (84, 84, 98, 255),      # trouser highlight / belt
        'R': (146, 48, 66, 255),     # maroon cravat
        'r': (106, 30, 46, 255),     # maroon shadow
        'B': (210, 208, 230, 255),   # silver brooch
        'H': (44, 42, 54, 255),      # shoes
    }

    if facing == 'down':
        grid = [
            ".......OOOOOO...........",
            ".....OOKKkKWWOO.........",
            "....OKKKkKWWWWWO........",
            "...OKKKKkWWWWWwWO.......",
            "...OKKKkOWWwwWWwO.......",
            "..OKKKkOSWSSSWwWWO......",
            "..OKKKOSSSOSSSOwWO......",
            "..OKKOSEEOOSSEOwWO......",
            "..OKKOSssSSSSsSOwO......",
            "..OKKkOSSSSSSSOwWO......",
            "...OKKOOSSssSOOwO.......",
            "...OKkOOORBROOwwO.......",
            "..OKkOCCORRRCOwWO.......",
            "..OKOCCCDRRRDCcCO.......",
            "..O.OCcCDDRDDCcCO.......",
            "....OOCcCDDDDCcOO.......",
            "....OSCcCDDDDCcSO.......",
            "....OOCcOdDdDOcOO.......",
            ".....OCcODDDDOcO........",
            ".....OCcODDDDOcO........",
            "....OOCcODODDOcOO.......",
            "....OCccODODDOccO.......",
            "....OOO.ODODDOOOO.......",
            "........ODODDO..........",
            "........ODODDO..........",
            ".......OHO..OHO.........",
            ".......OHO..OHO.........",
            ".......OOO..OOO.........",
        ]
        # Walk step leg adjustments
        if step == 1:
            grid[23] = ".......ODODDO..........."
            grid[24] = ".......OHO.ODO.........."
            grid[25] = ".......OOO.OHO.........."
            grid[26] = "...........OOO.........."
            grid[27] = "........................"
        elif step == 2:
            grid[23] = ".........ODODDO........."
            grid[24] = "........ODO.OHO........."
            grid[25] = "........OHO.OOO........."
            grid[26] = "........OOO............."
            grid[27] = "........................"
    elif facing == 'up':
        grid = [
            ".......OOOOOO...........",
            ".....OOKKkKWWOO.........",
            "....OKKKkKWWWWWO........",
            "...OKKKKkWWWWWwWO.......",
            "...OKKKkKWWWWWWwO.......",
            "..OKKKkKKWWWWwWWWO......",
            "..OKKKkKKWWWWwWWWO......",
            "..OKKKkKKWWWWwWWWO......",
            "..OKKKkKKWWWWwWWWO......",
            "..OKKkKKKWWWWWwWWO......",
            "...OKkKKKWWWWWwwO.......",
            "...OKkOCCCCCCOOwO.......",
            "..OKkOCCCCCCCCOwO.......",
            "..OKOCcCCCCCCcCCO.......",
            "..O.OCcCCCCCCcCCO.......",
            "....OOCcCCCCcCcOO.......",
            "....OSCcCCCCcCcSO.......",
            "....OOCcCCCCcCcOO.......",
            ".....OCcCCCCcCcO........",
            ".....OCcCCCCcCcO........",
            "....OOCcCCCCcCcOO.......",
            "....OCccCCCCcccCO.......",
            "....OOOOODODDOOOO.......",
            "........ODODDO..........",
            "........ODODDO..........",
            ".......OHO..OHO.........",
            ".......OHO..OHO.........",
            ".......OOO..OOO.........",
        ]
        if step == 1:
            grid[24] = ".......OHO.ODO.........."
            grid[25] = ".......OOO.OHO.........."
            grid[26] = "...........OOO.........."
            grid[27] = "........................"
        elif step == 2:
            grid[24] = "........ODO.OHO........."
            grid[25] = "........OHO.OOO........."
            grid[26] = "........OOO............."
            grid[27] = "........................"
    else:
        # Side view (left; right will be mirrored cleanly)
        grid = [
            ".......OOOOOO...........",
            ".....OOKKkKWWOO.........",
            "....OKKKkKWWWWWO........",
            "...OKKKKkWWWWWwWO.......",
            "...OKKKOSSWWWWwWO.......",
            "..OKKKOSsSWWWWwWWO......",
            "..OKKOSEESWWWWwWWO......",
            "..OKKOSssSWWWWwWWO......",
            "..OKKkOSSSWWWWwWO.......",
            "...OKKOOSSWWWWwwO.......",
            "...OKkOORRBWWwwO........",
            "....OOOCRRRCCwwO........",
            ".....OOCDRCCcCO.........",
            ".....OOCDDCCcCO.........",
            ".....OOCDDCCcCO.........",
            ".....OOSDCCcCCO.........",
            "......OODCCcCCO.........",
            "......OODCCcCCO.........",
            "......OODDCcCCO.........",
            "......OODDCccCO.........",
            "......OODDOcccO.........",
            "......OODDOOOOO.........",
            ".......ODDO.............",
            ".......ODDO.............",
            ".......ODDO.............",
            "......OHHHO.............",
            "......OOOOO.............",
            "........................",
        ]
        if step == 1:
            grid[23] = "......OD.ODO............"
            grid[24] = ".....OHO..OHO..........."
            grid[25] = ".....OOO..OOO..........."
            grid[26] = "........................"
        elif step == 2:
            grid[23] = ".......ODO.OD..........."
            grid[24] = "......OHO..OHO.........."
            grid[25] = "......OOO..OOO.........."
            grid[26] = "........................"

    im = draw_pixel_grid(grid, pal, scale=1)
    # Center inside 32x40 canvas
    canvas = Image.new('RGBA', (32, 40), (0, 0, 0, 0))
    canvas.paste(im, ((32 - im.width) // 2, 40 - im.height - 2))
    if facing == 'right':
        canvas = canvas.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return canvas


def build_chibi_alvaro_frame(facing: str = 'down', step: int = 0) -> Image.Image:
    """
    24x32 crisp Gen V chibi pixel-art Alvaro (Leader of Shattered):
    - Pale sage-green spiky hair with top cowlick + 2 upward curved horn locks
    - Dark crimson rectangular monocle/visor over right eye, sharp grey left eye
    - High-collared dark charcoal/brown cloak with eye-ring motif & grey buttoned center strap
    - Black right glove with 2 pale yellow wristbands, dark pointed boots
    """
    pal = {
        'O': (20, 18, 24, 255),      # dark outline
        'G': (198, 212, 186, 255),   # pale sage-green hair
        'g': (148, 162, 140, 255),   # hair shadow
        'S': (244, 224, 214, 255),   # pale skin
        'M': (138, 36, 54, 255),     # crimson right-eye monocle
        'm': (86, 20, 34, 255),      # monocle dark
        'E': (86, 94, 102, 255),     # sharp grey left eye
        'C': (56, 48, 56, 255),      # dark cloak base
        'c': (36, 32, 40, 255),      # cloak shadow / eye center
        'P': (112, 106, 114, 255),   # grey buttoned strap & eye-ring accent
        'p': (146, 142, 148, 255),   # strap button highlight
        'Y': (228, 216, 134, 255),   # pale yellow wristbands
        'D': (46, 44, 52, 255),      # boots / gloves
    }

    if facing == 'down':
        grid = [
            "..........OOO...........",
            ".........OGGO...........",
            "....O...OGGGO...O.......",
            "...OGO.OGGGGGO.OGO......",
            "...OGGOGGGgGGGOGGO......",
            "....OGGGGgGgGGGGO.......",
            "....OGgOSSSOSSgGO.......",
            "....OGOMMMOSSEOHO.......",
            "....OGOmMMOSSSOgO.......",
            "....O.OOSSSSSOO.O.......",
            "...OOOOOOCPOOOOOOO......",
            "....OOCCCOPCCCCOO.......",
            "....OCCCCOPCCCCCO.......",
            "...OCCCcCOPCCcCCCO......",
            "...OCCCcCOPCCcCCCO......",
            "..OYCCcPCOPCCCcCCCO.....",
            "..ODCCcPCOPCCCcCCCO.....",
            "..OYCCcPCOPCCCcCCCO.....",
            "..ODCCcPCOPCCCcCCCO.....",
            "..OOCCcCCOPCCCcCCCO.....",
            "...OCCcCCOPCCcPCCCO.....",
            "...OCCCcCOPCCcPCCCO.....",
            "...OCCCCCOpCCCcCCOO.....",
            "...OOOOOOOPOOOOOOO......",
            ".......OD..OD...........",
            "......ODD..ODD..........",
            "......OOD..DOO..........",
            "......OOO..OOO..........",
        ]
        # Replace stray 'H' in row 7 with 'g'
        grid[7] = "....OGOMMMOSSEOgO......."
        if step == 1:
            grid[24] = "......OD...OD..........."
            grid[25] = "......OOO..ODD.........."
            grid[26] = "...........OOO.........."
            grid[27] = "........................"
        elif step == 2:
            grid[24] = "........OD..OD.........."
            grid[25] = ".......ODD..OOO........."
            grid[26] = ".......OOO.............."
            grid[27] = "........................"
    elif facing == 'up':
        grid = [
            "..........OOO...........",
            ".........OGGO...........",
            "....O...OGGGO...O.......",
            "...OGO.OGGGGGO.OGO......",
            "...OGGOGGGgGGGOGGO......",
            "....OGGGGgGgGGGGO.......",
            "....OGgGGgGgGGgGO.......",
            "....OGgGGGGGGGgGO.......",
            "....OGgGGGGGGGgGO.......",
            ".....OOgGGGGgOO.........",
            "...OOOOOCCCCOOOOOO......",
            "....OOCCCCCCCCCOO.......",
            "....OCCCCCCCCCCCO.......",
            "...OCCCcCCCCCCcCCO......",
            "...OCCCcCCCCCCcCCO......",
            "..OCCCCcCCCCCCcCCCO.....",
            "..OCCCCcCCCCCCcCCCO.....",
            "..OCCCCcCCCCCCcCCCO.....",
            "..OCCCCcCCCCCCcCCCO.....",
            "..OCCCCcCCCCCCcCCCO.....",
            "...OCCCcCCCCCCcCCO......",
            "...OCCCcCCCCCCcCCO......",
            "...OCCCCCCCCCCCCOO......",
            "...OOOOOOOOOOOOOOO......",
            ".......OD..OD...........",
            "......ODD..ODD..........",
            "......OOD..DOO..........",
            "......OOO..OOO..........",
        ]
        if step == 1:
            grid[24] = "......OD...OD..........."
            grid[25] = "......OOO..ODD.........."
            grid[26] = "...........OOO.........."
            grid[27] = "........................"
        elif step == 2:
            grid[24] = "........OD..OD.........."
            grid[25] = ".......ODD..OOO........."
            grid[26] = ".......OOO.............."
            grid[27] = "........................"
    else:
        grid = [
            ".........OOO............",
            "........OGGO............",
            "....O..OGGGO..O.........",
            "...OGOOGGGGGOOGO........",
            "...OGGGGGgGGGGGO........",
            "....OGGOSSGGGGGO........",
            "....OGOMMMGGGGgO........",
            "....OGOmMMGGGGgO........",
            ".....OOOSSGGGgO.........",
            "....OOOOCCCOOO..........",
            ".....OOCCCPCCOO.........",
            ".....OCCCCPCCCCO........",
            "....OCCCcCPCCcCCO.......",
            "....OYCCcCPCCcCCO.......",
            "....ODCCcCPCCcCCO.......",
            "....OYCCcCPCCcCCO.......",
            "....ODCCcCPCCcCCO.......",
            "....OOCCcCPCCcCCO.......",
            ".....OCCcCPCCcCCO.......",
            ".....OCCcCPCCcCCO.......",
            ".....OCCCCPCCCCO........",
            ".....OOOOOPOOOOO........",
            ".......ODDO.............",
            ".......ODDO.............",
            "......ODDDDO............",
            "......OOOOOO............",
            "........................",
            "........................",
        ]
        if step == 1:
            grid[23] = "......OD..OD............"
            grid[24] = ".....ODD..ODD..........."
            grid[25] = ".....OOO..OOO..........."
        elif step == 2:
            grid[23] = ".......OD..OD..........."
            grid[24] = "......ODD..ODD.........."
            grid[25] = "......OOO..OOO.........."

    im = draw_pixel_grid(grid, pal, scale=1)
    canvas = Image.new('RGBA', (32, 40), (0, 0, 0, 0))
    canvas.paste(im, ((32 - im.width) // 2, 40 - im.height - 2))
    if facing == 'right':
        canvas = canvas.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return canvas


def save_chibi_character(name: str, builder):
    """Save single high-res VN chibi (128x160 nearest-neighbor) and 3x4 overworld walk sheet (96x160)."""
    front = builder('down', 0)
    front_vn = front.resize((128, 160), Image.Resampling.NEAREST)
    front_vn.save(os.path.join(OUT_CHAR, f'{name}_chibi.png'))

    # 3 cols (idle, step1, step2) x 4 rows (down, left, right, up)
    sheet = Image.new('RGBA', (32 * 3, 40 * 4), (0, 0, 0, 0))
    for r, facing in enumerate(('down', 'left', 'right', 'up')):
        for c, step in enumerate((0, 1, 2)):
            fr = builder(facing, step)
            sheet.paste(fr, (c * 32, r * 40))
    sheet.save(os.path.join(OUT_CHAR, f'{name}_chibi_sheet.png'))
    print(f"Generated {name}_chibi.png (128x160) & {name}_chibi_sheet.png (96x160)")


def build_generic_chibi(palette_overrides: dict, hair_style: str = 'cap', facing: str = 'down', step: int = 0) -> Image.Image:
    """Crisp 32x40 chibi overworld sprite for protagonist M/F, Michael, Kenny, Eci, Shattered Grunt, Healer."""
    im = Image.new('RGBA', (32, 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    O = (22, 22, 30, 255)
    skin = (246, 214, 188, 255)
    hair = palette_overrides.get('hair', (40, 48, 72, 255))
    hat = palette_overrides.get('hat', (214, 52, 62, 255))
    top = palette_overrides.get('top', (42, 108, 206, 255))
    accent = palette_overrides.get('accent', (245, 245, 250, 255))
    pants = palette_overrides.get('pants', (52, 64, 92, 255))
    shoe = palette_overrides.get('shoe', (44, 44, 52, 255))

    # Head outline & fill
    d.rectangle([9, 5, 22, 17], fill=skin, outline=O)
    if hair_style == 'cap':
        d.rectangle([8, 3, 23, 9], fill=hat, outline=O)
        d.rectangle([12, 5, 19, 7], fill=accent)
        d.rectangle([9, 9, 11, 14], fill=hair)
        d.rectangle([20, 9, 22, 14], fill=hair)
    elif hair_style == 'long':
        d.rectangle([8, 3, 23, 9], fill=hair, outline=O)
        d.rectangle([7, 8, 10, 20], fill=hair, outline=O)
        d.rectangle([21, 8, 24, 20], fill=hair, outline=O)
    elif hair_style == 'spiky':
        d.rectangle([8, 3, 23, 9], fill=hair, outline=O)
        d.rectangle([10, 1, 14, 4], fill=hair, outline=O)
        d.rectangle([17, 2, 21, 5], fill=hair, outline=O)
    elif hair_style == 'hood':
        d.rectangle([7, 3, 24, 15], fill=hat, outline=O)
        d.rectangle([10, 8, 21, 16], fill=skin)

    # Eyes depending on facing
    if facing == 'down':
        d.rectangle([11, 11, 12, 13], fill=O)
        d.rectangle([19, 11, 20, 13], fill=O)
    elif facing == 'left':
        d.rectangle([10, 11, 11, 13], fill=O)
        d.rectangle([14, 11, 15, 13], fill=O)
    elif facing == 'right':
        d.rectangle([16, 11, 17, 13], fill=O)
        d.rectangle([20, 11, 21, 13], fill=O)
    elif facing == 'up':
        d.rectangle([9, 8, 22, 16], fill=hair if hair_style != 'hood' else hat)

    # Torso
    d.rectangle([10, 18, 21, 28], fill=top, outline=O)
    d.rectangle([14, 19, 17, 27], fill=accent)
    # Arms
    arm_l_y = 19 + (1 if step == 1 else 0)
    arm_r_y = 19 + (1 if step == 2 else 0)
    d.rectangle([7, arm_l_y, 9, arm_l_y + 7], fill=top, outline=O)
    d.rectangle([22, arm_r_y, 24, arm_r_y + 7], fill=top, outline=O)
    d.rectangle([7, arm_l_y + 6, 9, arm_l_y + 8], fill=skin, outline=O)
    d.rectangle([22, arm_r_y + 6, 24, arm_r_y + 8], fill=skin, outline=O)
    # Legs
    leg_l_off = -1 if step == 1 else 0
    leg_r_off = -1 if step == 2 else 0
    d.rectangle([11, 28, 15, 34 + leg_l_off], fill=pants, outline=O)
    d.rectangle([16, 28, 20, 34 + leg_r_off], fill=pants, outline=O)
    d.rectangle([10, 34 + leg_l_off, 15, 37 + leg_l_off], fill=shoe, outline=O)
    d.rectangle([16, 34 + leg_r_off, 21, 37 + leg_r_off], fill=shoe, outline=O)
    return im


def build_trainer_battle_portrait(name: str, cfg: dict):
    """Build crisp 128x160 pixel-art trainer battle sprite (nearest-neighbor upscaled from 32x40)."""
    base = build_generic_chibi(cfg['pal'], cfg['style'], 'down', 0)
    big = base.resize((128, 160), Image.Resampling.NEAREST)
    big.save(os.path.join(OUT_CHAR, f'{name}_battle.png'))
    # Also save 3x4 overworld sheet
    sheet = Image.new('RGBA', (32 * 3, 40 * 4), (0, 0, 0, 0))
    for r, facing in enumerate(('down', 'left', 'right', 'up')):
        for c, step in enumerate((0, 1, 2)):
            sheet.paste(build_generic_chibi(cfg['pal'], cfg['style'], facing, step), (c * 32, r * 40))
    sheet.save(os.path.join(OUT_CHAR, f'{name}_sheet.png'))


def build_pokemon_sprite(species_id: str, primary, secondary, accent, shape: str, is_back: bool = False) -> Image.Image:
    """Generate crisp 32x32 pixel-art Pokémon sprite upscaled nearest-neighbor to 96x96 (Gen V canvas)."""
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    O = (24, 22, 34, 255)
    W = (248, 248, 252, 255)

    if shape == 'lizard':  # Charmander / Charmeleon
        d.ellipse([10, 12, 22, 26], fill=primary, outline=O)
        if not is_back:
            d.ellipse([12, 16, 20, 25], fill=secondary)
        d.ellipse([11, 5, 21, 14], fill=primary, outline=O)
        # Tail + flame
        d.line([(21, 22), (26, 19), (27, 14)], fill=primary, width=2)
        d.ellipse([25, 9, 30, 15], fill=accent, outline=O)
        d.rectangle([27, 11, 28, 13], fill=(255, 240, 120, 255))
        # Feet
        d.rectangle([10, 25, 14, 29], fill=primary, outline=O)
        d.rectangle([18, 25, 22, 29], fill=primary, outline=O)
        if not is_back:
            d.rectangle([13, 8, 14, 10], fill=W)
            d.rectangle([13, 9, 13, 10], fill=(32, 120, 190, 255))
            d.rectangle([18, 8, 19, 10], fill=W)
            d.rectangle([18, 9, 18, 10], fill=(32, 120, 190, 255))
    elif shape == 'bulb':  # Bulbasaur / Ivysaur
        # Back bulb
        d.polygon([(16, 4), (9, 15), (23, 15)], fill=secondary, outline=O)
        d.ellipse([8, 13, 24, 26], fill=primary, outline=O)
        d.rectangle([9, 24, 13, 29], fill=primary, outline=O)
        d.rectangle([19, 24, 23, 29], fill=primary, outline=O)
        # Ears
        d.polygon([(9, 14), (11, 10), (13, 14)], fill=primary, outline=O)
        d.polygon([(19, 14), (21, 10), (23, 14)], fill=primary, outline=O)
        if not is_back:
            d.rectangle([11, 17, 13, 19], fill=W)
            d.rectangle([12, 18, 12, 19], fill=accent)
            d.rectangle([19, 17, 21, 19], fill=W)
            d.rectangle([20, 18, 20, 19], fill=accent)
            d.line([(13, 22), (19, 22)], fill=O, width=1)
    elif shape == 'turtle':  # Squirtle / Wartortle
        # Shell
        d.ellipse([9, 11, 23, 26], fill=secondary, outline=O)
        if not is_back:
            d.ellipse([11, 14, 21, 25], fill=accent, outline=O)
        # Head
        d.ellipse([11, 5, 21, 15], fill=primary, outline=O)
        # Curly tail
        d.ellipse([21, 18, 28, 26], fill=primary, outline=O)
        # Arms & feet
        d.rectangle([7, 15, 11, 19], fill=primary, outline=O)
        d.rectangle([21, 15, 25, 19], fill=primary, outline=O)
        d.rectangle([10, 25, 14, 29], fill=primary, outline=O)
        d.rectangle([18, 25, 22, 29], fill=primary, outline=O)
        if not is_back:
            d.rectangle([13, 8, 14, 10], fill=O)
            d.rectangle([18, 8, 19, 10], fill=O)
    elif shape == 'bird':  # Pidgey / Swablu
        d.ellipse([9, 11, 23, 25], fill=primary, outline=O)
        d.ellipse([12, 6, 21, 15], fill=primary, outline=O)
        d.polygon([(5, 15), (11, 12), (11, 21)], fill=secondary, outline=O)
        d.polygon([(27, 15), (21, 12), (21, 21)], fill=secondary, outline=O)
        if not is_back:
            d.ellipse([12, 16, 20, 24], fill=secondary)
            d.polygon([(15, 11), (17, 11), (16, 14)], fill=accent, outline=O)
            d.rectangle([13, 8, 14, 9], fill=O)
            d.rectangle([18, 8, 19, 9], fill=O)
        d.line([(13, 25), (13, 29)], fill=accent, width=1)
        d.line([(19, 25), (19, 29)], fill=accent, width=1)
    elif shape == 'fox':  # Eevee / Sentret
        # Fluffy tail
        d.ellipse([20, 12, 29, 24], fill=primary, outline=O)
        d.ellipse([23, 12, 28, 17], fill=secondary)
        # Body & ruff
        d.ellipse([9, 15, 21, 26], fill=primary, outline=O)
        d.ellipse([9, 13, 21, 20], fill=secondary, outline=O)
        # Head & ears
        d.ellipse([10, 6, 20, 15], fill=primary, outline=O)
        d.polygon([(9, 8), (6, 2), (13, 6)], fill=primary, outline=O)
        d.polygon([(21, 8), (24, 2), (17, 6)], fill=primary, outline=O)
        d.rectangle([10, 25, 13, 29], fill=primary, outline=O)
        d.rectangle([17, 25, 20, 29], fill=primary, outline=O)
        if not is_back:
            d.rectangle([12, 9, 13, 11], fill=O)
            d.rectangle([17, 9, 18, 11], fill=O)
    elif shape == 'leaf':  # Hoppip / Caterpie
        d.polygon([(16, 10), (7, 4), (13, 12)], fill=secondary, outline=O)
        d.polygon([(16, 10), (25, 4), (19, 12)], fill=secondary, outline=O)
        d.ellipse([9, 11, 23, 25], fill=primary, outline=O)
        if not is_back:
            d.rectangle([12, 15, 13, 17], fill=accent)
            d.rectangle([19, 15, 20, 17], fill=accent)
            d.line([(14, 20), (18, 20)], fill=O)
    elif shape == 'ghost':  # Shuppet / Gastly
        d.polygon([(16, 3), (8, 14), (24, 14)], fill=primary, outline=O)
        d.polygon([(8, 14), (6, 28), (12, 24), (16, 28), (20, 24), (26, 28), (24, 14)], fill=primary, outline=O)
        if not is_back:
            d.ellipse([11, 13, 14, 17], fill=accent, outline=O)
            d.ellipse([18, 13, 21, 17], fill=accent, outline=O)
    elif shape == 'magnet':  # Magnemite
        d.rectangle([4, 11, 9, 21], fill=secondary, outline=O)
        d.rectangle([4, 11, 7, 14], fill=(220, 62, 62, 255))
        d.rectangle([4, 18, 7, 21], fill=(58, 116, 224, 255))
        d.rectangle([23, 11, 28, 21], fill=secondary, outline=O)
        d.rectangle([25, 11, 28, 14], fill=(58, 116, 224, 255))
        d.rectangle([25, 18, 28, 21], fill=(220, 62, 62, 255))
        d.ellipse([10, 10, 22, 22], fill=primary, outline=O)
        d.rectangle([14, 5, 18, 10], fill=secondary, outline=O)
        if not is_back:
            d.ellipse([13, 13, 19, 19], fill=W, outline=O)
            d.rectangle([15, 15, 17, 17], fill=O)
    elif shape == 'dragon':  # Rayquaza
        # Coiled serpentine sky dragon
        d.arc([4, 6, 26, 26], 0, 300, fill=primary, width=5)
        d.ellipse([6, 4, 18, 13], fill=primary, outline=O)
        d.polygon([(14, 5), (22, 2), (18, 8)], fill=accent, outline=O)
        d.polygon([(10, 20), (26, 16), (22, 24)], fill=primary, outline=O)
        # Gold ring accents
        d.rectangle([10, 15, 13, 17], fill=accent)
        d.rectangle([18, 21, 21, 23], fill=accent)
        if not is_back:
            d.rectangle([9, 7, 11, 8], fill=accent)
            d.line([(6, 10), (12, 10)], fill=secondary, width=2)
    elif shape == 'chomp':  # Trapinch
        d.ellipse([5, 7, 24, 23], fill=primary, outline=O)
        d.ellipse([13, 15, 27, 25], fill=primary, outline=O)
        d.rectangle([9, 23, 13, 28], fill=secondary, outline=O)
        d.rectangle([20, 23, 24, 28], fill=secondary, outline=O)
        if not is_back:
            d.line([(6, 15), (17, 15)], fill=O, width=2)
            d.rectangle([8, 14, 10, 16], fill=W)
            d.rectangle([13, 14, 15, 16], fill=W)
            d.ellipse([11, 10, 15, 13], fill=accent, outline=O)
    elif shape == 'hippo':  # Hippopotas
        d.ellipse([5, 11, 27, 25], fill=primary, outline=O)
        d.ellipse([6, 8, 18, 19], fill=secondary, outline=O)
        d.rectangle([8, 23, 13, 28], fill=secondary, outline=O)
        d.rectangle([20, 23, 25, 28], fill=secondary, outline=O)
        d.ellipse([16, 13, 23, 18], fill=secondary)
        if not is_back:
            d.rectangle([9, 10, 12, 12], fill=W)
            d.rectangle([10, 10, 11, 12], fill=O)
            d.rectangle([6, 14, 9, 16], fill=accent)
    elif shape == 'camel':  # Numel
        d.ellipse([7, 13, 26, 25], fill=primary, outline=O)
        d.ellipse([13, 8, 22, 16], fill=secondary, outline=O)
        d.ellipse([15, 9, 20, 12], fill=accent)
        d.ellipse([4, 11, 13, 19], fill=primary, outline=O)
        d.rectangle([9, 23, 13, 28], fill=primary, outline=O)
        d.rectangle([20, 23, 24, 28], fill=primary, outline=O)
        if not is_back:
            d.rectangle([6, 13, 8, 15], fill=O)
    elif shape == 'doll':  # Baltoy
        d.polygon([(16, 28), (11, 16), (21, 16)], fill=primary, outline=O)
        d.ellipse([10, 7, 22, 18], fill=primary, outline=O)
        d.rectangle([4, 14, 28, 18], fill=primary, outline=O)
        d.rectangle([14, 4, 18, 8], fill=accent, outline=O)
        if not is_back:
            d.rectangle([12, 11, 15, 13], fill=secondary)
            d.rectangle([17, 11, 20, 13], fill=secondary)
            d.rectangle([14, 19, 18, 21], fill=secondary)
    else:  # Canine/Fighter (Riolu / Sandile / Krokorok)
        d.ellipse([10, 12, 22, 25], fill=primary, outline=O)
        d.ellipse([11, 5, 21, 14], fill=primary, outline=O)
        d.polygon([(10, 7), (7, 3), (13, 6)], fill=secondary, outline=O)
        d.polygon([(22, 7), (25, 3), (19, 6)], fill=secondary, outline=O)
        d.rectangle([10, 24, 14, 29], fill=secondary, outline=O)
        d.rectangle([18, 24, 22, 29], fill=secondary, outline=O)
        if not is_back:
            d.rectangle([11, 8, 21, 11], fill=secondary)
            d.rectangle([13, 9, 14, 10], fill=accent)
            d.rectangle([18, 9, 19, 10], fill=accent)

    return im.resize((96, 96), Image.Resampling.NEAREST)


def main():
    # 1. Extract approved full-body sprites from original GIFs (originals remain untouched!)
    dito_gif = os.path.join(ARCHIVE, 'Pokèmon Aetheria', 'Pokèmon Aetheria', 'Refrensi sprite', 'Trainer Sprite Aetheria', 'Profesor Dito', 'idle_loop_512.gif')
    alvaro_gif = os.path.join(ARCHIVE, 'Pokèmon Aetheria', 'Pokèmon Aetheria', 'Refrensi sprite', 'Trainer Sprite Aetheria', 'Alvaro Sprite.gif')

    extract_gif_sheet(
        dito_gif,
        os.path.join(OUT_CHAR, 'dito_fullbody.png'),
        os.path.join(OUT_CHAR, 'dito_fullbody_sheet.png'),
        target_w=256, target_h=384, num_frames=8
    )
    extract_gif_sheet(
        alvaro_gif,
        os.path.join(OUT_CHAR, 'alvaro_fullbody.png'),
        os.path.join(OUT_CHAR, 'alvaro_fullbody_sheet.png'),
        target_w=256, target_h=366, num_frames=8
    )

    # 2. Generate dedicated Chibi Dito & Chibi Alvaro sprites (separate files, never overwriting full-body!)
    save_chibi_character('dito', build_chibi_dito_frame)
    save_chibi_character('alvaro', build_chibi_alvaro_frame)

    # 3. Copy Map Aetheria.png intact
    map_src = os.path.join(ARCHIVE, 'Pokemon Aetheria_2', 'Pokemon Aetheria_2', 'Kota dan lokasi', 'Map', 'Map Aetheria.png')
    shutil.copy2(map_src, os.path.join(OUT_MAPS, 'map_aetheria.png'))
    print("Copied map_aetheria.png")

    # 4. Generate supporting characters (Protagonist M/F, Michael, Kenny, Eci, Shattered Grunt, Healer)
    chars = {
        'player_male': {'style': 'cap', 'pal': {'hat': (210, 48, 62, 255), 'hair': (36, 40, 56, 255), 'top': (46, 108, 214, 255), 'accent': (244, 246, 252, 255), 'pants': (48, 56, 78, 255)}},
        'player_female': {'style': 'long', 'pal': {'hair': (96, 58, 42, 255), 'top': (218, 72, 114, 255), 'accent': (250, 244, 232, 255), 'pants': (54, 62, 92, 255)}},
        'michael': {'style': 'spiky', 'pal': {'hair': (42, 78, 152, 255), 'top': (224, 134, 42, 255), 'accent': (34, 38, 50, 255), 'pants': (46, 52, 68, 255)}},
        'kenny': {'style': 'spiky', 'pal': {'hair': (58, 128, 66, 255), 'top': (48, 146, 78, 255), 'accent': (236, 224, 128, 255), 'pants': (78, 66, 52, 255)}},
        'eci': {'style': 'long', 'pal': {'hair': (122, 86, 56, 255), 'top': (88, 178, 92, 255), 'accent': (248, 246, 226, 255), 'pants': (64, 106, 62, 255)}},
        'shattered_grunt': {'style': 'hood', 'pal': {'hat': (54, 48, 64, 255), 'top': (66, 58, 78, 255), 'accent': (168, 46, 74, 255), 'pants': (38, 36, 46, 255)}},
        'healer': {'style': 'long', 'pal': {'hair': (232, 146, 168, 255), 'top': (244, 246, 252, 255), 'accent': (224, 72, 98, 255), 'pants': (236, 162, 182, 255)}},
        'fidel': {'style': 'spiky', 'pal': {'hair': (86, 56, 38, 255), 'top': (194, 136, 68, 255), 'accent': (168, 66, 42, 255), 'pants': (94, 72, 54, 255)}},
        'mart_clerk': {'style': 'cap', 'pal': {'hat': (36, 108, 206, 255), 'hair': (48, 44, 56, 255), 'top': (46, 128, 224, 255), 'accent': (244, 246, 252, 255), 'pants': (44, 58, 86, 255)}},
        'william': {'style': 'spiky', 'pal': {'hair': (244, 206, 58, 255), 'top': (38, 56, 98, 255), 'accent': (250, 224, 72, 255), 'pants': (34, 42, 62, 255)}},
        'arel': {'style': 'long', 'pal': {'hair': (42, 134, 198, 255), 'top': (56, 178, 224, 255), 'accent': (236, 248, 255, 255), 'pants': (36, 86, 142, 255)}},
        'dion': {'style': 'hood', 'pal': {'hat': (74, 48, 108, 255), 'top': (58, 38, 88, 255), 'accent': (176, 124, 244, 255), 'pants': (36, 28, 54, 255)}},
        'cessa': {'style': 'long', 'pal': {'hair': (218, 104, 168, 255), 'top': (146, 68, 176, 255), 'accent': (248, 206, 238, 255), 'pants': (78, 42, 104, 255)}},
        'levin': {'style': 'spiky', 'pal': {'hair': (178, 46, 56, 255), 'top': (48, 56, 128, 255), 'accent': (242, 198, 72, 255), 'pants': (34, 38, 68, 255)}},
        'pieter': {'style': 'spiky', 'pal': {'hair': (228, 86, 38, 255), 'top': (188, 44, 38, 255), 'accent': (250, 196, 68, 255), 'pants': (64, 34, 36, 255)}},
        'rico': {'style': 'hood', 'pal': {'hat': (34, 34, 46, 255), 'top': (44, 40, 56, 255), 'accent': (214, 58, 86, 255), 'pants': (26, 26, 36, 255)}},
        'yerikho': {'style': 'spiky', 'pal': {'hair': (164, 178, 198, 255), 'top': (92, 106, 128, 255), 'accent': (228, 236, 248, 255), 'pants': (54, 62, 76, 255)}},
        'esther': {'style': 'long', 'pal': {'hair': (246, 176, 208, 255), 'top': (236, 134, 186, 255), 'accent': (254, 244, 212, 255), 'pants': (156, 92, 138, 255)}},
        'champion': {'style': 'spiky', 'pal': {'hair': (244, 232, 188, 255), 'top': (36, 48, 92, 255), 'accent': (246, 204, 72, 255), 'pants': (28, 34, 56, 255)}},
    }
    for cname, cfg in chars.items():
        build_trainer_battle_portrait(cname, cfg)
    print(f"Generated {len(chars)} supporting character sprite sets")

    # 5. Generate Pokémon front & back sprites (96x96 Gen V canvas, crisp nearest-neighbor pixel art)
    pokemon_specs = {
        'charmander': ((240, 124, 52, 255), (248, 214, 136, 255), (236, 72, 42, 255), 'lizard'),
        'charmeleon': ((214, 66, 48, 255), (246, 208, 132, 255), (246, 134, 42, 255), 'lizard'),
        'bulbasaur': ((96, 188, 134, 255), (62, 142, 82, 255), (218, 62, 74, 255), 'bulb'),
        'ivysaur': ((78, 168, 136, 255), (216, 86, 136, 255), (226, 62, 78, 255), 'bulb'),
        'squirtle': ((102, 178, 228, 255), (168, 108, 68, 255), (244, 226, 162, 255), 'turtle'),
        'wartortle': ((82, 138, 214, 255), (146, 88, 56, 255), (242, 222, 154, 255), 'turtle'),
        'pidgey': ((182, 142, 96, 255), (244, 232, 198, 255), (228, 174, 82, 255), 'bird'),
        'sentret': ((166, 126, 86, 255), (238, 224, 194, 255), (84, 62, 44, 255), 'fox'),
        'hoppip': ((226, 106, 136, 255), (92, 176, 84, 255), (246, 220, 74, 255), 'leaf'),
        'caterpie': ((106, 192, 82, 255), (238, 224, 136, 255), (222, 68, 74, 255), 'leaf'),
        'eevee': ((184, 132, 78, 255), (244, 228, 188, 255), (72, 48, 32, 255), 'fox'),
        'shuppet': ((82, 86, 112, 255), (56, 60, 84, 255), (122, 206, 238, 255), 'ghost'),
        'sandile': ((194, 152, 106, 255), (72, 58, 52, 255), (224, 186, 98, 255), 'fighter'),
        'riolu': ((72, 144, 226, 255), (42, 46, 62, 255), (226, 68, 68, 255), 'fighter'),
        'magnemite': ((176, 186, 198, 255), (126, 136, 152, 255), (226, 68, 68, 255), 'magnet'),
        'swablu': ((124, 192, 242, 255), (246, 248, 255, 255), (236, 204, 114, 255), 'bird'),
        'rayquaza': ((58, 162, 92, 255), (196, 54, 72, 255), (244, 212, 78, 255), 'dragon'),
        'trapinch': ((232, 132, 58, 255), (214, 186, 136, 255), (244, 212, 78, 255), 'chomp'),
        'hippopotas': ((216, 188, 122, 255), (156, 114, 72, 255), (124, 86, 54, 255), 'hippo'),
        'numel': ((240, 206, 86, 255), (96, 174, 82, 255), (218, 92, 54, 255), 'camel'),
        'baltoy': ((214, 182, 128, 255), (194, 74, 68, 255), (236, 166, 78, 255), 'doll'),
        'krokorok': ((198, 114, 78, 255), (48, 42, 46, 255), (238, 196, 98, 255), 'fighter'),
        'pikachu': ((248, 214, 56, 255), (132, 82, 42, 255), (228, 62, 58, 255), 'fox'),
        'magneton': ((166, 178, 196, 255), (112, 124, 144, 255), (236, 74, 74, 255), 'magnet'),
        'lapras': ((88, 162, 226, 255), (236, 226, 186, 255), (144, 152, 168, 255), 'turtle'),
        'gyarados': ((54, 138, 222, 255), (238, 218, 142, 255), (222, 64, 68, 255), 'dragon'),
        'gengar': ((98, 74, 146, 255), (68, 48, 108, 255), (236, 58, 72, 255), 'ghost'),
        'banette': ((76, 78, 98, 255), (48, 50, 68, 255), (242, 206, 72, 255), 'ghost'),
        'umbreon': ((46, 48, 64, 255), (32, 34, 48, 255), (246, 214, 68, 255), 'fox'),
        'snorunt': ((244, 192, 64, 255), (56, 52, 64, 255), (124, 214, 246, 255), 'doll'),
        'glalie': ((146, 162, 186, 255), (52, 58, 72, 255), (138, 224, 252, 255), 'chomp'),
        'gardevoir': ((242, 248, 244, 255), (96, 196, 126, 255), (232, 76, 98, 255), 'ghost'),
        'espeon': ((206, 154, 224, 255), (164, 108, 192, 255), (228, 62, 86, 255), 'fox'),
        'altaria': ((102, 178, 238, 255), (248, 250, 255, 255), (242, 208, 92, 255), 'bird'),
        'dragonite': ((236, 166, 78, 255), (248, 232, 176, 255), (68, 154, 134, 255), 'dragon'),
        'metagross': ((112, 154, 202, 255), (214, 224, 236, 255), (228, 66, 74, 255), 'magnet'),
        'charizard': ((236, 114, 46, 255), (248, 214, 134, 255), (64, 154, 146, 255), 'lizard'),
        'sylveon': ((246, 178, 208, 255), (248, 246, 252, 255), (112, 188, 244, 255), 'fox'),
    }
    for sp, (p, s, a, sh) in pokemon_specs.items():
        build_pokemon_sprite(sp, p, s, a, sh, is_back=False).save(os.path.join(OUT_POKE, f'{sp}_front.png'))
        build_pokemon_sprite(sp, p, s, a, sh, is_back=True).save(os.path.join(OUT_POKE, f'{sp}_back.png'))
    print(f"Generated {len(pokemon_specs)} Pokémon front/back sprite pairs")


if __name__ == '__main__':
    main()

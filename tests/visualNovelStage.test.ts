import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../src/data/characters';
import { VisualNovelStageController } from '../src/systems/VisualNovelStage';

describe('Part 2.5 Visual Novel Presentation & Character Sprite Config', () => {
  it('preserves original full-body Dito & Alvaro sprites separately from custom chibi variants', () => {
    expect(CHARACTERS.dito.hasApprovedOriginalArt).toBe(true);
    expect(CHARACTERS.dito.fullBodySprite).toContain('dito_fullbody.png');
    expect(CHARACTERS.dito.chibiSprite).toContain('dito_chibi.png');
    expect(CHARACTERS.dito.fullBodySprite).not.toBe(CHARACTERS.dito.chibiSprite);

    expect(CHARACTERS.alvaro.hasApprovedOriginalArt).toBe(true);
    expect(CHARACTERS.alvaro.fullBodySprite).toContain('alvaro_fullbody.png');
    expect(CHARACTERS.alvaro.chibiSprite).toContain('alvaro_chibi.png');
    expect(CHARACTERS.alvaro.fullBodySprite).not.toBe(CHARACTERS.alvaro.chibiSprite);
  });

  it('handles enter, exit, left/center/right positioning, horizontal movement, mirroring, and orientation restoration', () => {
    const stage = new VisualNovelStageController({ width: 960, height: 640 });

    // Enter Professor Dito full-body at center
    const d1 = stage.enter('dito', { variant: 'fullbody', slot: 'center' });
    expect(d1.visible).toBe(true);
    expect(d1.targetX).toBe(480);
    expect(d1.mirrored).toBe(false);

    // Move Dito left & enter Alvaro right mirrored non-destructively
    const dLeft = stage.moveHorizontal('dito', 'left');
    expect(dLeft?.slot).toBe('left');
    expect(dLeft?.targetX).toBeLessThan(480);

    const aRight = stage.enter('alvaro', { variant: 'fullbody', slot: 'right', mirrored: true });
    expect(aRight.mirrored).toBe(true);
    expect(aRight.targetX).toBeGreaterThan(480);
    expect(stage.getAllCharacters()).toHaveLength(2);

    // Speaker highlight/dim focus
    stage.focusSpeaker('alvaro');
    expect(stage.getCharacter('alvaro')?.highlighted).toBe(true);
    expect(stage.getCharacter('alvaro')?.alpha).toBe(1);
    expect(stage.getCharacter('dito')?.highlighted).toBe(false);
    expect(stage.getCharacter('dito')?.alpha).toBeLessThan(1);

    // Restore original orientation cleanly
    const restored = stage.restoreOrientation('alvaro');
    expect(restored?.mirrored).toBe(false);

    // Switch variant between full-body and chibi cleanly
    const asChibi = stage.setVariant('dito', 'chibi');
    expect(asChibi?.variant).toBe('chibi');
    expect(asChibi?.scale).not.toBe(d1.scale);

    // Responsive viewport resize (mobile portrait)
    stage.setViewport(390, 844);
    expect(stage.getCharacter('alvaro')?.targetX).toBe(Math.round(390 * 0.76));

    // Exit cleanly
    expect(stage.exit('alvaro')).toBe(true);
    expect(stage.getCharacter('alvaro')).toBeUndefined();
    expect(stage.getAllCharacters()).toHaveLength(1);
  });
});

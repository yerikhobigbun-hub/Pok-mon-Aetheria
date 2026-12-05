import Phaser from 'phaser';
import { getCharacterConfig } from '../data/characters';
import type { CharacterVariant, FacingDirection, StagePosition } from '../types';

export interface StagedCharacterState {
  characterId: string;
  variant: CharacterVariant;
  slot: StagePosition;
  mirrored: boolean;
  defaultFacing: FacingDirection;
  visible: boolean;
  highlighted: boolean;
  alpha: number;
  targetX: number;
  targetY: number;
  scale: number;
}

export interface StageViewport {
  width: number;
  height: number;
}

const SLOT_RATIOS: Record<StagePosition, number> = {
  left: 0.24,
  center: 0.5,
  right: 0.76,
};

/**
 * Pure, testable Visual Novel Character Presentation Controller (Part 2.5).
 * Manages:
 * - Enter & exit transitions
 * - Left / center / right positioning
 * - Horizontal movement between slots
 * - Non-destructive horizontal mirroring (`mirrored: boolean` -> runtime flipX only)
 * - Automatic orientation restoration (`restoreOrientation`)
 * - Multi-character display & active speaker highlighting
 * - Responsive desktop & mobile scale/positioning
 */
export class VisualNovelStageController {
  private characters = new Map<string, StagedCharacterState>();
  private viewport: StageViewport;

  constructor(viewport: StageViewport = { width: 960, height: 640 }) {
    this.viewport = { ...viewport };
  }

  public setViewport(width: number, height: number): void {
    this.viewport = { width, height };
    for (const state of this.characters.values()) {
      const coords = this.computeSlotCoords(state.characterId, state.variant, state.slot);
      state.targetX = coords.x;
      state.targetY = coords.y;
      state.scale = coords.scale;
    }
  }

  public computeSlotCoords(
    characterId: string,
    variant: CharacterVariant,
    slot: StagePosition
  ): { x: number; y: number; scale: number } {
    const cfg = getCharacterConfig(characterId);
    const ratioX = SLOT_RATIOS[slot];
    const x = Math.round(this.viewport.width * ratioX);

    const heightScale = Math.max(0.55, Math.min(1.25, this.viewport.height / 640));
    const isAnimatedVnHero = variant === 'fullbody' && Boolean(cfg.fullBodySheet);
    const isBwTrainerPortrait = variant === 'fullbody' && !cfg.fullBodySheet && Boolean(cfg.fullBodySprite);

    let baseScale = 1.35;
    let yRatio = 0.78;
    if (isAnimatedVnHero) {
      // Close-up Visual Novel framing for Professor Dito & Alvaro:
      // Brings them close to the camera right behind the dialogue box (waist-to-head prominence!)
      baseScale = 1.32;
      yRatio = 1.12;
    } else if (isBwTrainerPortrait) {
      // Official Gen 5 Black & White 160x160 Trainer portrait framing
      baseScale = 1.9;
      yRatio = 0.82;
    }

    const scale = Math.round(baseScale * heightScale * 1000) / 1000;
    const y = Math.round(this.viewport.height * yRatio);
    return { x, y, scale };
  }

  public enter(
    characterId: string,
    options: {
      variant: CharacterVariant;
      slot: StagePosition;
      mirrored?: boolean;
      highlighted?: boolean;
    }
  ): StagedCharacterState {
    const cfg = getCharacterConfig(characterId);
    const coords = this.computeSlotCoords(characterId, options.variant, options.slot);
    const state: StagedCharacterState = {
      characterId,
      variant: options.variant,
      slot: options.slot,
      mirrored: options.mirrored ?? false,
      defaultFacing: cfg.defaultOrientation,
      visible: true,
      highlighted: options.highlighted ?? true,
      alpha: options.highlighted === false ? 0.72 : 1.0,
      targetX: coords.x,
      targetY: coords.y,
      scale: coords.scale,
    };
    this.characters.set(characterId, state);
    return { ...state };
  }

  public exit(characterId: string): boolean {
    const existing = this.characters.get(characterId);
    if (!existing) return false;
    existing.visible = false;
    existing.alpha = 0;
    this.characters.delete(characterId);
    return true;
  }

  public moveHorizontal(characterId: string, targetSlot: StagePosition): StagedCharacterState | null {
    const existing = this.characters.get(characterId);
    if (!existing) return null;
    existing.slot = targetSlot;
    const coords = this.computeSlotCoords(existing.characterId, existing.variant, targetSlot);
    existing.targetX = coords.x;
    existing.targetY = coords.y;
    existing.scale = coords.scale;
    return { ...existing };
  }

  /**
   * Non-destructive horizontal mirroring (runtime rendering transform only; never alters source files).
   */
  public setMirrored(characterId: string, mirrored: boolean): StagedCharacterState | null {
    const existing = this.characters.get(characterId);
    if (!existing) return null;
    existing.mirrored = mirrored;
    return { ...existing };
  }

  /**
   * Restores character back to its configured original orientation (`mirrored = false`).
   */
  public restoreOrientation(characterId: string): StagedCharacterState | null {
    return this.setMirrored(characterId, false);
  }

  /**
   * Switch between 'fullbody' and 'chibi' variant while preserving slot and mirroring state.
   */
  public setVariant(characterId: string, variant: CharacterVariant): StagedCharacterState | null {
    const existing = this.characters.get(characterId);
    if (!existing) return null;
    existing.variant = variant;
    const coords = this.computeSlotCoords(existing.characterId, variant, existing.slot);
    existing.targetX = coords.x;
    existing.targetY = coords.y;
    existing.scale = coords.scale;
    return { ...existing };
  }

  public focusSpeaker(characterId: string | null): void {
    for (const [id, st] of this.characters.entries()) {
      const isActive = characterId === null || id === characterId;
      st.highlighted = isActive;
      st.alpha = isActive ? 1.0 : 0.65;
    }
  }

  public getCharacter(characterId: string): StagedCharacterState | undefined {
    const st = this.characters.get(characterId);
    return st ? { ...st } : undefined;
  }

  public getAllCharacters(): StagedCharacterState[] {
    return Array.from(this.characters.values()).map((s) => ({ ...s }));
  }

  public clear(): void {
    this.characters.clear();
  }
}

/**
 * Phaser 3 Visual Novel Presentation Renderer backed by VisualNovelStageController.
 * Handles animated idle sheets, slide/fade transitions, non-destructive `setFlipX`, and multi-character staging.
 */
export class PhaserVisualNovelStage {
  public readonly controller: VisualNovelStageController;
  private readonly scene: Phaser.Scene;
  private readonly container: Phaser.GameObjects.Container;
  private readonly sprites = new Map<string, Phaser.GameObjects.Sprite>();

  constructor(scene: Phaser.Scene, depth = 40) {
    this.scene = scene;
    this.controller = new VisualNovelStageController({
      width: scene.scale.width,
      height: scene.scale.height,
    });
    this.container = scene.add.container(0, 0).setDepth(depth).setScrollFactor(0);
  }

  private resolveTextureKey(characterId: string, variant: CharacterVariant): { key: string; animKey?: string } {
    const sheetKey = `${characterId}_fullbody_sheet`;
    const fullKey = `${characterId}_fullbody`;
    const chibiKey = `${characterId}_chibi`;

    if (variant === 'fullbody') {
      if (this.scene.textures.exists(sheetKey)) {
        return { key: sheetKey, animKey: `${characterId}_fullbody_idle` };
      }
      if (this.scene.textures.exists(fullKey)) {
        return { key: fullKey };
      }
    }
    if (this.scene.textures.exists(chibiKey)) {
      return { key: chibiKey };
    }
    return { key: fullKey };
  }

  public enter(
    characterId: string,
    options: {
      variant: CharacterVariant;
      slot: StagePosition;
      mirrored?: boolean;
      highlighted?: boolean;
      durationMs?: number;
    }
  ): void {
    const st = this.controller.enter(characterId, options);
    const existing = this.sprites.get(characterId);
    if (existing) {
      existing.destroy();
      this.sprites.delete(characterId);
    }

    const { key, animKey } = this.resolveTextureKey(characterId, st.variant);
    const startOffset = st.slot === 'left' ? -70 : st.slot === 'right' ? 70 : 0;
    const sprite = this.scene.add.sprite(st.targetX + startOffset, st.targetY, key);
    sprite.setOrigin(0.5, 1.0);
    sprite.setScale(st.scale);
    sprite.setFlipX(st.mirrored);
    sprite.setAlpha(0);

    if (animKey && this.scene.anims.exists(animKey)) {
      sprite.play(animKey);
    }

    this.container.add(sprite);
    this.sprites.set(characterId, sprite);

    this.scene.tweens.add({
      targets: sprite,
      x: st.targetX,
      alpha: st.alpha,
      duration: options.durationMs ?? 280,
      ease: 'Cubic.easeOut',
    });
  }

  public moveHorizontal(characterId: string, targetSlot: StagePosition, durationMs = 320): void {
    const st = this.controller.moveHorizontal(characterId, targetSlot);
    const sprite = this.sprites.get(characterId);
    if (!st || !sprite) return;

    this.scene.tweens.add({
      targets: sprite,
      x: st.targetX,
      y: st.targetY,
      scale: st.scale,
      duration: durationMs,
      ease: 'Sine.easeInOut',
    });
  }

  public setMirrored(characterId: string, mirrored: boolean): void {
    const st = this.controller.setMirrored(characterId, mirrored);
    const sprite = this.sprites.get(characterId);
    if (!st || !sprite) return;
    // Non-destructive Phaser transform! Never modifies the underlying texture or file.
    sprite.setFlipX(st.mirrored);
  }

  public restoreOrientation(characterId: string): void {
    this.setMirrored(characterId, false);
  }

  public focusSpeaker(characterId: string | null): void {
    this.controller.focusSpeaker(characterId);
    for (const [id, sprite] of this.sprites.entries()) {
      const st = this.controller.getCharacter(id);
      if (!st) continue;
      sprite.setTint(st.highlighted ? 0xffffff : 0x9aa3b8);
      this.scene.tweens.add({
        targets: sprite,
        alpha: st.alpha,
        scale: st.highlighted ? st.scale * 1.03 : st.scale * 0.97,
        duration: 180,
        ease: 'Quad.easeOut',
      });
    }
  }

  public exit(characterId: string, durationMs = 240): void {
    const prev = this.controller.getCharacter(characterId);
    this.controller.exit(characterId);
    const sprite = this.sprites.get(characterId);
    if (!sprite) return;
    this.sprites.delete(characterId);

    const exitOffset = prev?.slot === 'left' ? -60 : prev?.slot === 'right' ? 60 : 0;
    this.scene.tweens.add({
      targets: sprite,
      x: sprite.x + exitOffset,
      alpha: 0,
      duration: durationMs,
      ease: 'Cubic.easeIn',
      onComplete: () => sprite.destroy(),
    });
  }

  public clear(): void {
    this.controller.clear();
    for (const sprite of this.sprites.values()) {
      sprite.destroy();
    }
    this.sprites.clear();
  }

  public destroy(): void {
    this.clear();
    this.container.destroy();
  }
}

import Phaser from 'phaser';
import { t } from '../i18n/i18n';
import { audioManager } from '../systems/audioManager';
import { gameState } from '../systems/gameState';
import { inputBridge } from '../systems/inputBridge';
import { PhaserVisualNovelStage } from '../systems/VisualNovelStage';
import { overlayManager } from '../ui/OverlayManager';
import type { PlayerAppearance } from '../types';

/**
 * Official Canon 7-Scene Opening Prologue with Professor Dito
 * (from Pokemon_Aetheria_Professor_Dito_Opening_Prologue.pdf).
 * Uses Professor Dito's ORIGINAL FULL-BODY animated sprite via PhaserVisualNovelStage!
 */
export class PrologueScene extends Phaser.Scene {
  private stage?: PhaserVisualNovelStage;
  private appearance: PlayerAppearance = 'male';
  private playerName = 'Aether';
  private stepAdvance?: (choice?: string) => void;
  private unsubAction?: () => void;

  constructor() {
    super({ key: 'PrologueScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    overlayManager.setHudVisible(false);
    inputBridge.setTouchControlsVisible(false);
    audioManager.playBgm('bw_unwavering_heart');

    // Moody atmospheric twilight gradient suited to Professor Dito's calm, mysterious aura
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x070a18, 0x0c1428, 0x162442, 0x090f20, 1);
    bg.fillRect(0, 0, width, height);

    // Subtle floating dust/mist particles
    for (let i = 0; i < 24; i++) {
      const p = this.add.circle(
        Phaser.Math.Between(30, width - 30),
        Phaser.Math.Between(30, height - 150),
        Phaser.Math.Between(1, 3),
        0x93c5fd,
        0.22
      );
      this.tweens.add({
        targets: p,
        y: p.y - Phaser.Math.Between(18, 42),
        alpha: 0.05,
        duration: Phaser.Math.Between(2800, 5200),
        yoyo: true,
        repeat: -1,
      });
    }

    this.stage = new PhaserVisualNovelStage(this, 20);

    // Keyboard advance support
    const advanceKey = () => {
      if (overlayManager.isModalOpen()) return;
      if (this.stepAdvance) {
        const fn = this.stepAdvance;
        this.stepAdvance = undefined;
        fn();
      }
    };

    this.input.keyboard?.on('keydown-ENTER', advanceKey);
    this.input.keyboard?.on('keydown-SPACE', advanceKey);
    this.input.keyboard?.on('keydown-Z', advanceKey);
    this.unsubAction = inputBridge.onAction((btn) => {
      if (btn === 'a') advanceKey();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubAction?.();
      overlayManager.hideDialogue();
      this.stage?.destroy();
    });

    this.runPrologueSequence();
  }

  private say(speaker: string | null, text: string): Promise<void> {
    return new Promise((resolve) => {
      const done = () => {
        this.stepAdvance = undefined;
        resolve();
      };
      this.stepAdvance = done;
      overlayManager.showDialogue(speaker, text, undefined, done);
    });
  }

  private askChoice(speaker: string | null, text: string, choices: Array<{ label: string; value: string }>): Promise<string> {
    return new Promise((resolve) => {
      this.stepAdvance = undefined;
      overlayManager.showDialogue(speaker, text, choices, (val) => {
        resolve(val ?? choices[0].value);
      });
    });
  }

  private askName(): Promise<string> {
    return new Promise((resolve) => {
      overlayManager.hideDialogue();
      overlayManager.promptTextInput(t('ditoAskName'), t('namePlaceholder'), this.playerName, (val) => {
        resolve(val);
      });
    });
  }

  private async runPrologueSequence(): Promise<void> {
    // SCENE 1: Atmospheric Opening Narration
    await this.say(null, t('prologueNarrator1'));
    await this.say(null, t('prologueNarrator2'));
    await this.say(null, t('prologueNarrator3'));
    await this.say(null, t('prologueNarrator4'));

    // SCENE 2: Professor Dito enters using his ORIGINAL FULL-BODY sprite!
    this.stage?.enter('dito', { variant: 'fullbody', slot: 'center', mirrored: false });
    await this.say('Professor Dito', t('ditoIntro1'));
    await this.say('Professor Dito', t('ditoIntro2'));
    await this.say('Professor Dito', t('ditoIntro3'));
    await this.say('Professor Dito', t('ditoIntro4'));

    // SCENE 3: Question About Pokémon
    const knows = await this.askChoice('Professor Dito', t('ditoQuestion'), [
      { label: t('ditoChoiceYes'), value: 'yes' },
      { label: t('ditoChoiceNo'), value: 'no' },
    ]);
    await this.say('Professor Dito', knows === 'yes' ? t('ditoReplyYes') : t('ditoReplyNo'));

    // SCENE 4: Appearance Selection (Dito glides left, Player preview enters right!)
    this.stage?.moveHorizontal('dito', 'left');
    const chosenGender = await this.askChoice('Professor Dito', t('ditoChooseAppearance'), [
      { label: t('appearanceMale'), value: 'male' },
      { label: t('appearanceFemale'), value: 'female' },
    ]);
    this.appearance = chosenGender === 'female' ? 'female' : 'male';
    const previewId = this.appearance === 'female' ? 'player_female' : 'player_male';
    this.stage?.enter(previewId, { variant: 'fullbody', slot: 'right', mirrored: true });
    this.stage?.focusSpeaker('dito');
    await this.say('Professor Dito', t('ditoAppearanceReply'));

    // SCENE 5: Name Input + Confirmation Loop
    let confirmed = false;
    while (!confirmed) {
      await this.say('Professor Dito', t('ditoAskName'));
      this.playerName = await this.askName();
      const confirmVal = await this.askChoice(
        'Professor Dito',
        t('nameConfirmPrompt', { name: this.playerName }),
        [
          { label: t('yes'), value: 'yes' },
          { label: t('nameConfirmNo'), value: 'no' },
        ]
      );
      if (confirmVal === 'yes') {
        confirmed = true;
      } else {
        await this.say('Professor Dito', t('ditoNameRetry'));
      }
    }

    this.stage?.exit(previewId);
    this.stage?.moveHorizontal('dito', 'center');
    this.stage?.restoreOrientation('dito');
    await this.say('Professor Dito', t('ditoNameAccepted', { name: this.playerName }));

    // SCENE 6: Closing Lines
    await this.say('Professor Dito', t('ditoClosing1', { name: this.playerName }));
    await this.say('Professor Dito', t('ditoClosing2'));
    await this.say('Professor Dito', t('ditoClosing3', { name: this.playerName }));

    // SCENE 7: Transition to Gameplay (Player's Bedroom in Verdant Town)
    this.stage?.exit('dito');
    await this.say(null, t('prologueBedroomBanner'));
    overlayManager.hideDialogue();

    gameState.startNewGame(this.playerName, this.appearance);
    gameState.saveToStorage();

    this.cameras.main.fadeOut(420, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('OverworldScene');
    });
  }
}

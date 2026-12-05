import type { Direction } from '../types';

export interface VirtualInputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

type ActionButton = 'a' | 'b' | 'menu';

class InputBridge {
  public readonly virtual: VirtualInputState = {
    up: false,
    down: false,
    left: false,
    right: false,
  };

  private actionListeners = new Set<(btn: ActionButton) => void>();
  private initialized = false;

  public initDomControls(): void {
    if (this.initialized || typeof document === 'undefined') return;
    this.initialized = true;

    const dirButtons = document.querySelectorAll<HTMLButtonElement>('[data-dir]');
    dirButtons.forEach((btn) => {
      const dir = btn.dataset.dir as Direction;
      const press = (e: Event) => {
        e.preventDefault();
        this.virtual[dir] = true;
        btn.classList.add('pressed');
      };
      const release = (e: Event) => {
        e.preventDefault();
        this.virtual[dir] = false;
        btn.classList.remove('pressed');
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
    });

    const actButtons = document.querySelectorAll<HTMLButtonElement>('[data-action]');
    actButtons.forEach((btn) => {
      const act = btn.dataset.action as ActionButton;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        btn.classList.add('pressed');
        this.emitAction(act);
      });
      const rel = () => btn.classList.remove('pressed');
      btn.addEventListener('pointerup', rel);
      btn.addEventListener('pointerleave', rel);
      btn.addEventListener('pointercancel', rel);
    });
  }

  public emitAction(btn: ActionButton): void {
    for (const fn of this.actionListeners) {
      fn(btn);
    }
  }

  public onAction(fn: (btn: ActionButton) => void): () => void {
    this.actionListeners.add(fn);
    return () => this.actionListeners.delete(fn);
  }

  public setTouchControlsVisible(visible: boolean): void {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('touch-controls');
    if (el) {
      el.classList.toggle('hidden', !visible);
    }
  }
}

export const inputBridge = new InputBridge();

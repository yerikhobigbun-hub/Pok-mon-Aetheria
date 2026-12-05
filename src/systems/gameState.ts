import type { SaveDataV1 } from '../types';
import { createNewGameState, loadGame, saveGame } from './saveSystem';

class GameStateStore {
  private state: SaveDataV1 = createNewGameState('Aether', 'male');

  public getState(): SaveDataV1 {
    return this.state;
  }

  public setState(next: SaveDataV1): void {
    this.state = next;
  }

  public startNewGame(playerName: string, appearance: 'male' | 'female'): SaveDataV1 {
    this.state = createNewGameState(playerName, appearance);
    return this.state;
  }

  public loadFromStorage(): boolean {
    const res = loadGame();
    if (!res.ok) return false;
    this.state = res.data;
    return true;
  }

  public saveToStorage(): { ok: boolean; error?: string } {
    return saveGame(this.state);
  }
}

export const gameState = new GameStateStore();

import { describe, expect, it } from 'vitest';
import { createPokemonInstance } from '../src/systems/progression';
import { createNewGameState } from '../src/systems/saveSystem';
import {
  buyShopItem,
  depositToPcBox,
  SHOP_CATALOG,
  withdrawFromPcBox,
} from '../src/systems/shopAndPc';

describe('Poké Mart Shop & PC Box Storage System (v0.5.0)', () => {
  it('buys shop items cleanly, deducts money, and rejects unaffordable purchases', () => {
    const state = createNewGameState('Raka', 'male');
    state.money = 700;
    const startBalls = state.inventory.pokeball;

    const ok = buyShopItem(state, 'pokeball', 2);
    expect(ok.ok).toBe(true);
    expect(state.money).toBe(300);
    expect(state.inventory.pokeball).toBe(startBalls + 2);

    // Great Ball costs 600 -> must fail with insufficient_funds and leave money untouched
    const fail = buyShopItem(state, 'greatball', 1);
    expect(fail.ok).toBe(false);
    if (!fail.ok) expect(fail.reason).toBe('insufficient_funds');
    expect(state.money).toBe(300);
    expect(SHOP_CATALOG.length).toBeGreaterThanOrEqual(5);
  });

  it('deposits and withdraws Pokémon between Active Party and PC Box while enforcing 1..6 party bounds', () => {
    const state = createNewGameState('Raka', 'female');
    const p1 = createPokemonInstance('charmander', 10);
    const p2 = createPokemonInstance('sandile', 10);
    state.party.push(p1, p2);

    // Deposit second Pokémon
    const dep1 = depositToPcBox(state, 1);
    expect(dep1.ok).toBe(true);
    expect(state.party).toHaveLength(1);
    expect(state.pcBox).toHaveLength(1);
    expect(state.pcBox[0].uid).toBe(p2.uid);

    // Cannot deposit last active Pokémon!
    const depLast = depositToPcBox(state, 0);
    expect(depLast.ok).toBe(false);
    if (!depLast.ok) expect(depLast.reason).toBe('last_pokemon');
    expect(state.party).toHaveLength(1);

    // Fill party to 6 and verify withdraw blocks at 6/6
    for (let i = 0; i < 5; i++) {
      state.party.push(createPokemonInstance('pidgey', 5));
    }
    expect(state.party).toHaveLength(6);
    const fullWithdraw = withdrawFromPcBox(state, 0);
    expect(fullWithdraw.ok).toBe(false);
    if (!fullWithdraw.ok) expect(fullWithdraw.reason).toBe('party_full');

    // Deposit one, then withdraw Sandile back cleanly
    expect(depositToPcBox(state, 5).ok).toBe(true);
    expect(withdrawFromPcBox(state, 0).ok).toBe(true);
    expect(state.party.some((p) => p.uid === p2.uid)).toBe(true);
  });
});

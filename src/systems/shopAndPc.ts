import type { InventoryState, SaveDataV1 } from '../types';

export interface ShopItemEntry {
  id: keyof InventoryState;
  price: number;
  nameId: string;
  nameEn: string;
  descId: string;
  descEn: string;
}

export const SHOP_CATALOG: ShopItemEntry[] = [
  {
    id: 'pokeball',
    price: 200,
    nameId: 'Poké Ball',
    nameEn: 'Poké Ball',
    descId: 'Bola standar untuk menangkap Pokémon liar.',
    descEn: 'A standard capsule for catching wild Pokémon.',
  },
  {
    id: 'greatball',
    price: 600,
    nameId: 'Great Ball',
    nameEn: 'Great Ball',
    descId: 'Peluru tangkap berkinerja tinggi (1,5× lebih kuat).',
    descEn: 'A high-performance Ball with 1.5× catch rate.',
  },
  {
    id: 'potion',
    price: 200,
    nameId: 'Potion',
    nameEn: 'Potion',
    descId: 'Memulihkan 20 HP milik satu Pokémon.',
    descEn: 'Restores 20 HP to a single Pokémon.',
  },
  {
    id: 'super_potion',
    price: 500,
    nameId: 'Super Potion',
    nameEn: 'Super Potion',
    descId: 'Memulihkan 50 HP milik satu Pokémon.',
    descEn: 'Restores 50 HP to a single Pokémon.',
  },
  {
    id: 'antidote',
    price: 100,
    nameId: 'Antidote',
    nameEn: 'Antidote',
    descId: 'Menyembuhkan status negatif pada Pokémon.',
    descEn: 'Cures status ailments on a Pokémon.',
  },
];

export function buyShopItem(
  state: SaveDataV1,
  itemId: keyof InventoryState,
  quantity = 1
): { ok: true; totalCost: number; newCount: number } | { ok: false; reason: 'invalid_item' | 'invalid_qty' | 'insufficient_funds' } {
  const entry = SHOP_CATALOG.find((i) => i.id === itemId);
  if (!entry) return { ok: false, reason: 'invalid_item' };
  const qty = Math.floor(quantity);
  if (qty <= 0) return { ok: false, reason: 'invalid_qty' };

  const totalCost = entry.price * qty;
  if (state.money < totalCost) {
    return { ok: false, reason: 'insufficient_funds' };
  }

  state.money -= totalCost;
  state.inventory[itemId] = (state.inventory[itemId] ?? 0) + qty;
  return { ok: true, totalCost, newCount: state.inventory[itemId] };
}

export function depositToPcBox(
  state: SaveDataV1,
  partyIndex: number
): { ok: true; movedUid: string } | { ok: false; reason: 'invalid_index' | 'last_pokemon' } {
  if (partyIndex < 0 || partyIndex >= state.party.length) {
    return { ok: false, reason: 'invalid_index' };
  }
  if (state.party.length <= 1) {
    return { ok: false, reason: 'last_pokemon' };
  }
  const [removed] = state.party.splice(partyIndex, 1);
  state.pcBox.push(removed);
  return { ok: true, movedUid: removed.uid };
}

export function withdrawFromPcBox(
  state: SaveDataV1,
  pcIndex: number
): { ok: true; movedUid: string } | { ok: false; reason: 'invalid_index' | 'party_full' } {
  if (pcIndex < 0 || pcIndex >= state.pcBox.length) {
    return { ok: false, reason: 'invalid_index' };
  }
  if (state.party.length >= 6) {
    return { ok: false, reason: 'party_full' };
  }
  const [moved] = state.pcBox.splice(pcIndex, 1);
  state.party.push(moved);
  return { ok: true, movedUid: moved.uid };
}

# Level & EXP System

## Keputusan FINAL
- Level maksimum Pokémon: **100**.
- Kurva EXP: **classic EXP system**.
- Level Trainer: **dynamic** — level/tim Trainer menyesuaikan progres pemain.
- EXP All: **aktif**.

## Aturan dasar
1. Pokémon tidak dapat naik di atas level 100.
2. EXP diberikan setelah battle sesuai hasil dan aturan battle.
3. EXP All membagikan EXP kepada anggota party sesuai kebijakan pembagian yang akan dikunci.
4. Pokémon yang mencapai ambang EXP naik level; proses dapat memicu kenaikan stat, belajar move, atau evolusi jika syarat terpenuhi.
5. Level Trainer lawan ditentukan oleh profil encounter dan progres pemain, bukan sekadar satu angka global.

## Belum dikunci (TODO)
- Formula EXP tepat dan growth rate tiap spesies.
- Apakah Pokémon yang ikut bertarung mendapat porsi berbeda dari yang tidak ikut.
- Apakah Pokémon faint tetap mendapat EXP.
- Apakah EXP All membagi penuh atau membagi sebagian.
- Batas minimum/maksimum level Trainer per area.
- Aturan scaling untuk Gym Leader, rival, boss, dan rematch.

## Rekomendasi implementasi
Pisahkan `calculate_battle_exp()`, `distribute_party_exp()`, `check_level_up()`, dan `resolve_trainer_level()` agar mudah diuji dan diubah.

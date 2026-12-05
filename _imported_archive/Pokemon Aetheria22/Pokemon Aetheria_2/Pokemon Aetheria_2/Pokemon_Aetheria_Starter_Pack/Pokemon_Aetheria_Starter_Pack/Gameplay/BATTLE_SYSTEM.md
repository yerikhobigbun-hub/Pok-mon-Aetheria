# Battle System

## Dasar
- Format utama: turn-based Pokémon-style battle.
- Mode yang perlu didukung: Single Battle.
- Double Battle: rencanakan sebagai mode tersendiri; pastikan UI, target move, urutan giliran, dan AI mendukung dua Pokémon aktif.

## Urutan proses battle (baseline)
1. Inisialisasi battle dan kondisi arena.
2. Tampilkan Pokémon aktif.
3. Pilih aksi pemain.
4. Pilih aksi lawan / AI.
5. Tentukan urutan aksi berdasarkan priority, Speed, dan tie-break.
6. Jalankan aksi, efek, status, weather, dan ability.
7. Periksa faint, pergantian Pokémon, dan kondisi menang/kalah.
8. Berikan reward dan EXP.
9. Tutup battle dan kembalikan kontrol ke overworld.

## TODO
- Daftar move dan efek lengkap.
- Critical hit, accuracy, evasion, status, held item.
- Switching dan aturan trapping.
- AI Trainer dan wild Pokémon.
- Battle transition dan animasi.

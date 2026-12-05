# README --- Pencarian Sprite Trainer Pokémon

## Tujuan

Dokumen ini menjadi panduan untuk AI yang memeriksa proyek game Pokémon.
Tugas utama AI adalah **menemukan sprite trainer lain yang sudah
tersedia di seluruh media dan folder proyek**, bukan membuat sprite
baru.

## Instruksi untuk AI

Saat mulai bekerja, baca README ini terlebih dahulu, lalu lakukan
pemeriksaan menyeluruh.

### 1. Telusuri seluruh proyek

-   Periksa semua folder dan subfolder yang dapat diakses, bukan hanya
    folder yang sedang terbuka.
-   Cari aset di folder seperti `assets`, `media`, `img`, `images`,
    `sprites`, `graphics`, `characters`, `trainers`, `resources`, dan
    folder lain yang relevan.
-   Periksa juga folder dengan nama yang tidak jelas apabila berisi file
    media.
-   Jika tersedia, periksa arsip seperti `.zip` atau `.7z` secara aman
    tanpa mengubah atau menghapus isinya.
-   Jangan menganggap sprite hanya berada di satu folder atau satu
    format file.

### 2. Cari semua kemungkinan sprite trainer

Prioritaskan file gambar dengan format: - `.png`, `.webp`, `.jpg`,
`.jpeg`, `.gif`, `.bmp` - File sprite sheet, gambar beranimasi, atau
gambar yang berisi beberapa karakter sekaligus.

Perhatikan nama file maupun isi visualnya. Nama file mungkin tidak
menyebut kata `trainer`, `sprite`, atau nama karakter.

Cari berbagai jenis aset, misalnya: - Trainer protagonis dan rival. -
Trainer NPC, Gym Leader, Elite Four, Champion, dan karakter penting. -
Trainer untuk pertarungan biasa maupun pertarungan ganda. - Sprite
tampak depan, belakang, samping, overworld, portrait, dan animasi. -
Variasi pose, ekspresi, pakaian, warna, atau versi karakter yang sama.

### 3. Periksa gambar secara visual

-   Buka dan amati gambar yang ditemukan; jangan hanya mengandalkan nama
    file.
-   Bedakan sprite trainer dari Pokémon, ikon, tileset, latar, dan
    ilustrasi biasa.
-   Periksa apakah gambar memiliki transparansi, ukuran kanvas, jumlah
    frame, dan gaya pixel art yang sesuai.
-   Jika satu gambar berisi banyak sprite, catat bahwa aset tersebut
    merupakan sprite sheet dan jangan memisahkan atau mengeditnya tanpa
    izin.
-   Jika identitas karakter tidak dapat dipastikan, tandai sebagai
    **belum teridentifikasi**. Jangan menebak.

### 4. Jangan mengubah aset asli

-   Jangan menghapus, memindahkan, mengganti nama, menimpa, mengompres
    ulang, atau mengedit file apa pun.
-   Jangan mengubah ukuran, palet warna, transparansi, posisi, atau
    frame sprite.
-   Jangan membuat sprite baru untuk menggantikan aset yang ditemukan.
-   Jika perlu membuat preview atau salinan kerja, simpan di folder
    terpisah dan pertahankan file asli.

### 5. Buat laporan hasil pencarian

Setelah pemeriksaan selesai, berikan laporan yang mudah dibaca dengan
informasi berikut:

  -----------------------------------------------------------------------
  Informasi                           Keterangan
  ----------------------------------- -----------------------------------
  Nama file                           Nama persis file yang ditemukan

  Lokasi                              Path lengkap relatif terhadap
                                      folder proyek

  Jenis aset                          Front sprite, back sprite,
                                      overworld, portrait, sprite sheet,
                                      dan sebagainya

  Karakter                            Nama karakter jika dapat dipastikan

  Ukuran                              Dimensi gambar dalam piksel

  Catatan                             Transparansi, jumlah frame,
                                      variasi, atau hal penting lainnya
  -----------------------------------------------------------------------

Kelompokkan hasil berdasarkan karakter atau jenis aset jika
memungkinkan.

Tambahkan juga: - Daftar aset yang kemungkinan merupakan duplikat. -
Daftar sprite yang belum dapat diidentifikasi. - Folder atau arsip yang
tidak bisa diperiksa beserta alasannya. - Rekomendasi file yang paling
cocok untuk digunakan, tanpa mengubah file tersebut.

## Aturan penting

1.  **Cari dahulu, jangan langsung membuat.** Periksa aset yang sudah
    ada sebelum menyarankan pembuatan sprite baru.
2.  **Jangan berhenti pada folder pertama.** Telusuri seluruh lokasi
    media yang dapat diakses.
3.  **Jangan mengarang hasil.** Setiap rekomendasi harus menyertakan
    path file yang benar-benar ditemukan.
4.  **Jaga aset asli.** Semua pemeriksaan harus bersifat read-only.
5.  **Laporkan keterbatasan.** Jika suatu media tidak dapat dibuka atau
    dibaca, jelaskan secara spesifik.

## Hasil akhir yang diharapkan

AI memberikan katalog sprite trainer yang ditemukan di seluruh media
proyek, lengkap dengan lokasi file dan keterangan visualnya. Dengan
katalog ini, pengguna dapat memilih sprite yang tepat untuk kebutuhan
game tanpa kehilangan atau mengubah aset asli.

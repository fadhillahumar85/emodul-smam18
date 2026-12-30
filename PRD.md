# PRD — E-Modul Interaktif SMAM 18 Jakarta (`emodul-smam18`)

## 1. Identitas Proyek
- **Nama Aplikasi:** E-Modul SMAM 18 Jakarta ("School of Champion")
- **Satuan Pendidikan:** SMA Muhammadiyah 18 Jakarta
- **Pemilik & Etalase Pertama:** Fadhillah Umar, S.Pd. (Guru Fisika Kelas X, XI, XII)
- **Email Sekolah:** `fadhillah.umar155@guru.sma.belajar.id`
- **Target Tahap 1:** Web aplikasi mandiri (standalone) di Vercel untuk **Fisika Kelas X (Fase E)** sebagai contoh baku.
- **Target Tahap Lanjutan:** Rumah bersama e-modul lintas mata pelajaran (Kimia, Biologi, Matematika, PAI, Bahasa, dll.) dan `/studio` penyusun draf modul berbasis PDF tanpa merombak kode tampilan.

## 2. Arsitektur Teknis & Strategi Hosting
- **Framework:** Next.js (App Router, TypeScript) + Tailwind CSS.
- **Hosting:** Vercel (100% web aplikasi mandiri / standalone — tanpa Google Sites sama sekali, tanpa `iframe`, dan tanpa `?embed=1`).
- **Keputusan Arah v1.0 (K1–K5):**
  - **K1 — Kunci Desain Visual Final Sekali Jalan:** Navbar overlay → glass sticky, hero banner sinematik navy-teal, kartu bab bergambar (`coverImage`), mini hero + floating pill tab bar.
  - **K2 — Berurutan 1 Bab Utuh:** Konten dan Virtual Lab dikerjakan tuntas satu bab penuh sebelum pindah ke bab berikutnya (`Bab 1 -> Bab 2 -> Bab 3`).
  - **K3 — Lewati Supabase Gratis (v1.0 Murni Lokal):** Gunakan JSON lokal + `safeStorage.ts` (`localStorage` `try/catch`) tanpa memasang/memanggil Supabase sampai server sendiri siap di Januari 2027.
  - **K4 — `/studio` Ditunda ke v2.0:** Biarkan `/studio` sebagai halaman pratinjau generator PDF-to-JSON.
  - **K5 — 100% Web Mandiri di Vercel:** Tanpa Google Sites sama sekali (tanpa `iframe`, tanpa CSP `frame-ancestors`, tanpa `?embed=1`).
  - **K6 — Media Mandiri Self-Hosted (Tanpa YouTube / Google Workspace):** Seluruh media berjalan mandiri melalui server sekolah (`NEXT_PUBLIC_MEDIA_BASE_URL`) untuk video `.mp4` (720p H.264 / HLS), lampiran unduh `.pptx` asli, PDF pratinjau/buku referensi, `SlideDeckViewer` bawaan web, serta Virtual Lab SVG/Canvas — tanpa ketergantungan YouTube, Google Slides, Google Form, maupun Google Drive.
- **Strategi Data (Satu Pintu):**
  - Seluruh komponen UI **wajib** mengambil data lewat `src/lib/contentRepository.ts`.
  - **Mode default (`NEXT_PUBLIC_DATA_SOURCE=local`):** Membaca file JSON statis di `src/data/` agar cepat, hemat bandwidth, dan bebas risiko *database pause*.
  - **Mode jembatan (`NEXT_PUBLIC_DATA_SOURCE=supabase`):** Opsional memakai Supabase gratis sementara (untuk data dinamis: progres siswa lintas perangkat, login guru uji coba, draf `/studio`). Gunakan awalan tabel `emodul_` dan tipe kolom PostgreSQL standar agar migrasi `pg_dump` ke server sendiri pada Januari 2027 berjalan mulus hanya dengan mengganti variabel `.env`.
- **Penyimpanan Lokal Aman:** Gunakan helper `src/lib/safeStorage.ts` (`try/catch` wrapper `localStorage`) dengan namespace key `emodul:<subject>:<grade>:<chapterId>`.
- **Strategi Media Mandiri (Self-Hosted & Hemat Kuota Git/Vercel):**
  - **Virtual Lab & Diagram Ilmiah:** Wajib kode **SVG vektor / HTML5 Canvas** (tajam, ringan, interaktif).
  - **Foto Materi / Alat Lab:** File lokal di `public/media/<subject>/<grade>/`, terkompresi **WebP/JPG (< 250 KB/foto)**.
  - **Presentasi Pembelajaran:** `SlideDeckViewer` 16:9 bawaan web + lampiran unduh **`.pptx` asli** (serta opsi `.pdf` pratinjau slide) dari server media sekolah.
  - **Video Pembelajaran:** File **`.mp4` (kompresi 720p H.264 / HLS)** di server media sekolah lewat `NEXT_PUBLIC_MEDIA_BASE_URL`, dimuat dengan facade *click-to-load* (`<video controls preload="metadata">`).
  - **PDF Tebal (Buku, Modul Ajar, Lampiran):** Simpan di server media sekolah lewat `NEXT_PUBLIC_MEDIA_BASE_URL`, tampilkan sebagai tombol **Pratinjau PDF** (click-to-load) dan **Unduh PDF**.
  - **Dilarang** menyimpan file video `.mp4` atau PDF buku besar di folder `public/` Git/Vercel.
  - **Dilarang** memakai infografis bitmap AI yang berisi teks/rumus atau tombol palsu di dalam gambar.

## 3. Struktur URL (Multi-Mapel & Multi-Guru)
- `/` — Portal E-Modul SMA Muhammadiyah 18 Jakarta (hero, kartu mapel aktif + teaser mapel lain, ringkasan 4 tahap Kolb, tautan ke Panduan Guru).
- `/modul/[subject]/[grade]` — Halaman mapel: daftar bab per semester, indikator progres, dan profil tim guru serumpun (`TeacherRoster`).
- `/modul/[subject]/[grade]/[chapterId]` — Halaman e-modul interaktif 5 tab (`ChapterShell`).
- `/panduan-guru` — Panduan edukatif bagi guru mapel lain (standar pembagian media, checklist kelengkapan e-modul sekolah, aturan validitas sumber).
- `/studio` — Ruang draf penyusun modul guru lain (Tahap 1: halaman pratinjau rencana fitur; Tahap Lanjutan: upload PDF -> ekstrak teks -> draf JSON -> review guru -> ekspor JSON / simpan DB).

## 4. Identitas Visual & UX
- **Palet Warna:**
  - Navy `#0f2942` (header, judul utama, aksen kuat)
  - Teal `#0e7490` (tombol utama, tab aktif, progres)
  - Amber `#d97706` (pertanyaan pemantik, peringatan, miskonsepsi)
  - Emerald `#047857` (umpan balik benar, aksi lingkungan)
  - Merah `#dc2626` (umpan balik salah, status kritis)
  - Latar `#f8fafc`, Kartu `#ffffff`, Teks `#1e293b`, Teks sekunder `#64748b`.
- **Responsif:** Nyaman dari layar HP (`360px`) sampai proyektor kelas (`1280px+`).
- **Cetak LKPD:** Sediakan style `print:` rapi (hitam di atas putih tanpa header/navigasi ramai) agar lembar pengamatan, LKPD, atau refleksi mudah dicetak bila diperlukan.

## 5. Kerangka Pedagogis & Checklist Sekolah
Setiap bab **wajib** mengikuti alur **Experiential Learning (David Kolb)** 5 tab di `ChapterShell`:
1. **Beranda Bab:** Judul, Tadabbur Ayat Al-Qur'an / Hadist (ISMUBA), Tujuan Pembelajaran (TP), Peta 4 Tahap Kolb, daftar miskonsepsi kunci.
2. **1. Fenomena (*Concrete Experience*):** Kasus nyata kontekstual, pertanyaan pemantik, kolom tulis & simpan hipotesis awal siswa.
3. **2. Virtual Lab / Eksplorasi (*Reflective Observation*):** Simulasi interaktif berbasis SVG/Canvas (untuk mapel non-eksakta bisa `case-checklist` atau `none`), tabel pengamatan otomatis + tombol `Salin Tabel` (TSV), dan pertanyaan penemuan konsep. Tekankan nilai **kejujuran data ilmiah**.
4. **3. Konsep (*Abstract Conceptualization*):** Materi ringkas, diagram vektor presisi, kartu *Luruskan Miskonsepsi*, contoh soal bertahap (angka bulat/pecahan sederhana), serta `MediaSlot` untuk **PPT** dan **Video Pembelajaran**.
5. **4. Aksi & Evaluasi (*Active Experimentation*):** Aktivitas/kalkulator proyek nyata, kuis pilihan ganda (auto-skor, pembahasan, simpan rekor skor, tombol salin rekap nilai / link Google Form), refleksi diri, dan rubrik proyek.

### Checklist Wajib Instrumen E-Modul Sekolah
- Profil tim guru serumpun: foto/avatar inisial, nama lengkap, email `@guru.sma.belajar.id`, motto.
- Ayat Al-Qur'an / Hadist yang relevan di setiap bab.
- Tujuan Pembelajaran (TP) eksplisit.
- Tiga komponen media di tiap bab: Materi tertulis, PPT, dan Video Pembelajaran.
- Integrasi karakter: **Nilai Antikorupsi** (kejujuran data, disiplin, larangan plagiarisme, wajib sitasi sumber tepercaya — bukan blogspot/wordpress/wikipedia) serta **7 KAIH**.

## 6. Aturan Soal & Akurasi Fisika
- Utamakan **logika konsep** dibandingkan hafalan rumus.
- Wajib gunakan **bilangan bulat atau pecahan sederhana** (hindari angka koma panjang yang tidak perlu).
- Percepatan gravitasi standar: `g = 10 m/s²`.
- **Verifikasi ulang** setiap rumus, dimensi, dan hitungan dari buku cetak sebelum masuk ke JSON.

## 7. Spesifikasi Konten Etalase: Fisika Kelas X (Fase E)

### Bab 1 — Pengukuran dalam Kegiatan Kerja Ilmiah (`/modul/fisika/kelas-10/pengukuran`)
- **Semester:** Ganjil (1) | **Tadabbur:** QS. Al-Qamar: 49
- **Sumber Acuan:** *Buku Siswa IPA Kelas X — Bab 1* & contoh rancangan Modul Ajar Bab 1 di *Buku Panduan Guru*.
- **TP (6 target):** Klasifikasi alat ukur, memilih & membaca alat ukur sesuai besaran, aturan angka penting, notasi ilmiah, ketidakpastian pengukuran berulang, merancang percobaan kasus pengukuran.
- **Tahap 1 (Fenomena):**
  - Kasus A: Kecelakaan truk balok patah baut roda belakang di Jalan Lintas Sumatera, Medan (8 Des 2020) — memastikan ukuran & material baut.
  - Kasus B: Berita tera ulang timbangan Pasar Kamal, Bangkalan (`TEMPO.CO`, 3 Nov 2015) — toleransi selisih 20 g pada 5 kg (`0,40%`), kerugian 5 kg telur @ Rp24.000 (`Rp480`). Kaitkan langsung dengan kejujuran & antikorupsi.
- **Tahap 2 (Virtual Lab — `measurement-suite`):**
  - Simulator **Jangka Sorong SVG**: skala utama cm/mm, 10 skala nonius (**NST standar 0,01 cm = 0,1 mm**), fitur geser rahang, kaca pembesar, mode Eksplorasi & Tebak Bacaan.
  - Simulator **Mikrometer Sekrup SVG**: skala utama kelipatan 0,5 mm (garis atas 1 mm, bawah 0,5 mm) dan 50 skala putar (**NST 0,01 mm**), mode Eksplorasi & Tebak Bacaan.
  - Simulasi **Massa Jenis 3 Baut (Aktivitas 1.7)**: pilih baut kuning/putih/hitam, catat massa & celup gelas ukur ($V = V_t - V_0$) minimal 5 kali berulang, hitung otomatis rata-rata $\rho$, $\Delta\rho$, dan ketidakpastian relatif.
- **Tahap 3 (Konsep):**
  - Galeri filter 12 alat ukur (Pokok vs Turunan).
  - Tabel 7 Besaran Pokok & 8 Besaran Turunan (sudah dikoreksi).
  - Kalkulator cek jumlah **Angka Penting** + **Notasi Ilmiah**.
  - Pengukuran tunggal ($\Delta x = \frac{1}{2}\text{NST}$ vs aturan NST nonius) dan pengukuran berulang ($N \ge 5$, pers. 1.3–1.4, aturan 0,1% = 4 AP, 1% = 3 AP, 10% = 2 AP).
- **Tahap 4 (Aksi & Evaluasi):**
  - Sistematika laporan praktikum baut (I–IX) + panduan sitasi sumber tepercaya (bukan blogspot/wordpress/wikipedia).
  - Kuis 8 soal pilihan ganda (kasus timbangan 0,40% & Rp480, bacaan jangka sorong & mikrometer, konversi satuan, angka penting, notasi ilmiah, dimensi).
  - Pengayaan lintas mapel opsional (Biologi: kecambah kacang hijau; Kimia: kalorimeter NaCl `Q = mcΔT`).
- **Koreksi Wajib dari Buku Cetak Bab 1:**
  - Dimensi suhu Tabel 1.1: `[Θ]` (bukan `[0]`); lambang panjang `l`, satuan `kg` dan `cd` huruf kecil.
  - Dimensi usaha Tabel 1.2: `[M][L]²[T]⁻²` (lengkapi kurung siku pembuka).
  - Label jangka sorong Gambar 1.7–1.8 mencetak `0.05mm` padahal teks memakai `× 0,01 cm` → seragamkan ke `0,01 cm` (10 skala nonius).
  - Bagian B poin 2 mikrometer masih menyebut "jangka sorong Gambar 1.6" dan menulis skala utama 1 mm → perbaiki ke mikrometer dengan garis tengah 0,5 mm.
  - Luas tutup botol `0,25 × 3,14 × 3,12²`: hasil tepat `7,641504 cm²` (buku menulis `7,641404`), dibulatkan `7,64 cm²` = `7,64 × 10⁻⁴ m²`.

### Bab 2 — Energi Terbarukan (`/modul/fisika/kelas-10/energi-terbarukan`)
- **Semester:** Ganjil (1) | **Tadabbur:** QS. Al-Qamar: 49 (keteraturan energi & amanah sumber daya alam)
- **Sumber Acuan:** *Buku Siswa IPA Kelas X — Bab 6*.
- **TP (5 indikator ringkas dari 8 TP buku):** Klasifikasi bentuk energi, analisis kekekalan energi mekanik & efisiensi, urgensi listrik & klasifikasi 8 sumber energi, perhitungan kWh/biaya listrik, rancangan prototipe energi sederhana (SDG 7).
- **Tahap 1 (Fenomena):** Kincir air bambu Sungai Citanduy (Desa Manggungsari, Tasikmalaya; diameter ~5 m; debit kemarau 12,00–14,50 m³/s) dan konteks 433 desa belum berlistrik (berlabel jelas: *data historis 2019*).
- **Tahap 2 (Virtual Lab — `energy-suite`):**
  - Mode A: **Diagram Batang `EP`, `EK`, `EM`** pada kincir air (Aktivitas 6.3A: titik A `y=0`, `v=2√15 m/s` → `30m` J; titik B `y=1,5 m` → `15m`/`15m` J; titik C `y=3,0 m` → `30m` J) dengan toggle gesekan (ideal vs energi hilang ke bunyi/kalor).
  - Mode B: **Simulasi Pantulan Bola & Efisiensi ($\eta$)** (konsep bola basket & koin Phyphox) — slider tinggi awal & efisiensi %, hitung tinggi pantulan dan persentase energi terbuang.
- **Tahap 3 (Konsep):**
  - Debit ($Q = V/t$), Torsi ($\tau = Fr$), Usaha ($W = F\Delta s$), Daya ($P = W/t$), kWh ($1\text{ kWh} = 3,6 \times 10^6\text{ J}$).
  - 4 Bentuk Energi ($EK$ translasi & rotasi kincir, $EP$, Kalor $Q=mc\Delta T$, Listrik $W=VIt$).
  - Grafik data SVG bersih (cantumkan tahun data!): Konsumsi Listrik 2015–2020* (`910` s.d. `1142` kWh/kapita), Desa Belum Terelektrifikasi 2019 (`75%`, `23,60%`, `1,20%`, `0,20%`), Top 10 Geotermal 2019 (`Indonesia 2.133 MW`, `AS 3.676 MW`).
  - Diagram alir SVG bersih **Skema PLTP** (Sumur Produksi → Separator → Turbin → Generator → Kondenser → Menara Pendingin → Sumur Injeksi).
  - Kartu klasifikasi 8 sumber energi (Terbarukan vs Tak Terbarukan) + SDG 7.
- **Tahap 4 (Aksi & Evaluasi):**
  - Kalkulator kWh & biaya listrik harian (angka bersih).
  - Lembar rancangan prototipe (Tahap Awal, Uji Coba, Akhir — adaptasi Aktivitas 6.7).
  - Kuis 8 soal pilihan ganda.
  - **Angket Interaktif Kebiasaan & Sikap Hemat Energi** (8 item kebiasaan skor 8–32 + 10 item sikap adaptasi DeWaters 2013).
- **Koreksi Wajib dari Buku Cetak Bab 6:**
  - Dimensi usaha & energi hal. 127 dan Aktivitas 6.2C tertulis `[M][L]/[T]²` → **wajib** ditulis `[M][L]²[T]⁻²`.
  - Aktivitas 6.1 (`62,21 N`) dan contoh TV (`1,32 kWh`, `Rp2.640`) → buat versi latihan angka bulat/pecahan sederhana.
  - Beri label tahun yang jelas pada seluruh grafik data 2019–2020*.
  - Rapikan teks hasil *screenshot* Phyphox di Aktivitas 6.3B yang terdistorsi.

### Bab 3 — Pemanasan Global: Konsep dan Solusi (`/modul/fisika/kelas-10/pemanasan-global`)
- **Semester:** Genap (2) | **Tadabbur:** QS. Ar-Rum: 41
- **Sumber Acuan:** *Buku Panduan Guru IPA Kelas X — Bab 8* (teks bacaan siswa ditulis ulang ringkas karena file Buku Siswa Bab 8 terpisah; miskonsepsi, kunci cek pemahaman, dan rubrik proyek diambil dari Buku Guru).
- **TP (4 target):** Fakta perubahan lingkungan & El Niño/La Niña, mekanisme efek rumah kaca (Kurva Keeling & radiasi), aktivitas manusia penyebab emisi (termasuk CFC & ozon), solusi & kampanye berbasis data.
- **Tahap 1 (Fenomena):** 3 kartu kasus (Mobil parkir terik, Malam pengap Jakarta, Laut hangat/pemutihan karang & dampak penyu hijau/hidrometeorologi RI).
- **Tahap 2 (Virtual Lab — `greenhouse`):** Simulator HTML5 Canvas Efek Rumah Kaca & Neraca Energi Bumi (radiasi surya 340 W/m², toggle GRK ON/OFF, slider CO₂ 280–1000 ppm, slider Albedo 15–50%, 4 preset, tabel pengamatan otomatis + Salin TSV).
- **Tahap 3 (Konsep):**
  - Diagram SVG gelombang pendek vs inframerah.
  - Bar interaktif albedo (30% → 102 pantul / 238 serap; 20% → 68 pantul / 272 serap).
  - Sorot 3 miskonsepsi utama: cuaca ≠ iklim, efek rumah kaca ≠ kaca gedung, CFC & ozon stratosfer (pelindung UV) vs ozon troposfer (polutan).
  - Ringkasan data Buku Guru: suhu rata-rata normal RI `26,3 °C`, lonjakan ekstrem 1997–1998 `+1,2 °C`, rata-rata anomali 10 tahun `0,41 °C`, bencana hidrometeorologi (`227` banjir, `66` puting beliung, `60` tanah longsor, `4` karhutla).
  - Pengayaan: pemuaian termal air laut & perlambatan rotasi Bumi (Jerry Mitrovica, Harvard).
- **Tahap 4 (Aksi & Evaluasi):**
  - Kalkulator Audit Energi Listrik (kWh/hari, kWh/bulan, estimasi kg CO₂ & hemat Rp).
  - Panduan kampanye + **Rubrik Penilaian Proyek Interaktif** (4 aspek, total `/48 × 100`).
  - Kuis 8 soal pilihan ganda.

## 8. Skema TypeScript Inti (`src/types/emodul.ts`)
- `MediaKind`: `"local" | "self-hosted-video" | "self-hosted-pptx" | "self-hosted-pdf" | "external"`
- `MediaAsset`: `{ id?, kind, title, url?, videoPath?, pptxPath?, deckPdfPath?, pdfPath?, caption?, sourceCredit? }`
- `SelfHostedMediaConfig`: `{ videoPath?: string; pptxPath?: string; deckPdfPath?: string; pdfPath?: string }`
- `SlideDeckItem`: `{ title: string; points: string[]; highlight?: string }`
- `TeacherProfile`: `{ slug, name, email, role, motto, photoUrl?, initials }`
- `SubjectEntry`: `{ slug, name, grade, gradeLabel, phase, status: "active" | "coming-soon", teacherSlugs, description, coverImage? }`
- `ModuleData`: `{ id, subjectSlug, grade, semester: 1 | 2, order, status: "published" | "draft", title, subtitle, coverImage?, teacherSlugs, referencePdf?, ayat, objectives, misconceptions, phenomena, labConfig, conceptSections, workedExamples, slideDeck?, media, quiz }`
# ROADMAP — E-Modul SMAM 18 Jakarta

## Keputusan Arah v1.0 (K1–K5)
- **K1 — Kunci Desain Visual Final:** Sekali jalan (overlay → glass navbar, hero sinematik navy-teal, kartu bab bergambar `coverImage`, mini hero + floating pill tab bar).
- **K2 — Berurutan 1 Bab Utuh:** Kerjakan tuntas satu bab penuh sebelum lanjut (`Bab 1 -> Bab 2 -> Bab 3`).
- **K3 — Lewati Supabase Gratis:** v1.0 murni JSON lokal + `safeStorage.ts` sampai server sendiri siap di Januari 2027.
- **K4 — `/studio` Ditunda ke v2.0:** Biarkan `/studio` sebagai halaman pratinjau generator PDF-to-JSON.
- **K5 — 100% Web Mandiri di Vercel:** Tanpa Google Sites sama sekali (tanpa `iframe`, tanpa `frame-ancestors`, tanpa `?embed=1`).
- **K6 — Media Mandiri Self-Hosted:** Tanpa YouTube, Google Slides, Google Form, atau Google Drive. Presentasi memakai `SlideDeckViewer` bawaan + unduh `.pptx` asli/PDF slide; video `.mp4` (720p H.264 / HLS) dan PDF tebal disajikan dari server media sekolah lewat `NEXT_PUBLIC_MEDIA_BASE_URL`.

## Tahap 1: Showcase Fisika Kelas X (Mode JSON Lokal)
- [x] **Sprint 1 — Fondasi Proyek:** Next.js + TS + Tailwind, `src/types/emodul.ts`, `contentRepository.ts`, `safeStorage.ts`, `format.ts`, `Navbar`, `TeacherRoster`, `MediaSlot`, `LabRenderer`, `ChapterShell`, `QuizEngine`, halaman `/`, `/modul/[subject]/[grade]`, `/modul/[subject]/[grade]/[chapterId]`, `/panduan-guru`, `/studio`.
- [x] **K1 — Kunci Desain Visual Final (Standalone):** `SchoolLogo`, `PhysicsHero`, `Navbar` overlay → glass sticky, kartu bab bergambar `coverImage`, mini hero + floating pill tab bar di `ChapterShell`.
- [x] **Sprint 2 — Bab 1 Pengukuran (K2):** Konten `pengukuran.json` (koreksi buku lengkap) + `SlideDeckViewer` + `MediaSlot` self-hosted + Simulator SVG Jangka Sorong (`0,01 cm` + Zoom Loupe) + Simulator SVG Mikrometer Sekrup (`0,01 mm`) + Eksplorasi Massa Jenis 3 Baut ($N=5$) + Galeri 12 alat ukur + Tabel besaran terkoreksi + Kalkulator Angka Penting + Pengayaan Biologi/Kimia + Kuis 8 soal.
- [x] **Sprint 3 — Bab 2 Energi Terbarukan (K2):** Konten `energi-terbarukan.json` + Simulator `EP/EK/EM` (Aktivitas 6.3A) + Simulasi Pantulan/Efisiensi (adaptasi koin Phyphox) + Grafik SVG Data Listrik & Geotermal + Diagram SVG PLTP + Klasifikasi 8 Sumber Energi (SDG 7) + Kalkulator kWh + Template Prototipe (Aktivitas 6.7) + Angket Energi (DeWaters 2013) + `SlideDeckViewer` 8 slide + Kuis 8 soal.
- [x] **Sprint 4 — Bab 3 Pemanasan Global (K2):** Konten `pemanasan-global.json` + Simulator HTML5 Canvas Efek Rumah Kaca + Diagram SVG Radiasi + Bar Albedo + Data Iklim & Hidrometeorologi + Perbandingan Ozon/CFC/Aerosol + Kalkulator Audit Energi & CO₂ + Banding Hipotesis & Komitmen + Rubrik Proyek `/48 × 100` + `SlideDeckViewer` 8 slide + Kuis 8 soal.
- [ ] **Sprint 5 — QA & Deploy Vercel:** Uji HP (360px) & desktop, uji mode cetak LKPD (`print:`), hubungkan `NEXT_PUBLIC_MEDIA_BASE_URL` ke server media sekolah (`.mp4`, `.pptx`, `.pdf`), *push* ke GitHub, deploy Vercel standalone.

## Tahap 2: Migrasi Server Sendiri (Januari 2027 — Lewati Supabase Gratis)
- [ ] Deploy PostgreSQL mandiri dengan skema `supabase/schema.sql` (prefix tabel `emodul_`) sesuai keputusan K3.
- [ ] Tambahkan implementasi PostgreSQL/API di `src/lib/contentRepository.ts` bila sinkronisasi progres lintas perangkat siap diaktifkan.

## Tahap 3 (v2.0): Multi-Guru & Studio PDF-to-JSON (K4)
- [ ] Bangun `/studio` (unggah PDF → ekstrak teks di browser dengan `pdf.js` → server route memanggil `GEMINI_API_KEY` dengan output JSON sesuai `ModuleData` → editor pratinjau guru → ekspor JSON / simpan ke database).
- [ ] Tambah onboarding guru mapel lain (`Kimia`, `Biologi`, `Matematika`, `PAI`, dll.) beserta *object storage* untuk foto terkompresi.
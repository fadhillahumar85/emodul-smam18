# ROADMAP — E-Modul SMAM 18 Jakarta

## Tahap 1: Showcase Fisika Kelas X (Mode JSON Lokal)
- [ ] **Sprint 1 — Fondasi Proyek:** Next.js + TS + Tailwind, `src/types/emodul.ts`, `contentRepository.ts`, `safeStorage.ts`, `format.ts`, `Navbar`, `TeacherRoster`, `MediaSlot`, `LabRenderer`, `ChapterShell`, `QuizEngine`, halaman `/`, `/modul/[subject]/[grade]`, `/modul/[subject]/[grade]/[chapterId]`, `/panduan-guru`, `/studio`.
- [ ] **Sprint 2 — Bab 1 Pengukuran:** Konten `pengukuran.json` (koreksi buku lengkap) + Simulator SVG Jangka Sorong (`0,01 cm`) + Simulator SVG Mikrometer Sekrup (`0,01 mm`) + Eksplorasi Massa Jenis 3 Baut ($N=5$) + Kalkulator Angka Penting + Kuis 8 soal.
- [ ] **Sprint 3 — Bab 2 Energi Terbarukan:** Konten `energi-terbarukan.json` + Simulator `EP/EK/EM` (Aktivitas 6.3A) + Simulasi Pantulan/Efisiensi + Grafik SVG Data Listrik & Geotermal + Diagram SVG PLTP + Kalkulator kWh + Angket Energi (DeWaters 2013) + Kuis 8 soal.
- [ ] **Sprint 4 — Bab 3 Pemanasan Global:** Konten `pemanasan-global.json` + Simulator Canvas Efek Rumah Kaca + Diagram SVG Radiasi + Bar Albedo + Kalkulator Audit Energi + Rubrik Proyek `/48 × 100` + Kuis 8 soal.
- [ ] **Sprint 5 — QA & Deploy Vercel:** Uji HP (360px) & desktop, uji mode cetak LKPD (`print:`), isi link PPT/YouTube/PDF Drive nyata, *push* ke GitHub, deploy Vercel, opsional pasang 1 tombol link di Google Sites sekolah.

## Tahap 2: Jembatan Dinamis (Supabase Gratis → Server Sendiri Januari 2027)
- [ ] Jalankan `supabase/schema.sql` di proyek Supabase terpisah/non-kritis (hindari menumpang di database ujian SIPENA).
- [ ] Tambahkan implementasi Supabase di `src/lib/contentRepository.ts` dan alihkan `NEXT_PUBLIC_DATA_SOURCE=supabase` bila fitur login/progres lintas perangkat siap diuji.
- [ ] Sebelum migrasi Januari: jalankan `pg_dump` pada tabel `emodul_*`, *restore* ke server PostgreSQL sendiri, lalu ganti nilai koneksi di `.env`.

## Tahap 3: Multi-Guru & Studio PDF-to-JSON
- [ ] Bangun `/studio` (unggah PDF → ekstrak teks di browser dengan `pdf.js` → server route memanggil `GEMINI_API_KEY` dengan output JSON sesuai `ModuleData` → editor pratinjau guru → ekspor JSON / simpan ke database).
- [ ] Tambah onboarding guru mapel lain (`Kimia`, `Biologi`, `Matematika`, `PAI`, dll.) beserta *object storage* untuk foto terkompresi.
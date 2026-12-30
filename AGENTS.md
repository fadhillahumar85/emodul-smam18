# AGENTS.md — Aturan Pengembangan `emodul-smam18`

Saat bekerja di repositori ini, patuhi aturan berikut tanpa kecuali:

1. **Rujukan Tunggal:** Selalu baca `PRD.md` sebelum membuat fitur atau mengedit struktur konten.
2. **Satu Pintu Data:** Komponen di `src/components/` dan halaman di `src/app/` **tidak boleh** mengimpor JSON mentah atau memanggil SDK Supabase secara langsung. Semua pembacaan/penulisan data harus melalui `src/lib/contentRepository.ts`.
3. **Aman dari Hydration & Sandbox:** Gunakan `src/lib/safeStorage.ts` (`try/catch`) untuk akses `localStorage`, dan baca `localStorage` hanya di dalam `useEffect`.
4. **Kualitas Visual & Media:**
   - Gunakan SVG vektor presisi dan HTML5 Canvas untuk diagram fisika dan Virtual Lab.
   - Jangan membuat atau memasang gambar AI yang mengandung teks/rumus/tombol palsu.
   - Jangan menaruh file video `.mp4` atau PDF buku besar di `public/`.
   - Video YouTube di `MediaSlot` harus memakai pola *click-to-load facade* agar hemat bandwidth.
5. **Koreksi Akurasi Fisika:**
   - Jangan menyalin salah cetak dari buku referensi (dimensi usaha/energi wajib `[M][L]²[T]⁻²`, dimensi suhu `[Θ]`, jangka sorong standar `0,01 cm`, luas tutup botol `7,641504 cm²`).
   - Soal dan contoh hitungan wajib memakai bilangan bulat atau pecahan sederhana dengan `g = 10 m/s²`.
6. **Keamanan & Environment:**
   - Jangan pernah menulis API key atau `SUPABASE_SERVICE_ROLE_KEY` di kode *client-side* atau meng-commit `.env.local`.
   - Prefix seluruh tabel database dengan `emodul_`.
7. **Jangan Jalankan Build/Typecheck Otomatis:** Jangan menjalankan `npx tsc --noEmit`, `npm run build`, atau `npm run dev` di background terminal. Setelah menulis/mengedit file, cukup laporkan daftar file yang berubah — pengecekan build dan server dijalankan manual oleh user di PowerShell.
8. **Skala Bertahap:** Kerjakan hanya ruang lingkup sprint yang diminta user — jangan meloncat mengerjakan fitur sprint berikutnya sebelum disetujui.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

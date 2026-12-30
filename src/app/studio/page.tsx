import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Studio Guru (Pratinjau)",
  description:
    "Pratinjau rencana fitur generator draf e-modul PDF-to-JSON untuk guru SMA Muhammadiyah 18 Jakarta.",
};

const WORKFLOW_STEPS = [
  {
    step: "1",
    title: "Unggah PDF Referensi",
    desc: "Guru memilih buku teks atau modul ajar PDF dari perangkat. Ekstraksi teks dilakukan langsung di browser agar server tetap ringan.",
  },
  {
    step: "2",
    title: "Penyusunan Draf JSON",
    desc: "Rute server terproteksi mengubah teks menjadi draf terstruktur sesuai skema ModuleData (Ayat, TP, Fenomena, Konsep, Contoh Soal, Kuis).",
  },
  {
    step: "3",
    title: "Verifikasi & Koreksi Guru",
    desc: "Guru wajib memeriksa kembali akurasi konsep, rumus, angka, dan sitasi sumber sebelum disimpan atau diterbitkan.",
  },
  {
    step: "4",
    title: "Ekspor JSON / Simpan DB",
    desc: "Unduh file JSON untuk mode lokal atau simpan ke database sekolah (prefix emodul_) saat Tahap 2/3 telah aktif.",
  },
];

export default function StudioPreviewPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <header className="rounded-2xl bg-[#0f2942] text-white p-6 sm:p-8 shadow-sm">
        <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#d97706] text-white">
          Segera Hadir · Tahap 3 Roadmap
        </span>
        <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight">
          Studio Penyusun Modul Guru (PDF-to-JSON)
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
          Halaman ini adalah pratinjau rencana alur kerja untuk membantu guru
          lintas mata pelajaran mengubah buku referensi PDF menjadi draf e-modul
          interaktif berstandar SMAM 18 Jakarta.
        </p>
      </header>

      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-sm text-[#1e293b]">
        <p className="font-bold text-[#d97706]">Status Sprint 1</p>
        <p className="mt-1 leading-relaxed">
          Saat ini aplikasi berjalan dalam mode JSON lokal yang cepat dan aman.
          Fitur unggah PDF dan pemanggilan API AI di server belum diaktifkan
          hingga Tahap 3 agar fondasi etalase Fisika Kelas X selesai lebih
          dulu.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#0f2942]">
          Rencana Alur Kerja Studio
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {WORKFLOW_STEPS.map((item) => (
            <article
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0e7490] text-white font-bold text-sm">
                {item.step}
              </span>
              <h3 className="mt-3 text-lg font-bold text-[#0f2942]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-[#64748b] leading-relaxed">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
        <h2 className="text-lg font-bold text-[#0f2942]">
          Skema Data Tujuan (Sudah Siap Sejak Sprint 1)
        </h2>
        <p className="text-sm text-[#64748b]">
          Seluruh draf JSON yang dihasilkan kelak mengikuti kontrak TypeScript{" "}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-[#0f2942]">
            src/types/emodul.ts
          </code>{" "}
          dan dibaca satu pintu lewat{" "}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-[#0f2942]">
            src/lib/contentRepository.ts
          </code>
          .
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/panduan-guru"
            className="px-4 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-semibold transition-colors"
          >
            Baca Panduan Guru
          </Link>
          <Link
            href="/modul/fisika/kelas-10"
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-[#f8fafc] hover:border-[#0f2942] text-[#0f2942] text-sm font-semibold transition-colors"
          >
            Lihat Contoh Modul Fisika X
          </Link>
        </div>
      </section>
    </div>
  );
}

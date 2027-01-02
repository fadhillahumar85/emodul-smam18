import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, CheckCircleIcon } from "@/components/PortalIcons";

export const metadata: Metadata = {
  title: "Panduan Guru & Standar Mutu E-Modul",
  description:
    "Panduan penempatan media mandiri self-hosted, daftar periksa mutu e-modul SMA Muhammadiyah 18 Jakarta, dan aturan sitasi sumber tepercaya.",
};

const MEDIA_MATRIX = [
  {
    type: "Virtual Lab & Diagram Ilmiah",
    place: "Kode SVG vektor / HTML5 Canvas",
    why: "Tajam di semua layar, ringan, interaktif, dan bebas gambar AI bertulis palsu.",
    rule: "Wajib dibuat sebagai komponen kode",
  },
  {
    type: "Foto Materi / Alat Lab",
    place: "public/media/<subject>/<grade>/",
    why: "Cepat dimuat langsung dari aplikasi tanpa server eksternal.",
    rule: "WebP/JPG terkompresi < 250 KB/foto",
  },
  {
    type: "Presentasi / Salindia",
    place: "SlideDeckViewer bawaan + .pptx asli / .pdf",
    why: "Langsung terbaca di browser HP maupun proyektor dan mudah diunduh guru.",
    rule: "Lampiran .pptx/.pdf via server sekolah",
  },
  {
    type: "Video Pembelajaran",
    place: "Server media sekolah (NEXT_PUBLIC_MEDIA_BASE_URL)",
    why: "100% mandiri tanpa batas layanan gratis; dimuat dengan tombol Putar Video.",
    rule: "MP4 720p H.264 / HLS (jangan di public/)",
  },
  {
    type: "PDF Tebal (Buku / Modul / Lampiran)",
    place: "Server media sekolah (NEXT_PUBLIC_MEDIA_BASE_URL)",
    why: "Tidak membebani repositori Git maupun kapasitas hosting web sekolah.",
    rule: "Tombol Pratinjau PDF & Unduh PDF",
  },
];

const SCHOOL_CHECKLIST = [
  "Profil guru mata pelajaran lengkap: foto/avatar inisial, nama lengkap, email @guru.sma.belajar.id, dan motto mengajar.",
  "Ayat Al-Qur'an atau Hadist yang relevan dengan substansi setiap bab (integrasi ISMUBA).",
  "Tujuan Pembelajaran (TP) tertulis eksplisit di Beranda Bab.",
  "Tiga komponen media tersedia di setiap bab: Materi tertulis, Presentasi (SlideDeckViewer + opsi unduh .pptx), dan Video Pembelajaran (.mp4 mandiri).",
  "Alur 4 tahap Experiential Learning (David Kolb): Fenomena, Eksplorasi Interaktif/Virtual Lab, Konsep, Aksi & Evaluasi.",
  "Integrasi nilai Antikorupsi (kejujuran data, disiplin, larangan plagiarisme, wajib sitasi tepercaya) serta 7 KAIH.",
  "Soal hitungan mengutamakan logika konsep dengan bilangan bulat atau pecahan sederhana (Fisika: g = 10 m/s²).",
];

const TRUSTED_SOURCES = [
  "Buku resmi Kemendikbudristek, kurikulum, dan modul ajar terverifikasi",
  "Lembaga resmi nasional/internasional (BMKG, BRIN, Kementerian ESDM, IPCC, NASA, BPS)",
  "Jurnal ilmiah, prosiding, repositori universitas (.ac.id / .edu)",
  "Media massa kredibel dengan tanggal terbit jelas untuk studi kasus fenomena",
];

const AVOID_SOURCES = [
  "Blogspot / WordPress pribadi tanpa penulis atau referensi jelas",
  "Wikipedia sebagai rujukan utama laporan praktikum siswa",
  "Infografis bitmap AI yang berisi teks/rumus atau tombol palsu",
  "Statistik tanpa label tahun pengambilan data",
];

export default function TeacherGuidePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="text-xs sm:text-sm text-[#64748b] flex flex-wrap items-center gap-1.5"
      >
        <Link href="/" className="hover:text-[#0F766E] transition-colors">
          Beranda
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#071627]">Panduan Guru</span>
      </nav>

      {/* Header */}
      <header className="relative overflow-hidden rounded-3xl hero-flagship-bg text-white p-6 sm:p-8 md:p-10 shadow-[0_20px_50px_-22px_rgba(7,22,39,0.5)] border border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-amber-400/12 blur-3xl"
        />
        <div className="relative z-10 space-y-3 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full backdrop-blur-md bg-white/10 border border-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-100">
            <span className="w-2 h-2 rounded-full bg-[#D99B26]" />
            <span>Standar Bersama &bull; SMA Muhammadiyah 18 Jakarta</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Panduan Guru Penyusun E-Modul
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            Rujukan praktis arsitektur{" "}
            <strong className="text-white">media mandiri self-hosted</strong>{" "}
            sekolah: menjaga portal tetap cepat, bebas batas layanan pihak
            ketiga, akurat secara keilmuan, dan selaras dengan instrumen mutu
            SMA Muhammadiyah 18 Jakarta.
          </p>
        </div>
      </header>

      {/* Visi Server Mandiri */}
      <section className="rounded-3xl border border-teal-200 bg-teal-50/60 p-5 sm:p-6 text-sm text-[#0f172a] space-y-2 shadow-xs">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
          Arsitektur Mandiri Sekolah
        </p>
        <h2 className="font-extrabold text-[#071627] text-base sm:text-lg">
          Prinsip Kemandirian Media Sekolah
        </h2>
        <p className="leading-relaxed text-[#334155]">
          Platform ini dirancang 100% mandiri di bawah kendali sekolah. Aset
          berat seperti video{" "}
          <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-teal-200 text-[#0F766E]">
            .mp4
          </code>{" "}
          (kompresi 720p H.264 / HLS), lampiran presentasi asli{" "}
          <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-teal-200 text-[#0F766E]">
            .pptx
          </code>
          , dan buku referensi{" "}
          <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-teal-200 text-[#0F766E]">
            .pdf
          </code>{" "}
          disimpan di server media sekolah dan dihubungkan melalui variabel{" "}
          <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-teal-200 text-[#0F766E] break-all">
            NEXT_PUBLIC_MEDIA_BASE_URL
          </code>{" "}
          — sehingga repositori tetap ramping dan tidak bergantung pada platform
          pihak ketiga.
        </p>
      </section>

      {/* Strategi Media Mandiri */}
      <section id="media" className="scroll-mt-24 space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
            Bagian 01
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#071627] mt-1">
            Standar Platform &amp; Penempatan Media Mandiri
          </h2>
          <p className="text-sm text-[#64748b] mt-1">
            Tempatkan setiap jenis file pada jalur yang tepat agar aplikasi
            ringan dibuka dari HP siswa maupun proyektor kelas.
          </p>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-slate-200/80 bg-white shadow-[0_4px_24px_-8px_rgba(15,23,42,0.08)] max-w-full">
          <table className="w-full text-left text-sm border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-[#f4f7fa] border-b border-slate-200 text-xs uppercase tracking-wider text-[#071627]">
                <th className="py-3.5 px-4 font-bold">Jenis Media</th>
                <th className="py-3.5 px-4 font-bold">Tempat Penyimpanan</th>
                <th className="py-3.5 px-4 font-bold">Alasan</th>
                <th className="py-3.5 px-4 font-bold">Aturan Wajib</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MEDIA_MATRIX.map((row) => (
                <tr key={row.type} className="hover:bg-teal-50/30">
                  <td className="py-3.5 px-4 font-semibold text-[#071627]">
                    {row.type}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#0F766E]">
                    {row.place}
                  </td>
                  <td className="py-3.5 px-4 text-[#334155]">{row.why}</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      {row.rule}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Checklist Mutu E-Modul */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-[0_4px_24px_-8px_rgba(15,23,42,0.08)] space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
            Bagian 02
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#071627] mt-1">
            Checklist Mutu E-Modul Sekolah
          </h2>
          <p className="text-sm text-[#64748b] mt-1">
            Pastikan setiap bab memenuhi seluruh poin berikut sebelum
            dipublikasikan kepada siswa.
          </p>
        </div>
        <ul className="space-y-3">
          {SCHOOL_CHECKLIST.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 text-sm text-[#1e293b]"
            >
              <CheckCircleIcon className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Aturan Sitasi */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
            Bagian 03
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#071627] mt-1">
            Validitas &amp; Sitasi Sumber
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <article className="h-full flex flex-col rounded-3xl border border-emerald-200 bg-emerald-50/55 p-6 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold text-[#047857]">
                Sumber yang Dianjurkan
              </h3>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#047857] border border-emerald-200 shrink-0">
                Valid
              </span>
            </div>
            <ul className="space-y-2.5 text-sm text-[#1e293b]">
              {TRUSTED_SOURCES.map((src) => (
                <li key={src} className="flex items-start gap-2.5">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#047857] shrink-0" />
                  <span className="leading-relaxed">{src}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="h-full flex flex-col rounded-3xl border border-red-200 bg-red-50/55 p-6 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold text-[#dc2626]">
                Sumber &amp; Praktik Dihindari
              </h3>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-red-100 text-[#dc2626] border border-red-200 shrink-0">
                Hindari
              </span>
            </div>
            <ul className="space-y-2.5 text-sm text-[#1e293b]">
              {AVOID_SOURCES.map((src) => (
                <li key={src} className="flex items-start gap-2.5">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#dc2626] shrink-0" />
                  <span className="leading-relaxed">{src}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* Tautan Aksi */}
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href="/modul/fisika/kelas-10"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:brightness-110 text-white text-sm font-bold transition-all shadow-sm"
        >
          <span>Lihat Modul Perdana: Fisika X</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Link>
        <Link
          href="/studio"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white hover:border-[#D99B26] text-[#071627] text-sm font-semibold transition-colors"
        >
          <span>Studio E-Modul (v2.0)</span>
        </Link>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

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
    why: "Tidak membebani repositori Git maupun bandwidth Vercel.",
    rule: "Tombol Pratinjau PDF & Unduh PDF",
  },
];

const SCHOOL_CHECKLIST = [
  "Profil tim guru serumpun lengkap: foto/avatar inisial, nama lengkap, email @guru.sma.belajar.id, dan motto mengajar.",
  "Ayat Al-Qur'an atau Hadist yang relevan dengan substansi setiap bab (integrasi ISMUBA).",
  "Tujuan Pembelajaran (TP) tertulis eksplisit di Beranda Bab.",
  "Tiga komponen media tersedia di setiap bab: Materi tertulis, Presentasi (SlideDeckViewer + opsi unduh .pptx), dan Video Pembelajaran (.mp4 mandiri).",
  "Alur 4 tahap Experiential Learning (David Kolb): Fenomena, Virtual Lab/Eksplorasi, Konsep, Aksi & Evaluasi.",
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="text-xs sm:text-sm text-[#64748b] flex flex-wrap items-center gap-1.5"
      >
        <Link href="/" className="hover:text-[#0e7490] transition-colors">
          Beranda
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#0f2942]">Panduan Guru</span>
      </nav>

      {/* Header */}
      <header className="rounded-2xl bg-gradient-to-br from-[#071829] via-[#0f2942] to-[#0e7490] text-white p-6 sm:p-8 shadow-sm">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-100">
          <span className="w-2 h-2 rounded-full bg-[#d97706]" />
          <span>Standar Bersama &bull; SMA Muhammadiyah 18 Jakarta</span>
        </span>
        <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
          Panduan Guru Penyusun E-Modul
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
          Rujukan praktis arsitektur <strong>media mandiri self-hosted</strong>{" "}
          sekolah: menjaga aplikasi tetap cepat, bebas batas layanan gratis,
          akurat secara keilmuan, dan selaras dengan instrumen mutu e-modul
          sekolah.
        </p>
      </header>

      {/* Visi Server Mandiri */}
      <section className="rounded-2xl border border-cyan-200 bg-cyan-50/70 p-5 sm:p-6 text-sm text-[#1e293b] space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#0e7490]">
          Arsitektur Media
        </p>
        <h2 className="font-bold text-[#0f2942] text-base sm:text-lg">
          Prinsip Kemandirian Media Sekolah
        </h2>
        <p className="leading-relaxed">
          Platform ini dirancang 100% mandiri di bawah kendali sekolah. Aset
          berat seperti video{" "}
          <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-cyan-200 text-[#0e7490]">
            .mp4
          </code>{" "}
          (kompresi 720p H.264 / HLS), lampiran presentasi asli{" "}
          <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-cyan-200 text-[#0e7490]">
            .pptx
          </code>
          , dan buku referensi{" "}
          <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-cyan-200 text-[#0e7490]">
            .pdf
          </code>{" "}
          disimpan di server media sekolah dan dihubungkan melalui variabel{" "}
          <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-cyan-200 text-[#0e7490] break-all">
            NEXT_PUBLIC_MEDIA_BASE_URL
          </code>{" "}
          — sehingga repositori Git/Vercel tetap ramping dan tidak bergantung
          pada platform pihak ketiga.
        </p>
      </section>

      {/* Strategi Media Mandiri */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
            Bagian 01
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f2942] mt-1">
            Strategi Penempatan Media Mandiri
          </h2>
          <p className="text-sm text-[#64748b] mt-1">
            Tempatkan setiap jenis file pada jalur yang tepat agar aplikasi
            ringan dibuka dari HP siswa maupun proyektor kelas.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs max-w-full">
          <table className="w-full text-left text-sm border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-slate-200 text-xs uppercase tracking-wider text-[#0f2942]">
                <th className="py-3.5 px-4 font-bold">Jenis Media</th>
                <th className="py-3.5 px-4 font-bold">Tempat Penyimpanan</th>
                <th className="py-3.5 px-4 font-bold">Alasan</th>
                <th className="py-3.5 px-4 font-bold">Aturan Wajib</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MEDIA_MATRIX.map((row) => (
                <tr key={row.type} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-semibold text-[#0f2942]">
                    {row.type}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#0e7490]">
                    {row.place}
                  </td>
                  <td className="py-3.5 px-4 text-[#1e293b]">{row.why}</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-[#d97706] border border-amber-200">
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
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
            Bagian 02
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f2942] mt-1">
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
              <span className="mt-0.5 w-5 h-5 rounded-md bg-emerald-100 text-[#047857] border border-emerald-200 flex items-center justify-center shrink-0 font-bold text-xs">
                &#10003;
              </span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Aturan Sitasi */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
            Bagian 03
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f2942] mt-1">
            Validitas &amp; Sitasi Sumber
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <article className="h-full flex flex-col rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-[#047857]">
                Sumber yang Dianjurkan
              </h3>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-[#047857] border border-emerald-200 shrink-0">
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

          <article className="h-full flex flex-col rounded-2xl border border-red-200 bg-red-50/50 p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-[#dc2626]">
                Sumber &amp; Praktik Dihindari
              </h3>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-100 text-[#dc2626] border border-red-200 shrink-0">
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
          className="px-5 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-semibold transition-colors"
        >
          Lihat Contoh Baku: Fisika X &rarr;
        </Link>
        <Link
          href="/studio"
          className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-[#d97706] text-[#0f2942] text-sm font-semibold transition-colors"
        >
          Studio (v2.0)
        </Link>
      </div>
    </div>
  );
}

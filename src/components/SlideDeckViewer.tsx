"use client";

import { useState, type KeyboardEvent } from "react";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import type { SlideDeckItem } from "@/types/emodul";

interface SlideDeckViewerProps {
  slides: SlideDeckItem[];
  title?: string;
  pptxPath?: string;
  deckPdfPath?: string;
}

export default function SlideDeckViewer({
  slides,
  title = "Salindia Pembelajaran Interaktif",
  pptxPath,
  deckPdfPath,
}: SlideDeckViewerProps) {
  const [index, setIndex] = useState(0);

  if (!slides.length) return null;

  const safeIndex = Math.min(Math.max(index, 0), slides.length - 1);
  const current = slides[safeIndex];
  const pptxUrl = resolveMediaUrl(pptxPath);
  const deckPdfUrl = resolveMediaUrl(deckPdfPath);

  function goPrev() {
    setIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }

  function goNext() {
    setIndex((prev) => (prev < slides.length - 1 ? prev + 1 : prev));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  }

  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel"
    >
      {/* Header Deck */}
      <div className="px-4 sm:px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-[#f8fafc]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-[#0f2942] text-white flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M8 21h8M12 17v4" />
            </svg>
          </span>
          <h3 className="font-bold text-sm sm:text-base text-[#0f2942] truncate">
            {title}
          </h3>
        </div>
        <span className="no-print text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#0e7490]/10 text-[#0e7490] border border-[#0e7490]/20">
          {safeIndex + 1} / {slides.length}
        </span>
      </div>

      {/* Interactive 16:9 Slide Stage (screen) */}
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-roledescription="carousel"
        aria-label={`Slide ${safeIndex + 1} dari ${slides.length}`}
        className="no-print p-4 sm:p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0e7490]"
      >
        <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-gradient-to-br from-[#0f2942] via-[#0c3554] to-[#0e7490] text-white shadow-inner flex flex-col justify-between p-5 sm:p-8 md:p-10">
          {/* Dekorasi geometris vektor halus */}
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/6 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -left-10 -bottom-16 w-56 h-56 rounded-full bg-cyan-300/10 pointer-events-none"
          />

          <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold text-cyan-200 uppercase tracking-wider">
            <span>E-Modul Fisika · SMAM 18 Jakarta</span>
            <span>
              Slide {safeIndex + 1} / {slides.length}
            </span>
          </div>

          <div className="relative z-10 my-auto py-2 sm:py-4 space-y-3 sm:space-y-4 overflow-y-auto no-scrollbar">
            <h4 className="text-lg sm:text-2xl md:text-3xl font-extrabold leading-tight tracking-tight">
              {current.title}
            </h4>
            <ul className="space-y-2 sm:space-y-2.5 text-xs sm:text-base md:text-lg text-slate-100 leading-relaxed max-w-3xl">
              {current.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 sm:gap-3">
                  <span className="mt-2 w-2 h-2 rounded-full bg-[#fbbf24] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            {current.highlight ? (
              <div className="inline-flex items-start gap-2 rounded-xl bg-white/12 border border-amber-300/35 backdrop-blur-xs px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-100 max-w-2xl">
                <span className="font-bold text-[#fbbf24] shrink-0">Catatan:</span>
                <span>{current.highlight}</span>
              </div>
            ) : null}
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-white/15">
            <p className="text-[11px] text-cyan-100/80 hidden sm:block">
              Gunakan tombol panah ← / → pada keyboard untuk berpindah slide
            </p>
            <div className="flex items-center gap-1.5 mx-auto sm:mx-0">
              {slides.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`Buka slide ${idx + 1}: ${s.title}`}
                  aria-current={idx === safeIndex ? "true" : undefined}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIndex
                      ? "w-6 bg-[#fbbf24]"
                      : "w-2 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Kontrol Navigasi */}
        <div className="mt-3.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={safeIndex === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:border-[#0f2942] disabled:opacity-40 disabled:cursor-not-allowed text-[#0f2942] text-xs sm:text-sm font-semibold transition-colors"
          >
            <span>&larr;</span>
            <span>Sebelumnya</span>
          </button>

          <span className="text-xs font-semibold text-[#64748b]">
            {safeIndex + 1} / {slides.length}
          </span>

          <button
            type="button"
            onClick={goNext}
            disabled={safeIndex === slides.length - 1}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <span>Berikutnya</span>
            <span>&rarr;</span>
          </button>
        </div>
      </div>

      {/* Mode Cetak: tampilkan seluruh slide sebagai ringkasan teks rapi */}
      <div className="print-only p-4 space-y-3">
        {slides.map((s, idx) => (
          <article
            key={`print-${s.title}`}
            className="border border-slate-300 rounded-lg p-3 break-inside-avoid"
          >
            <p className="text-xs font-bold">
              {idx + 1}/{slides.length} · {s.title}
            </p>
            <ul className="mt-1.5 list-disc list-inside text-xs space-y-0.5">
              {s.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            {s.highlight ? (
              <p className="mt-1 text-xs italic">Catatan: {s.highlight}</p>
            ) : null}
          </article>
        ))}
      </div>

      {/* Bar Lampiran Presentasi */}
      <div className="no-print px-4 sm:px-5 py-3.5 border-t border-slate-200 bg-[#f8fafc] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0f2942]">
            Lampiran Presentasi
          </p>
          <p className="text-[11px] text-[#64748b] mt-0.5">
            Unduh salindia asli untuk mengajar di proyektor kelas atau cetak
            ringkasan materi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pptxUrl ? (
            <a
              href={pptxUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#d97706] hover:bg-amber-700 text-white text-xs font-bold transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
              </svg>
              <span>Unduh PPTX Asli</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-medium text-[#b45309]">
              Slot .pptx siap diisi saat server sekolah aktif
            </span>
          )}

          {deckPdfUrl ? (
            <a
              href={deckPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-xs font-bold transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3" />
              </svg>
              <span>Buka / Unduh PDF Slide</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

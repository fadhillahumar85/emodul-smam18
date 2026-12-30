"use client";

import { useState } from "react";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import type { MediaAsset } from "@/types/emodul";

interface MediaSlotProps {
  asset?: MediaAsset;
  kind?: MediaAsset["kind"];
  title?: string;
  url?: string;
  videoPath?: string;
  pptxPath?: string;
  deckPdfPath?: string;
  pdfPath?: string;
  caption?: string;
  sourceCredit?: string;
}

function normalizeKind(raw?: string): MediaAsset["kind"] {
  if (raw === "local") return "local";
  if (raw === "self-hosted-video") return "self-hosted-video";
  if (raw === "self-hosted-pptx") return "self-hosted-pptx";
  if (raw === "self-hosted-pdf") return "self-hosted-pdf";
  if (raw === "external") return "external";
  return "self-hosted-pdf";
}

const BADGE_STYLE: Record<string, { label: string; color: string }> = {
  local: { label: "Foto Lokal", color: "bg-slate-100 text-[#0f2942]" },
  "self-hosted-video": {
    label: "Video MP4",
    color: "bg-cyan-50 text-[#0e7490] border border-cyan-200",
  },
  "self-hosted-pptx": {
    label: "Presentasi PPTX",
    color: "bg-amber-50 text-[#d97706] border border-amber-200",
  },
  "self-hosted-pdf": {
    label: "Dokumen PDF",
    color: "bg-emerald-50 text-[#047857] border border-emerald-200",
  },
  external: {
    label: "Tautan Sumber",
    color: "bg-slate-100 text-[#0f2942]",
  },
};

export default function MediaSlot(props: MediaSlotProps) {
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [pdfPreview, setPdfPreview] = useState(false);

  const asset = props.asset;
  const kind = normalizeKind(props.kind ?? asset?.kind);
  const title = props.title ?? asset?.title ?? "Media Pembelajaran";
  const caption = props.caption ?? asset?.caption;
  const sourceCredit = props.sourceCredit ?? asset?.sourceCredit;

  const videoUrl = resolveMediaUrl(props.videoPath ?? asset?.videoPath ?? (kind === "self-hosted-video" ? (props.url ?? asset?.url) : undefined));
  const pdfUrl = resolveMediaUrl(props.pdfPath ?? asset?.pdfPath ?? (kind === "self-hosted-pdf" ? (props.url ?? asset?.url) : undefined));
  const pptxUrl = resolveMediaUrl(props.pptxPath ?? asset?.pptxPath);
  const deckPdfUrl = resolveMediaUrl(props.deckPdfPath ?? asset?.deckPdfPath);
  const directUrl = resolveMediaUrl(props.url ?? asset?.url);

  const badge = BADGE_STYLE[kind] ?? BADGE_STYLE["self-hosted-pdf"];

  return (
    <article className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel">
      <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-[#f8fafc]">
        <h4 className="font-bold text-sm sm:text-base text-[#0f2942]">
          {title}
        </h4>
        <span
          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${badge.color}`}
        >
          {badge.label}
        </span>
      </div>

      <div className="p-4">
        {/* Foto Lokal */}
        {kind === "local" ? (
          directUrl ? (
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={directUrl}
                alt={title}
                loading="lazy"
                className="w-full max-h-96 object-contain rounded-xl bg-[#f8fafc] border border-slate-200"
              />
              {caption ? (
                <figcaption className="mt-2 text-xs text-[#64748b]">
                  {caption}
                </figcaption>
              ) : null}
            </figure>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-[#f8fafc] p-4 text-xs sm:text-sm text-[#64748b]">
              Foto lokal belum diisi. Simpan file WebP terkompresi (&lt; 250 KB)
              di <span className="font-mono text-[#0f2942]">public/media/</span>.
            </div>
          )
        ) : null}

        {/* Video Self-Hosted MP4 */}
        {kind === "self-hosted-video" ? (
          videoUrl ? (
            <div className="space-y-3">
              {videoLoaded ? (
                <video
                  controls
                  preload="metadata"
                  className="w-full rounded-xl bg-black aspect-video"
                >
                  <source src={videoUrl} type="video/mp4" />
                  Browser Anda tidak mendukung pemutar video HTML5.
                </video>
              ) : (
                <button
                  type="button"
                  onClick={() => setVideoLoaded(true)}
                  className="group w-full aspect-video rounded-xl bg-gradient-to-br from-[#0f2942] to-[#0e7490] text-white flex flex-col items-center justify-center p-5 text-center transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e7490]"
                >
                  <span className="w-16 h-16 rounded-full bg-white/18 border border-white/35 group-hover:scale-105 transition-transform flex items-center justify-center mb-3 shadow-md">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-7 h-7 fill-white translate-x-0.5"
                      aria-hidden="true"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                  <span className="font-bold text-sm sm:text-base">
                    Putar Video
                  </span>
                  <span className="mt-1 text-xs text-cyan-100">
                    Pemutar HTML5 baru dimuat saat tombol ditekan (hemat kuota)
                  </span>
                </button>
              )}
              {caption ? (
                <p className="text-xs text-[#64748b]">{caption}</p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-cyan-300 bg-cyan-50/40 p-4 sm:p-5 text-sm">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-cyan-100 text-[#0e7490] flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2" y="6" width="14" height="12" rx="2" />
                    <path d="m16 10 6-3v10l-6-3" />
                  </svg>
                </span>
                <div>
                  <p className="font-bold text-[#0f2942]">
                    Slot video .mp4 siap dihubungkan ke server sekolah melalui{" "}
                    <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-cyan-200 text-[#0e7490]">
                      NEXT_PUBLIC_MEDIA_BASE_URL
                    </code>
                  </p>
                  <p className="mt-1 text-xs text-[#64748b] leading-relaxed">
                    {caption ??
                      "Gunakan video MP4 kompresi 720p H.264 atau HLS dari server sekolah. Jangan menaruh file video di folder public/ repositori."}
                  </p>
                </div>
              </div>
            </div>
          )
        ) : null}

        {/* Dokumen PDF Self-Hosted */}
        {kind === "self-hosted-pdf" ? (
          pdfUrl ? (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-emerald-50/60 border border-emerald-200 p-4">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#0f2942]">
                    Dokumen PDF tersedia di server sekolah
                  </p>
                  {caption ? (
                    <p className="text-xs text-[#64748b] mt-0.5">{caption}</p>
                  ) : null}
                </div>
                <div className="no-print flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPdfPreview((prev) => !prev)}
                    className="px-3.5 py-2 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    {pdfPreview ? "Tutup Pratinjau" : "Pratinjau PDF"}
                  </button>
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#0f2942] text-[#0f2942] text-xs sm:text-sm font-semibold transition-colors"
                  >
                    Unduh PDF
                  </a>
                </div>
              </div>

              {pdfPreview ? (
                <div className="w-full h-[460px] rounded-xl overflow-hidden border border-slate-300 bg-slate-100">
                  <iframe
                    src={pdfUrl}
                    title={`Pratinjau PDF — ${title}`}
                    className="w-full h-full border-0"
                  />
                </div>
              ) : null}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/40 p-4 sm:p-5 text-sm">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-emerald-100 text-[#047857] flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6M9 13h6M9 17h4" />
                  </svg>
                </span>
                <div>
                  <p className="font-bold text-[#0f2942]">
                    Slot dokumen .pdf siap dihubungkan ke server sekolah
                  </p>
                  <p className="mt-1 text-xs text-[#64748b] leading-relaxed">
                    {caption ??
                      "Unggah buku referensi, LKPD, atau modul ajar PDF ke server media sekolah lalu isi path relatifnya pada JSON bab."}
                  </p>
                </div>
              </div>
            </div>
          )
        ) : null}

        {/* Kartu Unduh PPTX / PDF Slide terpisah */}
        {kind === "self-hosted-pptx" ? (
          pptxUrl || deckPdfUrl ? (
            <div className="flex flex-wrap items-center gap-2.5">
              {pptxUrl ? (
                <a
                  href={pptxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="px-4 py-2 rounded-xl bg-[#d97706] hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  Unduh PPTX Asli
                </a>
              ) : null}
              {deckPdfUrl ? (
                <a
                  href={deckPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  Unduh PDF Slide
                </a>
              ) : null}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/40 p-4 text-xs sm:text-sm text-[#64748b]">
              Slot file <span className="font-mono text-[#0f2942]">.pptx</span>{" "}
              siap dihubungkan saat server media sekolah aktif.
            </div>
          )
        ) : null}

        {/* Tautan Eksternal Tepercaya */}
        {kind === "external" ? (
          directUrl ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#64748b]">
                {caption ?? "Rujukan sumber belajar resmi."}
              </p>
              <a
                href={directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#047857] hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
              >
                Buka Sumber &rarr;
              </a>
            </div>
          ) : (
            <p className="text-xs text-[#64748b]">
              Tautan sumber belum diisi.
            </p>
          )
        ) : null}

        {sourceCredit ? (
          <p className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-[#64748b]">
            Sumber: {sourceCredit}
          </p>
        ) : null}
      </div>
    </article>
  );
}

"use client";

import { useState } from "react";
import type { MediaAsset } from "@/types/emodul";

interface MediaSlotProps {
  asset: MediaAsset;
}

function extractYoutubeId(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.replace("/", "").trim();
      return id || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/embed/")[1]?.split("/")[0] || null;
      }
      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/shorts/")[1]?.split("/")[0] || null;
      }
      const v = parsed.searchParams.get("v");
      return v?.trim() || null;
    }
  } catch {
    const match = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : null;
  }
  return null;
}

const KIND_LABELS: Record<MediaAsset["kind"], { label: string; color: string }> =
  {
    local: { label: "Foto Lokal", color: "bg-slate-100 text-[#0f2942]" },
    youtube: { label: "Video YouTube", color: "bg-red-50 text-[#dc2626]" },
    slides: { label: "Salindia / PPT", color: "bg-amber-50 text-[#d97706]" },
    gdrive: { label: "PDF Google Drive", color: "bg-cyan-50 text-[#0e7490]" },
    external: { label: "Tautan Luar", color: "bg-emerald-50 text-[#047857]" },
  };

export default function MediaSlot({ asset }: MediaSlotProps) {
  const [ytLoaded, setYtLoaded] = useState(false);
  const [slidesPreview, setSlidesPreview] = useState(false);

  const badge = KIND_LABELS[asset.kind];
  const hasUrl = Boolean(asset.url && asset.url.trim().length > 0);
  const youtubeId = asset.kind === "youtube" ? extractYoutubeId(asset.url) : null;

  return (
    <article className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel">
      <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h4 className="font-semibold text-sm sm:text-base text-[#0f2942]">
            {asset.title}
          </h4>
        </div>
        <span
          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${badge.color}`}
        >
          {badge.label}
        </span>
      </div>

      <div className="p-4">
        {!hasUrl ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-[#f8fafc] p-4 sm:p-5 text-sm text-[#64748b]">
            <p className="font-medium text-[#0f2942]">
              Slot media siap diisi tautan guru
            </p>
            <p className="mt-1 text-xs sm:text-sm leading-relaxed">
              {asset.caption ??
                "Tempel tautan media sesuai Panduan Guru (YouTube Tidak Publik, Google Slides, atau Google Drive PDF Pelihat)."}
            </p>
            <p className="mt-2 text-[11px] text-[#0e7490] font-medium">
              {asset.kind === "youtube"
                ? "Pola: Click-to-load facade (iframe hanya dimuat saat diklik)."
                : asset.kind === "gdrive"
                  ? "Pola: Tombol buka/unduh PDF dari Google Drive (hemat kuota Vercel)."
                  : asset.kind === "slides"
                    ? "Pola: Pratinjau atau tautan presentasi Google Slides / PPT."
                    : asset.kind === "local"
                      ? "Pola: Foto terkompresi WebP/JPG (< 250 KB) di public/media/."
                      : "Pola: Tautan rujukan tepercaya."}
            </p>
          </div>
        ) : asset.kind === "local" ? (
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset.url}
              alt={asset.title}
              loading="lazy"
              className="w-full max-h-96 object-contain rounded-lg bg-[#f8fafc] border border-slate-200"
            />
            {asset.caption ? (
              <figcaption className="mt-2 text-xs text-[#64748b]">
                {asset.caption}
              </figcaption>
            ) : null}
          </figure>
        ) : asset.kind === "youtube" ? (
          <div className="space-y-2.5">
            {ytLoaded && youtubeId ? (
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
                  title={asset.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setYtLoaded(true)}
                disabled={!youtubeId}
                className="group relative w-full aspect-video rounded-lg overflow-hidden bg-[#0f2942] text-white flex flex-col items-center justify-center p-4 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e7490] disabled:opacity-70"
              >
                <span className="w-16 h-16 rounded-full bg-[#dc2626] group-hover:bg-[#b91c1c] transition-colors flex items-center justify-center shadow-md mb-3">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-7 h-7 fill-white translate-x-0.5"
                    aria-hidden="true"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                <span className="font-semibold text-sm sm:text-base max-w-md">
                  Putar Video Pembelajaran
                </span>
                <span className="mt-1 text-xs text-slate-300">
                  Mode hemat kuota — pemutar YouTube baru dimuat setelah diklik
                </span>
              </button>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748b]">
              <span>{asset.caption}</span>
              <a
                href={asset.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0e7490] font-medium hover:underline"
              >
                Buka di YouTube &rarr;
              </a>
            </div>
          </div>
        ) : asset.kind === "slides" ? (
          <div className="space-y-3">
            {slidesPreview ? (
              <div className="aspect-video w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                <iframe
                  src={asset.url}
                  title={asset.title}
                  className="w-full h-full border-0"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="rounded-lg bg-amber-50/70 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-sm text-[#1e293b]">
                  <p className="font-semibold text-[#0f2942]">
                    Presentasi siap dibuka
                  </p>
                  {asset.caption ? (
                    <p className="text-xs text-[#64748b] mt-0.5">
                      {asset.caption}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSlidesPreview(true)}
                    className="no-print px-3.5 py-2 rounded-lg bg-[#d97706] hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    Tampilkan Pratinjau
                  </button>
                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:border-[#0f2942] text-[#0f2942] text-xs sm:text-sm font-semibold transition-colors"
                  >
                    Buka Tab Baru
                  </a>
                </div>
              </div>
            )}
          </div>
        ) : asset.kind === "gdrive" ? (
          <div className="rounded-lg bg-cyan-50/60 border border-cyan-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-sm text-[#0f2942]">
                Dokumen PDF di Google Drive
              </p>
              <p className="text-xs text-[#64748b] mt-0.5">
                {asset.caption ??
                  "File dibuka langsung dari Google Drive untuk menghemat kuota aplikasi."}
              </p>
            </div>
            <a
              href={asset.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0e7490] hover:bg-[#0b5d73] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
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
              <span>Buka PDF</span>
            </a>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#64748b]">
              {asset.caption ?? "Rujukan sumber belajar eksternal."}
            </p>
            <a
              href={asset.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#047857] hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
            >
              Buka Tautan &rarr;
            </a>
          </div>
        )}

        {asset.sourceCredit ? (
          <p className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-[#64748b]">
            Sumber: {asset.sourceCredit}
          </p>
        ) : null}
      </div>
    </article>
  );
}

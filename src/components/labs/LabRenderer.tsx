import type { LabConfig } from "@/types/emodul";

interface LabRendererProps {
  labConfig: LabConfig;
}

const LAB_META: Record<
  LabConfig["type"],
  { badge: string; sprint: string; accent: string; highlights: string[] }
> = {
  "measurement-suite": {
    badge: "SVG Interaktif · Bab 1",
    sprint: "Sprint 2",
    accent: "text-[#0e7490] bg-cyan-50 border-cyan-200",
    highlights: [
      "Jangka Sorong SVG (10 skala nonius, NST 0,01 cm = 0,1 mm)",
      "Mikrometer Sekrup SVG (skala utama 0,5 mm & 50 skala putar, NST 0,01 mm)",
      "Simulasi Massa Jenis 3 Baut (kuning/putih/hitam, N ≥ 5 berulang)",
    ],
  },
  "energy-suite": {
    badge: "SVG Interaktif · Bab 2",
    sprint: "Sprint 3",
    accent: "text-[#047857] bg-emerald-50 border-emerald-200",
    highlights: [
      "Diagram batang EP, EK, EM pada kincir air (Aktivitas 6.3A) dengan toggle gesekan",
      "Simulasi pantulan bola & efisiensi konversi energi (η)",
      "Tabel pengamatan otomatis dan salin TSV",
    ],
  },
  greenhouse: {
    badge: "HTML5 Canvas · Bab 3",
    sprint: "Sprint 4",
    accent: "text-[#d97706] bg-amber-50 border-amber-200",
    highlights: [
      "Neraca energi surya 340 W/m² (gelombang pendek vs inframerah)",
      "Toggle gas rumah kaca (ON/OFF), slider CO₂ (280–1000 ppm), & Albedo (15–50%)",
      "4 skenario preset + tabel pengamatan otomatis",
    ],
  },
  "case-checklist": {
    badge: "Eksplorasi Studi Kasus",
    sprint: "Tersedia",
    accent: "text-[#0f2942] bg-slate-100 border-slate-300",
    highlights: [
      "Daftar periksa analisis fakta dan bukti sumber tepercaya",
      "Cocok untuk mata pelajaran humaniora, bahasa, dan PAI",
    ],
  },
  none: {
    badge: "Mode Refleksi Mandiri",
    sprint: "Tanpa Lab",
    accent: "text-[#64748b] bg-slate-100 border-slate-200",
    highlights: [
      "Bab ini berfokus pada observasi fenomena, kajian sumber, dan diskusi konsep.",
    ],
  },
};

export default function LabRenderer({ labConfig }: LabRendererProps) {
  const meta = LAB_META[labConfig.type];

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel">
      <div className="bg-[#0f2942] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-cyan-200 font-semibold">
            {meta.badge}
          </p>
          <h3 className="text-base sm:text-lg font-bold mt-0.5">
            {labConfig.title}
          </h3>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#d97706] text-white">
          Jadwal: {meta.sprint}
        </span>
      </div>

      <div className="p-5 space-y-5">
        <p className="text-sm text-[#1e293b] leading-relaxed">
          {labConfig.description}
        </p>

        {/* Pratinjau skema vektor bersih (bukan gambar bitmap AI) */}
        <div className="rounded-xl border border-dashed border-slate-300 bg-[#f8fafc] p-5 flex flex-col sm:flex-row items-center gap-5">
          <div className="w-28 h-20 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
            {labConfig.type === "measurement-suite" ? (
              <svg viewBox="0 0 110 70" className="w-24 h-16" aria-hidden="true">
                <rect x="8" y="24" width="94" height="16" rx="2" fill="#e2e8f0" stroke="#0f2942" strokeWidth="1.5" />
                {[16, 26, 36, 46, 56, 66, 76, 86, 96].map((x) => (
                  <line key={x} x1={x} y1="24" x2={x} y2={x % 20 === 16 ? 34 : 30} stroke="#0f2942" strokeWidth="1.4" />
                ))}
                <rect x="38" y="40" width="32" height="12" rx="1.5" fill="#0e7490" opacity="0.9" />
                {[42, 46, 50, 54, 58, 62, 66].map((x) => (
                  <line key={x} x1={x} y1="40" x2={x} y2="46" stroke="#ffffff" strokeWidth="1.1" />
                ))}
                <path d="M10 40 L10 56 L18 52 L18 40 Z" fill="#0f2942" />
              </svg>
            ) : labConfig.type === "energy-suite" ? (
              <svg viewBox="0 0 110 70" className="w-24 h-16" aria-hidden="true">
                <line x1="12" y1="58" x2="98" y2="58" stroke="#0f2942" strokeWidth="1.5" />
                <rect x="20" y="26" width="16" height="32" rx="2" fill="#047857" />
                <rect x="46" y="34" width="16" height="24" rx="2" fill="#0e7490" />
                <rect x="72" y="16" width="16" height="42" rx="2" fill="#0f2942" />
                <text x="28" y="22" textAnchor="middle" fontSize="8" fill="#047857" fontWeight="700">EP</text>
                <text x="54" y="30" textAnchor="middle" fontSize="8" fill="#0e7490" fontWeight="700">EK</text>
                <text x="80" y="12" textAnchor="middle" fontSize="8" fill="#0f2942" fontWeight="700">EM</text>
              </svg>
            ) : labConfig.type === "greenhouse" ? (
              <svg viewBox="0 0 110 70" className="w-24 h-16" aria-hidden="true">
                <circle cx="24" cy="20" r="9" fill="#d97706" />
                <path d="M12 58 Q55 34 98 58" fill="#0e7490" opacity="0.22" stroke="#0e7490" strokeWidth="1.5" />
                <line x1="34" y1="24" x2="54" y2="47" stroke="#d97706" strokeWidth="2" />
                <polygon points="56,49 53,42 49,46" fill="#d97706" />
                <line x1="60" y1="48" x2="78" y2="26" stroke="#dc2626" strokeWidth="1.8" strokeDasharray="3 2" />
                <line x1="78" y1="26" x2="66" y2="52" stroke="#dc2626" strokeWidth="1.8" strokeDasharray="3 2" />
              </svg>
            ) : (
              <svg viewBox="0 0 110 70" className="w-24 h-16" aria-hidden="true">
                <rect x="26" y="12" width="58" height="46" rx="4" fill="#f8fafc" stroke="#0f2942" strokeWidth="1.5" />
                <path d="M36 26l4 4 7-7M52 27h22M36 42l4 4 7-7M52 43h22" stroke="#0e7490" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <span
              className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${meta.accent}`}
            >
              {labConfig.type === "none"
                ? "Tanpa simulasi tambahan"
                : `Placeholder Virtual Lab (${labConfig.type})`}
            </span>
            <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-[#1e293b]">
              {meta.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#0e7490] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {(labConfig.observationHint || labConfig.ethicsNote) && (
          <div className="grid gap-3 sm:grid-cols-2">
            {labConfig.observationHint ? (
              <div className="rounded-lg border border-cyan-200 bg-cyan-50/60 p-3.5 text-xs sm:text-sm">
                <p className="font-semibold text-[#0e7490]">
                  Petunjuk Pengamatan
                </p>
                <p className="mt-1 text-[#1e293b] leading-relaxed">
                  {labConfig.observationHint}
                </p>
              </div>
            ) : null}
            {labConfig.ethicsNote ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs sm:text-sm">
                <p className="font-semibold text-[#d97706]">
                  Kejujuran Data Ilmiah
                </p>
                <p className="mt-1 text-[#1e293b] leading-relaxed">
                  {labConfig.ethicsNote}
                </p>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

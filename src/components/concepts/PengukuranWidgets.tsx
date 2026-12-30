"use client";

import { useMemo, useState } from "react";

interface AlatItem {
  name: string;
  quantity: string;
  unit: string;
  category: "pokok" | "turunan";
  note?: string;
}

const ALAT_UKUR_12: AlatItem[] = [
  { name: "Neraca Ohaus", quantity: "Massa", unit: "kg / g", category: "pokok" },
  { name: "Meteran Pita", quantity: "Panjang", unit: "m / cm", category: "pokok" },
  { name: "Stopwatch", quantity: "Waktu", unit: "s", category: "pokok" },
  { name: "Termometer", quantity: "Suhu", unit: "K / °C", category: "pokok" },
  {
    name: "Multimeter",
    quantity: "Kuat Arus",
    unit: "A (juga V / Ω)",
    category: "pokok",
    note: "Pada mode amperemeter mengukur kuat arus listrik.",
  },
  {
    name: "Light Meter (Lux Meter)",
    quantity: "Intensitas Cahaya*",
    unit: "lux (SI: cd)",
    category: "pokok",
    note: "Catatan fisika: secara teknis mengukur iluminansi (lux); besaran pokok intensitas cahaya bersatuan candela (cd).",
  },
  {
    name: "Jangka Sorong",
    quantity: "Panjang / Diameter",
    unit: "cm (NST 0,01 cm)",
    category: "pokok",
  },
  {
    name: "Speedometer",
    quantity: "Kelajuan",
    unit: "km/jam (SI: m/s)",
    category: "turunan",
  },
  {
    name: "Tensimeter",
    quantity: "Tekanan Darah",
    unit: "mmHg (SI: Pa)",
    category: "turunan",
  },
  {
    name: "Gelas Ukur",
    quantity: "Volume",
    unit: "mL (SI: m³)",
    category: "turunan",
  },
  {
    name: "Mikrometer Sekrup",
    quantity: "Panjang / Ketebalan",
    unit: "mm (NST 0,01 mm)",
    category: "pokok",
  },
  {
    name: "Pengukur Tekanan Ban",
    quantity: "Tekanan Udara",
    unit: "psi / bar (SI: Pa)",
    category: "turunan",
  },
];

const BESARAN_POKOK = [
  { name: "Panjang", symbol: "l", unit: "meter (m)", dim: "[L]" },
  { name: "Massa", symbol: "m", unit: "kilogram (kg)", dim: "[M]" },
  { name: "Waktu", symbol: "t", unit: "sekon (s)", dim: "[T]" },
  { name: "Kuat Arus Listrik", symbol: "I", unit: "ampere (A)", dim: "[I]" },
  {
    name: "Suhu Mutlak",
    symbol: "T",
    unit: "kelvin (K)",
    dim: "[Θ]",
    note: "Koreksi buku: bukan [0]",
  },
  { name: "Intensitas Cahaya", symbol: "I", unit: "kandela (cd)", dim: "[J]" },
  { name: "Jumlah Zat", symbol: "n", unit: "mol (mol)", dim: "[N]" },
];

const BESARAN_TURUNAN = [
  { name: "Luas (A)", formula: "p × l", unit: "m²", dim: "[L]²" },
  { name: "Volume (V)", formula: "p × l × t", unit: "m³", dim: "[L]³" },
  { name: "Kecepatan (v)", formula: "s / t", unit: "m/s", dim: "[L][T]⁻¹" },
  { name: "Percepatan (a)", formula: "v / t", unit: "m/s²", dim: "[L][T]⁻²" },
  { name: "Gaya (F)", formula: "m × a", unit: "N (kg·m/s²)", dim: "[M][L][T]⁻²" },
  {
    name: "Usaha & Energi (W / E)",
    formula: "F × Δs",
    unit: "J (kg·m²/s²)",
    dim: "[M][L]²[T]⁻²",
    note: "Koreksi buku: lengkap dengan kurung siku pembuka",
  },
  { name: "Daya (P)", formula: "W / t", unit: "W (J/s)", dim: "[M][L]²[T]⁻³" },
  { name: "Massa Jenis (ρ)", formula: "m / V", unit: "kg/m³", dim: "[M][L]⁻³" },
];

function analyzeSignificantFigures(rawInput: string) {
  const cleaned = rawInput.trim().replace(/\s+/g, "").replace(",", ".");
  if (!cleaned) return null;

  const isNegative = cleaned.startsWith("-");
  const unsigned = cleaned.replace(/^[+-]/, "");
  if (!/^\d*(\.\d*)?$/.test(unsigned) || unsigned === "." || unsigned === "") {
    return { error: "Masukkan angka desimal yang valid, contoh: 0,004050 atau 7,64" };
  }

  const hasDot = unsigned.includes(".");
  const [intRaw = "", fracRaw = ""] = unsigned.split(".");
  const intPart = intRaw.replace(/^0+/, "") || "0";
  const allDigits = (intPart + fracRaw).replace(/^0+/, "");

  let sigDigits = "";
  const notes: string[] = [];

  if (allDigits.length === 0) {
    return {
      count: 1,
      scientific: "0 × 10⁰",
      notes: ["Nilai nol tunggal ditulis sebagai 0 (1 angka nol)."],
      error: null,
    };
  }

  if (hasDot) {
    // All digits from first non-zero digit to the very end are significant
    sigDigits = allDigits;
    if (unsigned.startsWith("0.")) {
      notes.push("Angka nol di depan angka bukan nol pertama bukan angka penting (hanya penanda posisi desimal).");
    }
    if (fracRaw.endsWith("0") && allDigits.length > 0) {
      notes.push("Angka nol di belakang koma setelah angka bukan nol termasuk angka penting.");
    }
  } else {
    // No decimal point: strip trailing zeros as ambiguous/not significant by default
    const trimmedTrailing = intPart.replace(/0+$/, "");
    sigDigits = trimmedTrailing;
    if (intPart.length > trimmedTrailing.length) {
      notes.push(
        "Angka nol di ujung bilangan bulat tanpa tanda koma dianggap bukan angka penting (kecuali diberi tanda khusus/notasi ilmiah)."
      );
    }
  }

  if (/0/.test(sigDigits.slice(1, -1))) {
    notes.push("Angka nol di antara dua angka bukan nol (nol di tengah) termasuk angka penting.");
  }

  if (notes.length === 0) {
    notes.push("Seluruh digit merupakan angka bukan nol sehingga semuanya adalah angka penting.");
  }

  const numericValue = Number((isNegative ? "-" : "") + unsigned);
  const absVal = Math.abs(numericValue);
  const exp = Math.floor(Math.log10(absVal));
  const mantissa = absVal / Math.pow(10, exp);
  const mantissaStr = mantissa
    .toFixed(Math.max(0, Math.min(6, sigDigits.length - 1)))
    .replace(".", ",");

  const superscriptMap: Record<string, string> = {
    "-": "⁻",
    "0": "⁰",
    "1": "¹",
    "2": "²",
    "3": "³",
    "4": "⁴",
    "5": "⁵",
    "6": "⁶",
    "7": "⁷",
    "8": "⁸",
    "9": "⁹",
  };
  const expSup = String(exp)
    .split("")
    .map((ch) => superscriptMap[ch] ?? ch)
    .join("");

  return {
    count: sigDigits.length,
    scientific: `${isNegative ? "-" : ""}${mantissaStr} × 10${expSup}`,
    notes,
    error: null,
  };
}

function AlatUkurGallery() {
  const [filter, setFilter] = useState<"semua" | "pokok" | "turunan">("semua");
  const filtered =
    filter === "semua"
      ? ALAT_UKUR_12
      : ALAT_UKUR_12.filter((item) => item.category === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "semua" as const, label: `Semua (${ALAT_UKUR_12.length})` },
          { id: "pokok" as const, label: "Besaran Pokok (8)" },
          { id: "turunan" as const, label: "Besaran Turunan (4)" },
        ].map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setFilter(btn.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              filter === btn.id
                ? "bg-[#0e7490] border-[#0e7490] text-white"
                : "bg-white border-slate-300 text-[#1e293b] hover:border-[#0e7490]"
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <article
            key={item.name}
            className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5 flex items-start gap-3"
          >
            <span
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                item.category === "pokok"
                  ? "bg-cyan-100 text-[#0e7490]"
                  : "bg-amber-100 text-[#d97706]"
              }`}
            >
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
                {item.category === "pokok" ? (
                  <>
                    <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
                    <path d="m14.5 12.5 2-2M11.5 9.5l2-2" />
                  </>
                ) : (
                  <>
                    <circle cx="12" cy="12" r="9" />
                    <path d="m12 12 4-3M12 7v1" />
                  </>
                )}
              </svg>
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h4 className="font-bold text-sm text-[#0f2942] leading-tight">
                  {item.name}
                </h4>
              </div>
              <p className="text-xs text-[#1e293b] mt-0.5">
                {item.quantity} ·{" "}
                <span className="font-mono text-[#0e7490]">{item.unit}</span>
              </p>
              <span
                className={`inline-block mt-1.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  item.category === "pokok"
                    ? "bg-cyan-50 text-[#0e7490] border border-cyan-200"
                    : "bg-amber-50 text-[#d97706] border border-amber-200"
                }`}
              >
                {item.category === "pokok" ? "Pokok" : "Turunan"}
              </span>
              {item.note ? (
                <p className="mt-1.5 text-[11px] text-[#64748b] leading-snug">
                  {item.note}
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function TabelBesaranPokok() {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[460px]">
        <thead>
          <tr className="bg-[#0f2942] text-white">
            <th className="py-2.5 px-3 font-bold">No</th>
            <th className="py-2.5 px-3 font-bold">Besaran Pokok</th>
            <th className="py-2.5 px-3 font-bold">Lambang</th>
            <th className="py-2.5 px-3 font-bold">Satuan SI</th>
            <th className="py-2.5 px-3 font-bold">Dimensi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {BESARAN_POKOK.map((row, idx) => (
            <tr key={row.name} className={row.note ? "bg-emerald-50/50" : "hover:bg-slate-50"}>
              <td className="py-2.5 px-3 font-mono">{idx + 1}</td>
              <td className="py-2.5 px-3 font-semibold text-[#0f2942]">
                {row.name}
                {row.note ? (
                  <span className="block text-[11px] font-medium text-[#047857]">
                    {row.note}
                  </span>
                ) : null}
              </td>
              <td className="py-2.5 px-3 font-mono italic">{row.symbol}</td>
              <td className="py-2.5 px-3">{row.unit}</td>
              <td className="py-2.5 px-3 font-mono font-bold text-[#0e7490]">
                {row.dim}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TabelBesaranTurunan() {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[520px]">
        <thead>
          <tr className="bg-[#0f2942] text-white">
            <th className="py-2.5 px-3 font-bold">Besaran Turunan</th>
            <th className="py-2.5 px-3 font-bold">Rumus</th>
            <th className="py-2.5 px-3 font-bold">Satuan SI</th>
            <th className="py-2.5 px-3 font-bold">Dimensi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {BESARAN_TURUNAN.map((row) => (
            <tr key={row.name} className={row.note ? "bg-emerald-50/50" : "hover:bg-slate-50"}>
              <td className="py-2.5 px-3 font-semibold text-[#0f2942]">
                {row.name}
                {row.note ? (
                  <span className="block text-[11px] font-medium text-[#047857]">
                    {row.note}
                  </span>
                ) : null}
              </td>
              <td className="py-2.5 px-3 font-mono">{row.formula}</td>
              <td className="py-2.5 px-3">{row.unit}</td>
              <td className="py-2.5 px-3 font-mono font-bold text-[#0e7490]">
                {row.dim}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PengukuranBerulangFlow() {
  const steps = [
    { no: "1", title: "Ukur N ≥ 5 Kali", desc: "Lakukan pengukuran berulang dengan kondisi yang sama." },
    { no: "2", title: "Hitung Rata-rata (x̄)", desc: "x̄ = Σxᵢ / N sebagai nilai terbaik hasil ukur." },
    { no: "3", title: "Hitung Δx & KR (%)", desc: "Gunakan simpangan baku nilai rata-rata (pers. 1.3)." },
    { no: "4", title: "Bulatkan Sesuai AP", desc: "Sesuaikan jumlah angka penting dengan nilai KR (%)." },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <div
            key={s.no}
            className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0e7490] text-white text-xs font-bold">
              {s.no}
            </span>
            <p className="font-bold text-sm text-[#0f2942] mt-2">{s.title}</p>
            <p className="text-xs text-[#64748b] mt-1 leading-relaxed">
              {s.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="bg-[#f8fafc] border-b border-slate-200 text-[#0f2942]">
              <th className="py-2.5 px-3 font-bold">Ketidakpastian Relatif (KR)</th>
              <th className="py-2.5 px-3 font-bold">Jumlah Angka Penting yang Ditulis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            <tr>
              <td className="py-2 px-3 font-mono font-semibold text-[#047857]">≈ 0,1%</td>
              <td className="py-2 px-3 font-bold text-[#0f2942]">4 Angka Penting (4 AP)</td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-mono font-semibold text-[#0e7490]">≈ 1%</td>
              <td className="py-2 px-3 font-bold text-[#0f2942]">3 Angka Penting (3 AP)</td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-mono font-semibold text-[#d97706]">≈ 10%</td>
              <td className="py-2 px-3 font-bold text-[#0f2942]">2 Angka Penting (2 AP)</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AngkaPentingCalc() {
  const [input, setInput] = useState("0,004050");
  const result = useMemo(() => analyzeSignificantFigures(input), [input]);

  return (
    <div className="rounded-xl border border-cyan-200 bg-cyan-50/50 p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="flex-1">
          <label
            htmlFor="ap-calc-input"
            className="block text-xs sm:text-sm font-bold text-[#0f2942]"
          >
            Kalkulator Angka Penting &amp; Notasi Ilmiah
          </label>
          <input
            id="ap-calc-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Contoh: 0,004050 atau 7,64"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-[#0f2942] focus:outline-none focus:border-[#0e7490] focus:ring-2 focus:ring-[#0e7490]/20"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["0,004050", "4005", "7,64", "1300"].map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setInput(ex)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-[#0e7490] font-mono text-xs text-[#0f2942]"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {result && !result.error ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-white border border-cyan-200 p-3.5">
            <p className="text-[11px] font-bold uppercase text-[#64748b]">
              Jumlah Angka Penting
            </p>
            <p className="text-2xl font-extrabold text-[#047857] mt-0.5">
              {result.count} AP
            </p>
          </div>
          <div className="rounded-xl bg-white border border-cyan-200 p-3.5">
            <p className="text-[11px] font-bold uppercase text-[#64748b]">
              Notasi Ilmiah (a × 10ⁿ)
            </p>
            <p className="text-xl font-mono font-extrabold text-[#0f2942] mt-1">
              {result.scientific}
            </p>
          </div>
          <div className="sm:col-span-2 rounded-xl bg-white border border-slate-200 p-3.5 text-xs sm:text-sm text-[#1e293b]">
            <p className="font-bold text-[#0f2942] mb-1">Penjelasan:</p>
            <ul className="list-disc list-inside space-y-1">
              {(result.notes ?? []).map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : result?.error ? (
        <p className="text-xs text-[#dc2626] font-medium">{result.error}</p>
      ) : null}
    </div>
  );
}

export default function PengukuranWidgets({ diagramId }: { diagramId: string }) {
  switch (diagramId) {
    case "alat-ukur-gallery":
      return <AlatUkurGallery />;
    case "tabel-besaran-pokok":
      return <TabelBesaranPokok />;
    case "tabel-besaran-turunan":
      return <TabelBesaranTurunan />;
    case "pengukuran-berulang-flow":
      return <PengukuranBerulangFlow />;
    case "angka-penting-calc":
      return <AngkaPentingCalc />;
    default:
      return null;
  }
}

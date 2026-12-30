"use client";

import { useState } from "react";
import { formatNumberID } from "@/lib/format";

const BENTUK_ENERGI = [
  {
    name: "Energi Kinetik (EK)",
    formula: "½mv² (rotasi: 2m(πnr/t)²)",
    components: "massa (kg), kelajuan (m/s)",
    unit: "Joule (J)",
    tool: "Neraca + speedometer / stopwatch",
    dim: "[M][L]²[T]⁻²",
  },
  {
    name: "Energi Potensial Gravitasi (EP)",
    formula: "mgh",
    components: "massa (kg), gravitasi (m/s²), tinggi (m)",
    unit: "Joule (J)",
    tool: "Neraca + meteran / pita ukur",
    dim: "[M][L]²[T]⁻²",
  },
  {
    name: "Kalor (Q)",
    formula: "mcΔT",
    components: "massa (kg), kalor jenis (J/kg°C), ΔT (°C/K)",
    unit: "Joule (J)",
    tool: "Kalorimeter + termometer + neraca",
    dim: "[M][L]²[T]⁻²",
  },
  {
    name: "Energi Listrik (W)",
    formula: "VIt = I²Rt",
    components: "tegangan (V), arus (A), waktu (s)",
    unit: "Joule (J) / kWh",
    tool: "Multimeter + stopwatch / kWh-meter",
    dim: "[M][L]²[T]⁻²",
  },
];

const KONSUMSI_LISTRIK = [
  { year: "2015", value: 910 },
  { year: "2016", value: 956 },
  { year: "2017", value: 1021 },
  { year: "2018", value: 1064 },
  { year: "2019", value: 1084 },
  { year: "2020*", value: 1142 },
];

const DESA_BELUM_LISTRIK = [
  { region: "Papua", pct: 75, label: "75%", color: "#0f2942" },
  { region: "Papua Barat", pct: 23.6, label: "23,60%", color: "#0e7490" },
  { region: "NTT", pct: 1.2, label: "1,20%", color: "#d97706" },
  { region: "Maluku", pct: 0.2, label: "0,20%", color: "#047857" },
];

const TOP_GEOTERMAL = [
  { country: "AS", mw: 3676 },
  { country: "Indonesia", mw: 2133, highlight: true },
  { country: "Filipina", mw: 1918 },
  { country: "Turki", mw: 1526 },
  { country: "Selandia Baru", mw: 1005 },
  { country: "Meksiko", mw: 944 },
];

interface EnergySourceCard {
  name: string;
  category: "terbarukan" | "tak-terbarukan";
  pros: string;
  cons: string;
}

const ENERGY_SOURCES: EnergySourceCard[] = [
  {
    name: "Bahan Bakar Fosil",
    category: "tak-terbarukan",
    pros: "Kepadatan energi tinggi dan infrastruktur sudah mapan.",
    cons: "Terbatas, menghasilkan emisi CO₂ & polusi udara.",
  },
  {
    name: "Biogas",
    category: "terbarukan",
    pros: "Mengolah limbah organik sekaligus mengurangi gas metana lepas.",
    cons: "Kapasitas skala kecil–menengah dan butuh pasokan bahan rutin.",
  },
  {
    name: "Air (Hidro / Mikrohidro)",
    category: "terbarukan",
    pros: "Stabil, bersih, cocok untuk kincir air desa & PLTA.",
    cons: "Bergantung debit sungai dan topografi daerah.",
  },
  {
    name: "Angin (Bayu)",
    category: "terbarukan",
    pros: "Tanpa emisi saat operasi dan dapat dipasang di pesisir/perbukitan.",
    cons: "Intermiten (bergantung kecepatan angin) dan butuh lahan luas.",
  },
  {
    name: "Matahari (Surya)",
    category: "terbarukan",
    pros: "Melimpah di Indonesia, minim perawatan, mudah dipasang di atap.",
    cons: "Produksi turun saat malam/mendung; perlu baterai penyimpan.",
  },
  {
    name: "Gelombang Laut",
    category: "terbarukan",
    pros: "Potensi besar di negara kepulauan seperti Indonesia.",
    cons: "Biaya konstruksi dan perawatan tinggi akibat korosi air laut.",
  },
  {
    name: "Pasang Surut",
    category: "terbarukan",
    pros: "Jadwal siklus sangat terprediksi mengikuti gerak Bulan.",
    cons: "Hanya optimal di teluk atau pantai tertentu dengan selisih pasang besar.",
  },
  {
    name: "Panas Bumi (Geotermal)",
    category: "terbarukan",
    pros: "Operasi kontinu 24 jam, emisi rendah, potensi RI sangat besar.",
    cons: "Investasi pengeboran awal tinggi dan lokasi terbatas di jalur gunung api.",
  },
];

function TabelBentukEnergi() {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[600px]">
        <thead>
          <tr className="bg-[#0f2942] text-white">
            <th className="py-2.5 px-3 font-bold">Bentuk Energi</th>
            <th className="py-2.5 px-3 font-bold">Rumus</th>
            <th className="py-2.5 px-3 font-bold">Besaran Penyusun</th>
            <th className="py-2.5 px-3 font-bold">Satuan &amp; Alat Ukur</th>
            <th className="py-2.5 px-3 font-bold">Dimensi (Terkoreksi)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {BENTUK_ENERGI.map((row) => (
            <tr key={row.name} className="hover:bg-slate-50/70">
              <td className="py-2.5 px-3 font-bold text-[#0f2942]">{row.name}</td>
              <td className="py-2.5 px-3 font-mono text-xs">{row.formula}</td>
              <td className="py-2.5 px-3 text-[#64748b]">{row.components}</td>
              <td className="py-2.5 px-3">
                <span className="font-semibold text-[#1e293b] block">{row.unit}</span>
                <span className="text-[11px] text-[#64748b]">{row.tool}</span>
              </td>
              <td className="py-2.5 px-3 font-mono font-bold text-[#047857]">
                {row.dim}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GrafikEnergiIndonesia() {
  return (
    <div className="space-y-5">
      {/* Grafik 1: Konsumsi Listrik Nasional */}
      <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h4 className="font-bold text-sm text-[#0f2942]">
            Konsumsi Listrik Nasional 2015–2020* (kWh/kapita)
          </h4>
          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-[#d97706] border border-amber-200">
            Data Historis · 2020* Target
          </span>
        </div>

        <svg viewBox="0 0 460 190" className="w-full h-auto max-h-[240px]" role="img" aria-label="Grafik konsumsi listrik nasional 2015 sampai 2020">
          {[0, 300, 600, 900, 1200].map((v) => {
            const y = 152 - (v / 1250) * 124;
            return (
              <g key={v}>
                <line x1="48" y1={y} x2="442" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                <text x="42" y={y + 4} textAnchor="end" fontSize="9.5" fill="#64748b">
                  {formatNumberID(v)}
                </text>
              </g>
            );
          })}
          <line x1="48" y1="152" x2="442" y2="152" stroke="#0f2942" strokeWidth="1.5" />
          {KONSUMSI_LISTRIK.map((d, idx) => {
            const slot = 384 / KONSUMSI_LISTRIK.length;
            const bw = 38;
            const x = 54 + idx * slot + (slot - bw) / 2;
            const h = (d.value / 1250) * 124;
            const y = 152 - h;
            const isTarget = d.year.includes("*");
            return (
              <g key={d.year}>
                <rect x={x} y={y} width={bw} height={h} rx="4" fill={isTarget ? "#d97706" : "#0e7490"} />
                <text x={x + bw / 2} y={y - 5} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={isTarget ? "#b45309" : "#0f2942"}>
                  {formatNumberID(d.value)}
                </text>
                <text x={x + bw / 2} y="168" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f2942">
                  {d.year}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Grid: Desa Belum Listrik & Top 6 Geotermal */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Grafik 2: Horizontal Bar 433 Desa */}
        <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4 space-y-3">
          <div>
            <h4 className="font-bold text-sm text-[#0f2942]">
              433 Desa Belum Terelektrifikasi (Data 2019)
            </h4>
            <p className="text-[11px] text-[#64748b] mt-0.5">
              Sumber: Data historis Rapat Terbatas 2019 (Buku Siswa IPA X).
            </p>
          </div>
          <div className="space-y-2.5">
            {DESA_BELUM_LISTRIK.map((row) => (
              <div key={row.region} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-[#0f2942]">
                  <span>{row.region}</span>
                  <span className="font-mono">{row.label}</span>
                </div>
                <div className="h-4 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(2, row.pct)}%`,
                      backgroundColor: row.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Grafik 3: Top 6 Geotermal */}
        <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4 space-y-2">
          <div>
            <h4 className="font-bold text-sm text-[#0f2942]">
              Kapasitas Geotermal Terpasang 2019 (MWe)
            </h4>
            <p className="text-[11px] text-[#64748b] mt-0.5">
              6 Besar dari total dunia 15.406 MW (ThinkGeo Energy 2020).
            </p>
          </div>
          <svg viewBox="0 0 360 185" className="w-full h-auto" role="img" aria-label="Grafik 6 besar kapasitas geotermal dunia 2019">
            {TOP_GEOTERMAL.map((d, i) => {
              const y = 14 + i * 26;
              const barW = (d.mw / 4000) * 195;
              return (
                <g key={d.country}>
                  <text x="88" y={y + 13} textAnchor="end" fontSize="10" fontWeight={d.highlight ? "800" : "600"} fill={d.highlight ? "#047857" : "#0f2942"}>
                    {d.country}
                  </text>
                  <rect x="96" y={y} width={barW} height="18" rx="4" fill={d.highlight ? "#047857" : "#0e7490"} fillOpacity={d.highlight ? 1 : 0.8} />
                  <text x={102 + barW} y={y + 13} fontSize="10" fontWeight="700" fill={d.highlight ? "#047857" : "#0f2942"}>
                    {formatNumberID(d.mw)}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="text-[11px] text-[#047857] font-medium">
            Catatan: Indonesia peringkat ke-2 dunia; pemanfaatan masih sekitar 8,9% dari total potensi.
          </p>
        </div>
      </div>
    </div>
  );
}

function SkemaPltpSvg() {
  return (
    <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3 sm:p-4 overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#0f2942]">
          Diagram Alir Pembangkit Listrik Tenaga Panas Bumi (PLTP)
        </p>
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-[#b45309]">
            <span className="w-3 h-1 rounded-full bg-[#d97706]" /> Jalur Uap Panas
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#0e7490]">
            <span className="w-3 h-1 rounded-full bg-[#0e7490]" /> Jalur Air / Kondensat
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 760 270"
        className="w-full min-w-[600px] h-auto select-none"
        role="img"
        aria-label="Diagram alir PLTP dari sumur produksi ke sumur injeksi"
      >
        <defs>
          <marker id="arr-steam" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#d97706" />
          </marker>
          <marker id="arr-water" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#0e7490" />
          </marker>
        </defs>

        {/* Lapisan permukaan tanah */}
        <rect x="0" y="198" width="760" height="72" fill="#e2e8f0" />
        <line x1="0" y1="198" x2="760" y2="198" stroke="#475569" strokeWidth="2" />
        <text x="380" y="250" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
          Reservoir Panas Bumi (Bawah Permukaan)
        </text>

        {/* 1. Sumur Produksi */}
        <rect x="38" y="138" width="26" height="90" fill="#d97706" fillOpacity="0.25" stroke="#d97706" strokeWidth="2" />
        <text x="51" y="128" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f2942">
          Sumur Produksi
        </text>
        <path d="M51 224 V78 H128" fill="none" stroke="#d97706" strokeWidth="3.5" markerEnd="url(#arr-steam)" />

        {/* 2. Separator */}
        <rect x="132" y="42" width="96" height="72" rx="10" fill="#ffffff" stroke="#0f2942" strokeWidth="2" />
        <text x="180" y="75" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f2942">
          Separator
        </text>
        <text x="180" y="92" textAnchor="middle" fontSize="9" fill="#64748b">
          Pisah Uap &amp; Air
        </text>

        {/* Cabang Air dari Separator ke Sumur Injeksi */}
        <path d="M180 114 V170 H682 V224" fill="none" stroke="#0e7490" strokeWidth="3" strokeDasharray="7 4" markerEnd="url(#arr-water)" />
        <text x="235" y="162" fontSize="9.5" fontWeight="700" fill="#0e7490">
          Air terpisah → kembali ke bumi
        </text>

        {/* Uap ke Turbin */}
        <path d="M228 68 H292" fill="none" stroke="#d97706" strokeWidth="3.5" markerEnd="url(#arr-steam)" />
        <text x="260" y="59" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b45309">
          Uap
        </text>

        {/* 3. Turbin */}
        <rect x="296" y="42" width="96" height="58" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
        <text x="344" y="75" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400e">
          Turbin
        </text>

        {/* Poros ke Generator */}
        <line x1="392" y1="71" x2="426" y2="71" stroke="#0f2942" strokeWidth="4" />

        {/* 4. Generator */}
        <rect x="428" y="42" width="106" height="58" rx="10" fill="#0f2942" />
        <text x="481" y="69" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
          Generator
        </text>
        <text x="481" y="85" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fde68a">
          → Listrik PLN
        </text>

        {/* Uap bekas ke Kondenser */}
        <path d="M344 100 V130 H412" fill="none" stroke="#d97706" strokeWidth="3" markerEnd="url(#arr-steam)" />

        {/* 5. Kondenser */}
        <rect x="416" y="112" width="96" height="44" rx="8" fill="#e0f2fe" stroke="#0e7490" strokeWidth="2" />
        <text x="464" y="138" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0f2942">
          Kondenser
        </text>

        {/* Kondenser <-> Menara Pendingin */}
        <path d="M512 128 H558" fill="none" stroke="#0e7490" strokeWidth="2.8" markerEnd="url(#arr-water)" />
        <path d="M558 142 H512" fill="none" stroke="#0e7490" strokeWidth="2.2" markerEnd="url(#arr-water)" />

        {/* 6. Menara Pendingin */}
        <path d="M562 156 L574 68 H624 L636 156 Z" fill="#cffafe" stroke="#0e7490" strokeWidth="2" />
        <text x="599" y="112" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0f2942">
          Menara
        </text>
        <text x="599" y="125" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0f2942">
          Pendingin
        </text>

        {/* Air pendingin ke Sumur Injeksi */}
        <path d="M636 138 H694 V224" fill="none" stroke="#0e7490" strokeWidth="3" markerEnd="url(#arr-water)" />

        {/* 7. Sumur Injeksi */}
        <rect x="676" y="198" width="26" height="32" fill="#0e7490" fillOpacity="0.3" stroke="#0e7490" strokeWidth="2" />
        <text x="690" y="190" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0e7490">
          Sumur Injeksi
        </text>
      </svg>
    </div>
  );
}

function KlasifikasiSumberEnergi() {
  const [filter, setFilter] = useState<"semua" | "terbarukan" | "tak-terbarukan">("semua");
  const filtered =
    filter === "semua"
      ? ENERGY_SOURCES
      : ENERGY_SOURCES.filter((item) => item.category === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "semua" as const, label: "Semua (8)" },
            { id: "terbarukan" as const, label: "Terbarukan (7)" },
            { id: "tak-terbarukan" as const, label: "Tak Terbarukan (1)" },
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

        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-amber-100 text-[#92400e] border border-amber-300">
          SDG 7 · Energi Bersih &amp; Terjangkau
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((item) => {
          const isClean = item.category === "terbarukan";
          return (
            <article
              key={item.name}
              className={`rounded-xl border p-4 flex flex-col gap-2 ${
                isClean
                  ? "bg-emerald-50/40 border-emerald-200"
                  : "bg-slate-50 border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-bold text-sm text-[#0f2942] leading-snug">
                  {item.name}
                </h4>
              </div>
              <span
                className={`self-start text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  isClean
                    ? "bg-[#047857] text-white"
                    : "bg-slate-600 text-white"
                }`}
              >
                {isClean ? "Terbarukan" : "Tak Terbarukan"}
              </span>
              <div className="text-xs space-y-1.5 pt-1">
                <p className="text-[#1e293b]">
                  <strong className="text-[#047857]">+:</strong> {item.pros}
                </p>
                <p className="text-[#64748b]">
                  <strong className="text-[#dc2626]">−:</strong> {item.cons}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function EnergiWidgets({ diagramId }: { diagramId: string }) {
  switch (diagramId) {
    case "tabel-bentuk-energi":
      return <TabelBentukEnergi />;
    case "grafik-energi-indonesia":
      return <GrafikEnergiIndonesia />;
    case "skema-pltp-svg":
      return <SkemaPltpSvg />;
    case "klasifikasi-sumber-energi":
      return <KlasifikasiSumberEnergi />;
    default:
      return null;
  }
}

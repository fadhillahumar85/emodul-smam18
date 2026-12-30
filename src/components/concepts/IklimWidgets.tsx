"use client";

import { useState } from "react";
import { formatNumberID } from "@/lib/format";

const BENCANA_DATA = [
  { label: "Banjir", count: 227, color: "#0e7490" },
  { label: "Puting Beliung", count: 66, color: "#d97706" },
  { label: "Tanah Longsor", count: 60, color: "#0f2942" },
  { label: "Karhutla", count: 4, color: "#dc2626" },
];

function DataIklimIndonesia() {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-cyan-50/70 border border-cyan-200 p-4">
          <p className="text-[11px] font-bold uppercase text-[#0e7490]">
            Suhu Normal Indonesia
          </p>
          <p className="font-mono text-2xl font-extrabold text-[#0f2942] mt-1">
            26,3 °C
          </p>
          <p className="text-[11px] text-[#64748b] mt-0.5">
            Rata-rata acuan normal
          </p>
        </div>
        <div className="rounded-xl bg-red-50/70 border border-red-200 p-4">
          <p className="text-[11px] font-bold uppercase text-[#dc2626]">
            Lonjakan Ekstrem 1997–1998
          </p>
          <p className="font-mono text-2xl font-extrabold text-[#dc2626] mt-1">
            +1,2 °C
          </p>
          <p className="text-[11px] text-[#64748b] mt-0.5">
            Tercatat dalam data latihan
          </p>
        </div>
        <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4">
          <p className="text-[11px] font-bold uppercase text-[#d97706]">
            Rata-rata Anomali 10 Tahun
          </p>
          <p className="font-mono text-2xl font-extrabold text-[#d97706] mt-1">
            0,41 °C
          </p>
          <p className="text-[11px] text-[#64748b] mt-0.5">
            Dari 10 tahun data contoh
          </p>
        </div>
      </div>

      {/* Bar Chart SVG Bencana Hidrometeorologi */}
      <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h4 className="font-bold text-sm text-[#0f2942]">
            Kejadian Bencana Hidrometeorologi (Data Latihan Buku Guru)
          </h4>
          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-200 text-[#0f2942]">
            Buku Panduan Guru Bab 8
          </span>
        </div>

        <svg
          viewBox="0 0 460 190"
          className="w-full h-auto max-h-[240px]"
          role="img"
          aria-label="Grafik batang bencana hidrometeorologi: 227 banjir, 66 puting beliung, 60 tanah longsor, 4 karhutla"
        >
          {[0, 50, 100, 150, 200, 250].map((v) => {
            const y = 150 - (v / 260) * 124;
            return (
              <g key={v}>
                <line x1="42" y1={y} x2="442" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                <text x="36" y={y + 4} textAnchor="end" fontSize="9.5" fill="#64748b">
                  {v}
                </text>
              </g>
            );
          })}
          <line x1="42" y1="150" x2="442" y2="150" stroke="#0f2942" strokeWidth="1.5" />
          {BENCANA_DATA.map((d, idx) => {
            const slot = 390 / BENCANA_DATA.length;
            const bw = 48;
            const x = 48 + idx * slot + (slot - bw) / 2;
            const h = Math.max(4, (d.count / 260) * 124);
            const y = 150 - h;
            return (
              <g key={d.label}>
                <rect x={x} y={y} width={bw} height={h} rx="5" fill={d.color} />
                <text
                  x={x + bw / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill={d.color}
                >
                  {d.count}
                </text>
                <text
                  x={x + bw / 2}
                  y="168"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#0f2942"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="text-[11px] text-[#64748b] mt-1">
          Sumber: Data latihan Buku Panduan Guru IPA Kelas X (Bab 8) — Kemendikbudristek.
        </p>
      </div>
    </div>
  );
}

function DiagramRadiasiIrk() {
  return (
    <div className="rounded-xl border border-slate-200 bg-[#071829] p-3 sm:p-4 overflow-x-auto">
      <p className="text-xs font-bold uppercase tracking-wider text-cyan-200 mb-2">
        Diagram Vektor Mekanisme Efek Rumah Kaca
      </p>
      <svg
        viewBox="0 0 700 260"
        className="w-full min-w-[540px] h-auto select-none"
        role="img"
        aria-label="Diagram radiasi gelombang pendek Matahari, pantulan albedo es, inframerah keluar, dan inframerah dipantulkan balik oleh molekul CO2"
      >
        <defs>
          <marker id="arr-yellow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#fde047" />
          </marker>
          <marker id="arr-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#fb923c" />
          </marker>
          <marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
          </marker>
        </defs>

        {/* Lapisan GRK */}
        <rect x="0" y="92" width="700" height="44" fill="#38bdf8" fillOpacity="0.16" />
        <line x1="0" y1="92" x2="700" y2="92" stroke="#7dd3fc" strokeDasharray="6 5" />
        <line x1="0" y1="136" x2="700" y2="136" stroke="#7dd3fc" strokeDasharray="6 5" />
        <text x="688" y="84" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#bae6fd">
          Lapisan Gas Rumah Kaca (H₂O, CO₂, CH₄, N₂O)
        </text>

        {/* Molekul CO2 */}
        {[175, 290, 415, 515, 610].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={114} r="8" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1.5" />
            <text x={cx} y={117} textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#ffffff">
              CO₂
            </text>
          </g>
        ))}

        {/* Matahari */}
        <circle cx="72" cy="48" r="24" fill="#fde047" />
        <circle cx="72" cy="48" r="32" fill="#f59e0b" fillOpacity="0.25" />
        <text x="72" y="52" textAnchor="middle" fontSize="10" fontWeight="800" fill="#78350f">
          Matahari
        </text>

        {/* Permukaan Bumi + Es */}
        <rect x="0" y="214" width="700" height="46" fill="#065f46" />
        <rect x="0" y="214" width="210" height="16" fill="#0e7490" />
        {/* Lapisan es untuk pantulan albedo */}
        <rect x="520" y="206" width="160" height="20" rx="6" fill="#f1f5f9" stroke="#cbd5e1" />
        <text x="600" y="220" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f2942">
          Es / Salju (Albedo Tinggi)
        </text>
        <text x="340" y="242" textAnchor="middle" fontSize="11" fontWeight="700" fill="#d1fae5">
          Permukaan Bumi (Menyerap Panas &amp; Memancarkan Inframerah)
        </text>

        {/* 1. Gelombang pendek masuk ke Bumi */}
        <line x1="96" y1="64" x2="255" y2="208" stroke="#fde047" strokeWidth="3.5" markerEnd="url(#arr-yellow)" />
        <text x="128" y="164" fontSize="10" fontWeight="700" fill="#fef08a">
          Gelombang pendek
        </text>
        <text x="128" y="177" fontSize="9.5" fill="#fef9c3">
          (menembus GRK)
        </text>

        {/* 2. Pantulan albedo dari es */}
        <line x1="100" y1="54" x2="555" y2="202" stroke="#fde047" strokeWidth="2.5" strokeDasharray="5 4" markerEnd="url(#arr-yellow)" />
        <line x1="575" y1="202" x2="650" y2="34" stroke="#fef08a" strokeWidth="2.5" strokeDasharray="5 4" markerEnd="url(#arr-yellow)" />
        <text x="580" y="166" fontSize="9.5" fontWeight="700" fill="#fef08a">
          Pantulan Albedo
        </text>

        {/* 3. Inframerah keluar ke angkasa */}
        <line x1="330" y1="210" x2="330" y2="28" stroke="#fb923c" strokeWidth="3.2" markerEnd="url(#arr-orange)" />
        <text x="340" y="48" fontSize="10" fontWeight="700" fill="#fed7aa">
          Inframerah lolos
        </text>

        {/* 4. Inframerah diserap & dipantulkan balik oleh CO2 */}
        <line x1="400" y1="210" x2="412" y2="124" stroke="#fb923c" strokeWidth="3" markerEnd="url(#arr-orange)" />
        <line x1="418" y1="126" x2="462" y2="208" stroke="#ef4444" strokeWidth="3.5" markerEnd="url(#arr-red)" />
        <text x="454" y="162" fontSize="10" fontWeight="700" fill="#fca5a5">
          IR dipantulkan balik
        </text>
        <text x="454" y="175" fontSize="9.5" fill="#fecaca">
          (menghangatkan Bumi)
        </text>
      </svg>
    </div>
  );
}

function AlbedoBalanceBar() {
  const [albedoPct, setAlbedoPct] = useState(30);
  const s0 = 340;
  const reflected = Math.round((albedoPct / 100) * s0);
  const absorbed = s0 - reflected;
  const diffFrom30 = absorbed - 238; // 238 W/m² pada albedo 30%

  return (
    <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="albedo-bar-slider" className="text-sm font-bold text-[#0f2942]">
          Atur Albedo Permukaan Bumi:{" "}
          <span className="font-mono text-[#0e7490]">{albedoPct}%</span>
        </label>
        <div className="flex gap-1.5">
          {[20, 25, 30, 40].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setAlbedoPct(v)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                albedoPct === v
                  ? "bg-[#0e7490] border-[#0e7490] text-white"
                  : "bg-white border-slate-300 text-[#0f2942]"
              }`}
            >
              {v}%
            </button>
          ))}
        </div>
      </div>

      <input
        id="albedo-bar-slider"
        type="range"
        min={10}
        max={50}
        step={5}
        value={albedoPct}
        onChange={(e) => setAlbedoPct(Number(e.target.value))}
        className="w-full accent-[#0e7490] cursor-pointer"
      />

      {/* Bar Split 340 W/m² */}
      <div className="space-y-1.5">
        <div className="flex h-8 rounded-xl overflow-hidden border border-slate-300 text-xs font-extrabold">
          <div
            className="bg-sky-100 text-[#0f2942] flex items-center justify-center transition-all duration-200"
            style={{ width: `${albedoPct}%` }}
          >
            {albedoPct >= 15 ? `${reflected}` : ""}
          </div>
          <div
            className="bg-[#d97706] text-white flex items-center justify-center transition-all duration-200"
            style={{ width: `${100 - albedoPct}%` }}
          >
            Serap {absorbed} W/m²
          </div>
        </div>
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-[#0e7490]">
            Dipantulkan: {formatNumberID(reflected)} W/m² ({albedoPct}%)
          </span>
          <span className="text-[#b45309]">
            Diserap: {formatNumberID(absorbed)} W/m² ({100 - albedoPct}%)
          </span>
        </div>
      </div>

      <div
        className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium ${
          diffFrom30 > 0
            ? "bg-red-50 border-red-200 text-[#dc2626]"
            : diffFrom30 < 0
              ? "bg-cyan-50 border-cyan-200 text-[#0e7490]"
              : "bg-emerald-50 border-emerald-200 text-[#047857]"
        }`}
      >
        Perbandingan terhadap albedo normal 30% (238 W/m² diserap):{" "}
        <strong className="font-mono">
          {diffFrom30 > 0 ? `+${diffFrom30}` : diffFrom30} W/m²
        </strong>
        {diffFrom30 > 0
          ? " — permukaan Bumi menyerap lebih banyak energi (mempercepat pemanasan)."
          : diffFrom30 < 0
            ? " — permukaan Bumi memantulkan lebih banyak cahaya (mendinginkan)."
            : " — berada pada nilai acuan normal."}
      </div>
    </div>
  );
}

function OzonPerbandingan() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
          <span className="inline-block text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#047857] text-white">
            Pelindung · ~35 km
          </span>
          <h4 className="font-bold text-base text-[#0f2942]">
            Ozon Stratosfer (O₃ Baik)
          </h4>
          <p className="text-xs sm:text-sm text-[#1e293b] leading-relaxed">
            Berfungsi menyaring sebagian besar radiasi ultraviolet (UV) berbahaya
            dari Matahari sebelum mencapai permukaan Bumi. Perlu dilindungi agar
            lapisan ozon tidak menipis.
          </p>
        </article>

        <article className="rounded-xl border border-red-200 bg-red-50/50 p-4 space-y-2">
          <span className="inline-block text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#dc2626] text-white">
            Polutan · Permukaan
          </span>
          <h4 className="font-bold text-base text-[#0f2942]">
            Ozon Troposfer (O₃ Polutan)
          </h4>
          <p className="text-xs sm:text-sm text-[#1e293b] leading-relaxed">
            Terbentuk di dekat permukaan akibat reaksi polutan kendaraan dan
            industri. Bersifat iritan bagi saluran pernapasan serta merusak
            jaringan tanaman.
          </p>
        </article>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 text-xs sm:text-sm">
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
          <p className="font-bold text-[#d97706]">Peran CFC / Freon</p>
          <p className="mt-1 text-[#1e293b] leading-relaxed">
            Senyawa CFC (pendingin lama) sekaligus menguraikan ozon stratosfer
            dan berperan sebagai gas rumah kaca kuat yang menahan inframerah.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5">
          <p className="font-bold text-[#0f2942]">Aerosol Vulkanik (Pinatubo 1991)</p>
          <p className="mt-1 text-[#1e293b] leading-relaxed">
            Partikel sulfat dari letusan gunung api besar memantulkan sinar
            matahari ke luar angkasa sehingga memberi efek pendinginan sementara
            (<em>global cooling</em>).
          </p>
        </div>
      </div>
    </div>
  );
}

export default function IklimWidgets({ diagramId }: { diagramId: string }) {
  switch (diagramId) {
    case "data-iklim-indonesia":
      return <DataIklimIndonesia />;
    case "diagram-radiasi-irk":
      return <DiagramRadiasiIrk />;
    case "albedo-balance-bar":
      return <AlbedoBalanceBar />;
    case "ozon-perbandingan":
      return <OzonPerbandingan />;
    default:
      return null;
  }
}

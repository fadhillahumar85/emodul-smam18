"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumberID, formatPercentID } from "@/lib/format";
import {
  buildChapterKey,
  readStorageJson,
  writeStorageJson,
} from "@/lib/safeStorage";
import type { LabConfig } from "@/types/emodul";

interface EnergySuiteLabProps {
  labConfig: LabConfig;
  subjectSlug?: string;
  grade?: string;
  chapterId?: string;
}

type EnergyLabTab = "kincir" | "bounce";

interface EnergyLogRow {
  id: number;
  label: string;
  massKg: number;
  heightM: number;
  friction: boolean;
  epJ: number;
  ekJ: number;
  lossJ: number;
  emTotalJ: number;
}

const COIN_PHYPHOX_DATA = [
  { height: "1 m", p1: "14,0%", p2: "14,4%", p3: "14,6%", avg: "14,3%" },
  { height: "2 m", p1: "16,2%", p2: "15,6%", p3: "14,3%", avg: "15,4%" },
];

/* ==================== TAB A: KINCIR AIR (EP / EK / EM) ==================== */
function WaterwheelEnergySim({ storageKey }: { storageKey: string }) {
  const [massKg, setMassKg] = useState(2);
  const [heightM, setHeightM] = useState(1.5);
  const [friction, setFriction] = useState(false);
  const [logs, setLogs] = useState<EnergyLogRow[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = readStorageJson<EnergyLogRow[]>(storageKey, []);
    setLogs(Array.isArray(saved) ? saved : []);
  }, [storageKey]);

  // v_A = 2√15 m/s => EM_ideal = ½ * m * 60 = 30 * m
  const emIdeal = 30 * massKg;
  const lossFraction = friction ? (heightM / 3) * 0.3 : 0; // 0% A, 15% B, 30% C
  const lossJ = Number((emIdeal * lossFraction).toFixed(2));
  const emAvailable = Math.max(0, emIdeal - lossJ);
  const epRaw = massKg * 10 * heightM;
  const epJ = Number(Math.min(epRaw, emAvailable).toFixed(2));
  const ekJ = Number(Math.max(0, emAvailable - epJ).toFixed(2));

  const pointLabel =
    heightM === 0
      ? "Titik A"
      : heightM === 1.5
        ? "Titik B"
        : heightM === 3
          ? "Titik C"
          : `y = ${formatNumberID(heightM, { minDecimals: 1, maxDecimals: 1 })} m`;

  // Koordinat SVG Kincir Air
  const cx = 128;
  const cy = 112;
  const r = 68;
  const theta = Math.PI / 2 - (heightM / 3) * Math.PI;
  const tubeX = cx + r * Math.cos(theta);
  const tubeY = cy + r * Math.sin(theta);

  // Koordinat Diagram Batang SVG
  const barMax = emIdeal;
  const chartBottom = 172;
  const chartMaxH = 128;
  const bars = friction
    ? [
        { label: "EP", value: epJ, color: "#047857" },
        { label: "EK", value: ekJ, color: "#0e7490" },
        { label: "Hilang", value: lossJ, color: "#d97706" },
        { label: "EM Total", value: emIdeal, color: "#0f2942" },
      ]
    : [
        { label: "EP", value: epJ, color: "#047857" },
        { label: "EK", value: ekJ, color: "#0e7490" },
        { label: "EM Total", value: emIdeal, color: "#0f2942" },
      ];

  function handleLog() {
    const row: EnergyLogRow = {
      id: Date.now() + logs.length,
      label: pointLabel,
      massKg,
      heightM,
      friction,
      epJ,
      ekJ,
      lossJ,
      emTotalJ: emIdeal,
    };
    const next = [...logs, row];
    setLogs(next);
    writeStorageJson(storageKey, next);
  }

  function handleClear() {
    setLogs([]);
    writeStorageJson(storageKey, []);
  }

  async function handleCopyTsv() {
    const header = [
      "No",
      "Posisi",
      "m (kg)",
      "y (m)",
      "Mode",
      "EP (J)",
      "EK (J)",
      "Energi Hilang (J)",
      "EM Total (J)",
    ].join("\t");
    const body = logs.map((row, idx) =>
      [
        idx + 1,
        row.label,
        row.massKg,
        formatNumberID(row.heightM, { minDecimals: 1, maxDecimals: 1 }),
        row.friction ? "Gesekan Aktif" : "Ideal",
        formatNumberID(row.epJ, { maxDecimals: 1 }),
        formatNumberID(row.ekJ, { maxDecimals: 1 }),
        formatNumberID(row.lossJ, { maxDecimals: 1 }),
        formatNumberID(row.emTotalJ, { maxDecimals: 1 }),
      ].join("\t")
    );
    try {
      await navigator.clipboard.writeText([header, ...body].join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Kontrol Atas */}
      <div className="grid gap-4 lg:grid-cols-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
        {/* Preset Titik A/B/C + Slider y */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="wheel-height" className="text-xs font-bold text-[#0f2942]">
              Ketinggian (y):{" "}
              <span className="font-mono text-[#0e7490]">
                {formatNumberID(heightM, { minDecimals: 1, maxDecimals: 1 })} m
              </span>
            </label>
            <div className="flex gap-1">
              {[
                { label: "A", val: 0 },
                { label: "B", val: 1.5 },
                { label: "C", val: 3 },
              ].map((pt) => (
                <button
                  key={pt.label}
                  type="button"
                  onClick={() => setHeightM(pt.val)}
                  className={`w-7 h-7 rounded-lg text-xs font-extrabold border transition-colors ${
                    heightM === pt.val
                      ? "bg-[#0e7490] border-[#0e7490] text-white"
                      : "bg-white border-slate-300 text-[#0f2942] hover:border-[#0e7490]"
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </div>
          <input
            id="wheel-height"
            type="range"
            min={0}
            max={3}
            step={0.5}
            value={heightM}
            onChange={(e) => setHeightM(Number(e.target.value))}
            className="w-full accent-[#0e7490] cursor-pointer"
          />
        </div>

        {/* Slider Massa m */}
        <div className="space-y-2">
          <label htmlFor="wheel-mass" className="block text-xs font-bold text-[#0f2942]">
            Massa Tabung Air (m):{" "}
            <span className="font-mono text-[#0e7490]">{massKg} kg</span>
          </label>
          <input
            id="wheel-mass"
            type="range"
            min={1}
            max={5}
            step={1}
            value={massKg}
            onChange={(e) => setMassKg(Number(e.target.value))}
            className="w-full accent-[#0e7490] cursor-pointer"
          />
          <p className="text-[11px] text-[#64748b]">
            v_A = 2√15 m/s · g = 10 m/s² · EM awal = {emIdeal} J
          </p>
        </div>

        {/* Mode Gesekan */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#0f2942]">Mode Sistem</p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setFriction(false)}
              className={`px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors ${
                !friction
                  ? "bg-[#047857] border-[#047857] text-white"
                  : "bg-white border-slate-300 text-[#1e293b] hover:border-[#047857]"
              }`}
            >
              Ideal (Tanpa Gesekan)
            </button>
            <button
              type="button"
              onClick={() => setFriction(true)}
              className={`px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors ${
                friction
                  ? "bg-[#d97706] border-[#d97706] text-white"
                  : "bg-white border-slate-300 text-[#1e293b] hover:border-[#d97706]"
              }`}
            >
              Gesekan Aktif
            </button>
          </div>
          <p className="text-[11px] text-[#64748b]">
            {friction
              ? "Energi hilang: 0% (A), 15% (B), 30% (C)."
              : "EM konstan: EP + EK = EM total."}
          </p>
        </div>
      </div>

      {/* Visual SVG Kincir Air & Diagram Batang Real-time */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Kincir Air */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748b] mb-2">
            Skema Kincir Air Bambu (Aktivitas 6.3A)
          </p>
          <svg
            viewBox="0 0 280 220"
            className="w-full h-auto max-h-[260px] select-none"
            role="img"
            aria-label="Simulator kincir air bambu dengan titik A, B, dan C"
          >
            {/* Sungai */}
            <rect x="10" y="182" width="260" height="28" rx="4" fill="#0e7490" fillOpacity="0.18" />
            <path
              d="M20 196 H90 M105 196 H175 M190 196 H258"
              stroke="#0e7490"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="10 6"
            />
            <polygon points="262,196 254,191 254,201" fill="#0e7490" />

            {/* Penyangga */}
            <path d="M98 184 L128 112 L158 184" fill="none" stroke="#475569" strokeWidth="4" strokeLinejoin="round" />

            {/* Lingkaran & jari-jari bambu */}
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#b45309" strokeWidth="6" />
            <circle cx={cx} cy={cy} r={r - 12} fill="none" stroke="#d97706" strokeWidth="2" strokeDasharray="6 4" />
            {Array.from({ length: 8 }, (_, i) => {
              const ang = (i * Math.PI) / 4;
              return (
                <line
                  key={`spoke-${i}`}
                  x1={cx}
                  y1={cy}
                  x2={cx + r * Math.cos(ang)}
                  y2={cy + r * Math.sin(ang)}
                  stroke="#92400e"
                  strokeWidth="2.2"
                />
              );
            })}
            <circle cx={cx} cy={cy} r={8} fill="#0f2942" />

            {/* Garis ketinggian referensi */}
            <line x1="210" y1="180" x2="255" y2="180" stroke="#94a3b8" strokeDasharray="3 3" />
            <line x1="210" y1="112" x2="255" y2="112" stroke="#94a3b8" strokeDasharray="3 3" />
            <line x1="210" y1="44" x2="255" y2="44" stroke="#94a3b8" strokeDasharray="3 3" />

            {/* Tombol titik A, B, C di SVG */}
            {[
              { lbl: "A (0 m)", y: 180, val: 0, px: 128, py: 180 },
              { lbl: "B (1,5 m)", y: 112, val: 1.5, px: 196, py: 112 },
              { lbl: "C (3,0 m)", y: 44, val: 3, px: 128, py: 44 },
            ].map((pt) => {
              const isSelected = heightM === pt.val;
              return (
                <g
                  key={pt.lbl}
                  onClick={() => setHeightM(pt.val)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.px}
                    cy={pt.py}
                    r={isSelected ? 7 : 5}
                    fill={isSelected ? "#0e7490" : "#ffffff"}
                    stroke="#0f2942"
                    strokeWidth="2"
                  />
                  <text
                    x="220"
                    y={pt.y + 4}
                    fontSize="10.5"
                    fontWeight={isSelected ? "800" : "600"}
                    fill={isSelected ? "#0e7490" : "#475569"}
                  >
                    {pt.lbl}
                  </text>
                </g>
              );
            })}

            {/* Tabung Bambu Bergerak */}
            <g transform={`translate(${tubeX}, ${tubeY})`}>
              <rect
                x="-12"
                y="-8"
                width="24"
                height="16"
                rx="4"
                fill="#047857"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <circle cx="0" cy="0" r="3" fill="#fef08a" />
            </g>
          </svg>
        </div>

        {/* Diagram Batang Energi */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
              Diagram Batang Energi ({pointLabel})
            </p>
            <span className="text-[11px] font-mono font-bold text-[#0f2942]">
              Skala 0–{barMax} J
            </span>
          </div>

          <svg
            viewBox="0 0 320 212"
            className="w-full h-auto max-h-[260px] select-none"
            role="img"
            aria-label="Diagram batang EP, EK, dan EM"
          >
            {/* Garis grid horizontal */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const y = chartBottom - frac * chartMaxH;
              const val = Math.round(frac * barMax);
              return (
                <g key={frac}>
                  <line
                    x1="44"
                    y1={y}
                    x2="306"
                    y2={y}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                  />
                  <text
                    x="38"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="9.5"
                    fill="#64748b"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Sumbu dasar */}
            <line
              x1="44"
              y1={chartBottom}
              x2="306"
              y2={chartBottom}
              stroke="#0f2942"
              strokeWidth="1.5"
            />

            {/* Batang */}
            {bars.map((b, i) => {
              const slotW = 250 / bars.length;
              const barW = Math.min(44, slotW - 14);
              const x = 50 + i * slotW + (slotW - barW) / 2;
              const h = barMax > 0 ? (b.value / barMax) * chartMaxH : 0;
              const y = chartBottom - h;
              return (
                <g key={b.label}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx="5"
                    fill={b.color}
                  />
                  <text
                    x={x + barW / 2}
                    y={Math.max(18, y - 6)}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="800"
                    fill={b.color}
                  >
                    {formatNumberID(b.value, { maxDecimals: 1 })} J
                  </text>
                  <text
                    x={x + barW / 2}
                    y={chartBottom + 16}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="#0f2942"
                  >
                    {b.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Ringkasan Angka */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
          <p className="text-[11px] font-bold text-[#047857]">EP (Potensial)</p>
          <p className="font-mono font-extrabold text-lg text-[#0f2942]">
            {formatNumberID(epJ, { maxDecimals: 1 })} J
          </p>
        </div>
        <div className="rounded-xl bg-cyan-50 border border-cyan-200 p-3">
          <p className="text-[11px] font-bold text-[#0e7490]">EK (Kinetik)</p>
          <p className="font-mono font-extrabold text-lg text-[#0f2942]">
            {formatNumberID(ekJ, { maxDecimals: 1 })} J
          </p>
        </div>
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
          <p className="text-[11px] font-bold text-[#d97706]">Energi Hilang</p>
          <p className="font-mono font-extrabold text-lg text-[#0f2942]">
            {formatNumberID(lossJ, { maxDecimals: 1 })} J
          </p>
        </div>
        <div className="rounded-xl bg-slate-100 border border-slate-300 p-3">
          <p className="text-[11px] font-bold text-[#0f2942]">EM Total</p>
          <p className="font-mono font-extrabold text-lg text-[#0f2942]">
            {formatNumberID(emIdeal, { maxDecimals: 1 })} J
          </p>
        </div>
      </div>

      {/* Tombol Catat & Tabel */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleLog}
          className="px-4 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-xs sm:text-sm font-bold transition-colors"
        >
          + Catat Data
        </button>
        <button
          type="button"
          onClick={handleCopyTsv}
          disabled={!logs.length}
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-[#0f2942] disabled:opacity-40 text-[#0f2942] text-xs sm:text-sm font-semibold transition-colors"
        >
          {copied ? "Tabel TSV Disalin!" : "Salin Tabel (TSV)"}
        </button>
        <button
          type="button"
          onClick={handleClear}
          disabled={!logs.length}
          className="px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 disabled:opacity-40 text-[#dc2626] text-xs sm:text-sm font-semibold transition-colors"
        >
          Hapus Data
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[540px]">
          <thead>
            <tr className="bg-[#f8fafc] border-b border-slate-200 text-[#0f2942]">
              <th className="py-2.5 px-3 font-bold">No</th>
              <th className="py-2.5 px-3 font-bold">Posisi</th>
              <th className="py-2.5 px-3 font-bold">m (kg)</th>
              <th className="py-2.5 px-3 font-bold">y (m)</th>
              <th className="py-2.5 px-3 font-bold">Mode</th>
              <th className="py-2.5 px-3 font-bold">EP (J)</th>
              <th className="py-2.5 px-3 font-bold">EK (J)</th>
              <th className="py-2.5 px-3 font-bold">Hilang (J)</th>
              <th className="py-2.5 px-3 font-bold">EM (J)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-5 px-3 text-center font-sans text-[#64748b]">
                  Belum ada data. Pilih titik A/B/C lalu klik{" "}
                  <strong>+ Catat Data</strong>.
                </td>
              </tr>
            ) : (
              logs.map((row, i) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="py-2 px-3">{i + 1}</td>
                  <td className="py-2 px-3 font-sans font-semibold text-[#0f2942]">
                    {row.label}
                  </td>
                  <td className="py-2 px-3">{row.massKg}</td>
                  <td className="py-2 px-3">
                    {formatNumberID(row.heightM, { minDecimals: 1, maxDecimals: 1 })}
                  </td>
                  <td className="py-2 px-3 font-sans text-xs">
                    {row.friction ? "Gesekan" : "Ideal"}
                  </td>
                  <td className="py-2 px-3 text-[#047857] font-bold">
                    {formatNumberID(row.epJ, { maxDecimals: 1 })}
                  </td>
                  <td className="py-2 px-3 text-[#0e7490] font-bold">
                    {formatNumberID(row.ekJ, { maxDecimals: 1 })}
                  </td>
                  <td className="py-2 px-3 text-[#d97706]">
                    {formatNumberID(row.lossJ, { maxDecimals: 1 })}
                  </td>
                  <td className="py-2 px-3 font-bold">
                    {formatNumberID(row.emTotalJ, { maxDecimals: 1 })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== TAB B: PANTULAN & EFISIENSI ==================== */
function BounceEfficiencySim() {
  const [h1, setH1] = useState(2);
  const [eff, setEff] = useState(75);
  const [ballHeight, setBallHeight] = useState(2);
  const [animating, setAnimating] = useState(false);
  const rafRef = useRef<number | null>(null);

  const h2 = Number(((eff / 100) * h1).toFixed(2));
  const lossPct = 100 - eff;

  useEffect(() => {
    setBallHeight(h1);
  }, [h1]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function runDrop() {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setAnimating(true);
    const start = performance.now();
    const dropDur = 650;
    const bounceUpDur = 520;
    const bounceDownDur = 520;
    const total = dropDur + bounceUpDur + bounceDownDur;

    function tick(now: number) {
      const elapsed = now - start;
      if (elapsed < dropDur) {
        const t = elapsed / dropDur;
        setBallHeight(h1 * (1 - t * t));
      } else if (elapsed < dropDur + bounceUpDur) {
        const t = (elapsed - dropDur) / bounceUpDur;
        const ease = 1 - (1 - t) * (1 - t);
        setBallHeight(h2 * ease);
      } else if (elapsed < total) {
        const t = (elapsed - dropDur - bounceUpDur) / bounceDownDur;
        setBallHeight(h2 * (1 - t * t));
      } else {
        setBallHeight(h2);
        setAnimating(false);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
  }

  // Mapping 0..4 m to SVG y (170 floor -> 24 top)
  const floorY = 172;
  const maxPx = 144;
  const toY = (m: number) => floorY - (Math.min(4, Math.max(0, m)) / 4) * maxPx;
  const yH1 = toY(h1);
  const yH2 = toY(h2);
  const yBall = toY(ballHeight);

  return (
    <div className="space-y-5">
      {/* Preset Cepat */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "Koin Rp100 (h=1 m, 14%)", h: 1, e: 14 },
          { label: "Koin Rp100 (h=2 m, 15%)", h: 2, e: 15 },
          { label: "Bola Basket (75%)", h: 2, e: 75 },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setH1(p.h);
              setEff(p.e);
              setBallHeight(p.h);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              h1 === p.h && eff === p.e
                ? "bg-[#0f2942] border-[#0f2942] text-white"
                : "bg-white border-slate-300 text-[#1e293b] hover:border-[#0e7490]"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Kontrol Slider */}
      <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
        <div className="space-y-2">
          <label htmlFor="bounce-h1" className="block text-xs font-bold text-[#0f2942]">
            Ketinggian Awal (h₁):{" "}
            <span className="font-mono text-[#0e7490]">
              {formatNumberID(h1, { minDecimals: 1, maxDecimals: 1 })} m
            </span>
          </label>
          <input
            id="bounce-h1"
            type="range"
            min={1}
            max={4}
            step={0.5}
            value={h1}
            onChange={(e) => setH1(Number(e.target.value))}
            className="w-full accent-[#0e7490] cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="bounce-eff" className="block text-xs font-bold text-[#0f2942]">
            Efisiensi Pantulan (η):{" "}
            <span className="font-mono text-[#047857]">{eff}%</span>
          </label>
          <input
            id="bounce-eff"
            type="range"
            min={10}
            max={90}
            step={5}
            value={eff}
            onChange={(e) => setEff(Number(e.target.value))}
            className="w-full accent-[#047857] cursor-pointer"
          />
        </div>
      </div>

      {/* SVG Lintasan + Output */}
      <div className="grid gap-4 md:grid-cols-2 items-center">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <svg
            viewBox="0 0 320 200"
            className="w-full h-auto max-h-[240px] select-none"
            role="img"
            aria-label="Simulasi lintasan pantulan bola"
          >
            {/* Lantai */}
            <rect x="20" y={floorY} width="280" height="10" rx="3" fill="#0f2942" />

            {/* Garis skala meter */}
            {[0, 1, 2, 3, 4].map((m) => {
              const y = toY(m);
              return (
                <g key={m}>
                  <line x1="56" y1={y} x2="290" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                  <text x="48" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                    {m} m
                  </text>
                </g>
              );
            })}

            {/* Lintasan jatuh & pantul */}
            <path
              d={`M110 ${yH1} L160 ${floorY} Q195 ${yH2 - 20} 230 ${yH2}`}
              fill="none"
              stroke="#0e7490"
              strokeWidth="2"
              strokeDasharray="5 4"
            />

            {/* Penanda h1 dan h2 */}
            <circle cx="110" cy={yH1} r="4" fill="#0f2942" />
            <text x="110" y={Math.max(14, yH1 - 8)} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f2942">
              h₁ = {formatNumberID(h1, { minDecimals: 1, maxDecimals: 1 })} m
            </text>

            <circle cx="230" cy={yH2} r="4" fill="#047857" />
            <text x="230" y={Math.max(14, yH2 - 8)} textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
              h₂ = {formatNumberID(h2, { minDecimals: 2, maxDecimals: 2 })} m
            </text>

            {/* Bola animasi */}
            <circle
              cx={animating ? 160 : 110}
              cy={yBall - 9}
              r="11"
              fill="#d97706"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </svg>

          <button
            type="button"
            onClick={runDrop}
            disabled={animating}
            className="mt-3 w-full px-4 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] disabled:opacity-60 text-white text-xs sm:text-sm font-bold transition-colors"
          >
            {animating ? "Sedang Memantul..." : "Jatuhkan Bola"}
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
              <p className="text-xs font-bold text-[#047857]">Energi Berguna (η)</p>
              <p className="font-mono text-2xl font-extrabold text-[#047857] mt-1">
                {formatPercentID(eff, 0)}
              </p>
              <p className="text-xs text-[#64748b] mt-1">
                Tinggi pantulan h₂ = {formatNumberID(h2, { minDecimals: 2, maxDecimals: 2 })} m
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <p className="text-xs font-bold text-[#d97706]">Energi Hilang</p>
              <p className="font-mono text-2xl font-extrabold text-[#d97706] mt-1">
                {formatPercentID(lossPct, 0)}
              </p>
              <p className="text-xs text-[#64748b] mt-1">
                Berubah ke bunyi &amp; panas
              </p>
            </div>
          </div>

          {/* Bar Perbandingan */}
          <div className="space-y-1.5">
            <div className="flex h-4 rounded-full overflow-hidden border border-slate-200">
              <div className="bg-[#047857]" style={{ width: `${eff}%` }} />
              <div className="bg-[#d97706]" style={{ width: `${lossPct}%` }} />
            </div>
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-[#047857]">Berguna {eff}%</span>
              <span className="text-[#d97706]">Bunyi &amp; Panas {lossPct}%</span>
            </div>
          </div>

          {/* Tabel Adaptasi Aktivitas 6.3B */}
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <p className="px-3 py-2 bg-[#f8fafc] border-b border-slate-200 text-xs font-bold text-[#0f2942]">
              Data Adaptasi Koin Rp100 Phyphox (Aktivitas 6.3B)
            </p>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[#64748b]">
                  <th className="py-1.5 px-3 font-semibold">h₁</th>
                  <th className="py-1.5 px-2 font-semibold">Uji 1</th>
                  <th className="py-1.5 px-2 font-semibold">Uji 2</th>
                  <th className="py-1.5 px-2 font-semibold">Uji 3</th>
                  <th className="py-1.5 px-3 font-semibold text-[#047857]">Rata-rata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono bg-white">
                {COIN_PHYPHOX_DATA.map((row) => (
                  <tr key={row.height}>
                    <td className="py-1.5 px-3 font-sans font-bold text-[#0f2942]">{row.height}</td>
                    <td className="py-1.5 px-2">{row.p1}</td>
                    <td className="py-1.5 px-2">{row.p2}</td>
                    <td className="py-1.5 px-2">{row.p3}</td>
                    <td className="py-1.5 px-3 font-bold text-[#047857]">{row.avg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== WRAPPER UTAMA ==================== */
export default function EnergySuiteLab({
  labConfig,
  subjectSlug = "fisika",
  grade = "kelas-10",
  chapterId = "energi-terbarukan",
}: EnergySuiteLabProps) {
  const [tab, setTab] = useState<EnergyLabTab>("kincir");
  const kincirStorageKey = buildChapterKey(
    subjectSlug,
    grade,
    chapterId,
    "kincir-lab"
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel">
      <div className="bg-[#0f2942] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-emerald-200 font-semibold">
            Virtual Lab SVG Interaktif · Bab 2
          </p>
          <h2 className="text-base sm:text-lg font-bold mt-0.5">
            {labConfig.title}
          </h2>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#047857] text-white">
          Aktif · Siap Pakai
        </span>
      </div>

      <div className="p-4 sm:p-5 space-y-5">
        {labConfig.instructions?.length ? (
          <ul className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4 space-y-1.5 text-xs sm:text-sm text-[#1e293b]">
            {labConfig.instructions.map((ins) => (
              <li key={ins} className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#047857] shrink-0" />
                <span className="leading-relaxed">{ins}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div
          role="tablist"
          aria-label="Pilih mode laboratorium energi"
          className="no-print flex gap-1.5 overflow-x-auto no-scrollbar pb-1"
        >
          {[
            { id: "kincir" as EnergyLabTab, label: "A. Kekekalan Energi Kincir Air" },
            { id: "bounce" as EnergyLabTab, label: "B. Pantulan Bola & Efisiensi (η)" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`shrink-0 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap ${
                tab === item.id
                  ? "bg-[#0f2942] border-[#0f2942] text-white shadow-xs"
                  : "bg-white border-slate-200 text-[#1e293b] hover:border-[#047857]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div>
          {tab === "kincir" ? (
            <WaterwheelEnergySim storageKey={kincirStorageKey} />
          ) : (
            <BounceEfficiencySim />
          )}
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs sm:text-sm text-[#1e293b]">
          <strong className="text-[#d97706]">Nilai Antikorupsi &amp; Kejujuran Data:</strong>{" "}
          Laporkan persentase energi berguna maupun energi hilang apa adanya tanpa
          mengubah hasil pengamatan.
        </div>

        {labConfig.analysisQuestions?.length ? (
          <section className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4 space-y-3">
            <h3 className="text-sm sm:text-base font-bold text-[#0f2942]">
              Pertanyaan Penemuan Konsep
            </h3>
            <ol className="space-y-2.5 text-xs sm:text-sm text-[#1e293b] list-decimal list-inside">
              {labConfig.analysisQuestions.map((item) => (
                <li key={item.q} className="leading-relaxed">
                  <span className="font-medium">{item.q}</span>
                  {item.hint ? (
                    <span className="block ml-4 mt-0.5 text-xs text-[#64748b]">
                      Petunjuk: {item.hint}
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </div>
    </div>
  );
}

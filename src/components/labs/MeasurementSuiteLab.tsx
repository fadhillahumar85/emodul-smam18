"use client";

import { useEffect, useMemo, useState } from "react";
import { formatNumberID, formatPercentID } from "@/lib/format";
import {
  buildChapterKey,
  readStorageJson,
  writeStorageJson,
} from "@/lib/safeStorage";
import type { LabConfig } from "@/types/emodul";

interface MeasurementSuiteLabProps {
  labConfig: LabConfig;
  subjectSlug?: string;
  grade?: string;
  chapterId?: string;
}

type LabTab = "caliper" | "micrometer" | "density";
type BoltKey = "baja" | "kuningan" | "aluminium";

interface BoltSample {
  key: BoltKey;
  label: string;
  refDensity: number;
  baseMass: number;
  baseVol: number;
  color: string;
  stroke: string;
  note: string;
}

interface DensityRow {
  id: number;
  massG: number;
  v0: number;
  vt: number;
  volCm3: number;
  rhoGCm3: number;
}

const BOLT_SAMPLES: BoltSample[] = [
  {
    key: "baja",
    label: "Baut Baja Hitam",
    refDensity: 7.85,
    baseMass: 78.5,
    baseVol: 10.0,
    color: "#334155",
    stroke: "#0f172a",
    note: "Kuat tarik tinggi, umum dipakai pada rangka & roda kendaraan.",
  },
  {
    key: "kuningan",
    label: "Baut Kuningan",
    refDensity: 8.4,
    baseMass: 79.8,
    baseVol: 9.5,
    color: "#d97706",
    stroke: "#92400e",
    note: "Tahan korosi, lebih lunak dari baja struktural.",
  },
  {
    key: "aluminium",
    label: "Baut Aluminium",
    refDensity: 2.7,
    baseMass: 32.4,
    baseVol: 12.0,
    color: "#cbd5e1",
    stroke: "#475569",
    note: "Sangat ringan, cocok untuk komponen beban rendah.",
  },
];

function parseDecimalInput(raw: string): number {
  const cleaned = raw.trim().replace(",", ".");
  if (!cleaned) return Number.NaN;
  return Number(cleaned);
}

/* ==================== TAB A: JANGKA SORONG ==================== */
function VernierCaliperSim() {
  const [valH, setValH] = useState(237); // 2,37 cm (integer hundredths: 0..500)
  const [mode, setMode] = useState<"explore" | "quiz">("explore");
  const [guess, setGuess] = useState("");
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const ORIGIN_X = 64;
  const PX_PER_MM = 11; // 1 cm = 110 px
  const posMm = valH / 10; // 0.0 .. 50.0 mm
  const suMm = Math.floor(valH / 10); // integer mm before vernier 0
  const sn = valH % 10; // 0 .. 9 coinciding vernier line
  const valueCm = valH / 100;
  const vernierZeroX = ORIGIN_X + posMm * PX_PER_MM;

  const showAnswer = mode === "explore" || Boolean(feedback);

  function nudge(delta: number) {
    setValH((prev) => Math.min(500, Math.max(0, prev + delta)));
    if (mode === "quiz") setFeedback(null);
  }

  function newQuestion() {
    const next = Math.floor(Math.random() * 481) + 15; // 0,15 .. 4,95 cm
    setValH(next);
    setGuess("");
    setFeedback(null);
  }

  function handleCheck() {
    const parsed = parseDecimalInput(guess);
    if (!Number.isFinite(parsed)) {
      setFeedback({
        ok: false,
        message: "Masukkan angka desimal dalam cm, contoh: 2,37",
      });
      return;
    }
    const diff = Math.abs(parsed - valueCm);
    if (diff < 0.005) {
      setFeedback({
        ok: true,
        message: `Tepat! Hasil baca = ${formatNumberID(valueCm, {
          minDecimals: 2,
          maxDecimals: 2,
        })} cm (SU ${formatNumberID(suMm / 10, {
          minDecimals: 1,
          maxDecimals: 1,
        })} cm + SN ${sn} × 0,01 cm).`,
      });
    } else {
      setFeedback({
        ok: false,
        message: `Belum tepat. Jawabanmu ${formatNumberID(parsed, {
          minDecimals: 2,
          maxDecimals: 2,
        })} cm, bacaan tepat adalah ${formatNumberID(valueCm, {
          minDecimals: 2,
          maxDecimals: 2,
        })} cm (SU ${formatNumberID(suMm / 10, {
          minDecimals: 1,
          maxDecimals: 1,
        })} cm, garis nonius ke-${sn} berimpit).`,
      });
    }
  }

  // Kaca pembesar: rentang [posMm - 1.5, posMm + 11.5] mm
  const loupeStartMm = Math.max(-0.5, posMm - 1.4);
  const loupeEndMm = Math.min(60.5, posMm + 11.2);
  const loupeX = ORIGIN_X + loupeStartMm * PX_PER_MM;
  const loupeW = Math.max(80, (loupeEndMm - loupeStartMm) * PX_PER_MM);

  return (
    <div className="space-y-4">
      {/* Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => {
              setMode("explore");
              setFeedback(null);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              mode === "explore"
                ? "bg-[#0e7490] text-white shadow-xs"
                : "text-[#1e293b] hover:text-[#0f2942]"
            }`}
          >
            Mode Eksplorasi
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("quiz");
              newQuestion();
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              mode === "quiz"
                ? "bg-[#d97706] text-white shadow-xs"
                : "text-[#1e293b] hover:text-[#0f2942]"
            }`}
          >
            Tebak Bacaan
          </button>
        </div>

        <span className="text-xs font-semibold text-[#0e7490] bg-cyan-50 border border-cyan-200 px-2.5 py-1 rounded-full">
          10 skala nonius · NST = 0,01 cm (0,1 mm)
        </span>
      </div>

      {/* SVG Jangka Sorong Utama */}
      <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3 sm:p-4 overflow-x-auto">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-2">
          Tampilan Jangka Sorong (Skala Utama cm / mm)
        </p>
        <svg
          viewBox="0 0 760 190"
          className="w-full min-w-[540px] h-auto select-none"
          role="img"
          aria-label="Simulator Jangka Sorong SVG"
        >
          {/* Benda ukur */}
          <rect
            x={ORIGIN_X}
            y={122}
            width={Math.max(0, posMm * PX_PER_MM)}
            height={36}
            rx={2}
            fill="#d97706"
            fillOpacity={0.25}
            stroke="#d97706"
            strokeWidth={1.5}
          />
          {posMm >= 5 ? (
            <text
              x={ORIGIN_X + (posMm * PX_PER_MM) / 2}
              y={144}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#92400e"
            >
              Benda
            </text>
          ) : null}

          {/* Rahang tetap kiri */}
          <path
            d={`M${ORIGIN_X - 24} 38 H${ORIGIN_X} V172 L${ORIGIN_X - 18} 152 V98 H${ORIGIN_X - 24} Z`}
            fill="#0f2942"
          />

          {/* Batang Skala Utama */}
          <rect
            x={ORIGIN_X}
            y={38}
            width={668}
            height={52}
            rx={3}
            fill="#e2e8f0"
            stroke="#0f2942"
            strokeWidth={1.8}
          />

          {/* Ticks Skala Utama (0..60 mm) */}
          {Array.from({ length: 61 }, (_, mm) => {
            const x = ORIGIN_X + mm * PX_PER_MM;
            const isCm = mm % 10 === 0;
            const isHalf = mm % 5 === 0 && !isCm;
            const h = isCm ? 24 : isHalf ? 17 : 11;
            return (
              <g key={`su-${mm}`}>
                <line
                  x1={x}
                  y1={90}
                  x2={x}
                  y2={90 - h}
                  stroke="#0f2942"
                  strokeWidth={isCm ? 1.8 : isHalf ? 1.3 : 0.9}
                />
                {isCm ? (
                  <text
                    x={x}
                    y={58}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="800"
                    fill="#0f2942"
                  >
                    {mm / 10}
                  </text>
                ) : null}
              </g>
            );
          })}
          <text x={718} y={56} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#475569">
            cm
          </text>

          {/* Rahang geser + Skala Nonius (10 skala = 9 mm) */}
          <g>
            <path
              d={`M${vernierZeroX} 90 H${vernierZeroX + 114} V130 H${vernierZeroX + 20} V152 L${vernierZeroX} 172 Z`}
              fill="#0e7490"
              fillOpacity={0.94}
              stroke="#0f2942"
              strokeWidth={1.5}
            />
            {Array.from({ length: 11 }, (_, i) => {
              const x = vernierZeroX + i * 0.9 * PX_PER_MM;
              const isMatch = showAnswer && i === sn;
              return (
                <g key={`vn-${i}`}>
                  <line
                    x1={x}
                    y1={90}
                    x2={x}
                    y2={isMatch ? 114 : 106}
                    stroke={isMatch ? "#fbbf24" : "#ffffff"}
                    strokeWidth={isMatch ? 2.4 : i % 5 === 0 ? 1.6 : 1.1}
                  />
                  {i === 0 || i === 5 || i === 10 || isMatch ? (
                    <text
                      x={x}
                      y={124}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={isMatch ? "#fde68a" : "#e0f2fe"}
                    >
                      {i}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Kaca Pembesar (Zoom Loupe SVG) */}
        <div className="mt-3 rounded-xl border-2 border-[#0e7490] bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0e7490]">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              Kaca Pembesar Area Nonius (0–10)
            </span>
            <span className="text-[11px] text-[#64748b]">
              {showAnswer
                ? `Garis nonius ke-${sn} berimpit tepat (hijau)`
                : "Cari garis nonius 0–10 yang paling lurus dengan skala utama"}
            </span>
          </div>

          <svg
            viewBox={`${loupeX} 62 ${loupeW} 68`}
            className="w-full h-24 sm:h-28 select-none bg-[#f8fafc] rounded-lg border border-slate-200"
            preserveAspectRatio="xMidYMid meet"
            aria-label="Kaca pembesar skala nonius jangka sorong"
          >
            {/* Latar skala utama */}
            <rect x={ORIGIN_X} y={62} width={668} height={28} fill="#e2e8f0" />
            {Array.from({ length: 61 }, (_, mm) => {
              const x = ORIGIN_X + mm * PX_PER_MM;
              const isCm = mm % 10 === 0;
              const isHalf = mm % 5 === 0 && !isCm;
              const isMatchLine = showAnswer && mm === suMm + sn;
              return (
                <g key={`lsu-${mm}`}>
                  <line
                    x1={x}
                    y1={90}
                    x2={x}
                    y2={isCm ? 68 : isHalf ? 73 : 78}
                    stroke={isMatchLine ? "#047857" : "#0f2942"}
                    strokeWidth={isMatchLine ? 1.8 : isCm ? 1.2 : 0.7}
                  />
                  {isCm ? (
                    <text
                      x={x}
                      y={67}
                      textAnchor="middle"
                      fontSize="4.8"
                      fontWeight="800"
                      fill="#0f2942"
                    >
                      {mm / 10}
                    </text>
                  ) : null}
                </g>
              );
            })}

            {/* Garis pemisah */}
            <line x1={loupeX} y1={90} x2={loupeX + loupeW} y2={90} stroke="#0f2942" strokeWidth={0.8} />

            {/* Skala Nonius diperbesar */}
            <rect
              x={vernierZeroX - 4}
              y={90}
              width={114}
              height={40}
              fill="#0e7490"
              fillOpacity={0.1}
            />
            {Array.from({ length: 11 }, (_, i) => {
              const x = vernierZeroX + i * 0.9 * PX_PER_MM;
              const isMatch = showAnswer && i === sn;
              return (
                <g key={`lvn-${i}`}>
                  <line
                    x1={x}
                    y1={90}
                    x2={x}
                    y2={isMatch ? 114 : 106}
                    stroke={isMatch ? "#047857" : "#0e7490"}
                    strokeWidth={isMatch ? 1.8 : 0.8}
                  />
                  <text
                    x={x}
                    y={121}
                    textAnchor="middle"
                    fontSize="4.8"
                    fontWeight={isMatch ? "800" : "700"}
                    fill={isMatch ? "#047857" : "#0f2942"}
                  >
                    {i}
                  </text>
                  {isMatch ? (
                    <line
                      x1={x}
                      y1={64}
                      x2={x}
                      y2={114}
                      stroke="#047857"
                      strokeWidth={0.5}
                      strokeDasharray="1.8 1.5"
                    />
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Kontrol Slider & Tombol */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="caliper-slider"
            className="text-xs sm:text-sm font-bold text-[#0f2942]"
          >
            Geser Rahang (0,00 – 5,00 cm)
          </label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => nudge(-1)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-[#f8fafc] hover:border-[#0f2942] font-mono text-xs font-bold text-[#0f2942]"
            >
              −0,01
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-[#f8fafc] hover:border-[#0f2942] font-mono text-xs font-bold text-[#0f2942]"
            >
              +0,01
            </button>
          </div>
        </div>
        <input
          id="caliper-slider"
          type="range"
          min={0}
          max={500}
          step={1}
          value={valH}
          onChange={(e) => {
            setValH(Number(e.target.value));
            if (mode === "quiz") setFeedback(null);
          }}
          className="w-full accent-[#0e7490] cursor-pointer"
        />
      </div>

      {/* Output Breakdown atau Form Tebak */}
      {mode === "explore" ? (
        <div className="rounded-xl border border-cyan-200 bg-cyan-50/60 p-4 grid gap-3 sm:grid-cols-4 text-sm">
          <div>
            <p className="text-[11px] font-bold uppercase text-[#64748b]">
              Skala Utama (SU)
            </p>
            <p className="font-mono font-bold text-[#0f2942] text-base mt-0.5">
              {formatNumberID(suMm / 10, { minDecimals: 1, maxDecimals: 1 })} cm
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-[#64748b]">
              Skala Nonius (SN)
            </p>
            <p className="font-mono font-bold text-[#0e7490] text-base mt-0.5">
              {sn} × 0,01 ={" "}
              {formatNumberID(sn / 100, { minDecimals: 2, maxDecimals: 2 })} cm
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-[#64748b]">
              Hasil Baca (x)
            </p>
            <p className="font-mono font-extrabold text-[#047857] text-lg mt-0.5">
              {formatNumberID(valueCm, { minDecimals: 2, maxDecimals: 2 })} cm
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-[#64748b]">
              Ketidakpastian (Δx)
            </p>
            <p className="font-mono font-semibold text-[#1e293b] text-xs mt-1">
              ±0,005 cm (½ NST) / ±0,01 cm (NST)
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#0f2942]">
              Berapa hasil baca jangka sorong di atas? (dalam cm)
            </p>
            <button
              type="button"
              onClick={newQuestion}
              className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-bold text-[#d97706] hover:bg-amber-100"
            >
              Soal Baru
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              inputMode="decimal"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Contoh: 2,37"
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-[#0f2942] focus:outline-none focus:border-[#0e7490] focus:ring-2 focus:ring-[#0e7490]/20"
            />
            <button
              type="button"
              onClick={handleCheck}
              className="px-5 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-bold transition-colors"
            >
              Cek Jawaban
            </button>
          </div>
          {feedback ? (
            <p
              className={`rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-medium border ${
                feedback.ok
                  ? "bg-emerald-50 border-emerald-200 text-[#047857]"
                  : "bg-red-50 border-red-200 text-[#dc2626]"
              }`}
            >
              {feedback.message}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}

/* ==================== TAB B: MIKROMETER SEKRUP ==================== */
function MicrometerSim() {
  const [valH, setValH] = useState(475); // 4,75 mm (0..1000)
  const [mode, setMode] = useState<"explore" | "quiz">("explore");
  const [guess, setGuess] = useState("");
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const halfSteps = Math.floor(valH / 50); // 0..20
  const suMm = halfSteps * 0.5;
  const sn = valH % 50; // 0..49
  const valueMm = valH / 100;
  const showAnswer = mode === "explore" || Boolean(feedback);

  const SLEEVE_X = 210;
  const MM_PX = 23;
  const DATUM_Y = 98;
  const thimbleX = SLEEVE_X + valueMm * MM_PX;
  const spindleEndX = Math.max(82, 160 - (10 - valueMm) * 6);

  function nudge(delta: number) {
    setValH((prev) => Math.min(1000, Math.max(0, prev + delta)));
    if (mode === "quiz") setFeedback(null);
  }

  function newQuestion() {
    const next = Math.floor(Math.random() * 971) + 20; // 0,20 .. 9,90 mm
    setValH(next);
    setGuess("");
    setFeedback(null);
  }

  function handleCheck() {
    const parsed = parseDecimalInput(guess);
    if (!Number.isFinite(parsed)) {
      setFeedback({
        ok: false,
        message: "Masukkan angka desimal dalam mm, contoh: 4,75",
      });
      return;
    }
    if (Math.abs(parsed - valueMm) < 0.005) {
      setFeedback({
        ok: true,
        message: `Tepat! Hasil baca = ${formatNumberID(valueMm, {
          minDecimals: 2,
          maxDecimals: 2,
        })} mm (SU ${formatNumberID(suMm, {
          minDecimals: 1,
          maxDecimals: 1,
        })} mm + skala putar ${sn} × 0,01 mm).`,
      });
    } else {
      setFeedback({
        ok: false,
        message: `Belum tepat. Bacaan tepat adalah ${formatNumberID(valueMm, {
          minDecimals: 2,
          maxDecimals: 2,
        })} mm (SU ${formatNumberID(suMm, {
          minDecimals: 1,
          maxDecimals: 1,
        })} mm, skala putar ${sn}). Cek kembali apakah garis bawah 0,5 mm sudah tampak.`,
      });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => {
              setMode("explore");
              setFeedback(null);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              mode === "explore"
                ? "bg-[#0e7490] text-white shadow-xs"
                : "text-[#1e293b] hover:text-[#0f2942]"
            }`}
          >
            Mode Eksplorasi
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("quiz");
              newQuestion();
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              mode === "quiz"
                ? "bg-[#d97706] text-white shadow-xs"
                : "text-[#1e293b] hover:text-[#0f2942]"
            }`}
          >
            Tebak Bacaan
          </button>
        </div>

        <span className="text-xs font-semibold text-[#0e7490] bg-cyan-50 border border-cyan-200 px-2.5 py-1 rounded-full">
          50 skala putar · NST = 0,01 mm
        </span>
      </div>

      {/* SVG Mikrometer Sekrup */}
      <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3 sm:p-4 overflow-x-auto">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-2">
          Tampilan Mikrometer Sekrup (Garis Atas 1 mm · Garis Bawah 0,5 mm)
        </p>
        <svg
          viewBox="0 0 640 196"
          className="w-full min-w-[500px] h-auto select-none"
          role="img"
          aria-label="Simulator Mikrometer Sekrup SVG"
        >
          <defs>
            <clipPath id="sleeve-clip">
              <rect x={SLEEVE_X - 2} y={56} width={thimbleX - SLEEVE_X + 2} height={84} />
            </clipPath>
            <clipPath id="thimble-clip">
              <rect x={thimbleX} y={32} width={88} height={132} rx={4} />
            </clipPath>
          </defs>

          {/* Rangka U / Poros Tetap (Anvil) */}
          <path
            d="M28 70 H64 V126 H28 Z"
            fill="#0f2942"
          />
          <rect x={64} y={84} width={18} height={28} fill="#334155" />

          {/* Kawat / benda ukur */}
          <rect
            x={82}
            y={82}
            width={Math.max(0, spindleEndX - 82)}
            height={32}
            rx={2}
            fill="#d97706"
            fillOpacity={0.3}
            stroke="#d97706"
            strokeWidth={1.5}
          />

          {/* Spindle */}
          <rect
            x={spindleEndX}
            y={84}
            width={SLEEVE_X - spindleEndX}
            height={28}
            fill="#94a3b8"
            stroke="#334155"
            strokeWidth={1.4}
          />

          {/* Selubung Skala Utama (Sleeve) */}
          <rect
            x={SLEEVE_X}
            y={58}
            width={242}
            height={80}
            fill="#e2e8f0"
            stroke="#0f2942"
            strokeWidth={1.8}
          />
          {/* Garis acuan horizontal */}
          <line
            x1={SLEEVE_X}
            y1={DATUM_Y}
            x2={thimbleX}
            y2={DATUM_Y}
            stroke="#0f2942"
            strokeWidth={1.6}
          />

          {/* Skala Utama clipped oleh tepi thimble */}
          <g clipPath="url(#sleeve-clip)">
            {Array.from({ length: 11 }, (_, mm) => {
              const x = SLEEVE_X + mm * MM_PX;
              const isLabel = mm === 0 || mm === 5 || mm === 10;
              return (
                <g key={`ms-up-${mm}`}>
                  <line
                    x1={x}
                    y1={DATUM_Y}
                    x2={x}
                    y2={DATUM_Y - (isLabel ? 24 : 18)}
                    stroke="#0f2942"
                    strokeWidth={isLabel ? 1.8 : 1.3}
                  />
                  {isLabel ? (
                    <text
                      x={x}
                      y={DATUM_Y - 29}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill="#0f2942"
                    >
                      {mm}
                    </text>
                  ) : null}
                </g>
              );
            })}
            {/* Garis bawah 0,5 mm */}
            {Array.from({ length: 10 }, (_, i) => {
              const x = SLEEVE_X + (i + 0.5) * MM_PX;
              return (
                <line
                  key={`ms-dn-${i}`}
                  x1={x}
                  y1={DATUM_Y}
                  x2={x}
                  y2={DATUM_Y + 18}
                  stroke="#0e7490"
                  strokeWidth={1.5}
                />
              );
            })}
          </g>

          {/* Selubung Putar (Thimble) */}
          <rect
            x={thimbleX}
            y={32}
            width={88}
            height={132}
            rx={4}
            fill="#0f2942"
            stroke="#091b2d"
            strokeWidth={1.8}
          />
          <polygon
            points={`${thimbleX},98 ${thimbleX + 10},93 ${thimbleX + 10},103`}
            fill={showAnswer ? "#fbbf24" : "#38bdf8"}
          />

          <g clipPath="url(#thimble-clip)">
            {Array.from({ length: 17 }, (_, offset) => {
              const d = offset - 8; // -8 .. +8 around sn
              const tickVal = ((sn + d) % 50 + 50) % 50;
              const y = DATUM_Y - d * 9.5;
              const isMajor = tickVal % 5 === 0;
              const isCenter = d === 0 && showAnswer;
              return (
                <g key={`th-${offset}`}>
                  <line
                    x1={thimbleX}
                    y1={y}
                    x2={thimbleX + (isMajor ? 26 : 15)}
                    y2={y}
                    stroke={isCenter ? "#fbbf24" : "#ffffff"}
                    strokeWidth={isCenter ? 2.4 : isMajor ? 1.6 : 1}
                  />
                  {isMajor ? (
                    <text
                      x={thimbleX + 34}
                      y={y + 4}
                      fontSize="11.5"
                      fontWeight="700"
                      fill={isCenter ? "#fde68a" : "#e2e8f0"}
                    >
                      {tickVal}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>

          {/* Label bagian bawah */}
          <text
            x={SLEEVE_X + 60}
            y={178}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#475569"
          >
            Skala Utama (mm)
          </text>
          <text
            x={thimbleX + 44}
            y={180}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#0e7490"
          >
            Skala Putar
          </text>
        </svg>
      </div>

      {/* Slider Kontrol */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="micrometer-slider"
            className="text-xs sm:text-sm font-bold text-[#0f2942]"
          >
            Putar Thimble (0,00 – 10,00 mm)
          </label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => nudge(-1)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-[#f8fafc] hover:border-[#0f2942] font-mono text-xs font-bold text-[#0f2942]"
            >
              −0,01
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-[#f8fafc] hover:border-[#0f2942] font-mono text-xs font-bold text-[#0f2942]"
            >
              +0,01
            </button>
          </div>
        </div>
        <input
          id="micrometer-slider"
          type="range"
          min={0}
          max={1000}
          step={1}
          value={valH}
          onChange={(e) => {
            setValH(Number(e.target.value));
            if (mode === "quiz") setFeedback(null);
          }}
          className="w-full accent-[#0e7490] cursor-pointer"
        />
      </div>

      {mode === "explore" ? (
        <div className="rounded-xl border border-cyan-200 bg-cyan-50/60 p-4 grid gap-3 sm:grid-cols-4 text-sm">
          <div>
            <p className="text-[11px] font-bold uppercase text-[#64748b]">
              Skala Utama (SU)
            </p>
            <p className="font-mono font-bold text-[#0f2942] text-base mt-0.5">
              {formatNumberID(suMm, { minDecimals: 1, maxDecimals: 1 })} mm
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-[#64748b]">
              Skala Putar (SP)
            </p>
            <p className="font-mono font-bold text-[#0e7490] text-base mt-0.5">
              {sn} × 0,01 ={" "}
              {formatNumberID(sn / 100, { minDecimals: 2, maxDecimals: 2 })} mm
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-[#64748b]">
              Hasil Baca (x)
            </p>
            <p className="font-mono font-extrabold text-[#047857] text-lg mt-0.5">
              {formatNumberID(valueMm, { minDecimals: 2, maxDecimals: 2 })} mm
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-[#64748b]">
              Ketidakpastian (Δx)
            </p>
            <p className="font-mono font-semibold text-[#1e293b] text-xs mt-1">
              ±0,005 mm (½ NST) / ±0,01 mm (NST)
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#0f2942]">
              Berapa hasil baca mikrometer sekrup di atas? (dalam mm)
            </p>
            <button
              type="button"
              onClick={newQuestion}
              className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-bold text-[#d97706] hover:bg-amber-100"
            >
              Soal Baru
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              inputMode="decimal"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Contoh: 4,75"
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-[#0f2942] focus:outline-none focus:border-[#0e7490] focus:ring-2 focus:ring-[#0e7490]/20"
            />
            <button
              type="button"
              onClick={handleCheck}
              className="px-5 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-bold transition-colors"
            >
              Cek Jawaban
            </button>
          </div>
          {feedback ? (
            <p
              className={`rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-medium border ${
                feedback.ok
                  ? "bg-emerald-50 border-emerald-200 text-[#047857]"
                  : "bg-red-50 border-red-200 text-[#dc2626]"
              }`}
            >
              {feedback.message}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}

/* ==================== TAB C: MASSA JENIS 3 BAUT ==================== */
function BoltDensitySim({ storageKey }: { storageKey: string }) {
  const [selectedBolt, setSelectedBolt] = useState<BoltKey>("baja");
  const [records, setRecords] = useState<Record<BoltKey, DensityRow[]>>({
    baja: [],
    kuningan: [],
    aluminium: [],
  });
  const [lastRow, setLastRow] = useState<DensityRow | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = readStorageJson<Partial<Record<BoltKey, DensityRow[]>>>(
      storageKey,
      {}
    );
    setRecords({
      baja: Array.isArray(saved.baja) ? saved.baja : [],
      kuningan: Array.isArray(saved.kuningan) ? saved.kuningan : [],
      aluminium: Array.isArray(saved.aluminium) ? saved.aluminium : [],
    });
  }, [storageKey]);

  const sample = BOLT_SAMPLES.find((b) => b.key === selectedBolt) ?? BOLT_SAMPLES[0];
  const rows = records[selectedBolt];

  function handleMeasure() {
    const v0 = 50;
    const massJitter = (Math.random() - 0.5) * 0.6; // ±0,3 g
    const volJitter = (Math.random() - 0.5) * 0.4; // ±0,2 mL
    const massG = Number((sample.baseMass + massJitter).toFixed(1));
    const volCm3 = Number((sample.baseVol + volJitter).toFixed(1));
    const vt = Number((v0 + volCm3).toFixed(1));
    const rhoGCm3 = Number((massG / volCm3).toFixed(2));
    const row: DensityRow = {
      id: Date.now() + rows.length,
      massG,
      v0,
      vt,
      volCm3,
      rhoGCm3,
    };
    const nextRows = [...rows, row];
    const nextAll = { ...records, [selectedBolt]: nextRows };
    setRecords(nextAll);
    setLastRow(row);
    writeStorageJson(storageKey, nextAll);
  }

  function handleClear() {
    const nextAll = { ...records, [selectedBolt]: [] };
    setRecords(nextAll);
    setLastRow(null);
    writeStorageJson(storageKey, nextAll);
  }

  const stats = useMemo(() => {
    const n = rows.length;
    if (n < 5) return null;
    const sum = rows.reduce((acc, r) => acc + r.rhoGCm3, 0);
    const sumSq = rows.reduce((acc, r) => acc + r.rhoGCm3 * r.rhoGCm3, 0);
    const mean = sum / n;
    const inner = Math.max(0, (n * sumSq - sum * sum) / (n - 1));
    const delta = (1 / n) * Math.sqrt(inner);
    const relPercent = mean > 0 ? (delta / mean) * 100 : 0;
    const apRule =
      relPercent <= 0.1
        ? "4 AP (~0,1%)"
        : relPercent <= 1
          ? "3 AP (~1%)"
          : "2 AP (~10%)";
    return { n, mean, delta, relPercent, apRule };
  }, [rows]);

  async function handleCopyTsv() {
    const header = [
      "No",
      "Sampel",
      "m (g)",
      "V0 (mL)",
      "Vt (mL)",
      "V (cm3)",
      "rho (g/cm3)",
      "rho (x10^3 kg/m3)",
    ].join("\t");
    const body = rows.map((r, i) =>
      [
        i + 1,
        sample.label,
        formatNumberID(r.massG, { minDecimals: 1, maxDecimals: 1 }),
        formatNumberID(r.v0, { minDecimals: 1, maxDecimals: 1 }),
        formatNumberID(r.vt, { minDecimals: 1, maxDecimals: 1 }),
        formatNumberID(r.volCm3, { minDecimals: 1, maxDecimals: 1 }),
        formatNumberID(r.rhoGCm3, { minDecimals: 2, maxDecimals: 2 }),
        formatNumberID(r.rhoGCm3, { minDecimals: 2, maxDecimals: 2 }),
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

  const waterLevel = lastRow ? lastRow.vt : 50;
  // Map 0..80 mL to cylinder height 130px (y=150 bottom -> y=20 top)
  const waterY = 150 - Math.min(80, Math.max(0, waterLevel)) * (120 / 80);

  return (
    <div className="space-y-5">
      {/* Pilihan 3 Sampel Baut */}
      <div className="grid gap-2.5 sm:grid-cols-3">
        {BOLT_SAMPLES.map((b) => {
          const active = b.key === selectedBolt;
          const count = records[b.key].length;
          return (
            <button
              key={b.key}
              type="button"
              onClick={() => {
                setSelectedBolt(b.key);
                setLastRow(records[b.key][records[b.key].length - 1] ?? null);
              }}
              className={`text-left rounded-xl border p-3.5 transition-all ${
                active
                  ? "border-[#0e7490] bg-cyan-50/70 ring-1 ring-[#0e7490]"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-bold text-sm text-[#0f2942]">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: b.color }}
                  />
                  {b.label}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-[#0f2942]">
                  {count} data
                </span>
              </div>
              <p className="text-[11px] text-[#64748b] mt-1">
                ρ ref ≈ {formatNumberID(b.refDensity, { minDecimals: 2, maxDecimals: 2 })} g/cm³
              </p>
            </button>
          );
        })}
      </div>

      {/* Visual Neraca Digital + Gelas Ukur SVG */}
      <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4 sm:p-5 grid gap-5 sm:grid-cols-2 items-center">
        {/* Neraca Digital */}
        <div className="flex flex-col items-center">
          <p className="text-xs font-bold text-[#0f2942] mb-2">
            Neraca Digital (g)
          </p>
          <svg viewBox="0 0 220 130" className="w-full max-w-[240px] h-auto" aria-label="Neraca digital">
            {/* Piringan + baut */}
            <rect x="46" y="42" width="128" height="8" rx="4" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
            <rect x="92" y="24" width="36" height="18" rx="3" fill={sample.color} stroke={sample.stroke} strokeWidth="1.5" />
            <rect x="86" y="18" width="48" height="8" rx="2" fill={sample.color} stroke={sample.stroke} strokeWidth="1.5" />
            {/* Badan neraca */}
            <rect x="26" y="56" width="168" height="60" rx="10" fill="#0f2942" />
            <rect x="52" y="70" width="116" height="30" rx="5" fill="#d1fae5" stroke="#047857" strokeWidth="1.5" />
            <text
              x="156"
              y="91"
              textAnchor="end"
              fontFamily="monospace"
              fontSize="16"
              fontWeight="800"
              fill="#065f46"
            >
              {lastRow
                ? `${formatNumberID(lastRow.massG, { minDecimals: 1, maxDecimals: 1 })} g`
                : "0,0 g"}
            </text>
          </svg>
        </div>

        {/* Gelas Ukur */}
        <div className="flex flex-col items-center">
          <p className="text-xs font-bold text-[#0f2942] mb-2">
            Gelas Ukur (V₀ = 50,0 mL → Vₜ ={" "}
            {formatNumberID(waterLevel, { minDecimals: 1, maxDecimals: 1 })} mL)
          </p>
          <svg viewBox="0 0 220 170" className="w-full max-w-[240px] h-auto" aria-label="Gelas ukur celup">
            {/* Badan silinder */}
            <rect
              x="76"
              y="18"
              width="68"
              height="136"
              rx="4"
              fill="#ffffff"
              stroke="#0f2942"
              strokeWidth="2"
            />
            {/* Air */}
            <rect
              x="78"
              y={waterY}
              width="64"
              height={150 - waterY}
              fill="#0e7490"
              fillOpacity="0.38"
            />
            {/* Baut di dasar jika sudah diukur */}
            {lastRow ? (
              <g>
                <rect x="96" y="136" width="28" height="14" rx="2" fill={sample.color} stroke={sample.stroke} strokeWidth="1.2" />
                <line x1="78" y1={waterY} x2="142" y2={waterY} stroke="#0e7490" strokeWidth="2" />
              </g>
            ) : null}
            {/* Skala mL */}
            {[20, 40, 50, 60, 80].map((ml) => {
              const y = 150 - ml * (120 / 80);
              return (
                <g key={ml}>
                  <line
                    x1="76"
                    y1={y}
                    x2={ml === 50 ? 94 : 88}
                    y2={y}
                    stroke={ml === 50 ? "#0f2942" : "#64748b"}
                    strokeWidth={ml === 50 ? 1.8 : 1.1}
                  />
                  <text x="68" y={y + 4} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#0f2942">
                    {ml}
                  </text>
                </g>
              );
            })}
            {/* Penunjuk Vₜ */}
            <text
              x="152"
              y={waterY + 4}
              fontSize="10"
              fontWeight="800"
              fill="#0e7490"
            >
              {lastRow ? `Vₜ ${formatNumberID(lastRow.vt, { minDecimals: 1, maxDecimals: 1 })}` : "V₀ 50,0"}
            </text>
            {/* Alas */}
            <rect x="64" y="152" width="92" height="8" rx="3" fill="#0f2942" />
          </svg>
        </div>
      </div>

      {/* Tombol Aksi */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleMeasure}
          className="px-4 py-2.5 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-xs sm:text-sm font-bold transition-colors shadow-xs"
        >
          + Ambil Data Pengukuran
        </button>
        <button
          type="button"
          onClick={handleCopyTsv}
          disabled={!rows.length}
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-[#0f2942] disabled:opacity-40 text-[#0f2942] text-xs sm:text-sm font-semibold transition-colors"
        >
          {copied ? "Tabel TSV Disalin!" : "Salin Tabel (TSV)"}
        </button>
        <button
          type="button"
          onClick={handleClear}
          disabled={!rows.length}
          className="px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 disabled:opacity-40 text-[#dc2626] text-xs sm:text-sm font-semibold transition-colors"
        >
          Hapus Data
        </button>
      </div>

      {/* Tabel Data */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[540px]">
          <thead>
            <tr className="bg-[#f8fafc] border-b border-slate-200 text-[#0f2942]">
              <th className="py-2.5 px-3 font-bold">No</th>
              <th className="py-2.5 px-3 font-bold">m (g)</th>
              <th className="py-2.5 px-3 font-bold">V₀ (mL)</th>
              <th className="py-2.5 px-3 font-bold">Vₜ (mL)</th>
              <th className="py-2.5 px-3 font-bold">V = Vₜ − V₀ (cm³)</th>
              <th className="py-2.5 px-3 font-bold">ρ (g/cm³)</th>
              <th className="py-2.5 px-3 font-bold">ρ (×10³ kg/m³)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-5 px-3 text-center font-sans text-[#64748b]"
                >
                  Belum ada data untuk {sample.label}. Klik{" "}
                  <strong>Ambil Data Pengukuran</strong> minimal 5 kali.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="py-2 px-3">{i + 1}</td>
                  <td className="py-2 px-3">
                    {formatNumberID(r.massG, { minDecimals: 1, maxDecimals: 1 })}
                  </td>
                  <td className="py-2 px-3">
                    {formatNumberID(r.v0, { minDecimals: 1, maxDecimals: 1 })}
                  </td>
                  <td className="py-2 px-3">
                    {formatNumberID(r.vt, { minDecimals: 1, maxDecimals: 1 })}
                  </td>
                  <td className="py-2 px-3">
                    {formatNumberID(r.volCm3, { minDecimals: 1, maxDecimals: 1 })}
                  </td>
                  <td className="py-2 px-3 font-bold text-[#0e7490]">
                    {formatNumberID(r.rhoGCm3, { minDecimals: 2, maxDecimals: 2 })}
                  </td>
                  <td className="py-2 px-3">
                    {formatNumberID(r.rhoGCm3, { minDecimals: 2, maxDecimals: 2 })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Ringkasan Statistik setelah N >= 5 */}
      {stats ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
            Hasil Pengolahan Pengukuran Berulang (N = {stats.n})
          </p>
          <div className="grid gap-3 sm:grid-cols-4 text-sm">
            <div>
              <p className="text-[11px] text-[#64748b]">Rata-rata ρ̄</p>
              <p className="font-mono font-extrabold text-[#0f2942] text-base">
                {formatNumberID(stats.mean, { minDecimals: 2, maxDecimals: 2 })} g/cm³
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#64748b]">Ketidakpastian Δρ</p>
              <p className="font-mono font-bold text-[#0e7490] text-base">
                ±{formatNumberID(stats.delta, { minDecimals: 2, maxDecimals: 2 })} g/cm³
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#64748b]">Ketidakpastian Relatif</p>
              <p className="font-mono font-bold text-[#d97706] text-base">
                {formatPercentID(stats.relPercent, 2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#64748b]">Rekomendasi AP</p>
              <p className="font-bold text-[#047857] text-sm mt-0.5">
                {stats.apRule}
              </p>
            </div>
          </div>
          <p className="text-xs text-[#1e293b] pt-1">
            Penulisan hasil:{" "}
            <strong className="font-mono">
              ρ = ({formatNumberID(stats.mean, { minDecimals: 2, maxDecimals: 2 })} ±{" "}
              {formatNumberID(stats.delta, { minDecimals: 2, maxDecimals: 2 })}) g/cm³
            </strong>{" "}
            · Catatan material: {sample.note}
          </p>
        </div>
      ) : (
        <p className="text-xs text-[#64748b]">
          Kumpulkan minimal <strong>5 data pengukuran</strong> ({rows.length}/5)
          agar rata-rata ρ̄, ketidakpastian mutlak Δρ, dan ketidakpastian relatif
          (%) dihitung otomatis.
        </p>
      )}
    </div>
  );
}

/* ==================== WRAPPER UTAMA ==================== */
export default function MeasurementSuiteLab({
  labConfig,
  subjectSlug = "fisika",
  grade = "kelas-10",
  chapterId = "pengukuran",
}: MeasurementSuiteLabProps) {
  const [tab, setTab] = useState<LabTab>("caliper");
  const densityStorageKey = buildChapterKey(
    subjectSlug,
    grade,
    chapterId,
    "baut-lab"
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel">
      <div className="bg-[#0f2942] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-cyan-200 font-semibold">
            Virtual Lab SVG Interaktif · Bab 1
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
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#0e7490] shrink-0" />
                <span className="leading-relaxed">{ins}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {/* 3 Tab Internal */}
        <div
          role="tablist"
          aria-label="Pilih alat simulasi pengukuran"
          className="no-print flex gap-1.5 overflow-x-auto no-scrollbar pb-1"
        >
          {[
            { id: "caliper" as LabTab, label: "A. Jangka Sorong (0,01 cm)" },
            { id: "micrometer" as LabTab, label: "B. Mikrometer Sekrup (0,01 mm)" },
            { id: "density" as LabTab, label: "C. Massa Jenis 3 Baut (N ≥ 5)" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`shrink-0 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap ${
                tab === item.id
                  ? "bg-[#0f2942] border-[#0f2942] text-white shadow-xs"
                  : "bg-white border-slate-200 text-[#1e293b] hover:border-[#0e7490]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Konten Tab */}
        <div>
          {tab === "caliper" ? <VernierCaliperSim /> : null}
          {tab === "micrometer" ? <MicrometerSim /> : null}
          {tab === "density" ? (
            <BoltDensitySim storageKey={densityStorageKey} />
          ) : null}
        </div>

        {/* Nilai Kejujuran Data */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs sm:text-sm text-[#1e293b]">
          <strong className="text-[#d97706]">Nilai Antikorupsi &amp; Kejujuran Data:</strong>{" "}
          Catat hasil bacaan dan angka pengukuran apa adanya sesuai tampilan
          alat. Jangan mengubah angka agar terlihat seragam.
        </div>

        {/* Pertanyaan Analisis */}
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

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { formatNumberID } from "@/lib/format";
import {
  buildChapterKey,
  readStorageJson,
  writeStorageJson,
} from "@/lib/safeStorage";
import type { LabConfig } from "@/types/emodul";

interface GreenhouseLabProps {
  labConfig: LabConfig;
  subjectSlug?: string;
  grade?: string;
  chapterId?: string;
}

interface LogRow {
  id: number;
  preset: string;
  ghg: boolean;
  co2: number;
  albedo: number;
  reflected: number;
  absorbed: number;
  forcing: number;
  deltaT: number;
  tempC: number;
  status: string;
}

interface Particle {
  kind: "solar" | "reflect" | "ir-out" | "ir-back";
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

const S0 = 340; // W/m²
const SIGMA = 5.67e-8;
const NATURAL_GHG_WARMING = 32.6; // °C (baseline 280 ppm, albedo 30% -> ~14,0 °C)
const BASELINE_NO_GHG_30 = Math.pow((S0 * 0.7) / SIGMA, 0.25) - 273.15;
const BASELINE_1850_TEMP = BASELINE_NO_GHG_30 + NATURAL_GHG_WARMING;

const PRESETS = [
  { id: "no-ghg", label: "Tanpa GRK", ghg: false, co2: 280, albedo: 30 },
  { id: "pre", label: "Pra-Industri 1850", ghg: true, co2: 280, albedo: 30 },
  { id: "now", label: "Saat Ini (420 ppm)", ghg: true, co2: 420, albedo: 30 },
  {
    id: "ice",
    label: "Emisi + Es Cair (600 ppm, 25%)",
    ghg: true,
    co2: 600,
    albedo: 25,
  },
];

function computeMetrics(ghg: boolean, co2: number, albedoPct: number) {
  const albedo = albedoPct / 100;
  const reflected = S0 * albedo;
  const absorbed = S0 - reflected;
  const noGhgTemp = Math.pow(absorbed / SIGMA, 0.25) - 273.15;
  const forcing = ghg ? 5.35 * Math.log(co2 / 280) : 0;
  const tempC = ghg
    ? noGhgTemp + NATURAL_GHG_WARMING + 0.7 * forcing
    : noGhgTemp;
  const deltaT = tempC - BASELINE_1850_TEMP;

  let status = "Stabil";
  let statusTone = "bg-emerald-50 border-emerald-200 text-[#047857]";
  if (tempC < 0) {
    status = "Beku Ekstrem";
    statusTone = "bg-sky-50 border-sky-200 text-[#0f2942]";
  } else if (tempC > 17.5) {
    status = "Kritis";
    statusTone = "bg-red-50 border-red-200 text-[#dc2626]";
  } else if (tempC > 14.8) {
    status = "Waspada";
    statusTone = "bg-amber-50 border-amber-200 text-[#d97706]";
  }

  return { reflected, absorbed, forcing, deltaT, tempC, status, statusTone };
}

export default function GreenhouseLab({
  labConfig,
  subjectSlug = "fisika",
  grade = "kelas-10",
  chapterId = "pemanasan-global",
}: GreenhouseLabProps) {
  const storageKey = buildChapterKey(
    subjectSlug,
    grade,
    chapterId,
    "greenhouse-lab"
  );

  const [ghg, setGhg] = useState(true);
  const [co2, setCo2] = useState(420);
  const [albedoPct, setAlbedoPct] = useState(30);
  const [activePreset, setActivePreset] = useState("Saat Ini (420 ppm)");
  const [rows, setRows] = useState<LogRow[]>([]);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef({ ghg: true, co2: 420, albedoPct: 30, tempC: 15.5 });

  const metrics = useMemo(
    () => computeMetrics(ghg, co2, albedoPct),
    [ghg, co2, albedoPct]
  );

  useEffect(() => {
    simRef.current = { ghg, co2, albedoPct, tempC: metrics.tempC };
  }, [ghg, co2, albedoPct, metrics.tempC]);

  useEffect(() => {
    const saved = readStorageJson<LogRow[]>(storageKey, []);
    setRows(Array.isArray(saved) ? saved : []);
  }, [storageKey]);

  /* Animasi HTML5 Canvas responsif & bersih */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 640;
    let height = 310;

    const particles: Particle[] = [];
    const molecules = Array.from({ length: 42 }, (_, i) => ({
      xFrac: ((i * 73) % 100) / 100,
      yOffset: ((i * 29) % 44) - 22,
      phase: i * 0.7,
    }));

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width || 640));
      height = width < 420 ? 250 : 310;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    let frame = 0;
    function render() {
      if (!ctx) return;
      frame += 1;
      const {
        ghg: hasGhg,
        co2: co2Val,
        albedoPct: alb,
        tempC: tC,
      } = simRef.current;

      const groundY = height - 48;
      const atmY = height * 0.42;

      // Langit gradasi halus mengikuti suhu
      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      if (tC < 0) {
        skyGrad.addColorStop(0, "#05101f");
        skyGrad.addColorStop(1, "#0f2f4f");
      } else if (tC > 17.5) {
        skyGrad.addColorStop(0, "#101b33");
        skyGrad.addColorStop(1, "#3b2322");
      } else {
        skyGrad.addColorStop(0, "#071829");
        skyGrad.addColorStop(1, "#0e4766");
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Bintang tipis di atas
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      for (let i = 0; i < 18; i++) {
        const sx = ((i * 97 + 23) % width);
        const sy = ((i * 41 + 11) % Math.max(40, atmY - 24));
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }

      // Matahari kiri atas
      const sunX = 52;
      const sunY = 48;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 44);
      sunGlow.addColorStop(0, "rgba(253, 224, 71, 0.95)");
      sunGlow.addColorStop(0.5, "rgba(245, 158, 11, 0.4)");
      sunGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(sunX, sunY, 18, 0, Math.PI * 2);
      ctx.fill();

      // Lapisan Atmosfer / GRK
      if (hasGhg) {
        const opacity = 0.1 + Math.min(0.32, ((co2Val - 280) / 720) * 0.24);
        ctx.fillStyle = `rgba(56, 189, 248, ${opacity.toFixed(3)})`;
        ctx.fillRect(0, atmY - 28, width, 56);
        ctx.strokeStyle = "rgba(125, 211, 252, 0.45)";
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(0, atmY - 28);
        ctx.lineTo(width, atmY - 28);
        ctx.moveTo(0, atmY + 28);
        ctx.lineTo(width, atmY + 28);
        ctx.stroke();
        ctx.setLineDash([]);

        // Molekul CO2 biru
        const visibleMols = Math.min(
          molecules.length,
          Math.round(8 + ((co2Val - 280) / 720) * (molecules.length - 8))
        );
        for (let i = 0; i < visibleMols; i++) {
          const m = molecules[i];
          const mx =
            ((m.xFrac * width + Math.sin(frame * 0.015 + m.phase) * 14 + width) %
              width);
          const my = atmY + m.yOffset + Math.cos(frame * 0.02 + m.phase) * 3;
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.6)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Permukaan Bumi (laut/daratan) + Lapisan Es dinamis mengikuti Albedo
      ctx.fillStyle = "#064e3b";
      ctx.fillRect(0, groundY, width, height - groundY);
      ctx.fillStyle = "#0e7490";
      ctx.fillRect(width * 0.25, groundY, width * 0.5, 16);

      // Lapisan Es Putih (memanjang/memendek sesuai slider albedo 15–50%)
      const iceFrac = (alb - 10) / 45; // 15% -> pendek, 50% -> panjang
      const iceW = Math.max(40, width * 0.34 * iceFrac);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(width - iceW - 8, groundY - 6, iceW, 14);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(width - iceW - 8, groundY + 7, iceW, 5);

      // Spawn partikel
      if (frame % 9 === 0) {
        const targetX = 95 + Math.random() * (width - 140);
        const angle = Math.atan2(groundY - sunY, targetX - sunX);
        particles.push({
          kind: "solar",
          x: sunX + 18,
          y: sunY + 12,
          vx: Math.cos(angle) * 2.5,
          vy: Math.sin(angle) * 2.5,
          life: 1,
        });
      }

      if (frame % 16 === 0) {
        const irX = 90 + Math.random() * (width - 140);
        particles.push({
          kind: "ir-out",
          x: irX,
          y: groundY - 4,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -2.0,
          life: 1,
        });
      }

      // Update & draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.kind === "solar" && p.y >= groundY - 2) {
          // Pantul albedo jika kena probabilitas alb%
          if (Math.random() * 100 < alb) {
            p.kind = "reflect";
            p.vy = -2.3;
            p.vx = Math.abs(p.vx) * 0.65;
          } else {
            particles.splice(i, 1);
            continue;
          }
        } else if (p.kind === "ir-out" && hasGhg && p.y <= atmY + 6 && p.y >= atmY - 12) {
          const bounceProb = Math.min(0.88, 0.42 + ((co2Val - 280) / 720) * 0.44);
          if (Math.random() < bounceProb) {
            p.kind = "ir-back";
            p.vy = 2.0;
            p.vx = (Math.random() - 0.5) * 0.8;
          }
        }

        if (
          p.y < -10 ||
          p.y > groundY + 6 ||
          p.x < -10 ||
          p.x > width + 10
        ) {
          particles.splice(i, 1);
          continue;
        }

        if (p.kind === "solar") ctx.fillStyle = "#fde047";
        else if (p.kind === "reflect") ctx.fillStyle = "#fef08a";
        else if (p.kind === "ir-out") ctx.fillStyle = "#fb923c";
        else ctx.fillStyle = "#ef4444";

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.kind === "ir-back" ? 4.2 : 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Label ringan di dalam canvas
      ctx.font = "700 11px sans-serif";
      ctx.fillStyle = "#e0f2fe";
      ctx.fillText(
        hasGhg ? `Lapisan GRK · CO₂ ${co2Val} ppm` : "Tanpa Lapisan GRK",
        14,
        atmY - 34
      );
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`Es / Albedo ${alb}%`, width - iceW - 4, groundY - 12);

      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  function applyPreset(preset: (typeof PRESETS)[number]) {
    setGhg(preset.ghg);
    setCo2(preset.co2);
    setAlbedoPct(preset.albedo);
    setActivePreset(preset.label);
  }

  function handleReset() {
    applyPreset(PRESETS[2]); // Saat Ini (420 ppm)
  }

  function handleLog() {
    const row: LogRow = {
      id: Date.now() + rows.length,
      preset: activePreset,
      ghg,
      co2,
      albedo: albedoPct,
      reflected: Math.round(metrics.reflected),
      absorbed: Math.round(metrics.absorbed),
      forcing: Number(metrics.forcing.toFixed(2)),
      deltaT: Number(metrics.deltaT.toFixed(1)),
      tempC: Number(metrics.tempC.toFixed(1)),
      status: metrics.status,
    };
    const next = [...rows, row];
    setRows(next);
    writeStorageJson(storageKey, next);
  }

  function handleClear() {
    setRows([]);
    writeStorageJson(storageKey, []);
  }

  async function handleCopyTsv() {
    const header = [
      "No",
      "Skenario",
      "GRK",
      "CO2 (ppm)",
      "Albedo (%)",
      "Pantul (W/m2)",
      "Serap (W/m2)",
      "Forcing (W/m2)",
      "Delta T vs 1850 (C)",
      "Suhu Bumi (C)",
      "Status",
    ].join("\t");
    const body = rows.map((r, i) =>
      [
        i + 1,
        r.preset,
        r.ghg ? "ON" : "OFF",
        r.co2,
        r.albedo,
        r.reflected,
        r.absorbed,
        formatNumberID(r.forcing, { minDecimals: 2, maxDecimals: 2 }),
        formatNumberID(r.deltaT, { minDecimals: 1, maxDecimals: 1 }),
        formatNumberID(r.tempC, { minDecimals: 1, maxDecimals: 1 }),
        r.status,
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
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel">
      <div className="bg-[#0f2942] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-amber-200 font-semibold">
            Virtual Lab HTML5 Canvas · Bab 3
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
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#d97706] shrink-0" />
                <span className="leading-relaxed">{ins}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {/* 4 Preset Cepat */}
        <div className="no-print flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                activePreset === p.label
                  ? "bg-[#0f2942] border-[#0f2942] text-white"
                  : "bg-white border-slate-300 text-[#1e293b] hover:border-[#0e7490]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Canvas Simulasi */}
        <div className="rounded-2xl overflow-hidden border border-slate-300 bg-[#071829]">
          <canvas
            ref={canvasRef}
            className="block w-full h-[250px] sm:h-[310px]"
            aria-label="Simulasi kanvas efek rumah kaca dan neraca energi Bumi"
          />
          <div className="px-4 py-2 bg-[#091b2d] text-[11px] text-slate-200 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#fde047]" /> Gelombang pendek masuk (S₀ = 340 W/m²)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#fb923c]" /> Inframerah keluar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" /> Inframerah terpantul balik
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]" /> Molekul CO₂ (GRK)
            </span>
          </div>
        </div>

        {/* Kontrol Toggle & Slider */}
        <div className="no-print grid gap-4 md:grid-cols-4 rounded-xl border border-slate-200 bg-[#f8fafc] p-4 items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-[#0f2942]">Lapisan Gas Rumah Kaca</p>
            <button
              type="button"
              onClick={() => {
                setGhg((prev) => !prev);
                setActivePreset("Kustom");
              }}
              className={`w-full px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                ghg
                  ? "bg-[#0e7490] border-[#0e7490] text-white"
                  : "bg-slate-200 border-slate-300 text-[#0f2942]"
              }`}
            >
              GRK: {ghg ? "ON (Aktif)" : "OFF (Tanpa GRK)"}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ghg-co2" className="block text-xs font-bold text-[#0f2942]">
              Konsentrasi CO₂:{" "}
              <span className="font-mono text-[#0e7490]">{co2} ppm</span>
            </label>
            <input
              id="ghg-co2"
              type="range"
              min={280}
              max={1000}
              step={10}
              value={co2}
              disabled={!ghg}
              onChange={(e) => {
                setCo2(Number(e.target.value));
                setActivePreset("Kustom");
              }}
              className="w-full accent-[#0e7490] cursor-pointer disabled:opacity-40"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ghg-albedo" className="block text-xs font-bold text-[#0f2942]">
              Albedo Permukaan:{" "}
              <span className="font-mono text-[#d97706]">{albedoPct}%</span>
            </label>
            <input
              id="ghg-albedo"
              type="range"
              min={15}
              max={50}
              step={1}
              value={albedoPct}
              onChange={(e) => {
                setAlbedoPct(Number(e.target.value));
                setActivePreset("Kustom");
              }}
              className="w-full accent-[#d97706] cursor-pointer"
            />
          </div>

          <div className="flex md:justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="w-full md:w-auto px-4 py-2 rounded-xl border border-slate-300 bg-white hover:border-[#0f2942] text-xs font-bold text-[#0f2942]"
            >
              Reset
            </button>
          </div>
        </div>

        {/* 5 Kartu Metrik Real-Time */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-sm">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <p className="text-[11px] font-semibold text-[#64748b]">Dipantulkan</p>
            <p className="font-mono font-extrabold text-lg text-[#0f2942]">
              {formatNumberID(metrics.reflected, { maxDecimals: 0 })} W/m²
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
            <p className="text-[11px] font-semibold text-[#b45309]">Diserap</p>
            <p className="font-mono font-extrabold text-lg text-[#d97706]">
              {formatNumberID(metrics.absorbed, { maxDecimals: 0 })} W/m²
            </p>
          </div>
          <div className="rounded-xl bg-cyan-50 border border-cyan-200 p-3">
            <p className="text-[11px] font-semibold text-[#0e7490]">Forcing CO₂</p>
            <p className="font-mono font-extrabold text-lg text-[#0e7490]">
              {formatNumberID(metrics.forcing, { minDecimals: 2, maxDecimals: 2 })} W/m²
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <p className="text-[11px] font-semibold text-[#64748b]">ΔT dari 1850</p>
            <p className="font-mono font-extrabold text-lg text-[#0f2942]">
              {metrics.deltaT > 0 ? "+" : ""}
              {formatNumberID(metrics.deltaT, { minDecimals: 1, maxDecimals: 1 })} °C
            </p>
          </div>
          <div className={`col-span-2 sm:col-span-1 rounded-xl border p-3 ${metrics.statusTone}`}>
            <div className="flex items-center justify-between gap-1">
              <p className="text-[11px] font-semibold">Suhu Bumi</p>
              <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-white/70">
                {metrics.status}
              </span>
            </div>
            <p className="font-mono font-extrabold text-lg mt-0.5">
              {formatNumberID(metrics.tempC, { minDecimals: 1, maxDecimals: 1 })} °C
            </p>
          </div>
        </div>

        {/* Tombol Tabel */}
        <div className="no-print flex flex-wrap items-center gap-2.5">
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
            disabled={!rows.length}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-[#0f2942] disabled:opacity-40 text-[#0f2942] text-xs sm:text-sm font-semibold"
          >
            {copied ? "Tabel TSV Disalin!" : "Salin Tabel (TSV)"}
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!rows.length}
            className="px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 disabled:opacity-40 text-[#dc2626] text-xs sm:text-sm font-semibold"
          >
            Hapus Tabel
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs border-collapse min-w-[660px]">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-slate-200 text-[#0f2942]">
                <th className="py-2.5 px-2.5 font-bold">No</th>
                <th className="py-2.5 px-2.5 font-bold">Skenario</th>
                <th className="py-2.5 px-2.5 font-bold">GRK</th>
                <th className="py-2.5 px-2.5 font-bold">CO₂</th>
                <th className="py-2.5 px-2.5 font-bold">Albedo</th>
                <th className="py-2.5 px-2.5 font-bold">Pantul</th>
                <th className="py-2.5 px-2.5 font-bold">Serap</th>
                <th className="py-2.5 px-2.5 font-bold">Forcing</th>
                <th className="py-2.5 px-2.5 font-bold">ΔT 1850</th>
                <th className="py-2.5 px-2.5 font-bold">Suhu</th>
                <th className="py-2.5 px-2.5 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-5 px-3 text-center font-sans text-[#64748b]">
                    Belum ada data. Pilih preset lalu klik{" "}
                    <strong>+ Catat Data</strong>.
                  </td>
                </tr>
              ) : (
                rows.map((r, i) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-2 px-2.5">{i + 1}</td>
                    <td className="py-2 px-2.5 font-sans font-semibold text-[#0f2942]">{r.preset}</td>
                    <td className="py-2 px-2.5">{r.ghg ? "ON" : "OFF"}</td>
                    <td className="py-2 px-2.5">{r.co2} ppm</td>
                    <td className="py-2 px-2.5">{r.albedo}%</td>
                    <td className="py-2 px-2.5">{r.reflected} W/m²</td>
                    <td className="py-2 px-2.5">{r.absorbed} W/m²</td>
                    <td className="py-2 px-2.5">
                      {formatNumberID(r.forcing, { minDecimals: 2, maxDecimals: 2 })}
                    </td>
                    <td className="py-2 px-2.5">
                      {r.deltaT > 0 ? "+" : ""}
                      {formatNumberID(r.deltaT, { minDecimals: 1, maxDecimals: 1 })} °C
                    </td>
                    <td className="py-2 px-2.5 font-bold">
                      {formatNumberID(r.tempC, { minDecimals: 1, maxDecimals: 1 })} °C
                    </td>
                    <td className="py-2 px-2.5 font-sans text-[11px] font-bold">
                      {r.status}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs sm:text-sm text-[#1e293b]">
          <strong className="text-[#d97706]">Catatan Model Pembelajaran:</strong>{" "}
          Model Stefan-Boltzmann + forcing logaritmik CO₂ ini dirancang untuk
          memvisualisasikan konsep fisika secara sederhana dan jujur. Jangan
          memanipulasi angka tabel pengamatan.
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

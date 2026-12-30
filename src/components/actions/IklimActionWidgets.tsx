"use client";

import { useEffect, useState } from "react";
import { formatNumberID, formatRupiah } from "@/lib/format";
import {
  buildChapterKey,
  readChapterProgress,
  readStorageJson,
  writeChapterProgress,
  writeStorageJson,
} from "@/lib/safeStorage";

interface IklimActionWidgetsProps {
  subjectSlug: string;
  grade: string;
  chapterId: string;
  liveHypothesis?: string;
  liveCommitment?: string;
  onCommitmentChange?: (value: string) => void;
}

interface AuditItem {
  id: number;
  name: string;
  watt: number;
  qty: number;
  hours: number;
}

const DEFAULT_AUDIT: AuditItem[] = [
  { id: 1, name: "Lampu LED Kelas", watt: 20, qty: 10, hours: 5 },
  { id: 2, name: "Kipas Angin", watt: 50, qty: 2, hours: 4 },
  { id: 3, name: "Charger Standby", watt: 10, qty: 4, hours: 5 },
];

const RUBRIC_ASPECTS = [
  {
    aspect: "1. Perencanaan",
    indicators: [
      "Sumber data / wawancara tepercaya",
      "Rancangan jadwal kerja",
      "Pemilihan media kampanye",
    ],
  },
  {
    aspect: "2. Proses Pelaksanaan",
    indicators: [
      "Analisis data & ketepatan solusi",
      "Kerja sama kelompok",
    ],
  },
  {
    aspect: "3. Hasil Produk Media",
    indicators: [
      "Daya tarik visual & kreativitas",
      "Kebenaran isi ilmiah",
      "Kemudahan dipahami pembaca",
    ],
  },
  {
    aspect: "4. Presentasi",
    indicators: [
      "Bahasa baik & benar",
      "Penyampaian jelas",
      "Daya tarik media saat tampil",
      "Kekompakan tim",
    ],
  },
];

const TOTAL_INDICATORS = 12; // 12 × 4 = 48

export default function IklimActionWidgets({
  subjectSlug,
  grade,
  chapterId,
  liveHypothesis,
  liveCommitment,
  onCommitmentChange,
}: IklimActionWidgetsProps) {
  const auditKey = buildChapterKey(subjectSlug, grade, chapterId, "audit-co2");
  const rubricKey = buildChapterKey(subjectSlug, grade, chapterId, "rubric-48");

  /* 1. Audit Energi & CO₂ */
  const [items, setItems] = useState<AuditItem[]>(DEFAULT_AUDIT);
  const [newName, setNewName] = useState("");
  const [newWatt, setNewWatt] = useState("20");
  const [newQty, setNewQty] = useState("1");
  const [newHours, setNewHours] = useState("4");

  /* 2. Banding Hipotesis & Komitmen */
  const [hypothesis, setHypothesis] = useState("");
  const [commitment, setCommitment] = useState("");
  const [savedFlag, setSavedFlag] = useState(false);

  /* 3. Rubrik Penilaian Proyek (/48 × 100) */
  const [scores, setScores] = useState<number[]>(() => Array(TOTAL_INDICATORS).fill(0));

  useEffect(() => {
    const savedItems = readStorageJson<AuditItem[]>(auditKey, DEFAULT_AUDIT);
    if (Array.isArray(savedItems) && savedItems.length > 0) {
      setItems(savedItems);
    }

    const progress = readChapterProgress(subjectSlug, grade, chapterId);
    setHypothesis(progress.hypothesis);
    setCommitment(progress.commitment);

    const savedScores = readStorageJson<number[]>(rubricKey, []);
    if (Array.isArray(savedScores) && savedScores.length === TOTAL_INDICATORS) {
      setScores(savedScores);
    }
  }, [auditKey, rubricKey, subjectSlug, grade, chapterId]);

  const totalKwhDay = items.reduce(
    (sum, it) => sum + (it.watt * it.qty * it.hours) / 1000,
    0
  );
  const totalKwhMonth = totalKwhDay * 30;
  const co2SavedKg = totalKwhMonth * 0.8; // 0,8 kg CO₂ per kWh
  const rupiahSaved = totalKwhMonth * 1500; // Rp1.500 per kWh

  function persistItems(next: AuditItem[]) {
    setItems(next);
    writeStorageJson(auditKey, next);
  }

  function handleAddItem() {
    const w = Number(newWatt);
    const q = Number(newQty);
    const h = Number(newHours);
    if (
      !newName.trim() ||
      !Number.isFinite(w) ||
      w <= 0 ||
      !Number.isFinite(q) ||
      q <= 0 ||
      !Number.isFinite(h) ||
      h <= 0
    ) {
      return;
    }
    persistItems([
      ...items,
      { id: Date.now() + items.length, name: newName.trim(), watt: w, qty: q, hours: h },
    ]);
    setNewName("");
  }

  function handleCommitmentChange(val: string) {
    setCommitment(val);
    writeChapterProgress(subjectSlug, grade, chapterId, { commitment: val });
    onCommitmentChange?.(val);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  }

  const displayedHypothesis =
    liveHypothesis !== undefined ? liveHypothesis : hypothesis;
  const displayedCommitment =
    liveCommitment !== undefined ? liveCommitment : commitment;

  function setIndicatorScore(globalIdx: number, val: number) {
    const next = scores.map((s, i) => (i === globalIdx ? val : s));
    setScores(next);
    writeStorageJson(rubricKey, next);
  }

  const totalRaw = scores.reduce((a, b) => a + b, 0);
  const filledCount = scores.filter((v) => v > 0).length;
  const finalScore = Math.round((totalRaw / 48) * 100);
  const category =
    filledCount < TOTAL_INDICATORS
      ? null
      : finalScore >= 85
        ? { label: "Sangat Baik", tone: "bg-emerald-50 border-emerald-200 text-[#047857]" }
        : finalScore >= 70
          ? { label: "Baik", tone: "bg-cyan-50 border-cyan-200 text-[#0e7490]" }
          : finalScore >= 55
            ? { label: "Cukup — Perlu Penguatan", tone: "bg-amber-50 border-amber-200 text-[#d97706]" }
            : { label: "Perlu Bimbingan", tone: "bg-red-50 border-red-200 text-[#dc2626]" };

  let flatCursor = 0;

  return (
    <div className="space-y-6">
      {/* 1. Kalkulator Audit Energi Listrik & Emisi CO₂ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 print-panel">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
            Aksi Nyata Terukur
          </p>
          <h2 className="text-lg font-bold text-[#0f2942] mt-0.5">
            Kalkulator Audit Energi Listrik &amp; Emisi CO₂
          </h2>
          <p className="text-xs text-[#64748b] mt-0.5">
            Faktor emisi: <strong className="font-mono">0,8 kg CO₂/kWh</strong> · Tarif acuan:{" "}
            <strong className="font-mono">Rp1.500/kWh</strong>.
          </p>
        </div>

        {/* Form tambah alat */}
        <div className="no-print grid gap-2 sm:grid-cols-5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nama alat (mis. Proyektor)"
            className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="sm:col-span-2 grid grid-cols-3 gap-1.5">
            <input
              type="number"
              min={1}
              value={newWatt}
              onChange={(e) => setNewWatt(e.target.value)}
              placeholder="W"
              aria-label="Daya dalam Watt"
              className="rounded-xl border border-slate-300 px-2.5 py-2 text-sm font-mono"
            />
            <input
              type="number"
              min={1}
              value={newQty}
              onChange={(e) => setNewQty(e.target.value)}
              placeholder="Jml"
              aria-label="Jumlah unit"
              className="rounded-xl border border-slate-300 px-2.5 py-2 text-sm font-mono"
            />
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={newHours}
              onChange={(e) => setNewHours(e.target.value)}
              placeholder="Jam"
              aria-label="Jam per hari"
              className="rounded-xl border border-slate-300 px-2.5 py-2 text-sm font-mono"
            />
          </div>
          <button
            type="button"
            onClick={handleAddItem}
            className="px-4 py-2 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-bold"
          >
            + Tambah
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[540px]">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-slate-200 text-[#0f2942]">
                <th className="py-2.5 px-3 font-bold">Perangkat</th>
                <th className="py-2.5 px-3 font-bold">Daya</th>
                <th className="py-2.5 px-3 font-bold">Jml</th>
                <th className="py-2.5 px-3 font-bold">Jam/hari</th>
                <th className="py-2.5 px-3 font-bold">kWh/hari</th>
                <th className="py-2.5 px-3 font-bold">kWh/bulan</th>
                <th className="no-print py-2.5 px-3 font-bold text-right">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {items.map((it) => {
                const day = (it.watt * it.qty * it.hours) / 1000;
                return (
                  <tr key={it.id}>
                    <td className="py-2 px-3 font-sans font-semibold text-[#0f2942]">
                      {it.name}
                    </td>
                    <td className="py-2 px-3">{it.watt} W</td>
                    <td className="py-2 px-3">{it.qty}</td>
                    <td className="py-2 px-3">{it.hours}</td>
                    <td className="py-2 px-3 text-[#0e7490] font-bold">
                      {formatNumberID(day, { maxDecimals: 2 })}
                    </td>
                    <td className="py-2 px-3">
                      {formatNumberID(day * 30, { maxDecimals: 1 })}
                    </td>
                    <td className="no-print py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => persistItems(items.filter((x) => x.id !== it.id))}
                        className="text-xs font-sans font-semibold text-[#dc2626] hover:underline"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          <div className="rounded-xl bg-[#f8fafc] border border-slate-200 p-3">
            <p className="text-[11px] text-[#64748b]">kWh / hari</p>
            <p className="font-mono font-extrabold text-base text-[#0f2942]">
              {formatNumberID(totalKwhDay, { maxDecimals: 2 })} kWh
            </p>
          </div>
          <div className="rounded-xl bg-cyan-50 border border-cyan-200 p-3">
            <p className="text-[11px] text-[#0e7490]">kWh / bulan (30 hr)</p>
            <p className="font-mono font-extrabold text-base text-[#0e7490]">
              {formatNumberID(totalKwhMonth, { maxDecimals: 1 })} kWh
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
            <p className="text-[11px] text-[#b45309]">Estimasi CO₂ Dicegah</p>
            <p className="font-mono font-extrabold text-base text-[#d97706]">
              {formatNumberID(co2SavedKg, { maxDecimals: 1 })} kg CO₂
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
            <p className="text-[11px] text-[#047857]">Penghematan / bulan</p>
            <p className="font-mono font-extrabold text-base text-[#047857]">
              {formatRupiah(rupiahSaved)}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Kotak Banding Hipotesis Awal (Tab 1) & Komitmen Aksi Nyata */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 print-panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#0f2942]">
            Perbandingan Hipotesis Awal &amp; Komitmen Aksi Nyata
          </h2>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print px-3.5 py-2 rounded-xl bg-[#0f2942] hover:bg-[#091b2d] text-white text-xs font-bold"
          >
            Cetak / Simpan PDF
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-amber-50/60 border border-amber-200 p-4">
            <p className="text-xs font-bold uppercase text-[#d97706]">
              Hipotesis Awal (dari Tab 1 — Fenomena)
            </p>
            <p className="mt-2 text-sm text-[#1e293b] leading-relaxed whitespace-pre-wrap">
              {displayedHypothesis.trim()
                ? displayedHypothesis
                : "Belum ada hipotesis awal yang ditulis di Tab 1 (Fenomena)."}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-4">
            <label
              htmlFor={`iklim-commit-${chapterId}`}
              className="block text-xs font-bold uppercase text-[#047857]"
            >
              Komitmen Aksi Nyata Setelah Belajar
            </label>
            <textarea
              id={`iklim-commit-${chapterId}`}
              rows={4}
              value={displayedCommitment}
              onChange={(e) => handleCommitmentChange(e.target.value)}
              placeholder="Aksi hemat energi dan pelestarian lingkungan yang akan saya lakukan pekan ini adalah..."
              className="mt-2 w-full rounded-xl border border-emerald-300 bg-white p-3 text-sm text-[#1e293b]"
            />
            {savedFlag ? (
              <p className="mt-1 text-xs font-medium text-[#047857]">
                Tersimpan otomatis di perangkat ini.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* 3. Rubrik Penilaian Proyek Kampanye Interaktif (/48 × 100) */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel">
        <div className="px-5 py-4 bg-[#f8fafc] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
              Adaptasi Buku Panduan Guru hal. 213
            </p>
            <h2 className="text-lg font-bold text-[#0f2942] mt-0.5">
              Rubrik Penilaian Proyek Kampanye Interaktif
            </h2>
            <p className="text-xs text-[#64748b] mt-0.5">
              4 aspek · 12 indikator (skala 1–4) · Rumus nilai akhir: (Total ÷ 48) × 100
            </p>
          </div>
          <span className="font-mono text-sm font-extrabold px-3 py-1 rounded-full bg-[#0f2942] text-white">
            {totalRaw} / 48 → {finalScore}
          </span>
        </div>

        <div className="p-5 space-y-5">
          {RUBRIC_ASPECTS.map((group) => (
            <div key={group.aspect} className="space-y-2">
              <h3 className="text-sm font-bold text-[#0f2942] border-b border-slate-200 pb-1">
                {group.aspect}
              </h3>
              <div className="space-y-2">
                {group.indicators.map((ind) => {
                  const idx = flatCursor;
                  flatCursor += 1;
                  return (
                    <div
                      key={ind}
                      className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <span className="text-xs sm:text-sm text-[#1e293b]">
                        {ind}
                      </span>
                      <div className="flex gap-1.5 shrink-0">
                        {[1, 2, 3, 4].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setIndicatorScore(idx, val)}
                            aria-label={`Skor ${val} untuk ${ind}`}
                            className={`w-8 h-8 rounded-lg text-xs font-bold border transition-colors ${
                              scores[idx] === val
                                ? "bg-[#0e7490] border-[#0e7490] text-white"
                                : "bg-white border-slate-300 text-[#0f2942] hover:border-[#0e7490]"
                            }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {category ? (
            <div className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-2 ${category.tone}`}>
              <p className="font-extrabold text-sm sm:text-base">
                Skor Akhir: {totalRaw}/48 × 100 = {finalScore}
              </p>
              <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-white/80">
                Kategori: {category.label}
              </span>
            </div>
          ) : (
            <p className="text-xs text-[#64748b]">
              Indikator dinilai: {filledCount}/{TOTAL_INDICATORS}. Klik skala 1–4 pada
              semua indikator untuk melihat kategori capaian.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

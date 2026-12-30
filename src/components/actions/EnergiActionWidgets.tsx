"use client";

import { useEffect, useState } from "react";
import { formatNumberID, formatRupiah } from "@/lib/format";
import {
  buildChapterKey,
  readStorageJson,
  writeStorageJson,
} from "@/lib/safeStorage";

interface EnergiActionWidgetsProps {
  subjectSlug: string;
  grade: string;
  chapterId: string;
}

interface ApplianceRow {
  id: number;
  name: string;
  watt: number;
  hours: number;
}

interface PrototypeDraft {
  title: string;
  stageAwal: string;
  stageUji: string;
  stageAkhir: string;
}

const DEFAULT_APPLIANCES: ApplianceRow[] = [
  { id: 1, name: "Televisi", watt: 200, hours: 5 },
  { id: 2, name: "Lampu LED", watt: 20, hours: 10 },
];

const HABIT_ITEMS = [
  "Saya mematikan lampu saat meninggalkan ruangan yang tidak dipakai.",
  "Saya mencabut pengisi daya HP dari stopkontak setelah baterai penuh.",
  "Saya memanfaatkan cahaya matahari alami di siang hari sebelum menyalakan lampu.",
  "Saya mematikan kipas angin atau AC saat ruangan kosong.",
  "Saya mengatur suhu AC atau penggunaan peralatan elektronik secara hemat.",
  "Saya memilih berjalan kaki, bersepeda, atau transportasi umum untuk jarak dekat.",
  "Saya menggunakan air secukupnya agar pompa listrik tidak bekerja berlebihan.",
  "Saya mengingatkan anggota keluarga atau teman untuk menghemat listrik.",
];

const ATTITUDE_ITEMS = [
  "Penggunaan energi terbarukan penting untuk menjaga bumi bagi generasi mendatang.",
  "Saya percaya kebiasaan kecil siswa di rumah dapat mengurangi pemborosan energi.",
  "Sekolah sebaiknya menjadi contoh dalam menghemat listrik dan air.",
  "Saya tertarik mempelajari teknologi panel surya, mikrohidro, atau angin.",
  "Kenyamanan pribadi tidak boleh mengabaikan dampak lingkungan dari boros energi.",
  "Data efisiensi alat listrik perlu diperhatikan sebelum membeli perangkat baru.",
  "Energi fosil yang terus dibakar memperburuk kualitas udara dan iklim.",
  "Saya bersedia berdiskusi atau berkampanye tentang gaya hidup hemat energi.",
  "Keterbukaan dan kejujuran data penting dalam menilai kinerja energi terbarukan.",
  "Saya merasa bertanggung jawab merawat fasilitas listrik di sekolah maupun rumah.",
];

export default function EnergiActionWidgets({
  subjectSlug,
  grade,
  chapterId,
}: EnergiActionWidgetsProps) {
  /* 1. Kalkulator kWh */
  const [tariff, setTariff] = useState(2000);
  const [appliances, setAppliances] = useState<ApplianceRow[]>(DEFAULT_APPLIANCES);
  const [newName, setNewName] = useState("");
  const [newWatt, setNewWatt] = useState("100");
  const [newHours, setNewHours] = useState("4");

  /* 2. Rancangan Prototipe Aktivitas 6.7 */
  const protoKey = buildChapterKey(subjectSlug, grade, chapterId, "prototype");
  const [proto, setProto] = useState<PrototypeDraft>({
    title: "",
    stageAwal: "",
    stageUji: "",
    stageAkhir: "",
  });
  const [protoSaved, setProtoSaved] = useState(false);

  /* 3. Angket DeWaters 2013 */
  const surveyKey = buildChapterKey(subjectSlug, grade, chapterId, "survey");
  const [habits, setHabits] = useState<number[]>(() => Array(8).fill(0));
  const [attitudes, setAttitudes] = useState<number[]>(() => Array(10).fill(0));
  const [openAttitude, setOpenAttitude] = useState(false);

  useEffect(() => {
    const savedProto = readStorageJson<Partial<PrototypeDraft>>(protoKey, {});
    setProto({
      title: typeof savedProto.title === "string" ? savedProto.title : "",
      stageAwal:
        typeof savedProto.stageAwal === "string" ? savedProto.stageAwal : "",
      stageUji:
        typeof savedProto.stageUji === "string" ? savedProto.stageUji : "",
      stageAkhir:
        typeof savedProto.stageAkhir === "string" ? savedProto.stageAkhir : "",
    });

    const savedSurvey = readStorageJson<{
      habits?: number[];
      attitudes?: number[];
    }>(surveyKey, {});
    if (Array.isArray(savedSurvey.habits) && savedSurvey.habits.length === 8) {
      setHabits(savedSurvey.habits);
    }
    if (
      Array.isArray(savedSurvey.attitudes) &&
      savedSurvey.attitudes.length === 10
    ) {
      setAttitudes(savedSurvey.attitudes);
    }
  }, [protoKey, surveyKey]);

  const totalWhDay = appliances.reduce((sum, a) => sum + a.watt * a.hours, 0);
  const totalKwhDay = totalWhDay / 1000;
  const totalKwhMonth = totalKwhDay * 30;
  const totalRpMonth = totalKwhMonth * tariff;

  function addAppliance() {
    const w = Number(newWatt);
    const h = Number(newHours);
    if (!newName.trim() || !Number.isFinite(w) || w <= 0 || !Number.isFinite(h) || h <= 0) {
      return;
    }
    setAppliances((prev) => [
      ...prev,
      { id: Date.now() + prev.length, name: newName.trim(), watt: w, hours: h },
    ]);
    setNewName("");
  }

  function updateProto(patch: Partial<PrototypeDraft>) {
    const next = { ...proto, ...patch };
    setProto(next);
    writeStorageJson(protoKey, next);
    setProtoSaved(true);
    window.setTimeout(() => setProtoSaved(false), 1800);
  }

  function updateHabit(idx: number, val: number) {
    const next = habits.map((h, i) => (i === idx ? val : h));
    setHabits(next);
    writeStorageJson(surveyKey, { habits: next, attitudes });
  }

  function updateAttitude(idx: number, val: number) {
    const next = attitudes.map((a, i) => (i === idx ? val : a));
    setAttitudes(next);
    writeStorageJson(surveyKey, { habits, attitudes: next });
  }

  const habitAnswered = habits.filter((v) => v > 0).length;
  const habitScore = habits.reduce((a, b) => a + b, 0);
  const habitLevel =
    habitAnswered < 8
      ? null
      : habitScore <= 16
        ? {
            label: "Perlu membangun kebiasaan hemat energi",
            tone: "bg-red-50 border-red-200 text-[#dc2626]",
          }
        : habitScore <= 24
          ? {
              label: "Sudah baik, perlu terus ditingkatkan",
              tone: "bg-amber-50 border-amber-200 text-[#d97706]",
            }
          : {
              label: "Lanjutkan kebiasaan baik!",
              tone: "bg-emerald-50 border-emerald-200 text-[#047857]",
            };

  const attAnswered = attitudes.filter((v) => v > 0).length;
  const attScore = attitudes.reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      {/* 1. Kalkulator kWh & Biaya Listrik */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 print-panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0e7490]">
              Audit Energi Rumah
            </p>
            <h2 className="text-lg font-bold text-[#0f2942] mt-0.5">
              Kalkulator kWh &amp; Biaya Listrik Harian
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="tariff-input" className="font-semibold text-[#64748b]">
              Tarif (Rp/kWh):
            </label>
            <input
              id="tariff-input"
              type="number"
              min={100}
              step={100}
              value={tariff}
              onChange={(e) => setTariff(Math.max(0, Number(e.target.value)))}
              className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold text-[#0f2942]"
            />
          </div>
        </div>

        {/* Form Tambah Alat */}
        <div className="no-print grid gap-2 sm:grid-cols-4">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nama alat (mis. Kipas)"
            className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={1}
              value={newWatt}
              onChange={(e) => setNewWatt(e.target.value)}
              placeholder="Watt"
              aria-label="Daya dalam Watt"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={newHours}
              onChange={(e) => setNewHours(e.target.value)}
              placeholder="Jam"
              aria-label="Lama nyala per hari dalam jam"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <button
            type="button"
            onClick={addAppliance}
            className="px-4 py-2 rounded-xl bg-[#0e7490] hover:bg-[#0b5d73] text-white text-sm font-bold transition-colors"
          >
            + Tambah Alat
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[520px]">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-slate-200 text-[#0f2942]">
                <th className="py-2.5 px-3 font-bold">Alat</th>
                <th className="py-2.5 px-3 font-bold">Daya (W)</th>
                <th className="py-2.5 px-3 font-bold">Jam/hari</th>
                <th className="py-2.5 px-3 font-bold">Wh/hari</th>
                <th className="py-2.5 px-3 font-bold">kWh/hari</th>
                <th className="py-2.5 px-3 font-bold">kWh/bulan</th>
                <th className="no-print py-2.5 px-3 font-bold text-right">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {appliances.map((a) => {
                const wh = a.watt * a.hours;
                const kwhDay = wh / 1000;
                return (
                  <tr key={a.id}>
                    <td className="py-2 px-3 font-sans font-semibold text-[#0f2942]">
                      {a.name}
                    </td>
                    <td className="py-2 px-3">{a.watt}</td>
                    <td className="py-2 px-3">{a.hours}</td>
                    <td className="py-2 px-3">{formatNumberID(wh)}</td>
                    <td className="py-2 px-3 text-[#0e7490] font-bold">
                      {formatNumberID(kwhDay, { maxDecimals: 2 })}
                    </td>
                    <td className="py-2 px-3">
                      {formatNumberID(kwhDay * 30, { maxDecimals: 1 })}
                    </td>
                    <td className="no-print py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setAppliances((prev) => prev.filter((item) => item.id !== a.id))
                        }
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

        <div className="grid gap-3 sm:grid-cols-4 text-sm">
          <div className="rounded-xl bg-[#f8fafc] border border-slate-200 p-3">
            <p className="text-[11px] text-[#64748b]">Total Wh/hari</p>
            <p className="font-mono font-extrabold text-[#0f2942] text-base">
              {formatNumberID(totalWhDay)} Wh
            </p>
          </div>
          <div className="rounded-xl bg-cyan-50 border border-cyan-200 p-3">
            <p className="text-[11px] text-[#0e7490]">Total kWh/hari</p>
            <p className="font-mono font-extrabold text-[#0e7490] text-base">
              {formatNumberID(totalKwhDay, { maxDecimals: 2 })} kWh
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 border border-slate-300 p-3">
            <p className="text-[11px] text-[#64748b]">Total kWh/bulan</p>
            <p className="font-mono font-extrabold text-[#0f2942] text-base">
              {formatNumberID(totalKwhMonth, { maxDecimals: 1 })} kWh
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
            <p className="text-[11px] text-[#047857]">Estimasi Biaya/bulan</p>
            <p className="font-mono font-extrabold text-[#047857] text-base">
              {formatRupiah(totalRpMonth)}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Template Rancangan Prototipe Energi Sederhana (Aktivitas 6.7) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 print-panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
              Adaptasi Aktivitas 6.7 · SDG 7
            </p>
            <h2 className="text-lg font-bold text-[#0f2942] mt-0.5">
              Template Rancangan Prototipe Energi Sederhana
            </h2>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print px-3.5 py-2 rounded-xl bg-[#0f2942] hover:bg-[#091b2d] text-white text-xs font-bold"
          >
            Cetak / Simpan PDF
          </button>
        </div>

        <div>
          <label htmlFor="proto-title" className="block text-xs font-bold text-[#0f2942]">
            Nama Gagasan Prototipe
          </label>
          <input
            id="proto-title"
            type="text"
            value={proto.title}
            onChange={(e) => updateProto({ title: e.target.value })}
            placeholder="Contoh: Kincir Air Mini Pengisi Daya LED Taman"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-[#f8fafc] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="proto-awal" className="block text-xs font-bold text-[#0f2942]">
              1. Tahap Awal (Masalah &amp; Sketsa)
            </label>
            <textarea
              id="proto-awal"
              rows={4}
              value={proto.stageAwal}
              onChange={(e) => updateProto({ stageAwal: e.target.value })}
              placeholder="Sumber energi lokal, alat/bahan, dan desain awal..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-[#f8fafc] p-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="proto-uji" className="block text-xs font-bold text-[#0f2942]">
              2. Tahap Uji Coba (Hasil &amp; Kendala)
            </label>
            <textarea
              id="proto-uji"
              rows={4}
              value={proto.stageUji}
              onChange={(e) => updateProto({ stageUji: e.target.value })}
              placeholder="Data pengamatan uji coba dan kendala yang ditemukan..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-[#f8fafc] p-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="proto-akhir" className="block text-xs font-bold text-[#0f2942]">
              3. Perbaikan Akhir &amp; Kesimpulan
            </label>
            <textarea
              id="proto-akhir"
              rows={4}
              value={proto.stageAkhir}
              onChange={(e) => updateProto({ stageAkhir: e.target.value })}
              placeholder="Penyempurnaan alat agar lebih efisien dan ramah lingkungan..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-[#f8fafc] p-3 text-sm"
            />
          </div>
        </div>
        {protoSaved ? (
          <p className="text-xs font-medium text-[#047857]">
            Rancangan tersimpan otomatis di perangkat ini.
          </p>
        ) : null}
      </section>

      {/* 3. Angket Kebiasaan & Sikap Hemat Energi (DeWaters 2013) */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs print-panel">
        <div className="px-5 py-4 bg-[#f8fafc] border-b border-slate-200">
          <p className="text-xs font-bold uppercase tracking-wider text-[#d97706]">
            Adaptasi DeWaters (2013) · Buku Siswa hal. 146–147
          </p>
          <h2 className="text-lg font-bold text-[#0f2942] mt-0.5">
            Angket Refleksi Kebiasaan &amp; Sikap Hemat Energi
          </h2>
          <p className="text-xs text-[#64748b] mt-0.5">
            Bagian A (8 item kebiasaan): 1 = Tidak Pernah, 2 = Jarang, 3 = Sering, 4 = Selalu.
          </p>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-3">
            {HABIT_ITEMS.map((item, idx) => (
              <div
                key={item}
                className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <p className="text-xs sm:text-sm text-[#1e293b]">
                  <span className="font-bold text-[#0f2942] mr-1.5">
                    {idx + 1}.
                  </span>
                  {item}
                </p>
                <div className="flex gap-1.5 shrink-0">
                  {[1, 2, 3, 4].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateHabit(idx, val)}
                      aria-label={`Skor ${val} untuk item ${idx + 1}`}
                      className={`w-8 h-8 rounded-lg text-xs font-bold border transition-colors ${
                        habits[idx] === val
                          ? "bg-[#0e7490] border-[#0e7490] text-white"
                          : "bg-white border-slate-300 text-[#0f2942] hover:border-[#0e7490]"
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {habitLevel ? (
            <div className={`rounded-xl border p-4 text-sm ${habitLevel.tone}`}>
              <p className="font-extrabold">
                Skor Kebiasaan: {habitScore} / 32 — {habitLevel.label}
              </p>
            </div>
          ) : (
            <p className="text-xs text-[#64748b]">
              Terisi {habitAnswered}/8 pernyataan kebiasaan.
            </p>
          )}

          {/* Accordion 10 item sikap */}
          <div className="border-t border-slate-200 pt-4">
            <button
              type="button"
              aria-expanded={openAttitude}
              onClick={() => setOpenAttitude((prev) => !prev)}
              className="w-full rounded-xl border border-slate-300 bg-[#f8fafc] hover:border-[#0e7490] px-4 py-3 flex items-center justify-between gap-2 text-left transition-colors"
            >
              <div>
                <p className="font-bold text-sm text-[#0f2942]">
                  Bagian B: 10 Pernyataan Sikap Hemat Energi
                </p>
                <p className="text-[11px] text-[#64748b]">
                  1 = Sangat Tidak Setuju · 2 = Tidak Setuju · 3 = Setuju · 4 = Sangat Setuju
                  {attAnswered > 0 ? ` · Terisi ${attAnswered}/10 (Skor ${attScore}/40)` : ""}
                </p>
              </div>
              <span className="text-xs font-bold text-[#0e7490]">
                {openAttitude ? "Tutup ▲" : "Buka ▼"}
              </span>
            </button>

            {openAttitude ? (
              <div className="mt-3 space-y-2.5">
                {ATTITUDE_ITEMS.map((item, idx) => (
                  <div
                    key={item}
                    className="rounded-xl border border-slate-200 bg-white p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <p className="text-xs sm:text-sm text-[#1e293b]">
                      <span className="font-bold text-[#0f2942] mr-1.5">
                        {idx + 1}.
                      </span>
                      {item}
                    </p>
                    <div className="flex gap-1.5 shrink-0">
                      {[1, 2, 3, 4].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => updateAttitude(idx, val)}
                          aria-label={`Skor sikap ${val} untuk item ${idx + 1}`}
                          className={`w-8 h-8 rounded-lg text-xs font-bold border transition-colors ${
                            attitudes[idx] === val
                              ? "bg-[#047857] border-[#047857] text-white"
                              : "bg-white border-slate-300 text-[#0f2942] hover:border-[#047857]"
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}

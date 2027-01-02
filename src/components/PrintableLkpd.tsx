import {
  getObjectiveCode,
  getObjectiveStatusMeta,
  getObjectiveText,
} from "@/lib/format";
import type { ModuleData, QuizQuestion } from "@/types/emodul";

interface PrintableLkpdProps {
  moduleData: ModuleData;
  subjectName: string;
  gradeLabel: string;
  hypothesis?: string;
  commitment?: string;
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

function getQuestionType(q: QuizQuestion) {
  return q.type ?? "single";
}

function getRightOptions(q: QuizQuestion): string[] {
  if (q.rightOptions?.length) return q.rightOptions;
  return (q.pairs ?? []).map((p) => p.right);
}

function renderObservationTable(moduleData: ModuleData) {
  const labType = moduleData.labConfig.type;

  if (labType === "measurement-suite") {
    return (
      <div className="space-y-1.5">
        <p className="text-[8.5pt] text-slate-700">
          Catat 5 kali pengulangan pengukuran massa dan volume celup sampel baut
          apa adanya (tanpa membulatkan data mentah):
        </p>
        <table className="w-full border-collapse border border-slate-700 text-[8.5pt]">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-700 px-2 py-1 text-center w-10">
                Uji ke-
              </th>
              <th className="border border-slate-700 px-2 py-1 text-left">
                Jenis Baut
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                Massa m (g)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                V₀ (mL)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                Vₜ (mL)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                ΔV (cm³)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                ρ = m/ΔV (g/cm³)
              </th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((n) => (
              <tr key={n}>
                <td className="border border-slate-700 px-2 py-2.5 text-center">
                  {n}
                </td>
                <td className="border border-slate-700 px-2 py-2.5" />
                <td className="border border-slate-700 px-2 py-2.5" />
                <td className="border border-slate-700 px-2 py-2.5" />
                <td className="border border-slate-700 px-2 py-2.5" />
                <td className="border border-slate-700 px-2 py-2.5" />
                <td className="border border-slate-700 px-2 py-2.5" />
              </tr>
            ))}
            <tr className="bg-slate-50 font-semibold">
              <td
                colSpan={6}
                className="border border-slate-700 px-2 py-1.5 text-right"
              >
                Rata-rata ρ̄ ± Δρ (g/cm³) &nbsp;/&nbsp; KR (%):
              </td>
              <td className="border border-slate-700 px-2 py-1.5" />
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (labType === "energy-suite") {
    return (
      <div className="space-y-1.5">
        <p className="text-[8.5pt] text-slate-700">
          Catat hasil pengamatan Virtual Lab Energi (EP/EK/EM kincir air atau
          efisiensi pantulan bola):
        </p>
        <table className="w-full border-collapse border border-slate-700 text-[8.5pt]">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-700 px-2 py-1 text-center w-10">
                No
              </th>
              <th className="border border-slate-700 px-2 py-1 text-left">
                Posisi / Skenario
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                Massa m (kg)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                Tinggi h (m)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                EP (J)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                EK (J)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                EM / η (%)
              </th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((n) => (
              <tr key={n}>
                <td className="border border-slate-700 px-2 py-2.5 text-center">
                  {n}
                </td>
                <td className="border border-slate-700 px-2 py-2.5" />
                <td className="border border-slate-700 px-2 py-2.5" />
                <td className="border border-slate-700 px-2 py-2.5" />
                <td className="border border-slate-700 px-2 py-2.5" />
                <td className="border border-slate-700 px-2 py-2.5" />
                <td className="border border-slate-700 px-2 py-2.5" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (labType === "greenhouse") {
    return (
      <div className="space-y-1.5">
        <p className="text-[8.5pt] text-slate-700">
          Catat hasil simulasi neraca energi &amp; efek rumah kaca untuk setiap
          skenario:
        </p>
        <table className="w-full border-collapse border border-slate-700 text-[8.5pt]">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-700 px-2 py-1 text-center w-10">
                No
              </th>
              <th className="border border-slate-700 px-2 py-1 text-left">
                Skenario
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                CO₂ (ppm)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                Albedo (%)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                Diserap (W/m²)
              </th>
              <th className="border border-slate-700 px-2 py-1 text-center">
                Suhu (°C)
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              "Tanpa GRK",
              "Pra-Industri 1850",
              "Saat Ini (420 ppm)",
              "600 ppm, Albedo 30%",
              "600 ppm, Albedo 25%",
            ].map((label, idx) => (
              <tr key={label}>
                <td className="border border-slate-700 px-2 py-2 text-center">
                  {idx + 1}
                </td>
                <td className="border border-slate-700 px-2 py-2">{label}</td>
                <td className="border border-slate-700 px-2 py-2" />
                <td className="border border-slate-700 px-2 py-2" />
                <td className="border border-slate-700 px-2 py-2" />
                <td className="border border-slate-700 px-2 py-2" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <p className="text-[8.5pt] text-slate-700">
        Catat data pengamatan, perhitungan, atau studi kasus untuk bab ini secara
        jujur apa adanya:
      </p>
      <table className="w-full border-collapse border border-slate-700 text-[8.5pt]">
        <thead>
          <tr className="bg-slate-100">
            <th className="border border-slate-700 px-2 py-1 text-center w-10">
              No
            </th>
            <th className="border border-slate-700 px-2 py-1 text-left">
              Variabel / Kasus
            </th>
            <th className="border border-slate-700 px-2 py-1 text-center">
              Nilai / Hasil
            </th>
            <th className="border border-slate-700 px-2 py-1 text-center">
              Satuan
            </th>
            <th className="border border-slate-700 px-2 py-1 text-left">
              Keterangan / Analisis
            </th>
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3, 4, 5].map((n) => (
            <tr key={n}>
              <td className="border border-slate-700 px-2 py-2.5 text-center">
                {n}
              </td>
              <td className="border border-slate-700 px-2 py-2.5" />
              <td className="border border-slate-700 px-2 py-2.5" />
              <td className="border border-slate-700 px-2 py-2.5" />
              <td className="border border-slate-700 px-2 py-2.5" />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PrintableLkpd({
  moduleData,
  subjectName,
  gradeLabel,
  hypothesis = "",
  commitment = "",
}: PrintableLkpdProps) {
  const objectiveQuestions = moduleData.quiz.filter(
    (q) => getQuestionType(q) !== "essay"
  );
  const essayQuestions = moduleData.quiz.filter(
    (q) => getQuestionType(q) === "essay"
  );

  return (
    <article className="print-only text-black bg-white space-y-4">
      {/* KOP LKPD RESMI */}
      <header className="border-b-2 border-black pb-3 space-y-2.5 print-avoid-break">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/logo-emodul.webp"
              alt="Logo E-Modul SMAM 18 Jakarta"
              className="w-11 h-11 rounded-full object-cover border border-slate-400 shrink-0"
            />
            <div>
              <p className="text-[8.5pt] font-bold uppercase tracking-wider text-slate-700">
                Lembar Kerja Peserta Didik (LKPD) &middot; SMA Muhammadiyah 18
                Jakarta
              </p>
              <h1 className="text-[13.5pt] font-extrabold leading-tight mt-0.5">
                Bab {moduleData.order}: {moduleData.title}
              </h1>
              <p className="text-[8.5pt] text-slate-700">
                {subjectName} &middot; {gradeLabel} (Fase E) &middot; Semester{" "}
                {moduleData.semester === 1 ? "Ganjil" : "Genap"}
              </p>
            </div>
          </div>
          <div className="border border-slate-700 rounded px-2.5 py-1.5 text-center shrink-0">
            <p className="text-[7pt] font-bold uppercase tracking-wider text-slate-600">
              Nilai
            </p>
            <div className="w-14 h-6" />
          </div>
        </div>

        {/* Kolom Identitas Siswa */}
        <div className="grid grid-cols-3 gap-3 border border-slate-700 rounded px-3 py-2 text-[8.5pt]">
          <div>
            <strong>Nama:</strong> __________________________
          </div>
          <div>
            <strong>Kelas / Absen:</strong> _________________
          </div>
          <div>
            <strong>Tanggal:</strong> _____________________
          </div>
        </div>

        {/* Ayat ISMUBA */}
        <div className="border-l-2 border-slate-800 bg-slate-50 px-3 py-1.5 text-[8.5pt]">
          <p className="italic">
            &ldquo;{moduleData.ayat.translation}&rdquo;
          </p>
          <p className="font-bold text-[8pt] mt-0.5">
            {moduleData.ayat.ref} &mdash; {moduleData.ayat.reflection}
          </p>
        </div>
      </header>

      {/* A. TUJUAN PEMBELAJARAN */}
      <section className="space-y-1 print-avoid-break">
        <h2 className="text-[10pt] font-bold uppercase border-b border-slate-400 pb-0.5">
          A. Tujuan Pembelajaran
        </h2>
        <ol className="list-decimal list-inside text-[8.5pt] space-y-0.5 pl-1">
          {moduleData.objectives.map((obj, idx) => {
            const text = getObjectiveText(obj);
            const code = getObjectiveCode(obj);
            const statusMeta = getObjectiveStatusMeta(obj);
            return (
              <li key={`${code ?? idx}-${text}`}>
                {code ? <strong>{code}: </strong> : null}
                {text}
                {statusMeta ? (
                  <span className="text-[7.5pt] text-slate-600">
                    {" "}
                    [{statusMeta.label}]
                  </span>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>

      {/* B. RINGKASAN FENOMENA & HIPOTESIS */}
      <section className="space-y-2 print-avoid-break">
        <h2 className="text-[10pt] font-bold uppercase border-b border-slate-400 pb-0.5">
          B. Ringkasan Fenomena &amp; Hipotesis Awal
        </h2>
        <div className="space-y-2">
          {moduleData.phenomena.map((item, idx) => (
            <div
              key={item.id}
              className="border border-slate-400 rounded px-2.5 py-1.5 text-[8.5pt] print-avoid-break"
            >
              <p className="font-bold">
                {idx + 1}. {item.title}
              </p>
              <p className="mt-0.5 text-slate-800">{item.summary}</p>
              <p className="mt-0.5 italic text-slate-900">
                <strong>Pemantik:</strong> {item.promptQuestion}
              </p>
            </div>
          ))}
        </div>

        <div className="border border-slate-700 rounded p-2.5 space-y-1 text-[8.5pt] print-avoid-break">
          <p className="font-bold">Hipotesis Awal Siswa:</p>
          {hypothesis.trim() ? (
            <p className="min-h-[38px] whitespace-pre-wrap">{hypothesis}</p>
          ) : (
            <div className="space-y-3 pt-2">
              <div className="border-b border-dotted border-slate-500 h-3" />
              <div className="border-b border-dotted border-slate-500 h-3" />
              <div className="border-b border-dotted border-slate-500 h-3" />
            </div>
          )}
        </div>
      </section>

      {/* C. TABEL PENGAMATAN VIRTUAL LAB */}
      <section className="space-y-2 print-avoid-break">
        <h2 className="text-[10pt] font-bold uppercase border-b border-slate-400 pb-0.5">
          C. Tabel Pengamatan &amp; Analisis ({moduleData.labConfig.title})
        </h2>
        {renderObservationTable(moduleData)}

        {moduleData.labConfig.analysisQuestions?.length ? (
          <div className="space-y-2 pt-1">
            {moduleData.labConfig.analysisQuestions.map((aq, idx) => (
              <div key={aq.q} className="text-[8.5pt] print-avoid-break">
                <p className="font-semibold">
                  {idx + 1}. {aq.q}
                </p>
                <div className="border-b border-dotted border-slate-500 h-4 mt-1" />
                <div className="border-b border-dotted border-slate-500 h-4" />
              </div>
            ))}
          </div>
        ) : null}
      </section>

      {/* D. LEMBAR SOAL 10 PILIHAN GANDA */}
      <section className="space-y-2.5 print-page-break">
        <h2 className="text-[10pt] font-bold uppercase border-b border-slate-400 pb-0.5">
          D. Evaluasi Bagian 1 &mdash; Pilihan Ganda (
          {objectiveQuestions.length} Soal)
        </h2>
        <div className="space-y-3">
          {objectiveQuestions.map((q, index) => {
            const qType = getQuestionType(q);
            return (
              <div
                key={q.id}
                className="text-[8.5pt] space-y-1 print-avoid-break"
              >
                <p className="font-semibold leading-snug">
                  {index + 1}. {q.question}{" "}
                  <span className="font-normal text-[7.5pt] uppercase text-slate-600">
                    [
                    {qType === "complex"
                      ? "PG Kompleks — pilih lebih dari 1"
                      : qType === "matching"
                        ? "Mencocokkan"
                        : "PG Biasa"}
                    ]
                  </span>
                </p>

                {qType === "single" ? (
                  <div className="grid grid-cols-1 gap-0.5 pl-4">
                    {(q.options ?? []).map((opt, optIdx) => (
                      <p key={`${q.id}-${optIdx}`}>
                        {OPTION_LETTERS[optIdx] ?? optIdx + 1}. {opt}
                      </p>
                    ))}
                  </div>
                ) : null}

                {qType === "complex" ? (
                  <div className="grid grid-cols-1 gap-0.5 pl-4">
                    {(q.options ?? []).map((opt, optIdx) => (
                      <p key={`${q.id}-${optIdx}`}>
                        &#9744; {opt}
                      </p>
                    ))}
                  </div>
                ) : null}

                {qType === "matching" ? (
                  <table className="w-full border-collapse border border-slate-500 text-[8pt] mt-1 ml-2">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-500 px-2 py-0.5 text-left w-[42%]">
                          Kolom A (Pernyataan)
                        </th>
                        <th className="border border-slate-500 px-2 py-0.5 text-center w-[12%]">
                          Pasangan
                        </th>
                        <th className="border border-slate-500 px-2 py-0.5 text-left w-[46%]">
                          Kolom B (Pilihan)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {(q.pairs ?? []).map((pair, pIdx) => (
                        <tr key={`${q.id}-row-${pIdx}`}>
                          <td className="border border-slate-500 px-2 py-1">
                            {pIdx + 1}. {pair.left}
                          </td>
                          <td className="border border-slate-500 px-2 py-1 text-center">
                            {pIdx + 1} &rarr; ( ... )
                          </td>
                          <td className="border border-slate-500 px-2 py-1">
                            {OPTION_LETTERS[pIdx] ?? pIdx + 1}.{" "}
                            {getRightOptions(q)[pIdx] ?? ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {/* E. LEMBAR SOAL 5 ESAI / URAIAN */}
      <section className="space-y-3 pt-2">
        <h2 className="text-[10pt] font-bold uppercase border-b border-slate-400 pb-0.5">
          E. Evaluasi Bagian 2 &mdash; Esai / Uraian ({essayQuestions.length}{" "}
          Soal)
        </h2>
        <div className="space-y-3">
          {essayQuestions.map((q, idx) => (
            <div key={q.id} className="text-[8.5pt] print-avoid-break">
              <p className="font-semibold leading-snug">
                {objectiveQuestions.length + idx + 1}. {q.question}
              </p>
              <div className="space-y-3.5 pt-2.5 pl-3">
                <div className="border-b border-dotted border-slate-500 h-2.5" />
                <div className="border-b border-dotted border-slate-500 h-2.5" />
                <div className="border-b border-dotted border-slate-500 h-2.5" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* F. REFLEKSI & TANDA TANGAN */}
      <section className="pt-2 space-y-3 print-avoid-break">
        <h2 className="text-[10pt] font-bold uppercase border-b border-slate-400 pb-0.5">
          F. Refleksi Diri &amp; Komitmen
        </h2>
        <div className="border border-slate-600 rounded p-2.5 text-[8.5pt] min-h-[46px]">
          {commitment.trim() ? (
            <p className="whitespace-pre-wrap">{commitment}</p>
          ) : (
            <div className="space-y-3 pt-1">
              <div className="border-b border-dotted border-slate-500 h-3" />
              <div className="border-b border-dotted border-slate-500 h-3" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-8 pt-2 text-[8.5pt] text-center">
          <div>
            <p>Mengetahui, Guru Mata Pelajaran</p>
            <div className="h-12" />
            <p className="font-semibold">( __________________________ )</p>
          </div>
          <div>
            <p>Jakarta, _____________________</p>
            <div className="h-12" />
            <p className="font-semibold">( __________________________ )</p>
          </div>
        </div>
      </section>
    </article>
  );
}

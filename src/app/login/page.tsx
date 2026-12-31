"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRightIcon } from "@/components/PortalIcons";
import {
  clearPortalSession,
  getGradeLabel,
  getPortalSession,
  GRADE_OPTIONS,
  setPortalSession,
  type GradeLevel,
  type PortalSession,
} from "@/lib/portalSession";

type LoginTab = "student" | "staff";
type StaffRole = "teacher" | "admin";

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<LoginTab>("student");
  const [studentName, setStudentName] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>("10");
  const [staffRole, setStaffRole] = useState<StaffRole>("teacher");
  const [staffName, setStaffName] = useState("");
  const [currentSession, setCurrentSession] = useState<PortalSession | null>(
    null
  );

  useEffect(() => {
    const existing = getPortalSession();
    const frameId = window.requestAnimationFrame(() => {
      setCurrentSession(existing);
      if (existing?.role === "student" && existing.grade) {
        setSelectedGrade(existing.grade);
        setStudentName(existing.name === "Siswa" ? "" : existing.name);
      } else if (existing?.role === "teacher" || existing?.role === "admin") {
        setActiveTab("staff");
        setStaffRole(existing.role);
        setStaffName(
          existing.name === "Guru" || existing.name === "Admin"
            ? ""
            : existing.name
        );
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  function handleStudentSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPortalSession({
      role: "student",
      name: studentName.trim() || "Siswa",
      grade: selectedGrade,
    });
    router.push("/#katalog");
  }

  function handleStaffSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPortalSession({
      role: staffRole,
      name: staffName.trim() || (staffRole === "admin" ? "Admin" : "Guru"),
    });
    router.push("/studio");
  }

  function handleLogout() {
    clearPortalSession();
    setCurrentSession(null);
  }

  return (
    <div className="min-h-[calc(100svh-64px)] bg-slate-50 py-10 sm:py-14 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-5xl rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-[0_24px_60px_-24px_rgba(4,17,34,0.22)] grid grid-cols-1 lg:grid-cols-12">
        {/* Panel Kiri Visual */}
        <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[540px] bg-[#041122] overflow-hidden flex flex-col justify-between p-7 sm:p-9 text-white">
          <Image
            src="/media/hero-smam18.webp"
            alt="Gedung SMA Muhammadiyah 18 Jakarta"
            fill
            priority
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="object-cover object-[70%_center]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#041122]/92 via-[#0B2545]/82 to-[#041122]/72"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(56, 189, 248, 0.9) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />

          <div className="relative z-10 flex items-center gap-3.5">
            <span className="h-14 w-14 rounded-full overflow-hidden shrink-0 ring-2 ring-[#D4A33A]/60 bg-[#061830] shadow-lg flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/logo-emodul.webp"
                alt="Logo E-Modul SMAM 18"
                className="h-full w-full object-cover scale-[1.03]"
              />
            </span>
            <div>
              <p className="text-lg font-extrabold tracking-tight leading-none">
                E-MODUL
              </p>
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#F5D37A] uppercase mt-1">
                SMAM 18 JAKARTA
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-[#F0C04A]/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F5D37A]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F0C04A]" />
              <span>School of Champion</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Akses Terarah Sesuai Peran &amp; Jenjang Kelas.
            </h1>
            <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">
              Pilih kelas belajar Anda sebagai siswa atau masuk ke panel guru
              dan admin untuk meninjau panduan serta pratinjau studio.
            </p>
          </div>
        </div>

        {/* Panel Kanan Form */}
        <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200/90 px-3 py-1 text-[11px] font-bold text-amber-800">
                Mode Pratinjau Lokal
              </span>
              <Link
                href="/"
                className="text-xs font-semibold text-slate-500 hover:text-[#0B2545] transition-colors"
              >
                &larr; Kembali ke Beranda
              </Link>
            </div>

            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              Sesi disimpan sementara di perangkat ini. Autentikasi server dan
              database akan disambungkan pada tahap berikutnya.
            </p>

            {/* Status sesi aktif jika sudah login */}
            {currentSession ? (
              <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-700 min-w-0">
                  <span className="font-bold text-[#0B2545]">Sesi aktif:</span>{" "}
                  {currentSession.name} (
                  {currentSession.role === "student" && currentSession.grade
                    ? `Siswa ${getGradeLabel(currentSession.grade)}`
                    : currentSession.role === "admin"
                      ? "Admin"
                      : "Guru Mapel"}
                  )
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs font-bold text-red-600 hover:text-red-700 transition-colors shrink-0"
                >
                  Keluar Sesi
                </button>
              </div>
            ) : null}

            {/* 2 Tab Peran */}
            <div
              role="tablist"
              aria-label="Pilih peran masuk"
              className="mt-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "student"}
                onClick={() => setActiveTab("student")}
                className={
                  activeTab === "student"
                    ? "rounded-xl bg-[#0B2545] text-white py-2.5 text-sm font-bold shadow-sm transition-all"
                    : "rounded-xl text-slate-600 hover:text-[#0B2545] py-2.5 text-sm font-semibold transition-all"
                }
              >
                Siswa
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "staff"}
                onClick={() => setActiveTab("staff")}
                className={
                  activeTab === "staff"
                    ? "rounded-xl bg-[#0B2545] text-white py-2.5 text-sm font-bold shadow-sm transition-all"
                    : "rounded-xl text-slate-600 hover:text-[#0B2545] py-2.5 text-sm font-semibold transition-all"
                }
              >
                Guru / Admin
              </button>
            </div>

            {activeTab === "student" ? (
              <form onSubmit={handleStudentSubmit} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="student-name"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2"
                  >
                    Nama Siswa <span className="font-normal text-slate-400">(opsional)</span>
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Contoh: Ahmad Fauzi"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0B2545] transition-all"
                  />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Pilih Jenjang Kelas
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {GRADE_OPTIONS.map((option) => {
                      const active = selectedGrade === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setSelectedGrade(option.value)}
                          className={
                            active
                              ? "rounded-2xl border-2 border-[#0B2545] bg-[#0B2545] text-white px-3 py-4 text-center shadow-md transition-all"
                              : "rounded-2xl border-2 border-slate-200 bg-slate-50/70 hover:border-[#0B2545]/40 hover:bg-white text-[#0B2545] px-3 py-4 text-center transition-all"
                          }
                        >
                          <span className="block text-lg font-extrabold leading-none">
                            {option.roman}
                          </span>
                          <span
                            className={`block text-xs font-bold mt-1.5 ${
                              active ? "text-[#F5D37A]" : "text-slate-700"
                            }`}
                          >
                            {option.label}
                          </span>
                          <span
                            className={`block text-[10px] mt-0.5 ${
                              active ? "text-slate-200" : "text-slate-400"
                            }`}
                          >
                            {option.phase}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E0B14A] to-[#C8942A] hover:from-[#F0C04A] hover:to-[#D4A33A] text-[#041122] font-extrabold text-sm py-3.5 shadow-[0_10px_28px_-10px_rgba(212,163,58,0.65)] transition-all hover:-translate-y-0.5"
                >
                  <span>Masuk sebagai Siswa</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleStaffSubmit} className="mt-6 space-y-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Pilih Peran
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        {
                          value: "teacher",
                          title: "Guru Mapel",
                          desc: "Kelola & susun modul",
                        },
                        {
                          value: "admin",
                          title: "Admin",
                          desc: "Tinjau portal sekolah",
                        },
                      ] as const
                    ).map((item) => {
                      const active = staffRole === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setStaffRole(item.value)}
                          className={
                            active
                              ? "rounded-2xl border-2 border-[#0B2545] bg-[#0B2545] text-white px-4 py-3.5 text-left shadow-md transition-all"
                              : "rounded-2xl border-2 border-slate-200 bg-slate-50/70 hover:border-[#0B2545]/40 hover:bg-white text-[#0B2545] px-4 py-3.5 text-left transition-all"
                          }
                        >
                          <span className="block text-sm font-extrabold">
                            {item.title}
                          </span>
                          <span
                            className={`block text-[11px] mt-0.5 ${
                              active ? "text-[#F5D37A]" : "text-slate-500"
                            }`}
                          >
                            {item.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="staff-name"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2"
                  >
                    Nama Guru / Admin
                  </label>
                  <input
                    id="staff-name"
                    type="text"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="Contoh: Ibu Siti, S.Pd."
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0B2545] transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0B2545] hover:bg-[#123A6B] text-white font-extrabold text-sm py-3.5 shadow-md transition-all hover:-translate-y-0.5"
                >
                  <span>Masuk ke Panel</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>

                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-1 text-xs font-semibold text-slate-500">
                  <Link
                    href="/panduan-guru"
                    className="hover:text-[#0B2545] transition-colors"
                  >
                    Panduan Guru
                  </Link>
                  <span aria-hidden="true" className="text-slate-300">
                    &middot;
                  </span>
                  <Link
                    href="/studio"
                    className="hover:text-[#0B2545] transition-colors"
                  >
                    Studio
                  </Link>
                  <span aria-hidden="true" className="text-slate-300">
                    &middot;
                  </span>
                  <Link
                    href="/#katalog"
                    className="hover:text-[#0B2545] transition-colors"
                  >
                    Katalog Mapel
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

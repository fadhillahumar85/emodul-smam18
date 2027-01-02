"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { EyeIcon, EyeOffIcon, LockIcon } from "@/components/PortalIcons";

const LOGIN_FETCH_TIMEOUT_MS = 12_000;
const SLOW_HINT_DELAY_MS = 4_000;
const NAV_STALL_TIMEOUT_MS = 10_000;

type LoginTab = "student" | "teacher";
type GradeLevel = "10" | "11" | "12";
type TeacherSubmitPhase = "idle" | "verifying" | "opening";

function isAbortOrTimeout(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const name = (error as { name?: unknown }).name;
  return name === "AbortError" || name === "TimeoutError";
}

const GRADE_OPTIONS: Array<{
  value: GradeLevel;
  label: string;
  roman: string;
  phase: string;
}> = [
  { value: "10", label: "Kelas X", roman: "X", phase: "Fase E" },
  { value: "11", label: "Kelas XI", roman: "XI", phase: "Fase F" },
  { value: "12", label: "Kelas XII", roman: "XII", phase: "Fase F" },
];

export default function LoginPortal() {
  const [activeTab, setActiveTab] = useState<LoginTab>("student");

  // State Siswa
  const [studentName, setStudentName] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>("10");
  const [studentError, setStudentError] = useState<string | null>(null);
  const [studentLoading, setStudentLoading] = useState(false);

  // State Guru & Admin
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherPassword, setTeacherPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [teacherError, setTeacherError] = useState<string | null>(null);
  const [teacherPhase, setTeacherPhase] = useState<TeacherSubmitPhase>("idle");
  const [teacherSlow, setTeacherSlow] = useState(false);
  const slowHintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navStallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const teacherLoading = teacherPhase !== "idle";

  useEffect(() => {
    return () => {
      if (slowHintTimerRef.current) clearTimeout(slowHintTimerRef.current);
      if (navStallTimerRef.current) clearTimeout(navStallTimerRef.current);
    };
  }, []);

  const selectedGradeLabel =
    GRADE_OPTIONS.find((item) => item.value === selectedGrade)?.label ??
    "Kelas X";

  async function handleStudentSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStudentError(null);

    const trimmedName = studentName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setStudentError("Nama lengkap wajib diisi (2–60 karakter).");
      return;
    }

    setStudentLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      LOGIN_FETCH_TIMEOUT_MS
    );

    try {
      const response = await fetch("/api/auth/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, grade: selectedGrade }),
        signal: controller.signal,
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        redirect?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setStudentError(
          data.error || "Gagal masuk. Periksa kembali nama dan kelas Anda."
        );
        return;
      }

      window.location.assign(data.redirect || "/siswa");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setStudentError(
          "Koneksi terlalu lama (timeout). Periksa jaringan Anda lalu coba lagi."
        );
      } else {
        setStudentError(
          "Tidak dapat terhubung ke server. Coba beberapa saat lagi."
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setStudentLoading(false);
    }
  }

  async function handleTeacherSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTeacherError(null);

    const trimmedEmail = teacherEmail.trim();
    if (!trimmedEmail || !teacherPassword) {
      setTeacherError("Email dan password wajib diisi.");
      return;
    }

    setTeacherPhase("verifying");
    setTeacherSlow(false);
    if (slowHintTimerRef.current) clearTimeout(slowHintTimerRef.current);
    if (navStallTimerRef.current) clearTimeout(navStallTimerRef.current);
    slowHintTimerRef.current = setTimeout(() => {
      setTeacherSlow(true);
    }, SLOW_HINT_DELAY_MS);

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      LOGIN_FETCH_TIMEOUT_MS
    );
    let navigating = false;

    try {
      const response = await fetch("/api/auth/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password: teacherPassword,
        }),
        signal: controller.signal,
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        redirect?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setTeacherError(
          data.error || "Email atau password salah. Silakan coba lagi."
        );
        return;
      }

      navigating = true;
      setTeacherSlow(false);
      setTeacherPhase("opening");
      const targetUrl = data.redirect || "/guru";
      navStallTimerRef.current = setTimeout(() => {
        setTeacherPhase("idle");
        setTeacherError(
          "Login berhasil, tetapi halaman panel guru terlalu lama dibuka. Muat ulang halaman atau buka /guru secara langsung."
        );
      }, NAV_STALL_TIMEOUT_MS);
      window.location.assign(targetUrl);
    } catch (error) {
      if (isAbortOrTimeout(error)) {
        setTeacherError(
          "Koneksi ke server autentikasi terlalu lama (timeout 12 detik). Periksa jaringan Anda lalu coba lagi."
        );
      } else {
        setTeacherError(
          "Tidak dapat terhubung ke server. Coba beberapa saat lagi."
        );
      }
    } finally {
      clearTimeout(timeoutId);
      if (slowHintTimerRef.current) {
        clearTimeout(slowHintTimerRef.current);
        slowHintTimerRef.current = null;
      }
      if (!navigating) {
        setTeacherSlow(false);
        setTeacherPhase("idle");
      }
    }
  }

  return (
    <main className="min-h-[100svh] grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Sisi Kiri — Visual Cerah & Elegan */}
      <section className="lg:col-span-7 relative min-h-[230px] lg:min-h-full overflow-hidden bg-[#061830] flex flex-col justify-between p-6 sm:p-9 lg:p-11 text-white">
        <Image
          src="/media/login-smam18.webp"
          alt="Suasana belajar di kelas SMA Muhammadiyah 18 Jakarta"
          fill
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover object-[62%_center]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#061830]/85 via-[#061830]/18 to-[#061830]/28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#061830]/80 via-[#061830]/25 to-transparent"
        />

        {/* Brand Kiri Atas */}
        <div className="relative z-10 inline-flex items-center gap-3 self-start rounded-2xl bg-[#061830]/55 backdrop-blur-md border border-white/15 px-3.5 py-2.5 shadow-lg">
          <span className="h-11 w-11 rounded-full overflow-hidden shrink-0 ring-2 ring-[#D4A33A]/70 bg-[#061830] shadow-lg flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/logo-emodul.webp"
              alt="Logo E-Modul SMAM 18 Jakarta"
              className="h-full w-full object-cover scale-[1.03]"
            />
          </span>
          <div className="min-w-0 pr-1">
            <p className="text-base font-extrabold tracking-tight text-white leading-none drop-shadow-sm">
              E-MODUL
            </p>
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#F5D37A] uppercase mt-1 leading-none drop-shadow-sm">
              SMAM 18 JAKARTA
            </p>
          </div>
        </div>

        {/* Info Bawah */}
        <div className="relative z-10 mt-10 max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/12 backdrop-blur-md border border-[#F0C04A]/40 px-3 py-1 text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#F5D37A]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F0C04A]" />
            <span>SMA Muhammadiyah 18 Jakarta &middot; School of Champion</span>
          </span>
          <h2 className="hidden lg:block text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight mt-4">
            Portal Pembelajaran Digital
          </h2>
          <p className="hidden lg:block text-sm sm:text-base text-slate-200/95 mt-2.5 leading-relaxed">
            Satu ruang terstruktur untuk seluruh mata pelajaran Kelas X, XI, dan
            XII.
          </p>
          <p className="lg:hidden text-lg font-extrabold tracking-tight mt-2.5">
            Portal Pembelajaran Digital
          </p>
        </div>
      </section>

      {/* Sisi Kanan — Form Masuk */}
      <section className="lg:col-span-5 flex items-center justify-center px-6 py-8 sm:px-10 bg-white">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#0B2545] leading-tight">
            Masuk ke E-Modul
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Pilih akses siswa atau guru untuk melanjutkan.
          </p>

          {/* 2 Tab Bersih */}
          <div
            role="tablist"
            aria-label="Pilih jenis akses"
            className="mt-6 grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/80"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "student"}
              onClick={() => {
                setActiveTab("student");
                setTeacherError(null);
              }}
              className={
                activeTab === "student"
                  ? "rounded-lg bg-white text-[#0B2545] shadow-sm font-bold text-sm py-2 transition-all"
                  : "rounded-lg text-slate-500 hover:text-[#0B2545] font-semibold text-sm py-2 transition-all"
              }
            >
              Siswa
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "teacher"}
              onClick={() => {
                setActiveTab("teacher");
                setStudentError(null);
              }}
              className={
                activeTab === "teacher"
                  ? "rounded-lg bg-white text-[#0B2545] shadow-sm font-bold text-sm py-2 transition-all"
                  : "rounded-lg text-slate-500 hover:text-[#0B2545] font-semibold text-sm py-2 transition-all"
              }
            >
              Guru &amp; Admin
            </button>
          </div>

          {activeTab === "student" ? (
            <form onSubmit={handleStudentSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="login-student-name"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2"
                >
                  Nama Lengkap
                </label>
                <input
                  id="login-student-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Contoh: Ahmad Fauzi"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0B2545] transition-all"
                />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Kelas
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {GRADE_OPTIONS.map((option) => {
                    const active = selectedGrade === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedGrade(option.value)}
                        className={
                          active
                            ? "rounded-xl border bg-[#0B2545] text-white border-[#0B2545] shadow-sm py-3 px-2 text-center transition-all"
                            : "rounded-xl border bg-slate-50 text-[#0B2545] border-slate-200 hover:border-[#0B2545]/40 hover:bg-white py-3 px-2 text-center transition-all"
                        }
                      >
                        <span className="block text-base font-extrabold leading-none">
                          {option.roman}
                        </span>
                        <span
                          className={`block text-[11px] font-bold mt-1 ${
                            active ? "text-[#F5D37A]" : "text-slate-700"
                          }`}
                        >
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {studentError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                >
                  {studentError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={studentLoading}
                className="w-full bg-[#0B2545] hover:bg-[#123A6B] text-white font-bold py-3 rounded-xl shadow-md shadow-[#0B2545]/15 transition-all disabled:opacity-60 text-sm"
              >
                {studentLoading
                  ? "Memproses..."
                  : `Masuk ke ${selectedGradeLabel} →`}
              </button>

              <p className="text-[11px] text-slate-500 text-center leading-relaxed">
                Materi yang tampil otomatis disesuaikan dengan kelas yang
                dipilih.
              </p>
            </form>
          ) : (
            <form onSubmit={handleTeacherSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-teacher-email"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2"
                >
                  Email Sekolah / Guru
                </label>
                <input
                  id="login-teacher-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={teacherEmail}
                  onChange={(e) => setTeacherEmail(e.target.value)}
                  placeholder="nama@sekolah.sch.id"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0B2545] transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="login-teacher-password"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-teacher-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={teacherPassword}
                    onChange={(e) => setTeacherPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full rounded-xl border border-slate-300 bg-white pl-4 pr-11 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0B2545] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-slate-400 hover:text-[#0B2545] hover:bg-slate-100 flex items-center justify-center transition-colors"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="w-4 h-4" />
                    ) : (
                      <EyeIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {teacherError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 leading-relaxed"
                >
                  {teacherError}
                </p>
              ) : null}

              {!teacherError && teacherSlow && teacherPhase === "verifying" ? (
                <p
                  role="status"
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800 leading-relaxed"
                >
                  Masih menghubungi server autentikasi, mohon tunggu sebentar...
                </p>
              ) : null}

              <button
                type="submit"
                disabled={teacherLoading}
                className="w-full bg-[#0B2545] hover:bg-[#123A6B] text-white font-bold py-3 rounded-xl shadow-md shadow-[#0B2545]/15 transition-all disabled:opacity-60 text-sm mt-2"
              >
                {teacherPhase === "opening"
                  ? "Membuka panel..."
                  : teacherPhase === "verifying"
                    ? "Memverifikasi..."
                    : "Masuk sebagai Guru / Admin →"}
              </button>

              <p className="inline-flex w-full items-center justify-center gap-1.5 text-[11px] text-slate-500 text-center leading-relaxed pt-1">
                <LockIcon className="w-3.5 h-3.5 text-[#B88928] shrink-0" />
                <span>Autentikasi aman melalui Supabase Auth.</span>
              </p>
            </form>
          )}

          <p className="mt-8 pt-5 border-t border-slate-100 text-center text-[11px] text-slate-400">
            &copy; 2026 SMA Muhammadiyah 18 Jakarta
          </p>
        </div>
      </section>
    </main>
  );
}

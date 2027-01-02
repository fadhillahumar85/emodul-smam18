"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { TeacherProfile } from "@/types/emodul";

interface TeacherRosterProps {
  teachers: TeacherProfile[];
  heading?: string;
  compact?: boolean;
}

function TeacherAvatar({ teacher }: { teacher: TeacherProfile }) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) {
      setFailed(true);
    }
  }, [teacher.photoUrl]);

  if (!teacher.photoUrl || failed) {
    return (
      <div
        aria-label={`Inisial ${teacher.name}`}
        className="h-16 w-16 rounded-full bg-[#0f2942] text-white font-extrabold text-lg flex items-center justify-center shrink-0 ring-2 ring-[#D4A33A]/45 select-none"
      >
        {teacher.initials}
      </div>
    );
  }

  return (
    <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-[#0e7490] ring-2 ring-[#D4A33A]/30 bg-[#0f2942] shrink-0">
      <Image
        ref={imgRef}
        src={teacher.photoUrl}
        alt={`Foto ${teacher.name}`}
        width={64}
        height={64}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-top"
      />
    </div>
  );
}

export default function TeacherRoster({
  teachers,
  heading = "Profil Tim Guru Serumpun",
  compact = false,
}: TeacherRosterProps) {
  if (!teachers.length) {
    return (
      <section className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-[#64748b]">
        <p className="font-semibold text-[#0f2942]">{heading}</p>
        <p className="mt-1">
          Profil guru serumpun belum didaftarkan. Siapkan nama lengkap, email{" "}
          <span className="font-mono text-xs">@guru.sma.belajar.id</span>, dan
          motto mengajar.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label={heading}
      className={`rounded-2xl border border-slate-200 bg-white ${
        compact ? "p-4 sm:p-5" : "p-5 sm:p-6"
      } shadow-xs print-panel`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0e7490]">
          {heading}
        </h2>
        <span className="text-xs text-[#64748b]">
          {teachers.length} pengampu
        </span>
      </div>

      <div
        className={`grid gap-4 ${
          teachers.length > 1 ? "sm:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {teachers.map((teacher) => (
          <article
            key={teacher.slug}
            className="flex flex-col sm:flex-row items-start gap-4 rounded-xl bg-[#f8fafc] border border-slate-200/80 p-4 min-w-0"
          >
            <TeacherAvatar teacher={teacher} />

            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-[#0f2942] text-base leading-snug break-words">
                {teacher.name}
              </h3>
              <p className="text-xs sm:text-sm text-[#64748b] mt-0.5 break-words">
                {teacher.role}
              </p>
              <a
                href={`mailto:${teacher.email}`}
                className="inline-flex items-center gap-1.5 mt-2 text-xs sm:text-sm font-medium text-[#0e7490] hover:underline break-all"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <span>{teacher.email}</span>
              </a>
              {teacher.motto ? (
                <blockquote className="mt-2.5 pl-3 border-l-2 border-[#d97706] text-xs sm:text-sm italic text-[#1e293b] leading-relaxed">
                  &ldquo;{teacher.motto}&rdquo;
                </blockquote>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

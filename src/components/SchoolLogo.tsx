"use client";

import Image from "next/image";
import { useState } from "react";

interface SchoolLogoProps {
  className?: string;
  alt?: string;
}

export default function SchoolLogo({
  className = "w-10 h-10",
  alt = "Logo SMA Muhammadiyah 18 Jakarta",
}: SchoolLogoProps) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={`${className} rounded-xl bg-gradient-to-br from-[#0e7490] to-[#0f2942] border border-white/25 shadow-sm flex items-center justify-center shrink-0`}
      >
        <svg
          viewBox="0 0 48 48"
          className="w-[74%] h-[74%]"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="24"
            cy="24"
            r="19"
            stroke="#fbbf24"
            strokeWidth="2.2"
            opacity="0.9"
          />
          <path
            d="M14 19h8.5c2.2 0 4 1.4 4 3.5V34c-1.3-1-2.8-1.5-4.5-1.5H14V19Z"
            fill="#ffffff"
            fillOpacity="0.92"
          />
          <path
            d="M34 19h-8.5c-2.2 0-4 1.4-4 3.5V34c1.3-1 2.8-1.5 4.5-1.5H34V19Z"
            fill="#cffafe"
            fillOpacity="0.95"
          />
          <text
            x="24"
            y="16"
            textAnchor="middle"
            fontSize="7"
            fontWeight="800"
            fill="#fbbf24"
            letterSpacing="0.8"
          >
            M18
          </text>
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`${className} relative rounded-xl bg-white/95 p-1 shadow-sm border border-white/30 flex items-center justify-center shrink-0 overflow-hidden`}
    >
      <Image
        src="/logo-smam18.png"
        alt={alt}
        width={80}
        height={80}
        onError={() => setImgError(true)}
        className="w-full h-full object-contain"
      />
    </span>
  );
}

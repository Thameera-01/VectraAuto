"use client";

import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "motion/react";

type FlakeConfig = {
  id: number;
  left: string;
  size: number;
  duration: string;
  swayDuration: string;
  delay: string;
  sway: string;
  opacity: number;
  kind: "crystal" | "dot";
  tone: string;
};

const SNOWFLAKES: FlakeConfig[] = [
  { id: 1, left: "3%", size: 16, duration: "13s", swayDuration: "4.2s", delay: "-2s", sway: "22px", opacity: 0.85, kind: "crystal", tone: "#ffffff" },
  { id: 2, left: "7%", size: 7, duration: "17s", swayDuration: "5.1s", delay: "-11s", sway: "-18px", opacity: 0.65, kind: "dot", tone: "#f1f5f9" },
  { id: 3, left: "11%", size: 20, duration: "15s", swayDuration: "4.8s", delay: "-6s", sway: "28px", opacity: 0.9, kind: "crystal", tone: "#e2e8f0" },
  { id: 4, left: "15%", size: 12, duration: "19s", swayDuration: "5.5s", delay: "-14s", sway: "-24px", opacity: 0.55, kind: "crystal", tone: "#cbd5e1" },
  { id: 5, left: "19%", size: 6, duration: "14s", swayDuration: "3.9s", delay: "-4s", sway: "16px", opacity: 0.75, kind: "dot", tone: "#ffffff" },
  { id: 6, left: "23%", size: 18, duration: "16s", swayDuration: "4.6s", delay: "-9s", sway: "-26px", opacity: 0.82, kind: "crystal", tone: "#f8fafc" },
  { id: 7, left: "27%", size: 14, duration: "21s", swayDuration: "5.8s", delay: "-16s", sway: "20px", opacity: 0.5, kind: "crystal", tone: "#cbd5e1" },
  { id: 8, left: "31%", size: 8, duration: "12.5s", swayDuration: "4.1s", delay: "-3s", sway: "-15px", opacity: 0.72, kind: "dot", tone: "#e2e8f0" },
  { id: 9, left: "35%", size: 22, duration: "18s", swayDuration: "5.2s", delay: "-12s", sway: "30px", opacity: 0.88, kind: "crystal", tone: "#ffffff" },
  { id: 10, left: "39%", size: 11, duration: "14.5s", swayDuration: "4.4s", delay: "-7s", sway: "-20px", opacity: 0.6, kind: "crystal", tone: "#cbd5e1" },
  { id: 11, left: "43%", size: 6, duration: "16.5s", swayDuration: "4.9s", delay: "-1s", sway: "18px", opacity: 0.7, kind: "dot", tone: "#f1f5f9" },
  { id: 12, left: "47%", size: 17, duration: "13.5s", swayDuration: "3.8s", delay: "-10s", sway: "-25px", opacity: 0.85, kind: "crystal", tone: "#e2e8f0" },
  { id: 13, left: "51%", size: 13, duration: "20s", swayDuration: "5.6s", delay: "-15s", sway: "24px", opacity: 0.52, kind: "crystal", tone: "#cbd5e1" },
  { id: 14, left: "55%", size: 7, duration: "15.5s", swayDuration: "4.3s", delay: "-5s", sway: "-16px", opacity: 0.76, kind: "dot", tone: "#ffffff" },
  { id: 15, left: "59%", size: 19, duration: "17.5s", swayDuration: "5.0s", delay: "-13s", sway: "26px", opacity: 0.9, kind: "crystal", tone: "#ffffff" },
  { id: 16, left: "63%", size: 12, duration: "14s", swayDuration: "4.0s", delay: "-8s", sway: "-22px", opacity: 0.58, kind: "crystal", tone: "#cbd5e1" },
  { id: 17, left: "67%", size: 8, duration: "18.5s", swayDuration: "5.3s", delay: "-3.5s", sway: "19px", opacity: 0.72, kind: "dot", tone: "#f1f5f9" },
  { id: 18, left: "71%", size: 16, duration: "13s", swayDuration: "4.5s", delay: "-11.5s", sway: "-28px", opacity: 0.82, kind: "crystal", tone: "#f8fafc" },
  { id: 19, left: "75%", size: 21, duration: "19.5s", swayDuration: "5.4s", delay: "-6.5s", sway: "22px", opacity: 0.78, kind: "crystal", tone: "#e2e8f0" },
  { id: 20, left: "79%", size: 6, duration: "15s", swayDuration: "4.2s", delay: "-17s", sway: "-14px", opacity: 0.66, kind: "dot", tone: "#ffffff" },
  { id: 21, left: "83%", size: 15, duration: "16s", swayDuration: "4.7s", delay: "-4.5s", sway: "25px", opacity: 0.86, kind: "crystal", tone: "#ffffff" },
  { id: 22, left: "87%", size: 11, duration: "22s", swayDuration: "6.0s", delay: "-9.5s", sway: "-20px", opacity: 0.48, kind: "crystal", tone: "#cbd5e1" },
  { id: 23, left: "91%", size: 7, duration: "13.8s", swayDuration: "3.9s", delay: "-2.5s", sway: "17px", opacity: 0.74, kind: "dot", tone: "#f1f5f9" },
  { id: 24, left: "95%", size: 18, duration: "17s", swayDuration: "5.1s", delay: "-14.5s", sway: "-24px", opacity: 0.84, kind: "crystal", tone: "#e2e8f0" },
  { id: 25, left: "13%", size: 15, duration: "18s", swayDuration: "4.9s", delay: "-19s", sway: "20px", opacity: 0.7, kind: "crystal", tone: "#f8fafc" },
  { id: 26, left: "41%", size: 14, duration: "15.2s", swayDuration: "4.4s", delay: "-13.5s", sway: "-19px", opacity: 0.78, kind: "crystal", tone: "#ffffff" },
  { id: 27, left: "69%", size: 13, duration: "16.8s", swayDuration: "4.8s", delay: "-18s", sway: "21px", opacity: 0.65, kind: "crystal", tone: "#e2e8f0" },
  { id: 28, left: "89%", size: 16, duration: "14.2s", swayDuration: "4.3s", delay: "-7.5s", sway: "-23px", opacity: 0.8, kind: "crystal", tone: "#f8fafc" },
];

function SnowflakeGlyph({ size, kind, tone }: { size: number; kind: "crystal" | "dot"; tone: string }) {
  if (kind === "dot") {
    return (
      <span
        style={{
          display: "block",
          width: size,
          height: size,
          borderRadius: "9999px",
          background: tone,
          boxShadow: "0 0 6px rgba(255, 255, 255, 0.85), 0 1px 3px rgba(15, 23, 42, 0.25)",
        }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={tone}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* 6-pointed symmetrical snowflake crystal */}
      <g>
        <line x1="12" y1="2" x2="12" y2="22" />
        <path d="M9.5 5 12 7.5 14.5 5" />
        <path d="M9.5 19 12 16.5 14.5 19" />
      </g>
      <g transform="rotate(60 12 12)">
        <line x1="12" y1="2" x2="12" y2="22" />
        <path d="M9.5 5 12 7.5 14.5 5" />
        <path d="M9.5 19 12 16.5 14.5 19" />
      </g>
      <g transform="rotate(120 12 12)">
        <line x1="12" y1="2" x2="12" y2="22" />
        <path d="M9.5 5 12 7.5 14.5 5" />
        <path d="M9.5 19 12 16.5 14.5 19" />
      </g>
    </svg>
  );
}

export function Snowfall() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  // Keep admin control center distraction-free
  if (pathname?.startsWith("/admin") || reduceMotion) {
    return null;
  }

  return (
    <div className="snowfall-overlay" aria-hidden="true">
      {SNOWFLAKES.map((flake) => {
        const style = {
          left: flake.left,
          "--snow-duration": flake.duration,
          "--snow-delay": flake.delay,
          "--snow-opacity": flake.opacity,
          "--snow-sway": flake.sway,
          "--snow-sway-duration": flake.swayDuration,
        } as CSSProperties;

        return (
          <div key={flake.id} className="snowflake-item" style={style}>
            <div className="snowflake-inner">
              <SnowflakeGlyph size={flake.size} kind={flake.kind} tone={flake.tone} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

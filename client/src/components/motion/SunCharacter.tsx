/**
 * 봄날의 햇살 - 핸드 잉크드 햇살 인장 & 주홍빛 실 매듭 (SunCharacter)
 *
 * - 비대칭 수작업 잉크 원형 프레임과 연속된 주홍빛(Vermilion) 햇살 실 궤적
 * - 계절별 절제된 인장 디테일 (봄 꽃잎 선, 여름 태양 호, 가을 잎맥, 겨울 결정)
 * - OS reduced-motion 및 사용자 모션 토글(motionEnabled) 존중
 */
import { motion, useReducedMotion } from "framer-motion";
import type { Season } from "../../lib/season";
import { SEASONS } from "../../lib/season";

interface SunCharacterProps {
  size?: "sm" | "md" | "lg";
  season?: Season;
  className?: string;
  motionEnabled?: boolean;
}

export default function SunCharacter({
  size = "lg",
  season = "spring",
  className = "",
  motionEnabled = true,
}: SunCharacterProps) {
  const prefersReducedMotion = useReducedMotion();
  const animateMotion = motionEnabled && !prefersReducedMotion;
  const seasonConfig = SEASONS[season];

  const sizeStyles = {
    sm: "w-14 h-14",
    md: "w-24 h-24 lg:w-28 lg:h-28",
    lg: "w-36 h-36 md:w-44 md:h-44",
  }[size];

  return (
    <div
      className={`relative flex items-center justify-center select-none ${sizeStyles} ${
        animateMotion ? "ink-boil" : ""
      } ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible">
        {/* 수작업 느낌의 비대칭 잉크 외곽 인장 */}
        <path
          d="M60 12 C86 11, 108 32, 107 59 C106 87, 86 108, 58 107 C31 106, 12 85, 13 58 C14 31, 35 13, 60 12 Z"
          fill="#F5F4EE"
          fillOpacity="0.65"
          stroke="#111113"
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* 미세한 내부 잉크 궤도 */}
        <path
          d="M60 22 C81 22, 97 38, 97 60 C97 80, 81 97, 59 97 C38 97, 23 80, 23 59 C23 39, 39 22, 60 22 Z"
          fill="none"
          stroke="#111113"
          strokeWidth="0.75"
          strokeDasharray="2 5"
          opacity="0.35"
        />

        {/* 연속된 주홍빛 햇살 실(Sunbeam Thread) 매듭 */}
        <motion.path
          d="M14 78 C28 74, 34 46, 52 44 C69 42, 74 68, 60 72 C46 76, 44 50, 62 46 C80 42, 92 60, 106 54"
          fill="none"
          stroke="#D93829"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={animateMotion ? { pathLength: 0, opacity: 0.4 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={
            animateMotion
              ? { duration: 1.1, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0 }
          }
        />

        {/* 중앙 계절별 잉크 스탬프 */}
        {season === "spring" && (
          <g stroke="#111113" strokeWidth="1.2" fill="none" strokeLinecap="round">
            <path d="M60 32 C63 39, 63 44, 60 47 C57 44, 57 39, 60 32 Z" />
            <circle cx="60" cy="58" r="3.5" fill={seasonConfig.accentColor} stroke="none" />
          </g>
        )}

        {season === "summer" && (
          <g stroke="#111113" strokeWidth="1.2" fill="none" strokeLinecap="round">
            <path d="M46 38 A 18 18 0 0 1 74 38" />
            <line x1="60" y1="27" x2="60" y2="33" />
            <circle cx="60" cy="58" r="3.5" fill={seasonConfig.accentColor} stroke="none" />
          </g>
        )}

        {season === "autumn" && (
          <g stroke="#111113" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M60 30 L64 38 L71 36 L66 43 L60 47 L54 43 L49 36 L56 38 Z" />
            <circle cx="60" cy="58" r="3.5" fill={seasonConfig.accentColor} stroke="none" />
          </g>
        )}

        {season === "winter" && (
          <g stroke="#111113" strokeWidth="1.2" fill="none" strokeLinecap="round">
            <line x1="60" y1="29" x2="60" y2="43" />
            <line x1="54" y1="32.5" x2="66" y2="39.5" />
            <line x1="54" y1="39.5" x2="66" y2="32.5" />
            <circle cx="60" cy="58" r="3.5" fill={seasonConfig.accentColor} stroke="none" />
          </g>
        )}
      </svg>
    </div>
  );
}

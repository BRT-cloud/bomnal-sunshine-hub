/**
 * 봄날의 햇살 - 아키텍처럴 솔라 아스트롤라베 (SunCharacter)
 *
 * - 계절별 미니멀 라인아트 심볼 (봄 꽃잎, 여름 프리즘, 가을 단풍 윤곽, 겨울 눈꽃 결정)
 * - 동심원 궤도 링과 미세한 12방위 태양 광선
 * - prefers-reduced-motion 존중
 */
import { motion, useReducedMotion } from "framer-motion";
import type { Season } from "../../lib/season";
import { SEASONS } from "../../lib/season";

interface SunCharacterProps {
  size?: "sm" | "md" | "lg";
  season?: Season;
  className?: string;
}

export default function SunCharacter({
  size = "lg",
  season = "spring",
  className = "",
}: SunCharacterProps) {
  const prefersReducedMotion = useReducedMotion();
  const seasonConfig = SEASONS[season];

  const sizeStyles = {
    sm: "w-14 h-14",
    md: "w-24 h-24 lg:w-28 lg:h-28",
    lg: "w-36 h-36 md:w-44 md:h-44",
  }[size];

  return (
    <div
      className={`relative flex items-center justify-center select-none ${sizeStyles} ${className}`}
      aria-hidden="true"
    >
      {/* 은은한 배경 글로우 */}
      <div
        className="absolute inset-1 rounded-full pointer-events-none opacity-80"
        style={{
          background: `radial-gradient(circle, ${seasonConfig.ringColor} 0%, transparent 70%)`,
        }}
      />

      {/* 외곽 회전 궤도 다이얼 */}
      <motion.svg
        viewBox="0 0 200 200"
        className="w-full h-full"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 48, repeat: Infinity, ease: "linear" }
        }
      >
        <defs>
          <linearGradient id="atelierSunGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6B24C" />
            <stop offset="100%" stopColor="#B87A14" />
          </linearGradient>
        </defs>

        {/* 동심원 헤어라인 링 */}
        <circle
          cx="100"
          cy="100"
          r="88"
          fill="none"
          stroke={seasonConfig.accentColor}
          strokeWidth="0.9"
          strokeDasharray="3 7"
          opacity="0.35"
        />
        <circle
          cx="100"
          cy="100"
          r="66"
          fill="none"
          stroke="#B87A14"
          strokeWidth="1"
          opacity="0.28"
        />

        {/* 12방위 테이퍼드 태양 광선 */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 100 100)`}>
            <line
              x1="100"
              y1="20"
              x2="100"
              y2={angle % 60 === 0 ? "35" : "29"}
              stroke="url(#atelierSunGrad)"
              strokeWidth={angle % 60 === 0 ? "1.8" : "1.1"}
              strokeLinecap="round"
              opacity={angle % 60 === 0 ? "0.75" : "0.45"}
            />
          </g>
        ))}
      </motion.svg>

      {/* 중앙 계절 지오메트릭 엠블럼 (고정) */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <circle
          cx="50"
          cy="50"
          r="24"
          fill="#FFFFFF"
          fillOpacity="0.92"
          stroke="#E4E7EC"
          strokeWidth="1.2"
        />
        <circle
          cx="50"
          cy="50"
          r="19"
          fill="none"
          stroke={seasonConfig.accentColor}
          strokeWidth="1"
          strokeOpacity="0.32"
        />

        {/* 봄: 5엽 미니멀 꽃잎 윤곽 */}
        {season === "spring" && (
          <g stroke="#B87A14" strokeWidth="1.4" fill="#FEF6E6" fillOpacity="0.75">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="50"
                cy="40"
                rx="3.4"
                ry="6.8"
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
            <circle cx="50" cy="50" r="2.8" fill="#B87A14" stroke="none" />
          </g>
        )}

        {/* 여름: 선명한 8각 태양 프리즘 */}
        {season === "summer" && (
          <g stroke="#2F7D57" strokeWidth="1.4" fill="none">
            <rect
              x="41"
              y="41"
              width="18"
              height="18"
              rx="2"
              fill="#ECF7F1"
              fillOpacity="0.7"
            />
            <rect
              x="41"
              y="41"
              width="18"
              height="18"
              rx="2"
              transform="rotate(45 50 50)"
            />
            <circle cx="50" cy="50" r="3" fill="#B87A14" stroke="none" />
          </g>
        )}

        {/* 가을: 절제된 단풍잎 윤곽 */}
        {season === "autumn" && (
          <g stroke="#B45309" strokeWidth="1.35" strokeLinejoin="round" fill="#FEF6E6" fillOpacity="0.7">
            <path d="M50 37 L52.5 44 L59 42.5 L55.5 48.5 L61 52 L54 53.5 L53.5 58 L50 55.5 L46.5 58 L46 53.5 L39 52 L44.5 48.5 L41 42.5 L47.5 44 Z" />
            <line x1="50" y1="55" x2="50" y2="62" strokeLinecap="round" />
          </g>
        )}

        {/* 겨울: 6방위 크리스털 라인아트 */}
        {season === "winter" && (
          <g stroke="#256F9C" strokeWidth="1.35" strokeLinecap="round" fill="none">
            <line x1="50" y1="37" x2="50" y2="63" />
            <line x1="38.7" y1="43.5" x2="61.3" y2="56.5" />
            <line x1="38.7" y1="56.5" x2="61.3" y2="43.5" />
            <path d="M47 40 L50 43 L53 40" />
            <path d="M47 60 L50 57 L53 60" />
            <circle cx="50" cy="50" r="2.5" fill="#256F9C" stroke="none" />
          </g>
        )}
      </svg>
    </div>
  );
}

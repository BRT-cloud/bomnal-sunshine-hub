/**
 * 봄날의 햇살 - 키네틱 인터랙티브 솔라 아스트롤라베 & 잉크 인장 (SunCharacter)
 *
 * - 외곽 역회전 눈금 궤도 링과 16방위 호흡 태양 광선
 * - 핸드 잉크드 원형 프레임(ink-boil)과 흐르는 계절 포인트 실 궤적
 * - 계절별 움직이는 센터피스 (봄 꽃잎, 여름 프리즘, 가을 단풍, 겨울 눈꽃 결정)
 * - 클릭/키보드 입력 시 파동 버스트 및 스프링 회전 인터랙션
 */
import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Season } from "../../lib/season";
import { SEASONS } from "../../lib/season";

interface SunCharacterProps {
  size?: "sm" | "md" | "lg";
  season?: Season;
  className?: string;
  motionEnabled?: boolean;
}

const RAY_ANGLES = Array.from({ length: 16 }, (_, i) => i * 22.5);

export default function SunCharacter({
  size = "lg",
  season = "spring",
  className = "",
  motionEnabled = true,
}: SunCharacterProps) {
  const prefersReducedMotion = useReducedMotion();
  const animateMotion = motionEnabled && !prefersReducedMotion;
  const seasonConfig = SEASONS[season];
  const [burstKey, setBurstKey] = useState(0);

  const sizeStyles = {
    sm: "w-16 h-16",
    md: "w-32 h-32 md:w-40 md:h-40",
    lg: "w-40 h-40 md:w-48 md:h-48",
  }[size];

  const triggerBurst = () => {
    setBurstKey((prev) => prev + 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerBurst();
    }
  };

  return (
    <motion.div
      role="button"
      tabIndex={0}
      onClick={triggerBurst}
      onKeyDown={handleKeyDown}
      aria-label="햇살 인장 인터랙션"
      title="클릭하여 햇살 파동 보기"
      whileHover={animateMotion ? { scale: 1.06 } : undefined}
      whileTap={animateMotion ? { scale: 0.96 } : undefined}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      className={`relative flex items-center justify-center select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full ${sizeStyles} ${className}`}
    >
      {/* 클릭 시 확산되는 계절 포인트 & 잉크 쇼크웨이브 링 */}
      <AnimatePresence>
        {animateMotion && burstKey > 0 && (
          <motion.span
            key={`burst-${burstKey}`}
            initial={{ scale: 0.65, opacity: 0.8 }}
            animate={{ scale: 1.55, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-1 rounded-full border-[1.5px] border-[var(--season-accent)] pointer-events-none"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {animateMotion && burstKey > 0 && (
          <motion.span
            key={`burst-ink-${burstKey}`}
            initial={{ scale: 0.72, opacity: 0.45 }}
            animate={{ scale: 1.38, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-2 rounded-full border border-foreground/40 pointer-events-none"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* 레이어 1: 외곽 회전 궤도 눈금 링 */}
      <motion.svg
        viewBox="0 0 160 160"
        className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
        animate={animateMotion ? { rotate: 360 } : undefined}
        transition={
          animateMotion
            ? { duration: 42, repeat: Infinity, ease: "linear" }
            : undefined
        }
      >
        <circle
          cx="80"
          cy="80"
          r="74"
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="0.75"
          strokeDasharray="2 6"
          opacity="0.32"
        />
        {[0, 90, 180, 270].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 80 80)`}>
            <line
              x1="80"
              y1="2"
              x2="80"
              y2="10"
              stroke="var(--season-accent)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </g>
        ))}
      </motion.svg>

      {/* 레이어 2: 16방위 호흡하는 태양 광선 */}
      <motion.svg
        viewBox="0 0 160 160"
        className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
        animate={animateMotion ? { rotate: -360 } : undefined}
        transition={
          animateMotion
            ? { duration: 64, repeat: Infinity, ease: "linear" }
            : undefined
        }
      >
        {RAY_ANGLES.map((angle, idx) => (
          <motion.g
            key={angle}
            transform={`rotate(${angle} 80 80)`}
            animate={
              animateMotion
                ? { opacity: [0.25, 0.8, 0.25] }
                : { opacity: 0.45 }
            }
            transition={
              animateMotion
                ? {
                    duration: 3.2,
                    delay: idx * 0.16,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : undefined
            }
          >
            <line
              x1="80"
              y1="14"
              x2="80"
              y2={idx % 2 === 0 ? "25" : "20"}
              stroke={idx % 4 === 0 ? "var(--season-accent)" : "var(--foreground)"}
              strokeWidth={idx % 2 === 0 ? "1.35" : "0.9"}
              strokeLinecap="round"
            />
          </motion.g>
        ))}
      </motion.svg>

      {/* 레이어 3~5: 핸드 잉크드 원형 인장 + 계절 실 매듭 + 계절 센터피스 */}
      <motion.div
        animate={
          animateMotion && burstKey > 0
            ? { rotate: [0, 18, -8, 0] }
            : undefined
        }
        key={`spin-${burstKey}`}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className={`relative w-[72%] h-[72%] ${animateMotion ? "ink-boil" : ""}`}
      >
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible">
          {/* 수작업 느낌의 비대칭 잉크 외곽 인장 */}
          <path
            d="M60 10 C87 9, 110 31, 109 59 C108 88, 87 110, 58 109 C30 108, 10 86, 11 58 C12 30, 34 11, 60 10 Z"
            fill="var(--card)"
            fillOpacity="0.9"
            stroke="var(--foreground)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />

          {/* 내부 잉크 헤어라인 링 */}
          <circle
            cx="60"
            cy="60"
            r="39"
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="0.7"
            strokeDasharray="2 4"
            opacity="0.3"
          />

          {/* 연속된 계절 포인트 실 매듭 (자기 드로잉) */}
          <motion.path
            d="M12 78 C27 74, 33 45, 52 43 C69 41, 75 68, 60 72 C45 76, 44 49, 62 45 C80 41, 93 61, 108 54"
            fill="none"
            stroke="var(--season-accent)"
            strokeWidth="1.9"
            strokeLinecap="round"
            initial={animateMotion ? { pathLength: 0, opacity: 0.4 } : false}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={
              animateMotion
                ? { duration: 1.15, ease: [0.22, 1, 0.36, 1] }
                : { duration: 0 }
            }
          />

          {/* 실 위를 순환하는 빛의 펄스 대시 */}
          {animateMotion && (
            <motion.path
              d="M12 78 C27 74, 33 45, 52 43 C69 41, 75 68, 60 72 C45 76, 44 49, 62 45 C80 41, 93 61, 108 54"
              fill="none"
              stroke="var(--background)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray="10 120"
              animate={{ strokeDashoffset: [130, -130] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
            />
          )}

          {/* 중앙 계절별 키네틱 스탬프 */}
          {season === "spring" && (
            <motion.g
              style={{ transformOrigin: "60px 58px" }}
              animate={animateMotion ? { rotate: [0, 360] } : undefined}
              transition={
                animateMotion
                  ? { duration: 28, repeat: Infinity, ease: "linear" }
                  : undefined
              }
            >
              {[0, 72, 144, 216, 288].map((deg) => (
                <path
                  key={deg}
                  d="M60 44 C63 49, 63 54, 60 56 C57 54, 57 49, 60 44 Z"
                  stroke="var(--foreground)"
                  strokeWidth="1.1"
                  fill="var(--card)"
                  transform={`rotate(${deg} 60 58)`}
                />
              ))}
              <circle cx="60" cy="58" r="3.4" fill={seasonConfig.accentColor} />
            </motion.g>
          )}

          {season === "summer" && (
            <motion.g
              style={{ transformOrigin: "60px 58px" }}
              animate={animateMotion ? { scale: [1, 1.09, 1], rotate: [0, 45, 0] } : undefined}
              transition={
                animateMotion
                  ? { duration: 6, repeat: Infinity, ease: "easeInOut" }
                  : undefined
              }
            >
              <rect
                x="49"
                y="47"
                width="22"
                height="22"
                fill="none"
                stroke="var(--foreground)"
                strokeWidth="1.15"
              />
              <rect
                x="49"
                y="47"
                width="22"
                height="22"
                fill="none"
                stroke={seasonConfig.accentColor}
                strokeWidth="1.15"
                transform="rotate(45 60 58)"
              />
              <circle cx="60" cy="58" r="3.2" fill={seasonConfig.accentColor} />
            </motion.g>
          )}

          {season === "autumn" && (
            <motion.g
              style={{ transformOrigin: "60px 58px" }}
              animate={animateMotion ? { rotate: [-6, 6, -6] } : undefined}
              transition={
                animateMotion
                  ? { duration: 5, repeat: Infinity, ease: "easeInOut" }
                  : undefined
              }
            >
              <path
                d="M60 36 L64 46 L73 44 L67 53 L73 59 L63 59 L60 66 L57 59 L47 59 L53 53 L47 44 L56 46 Z"
                stroke="var(--foreground)"
                strokeWidth="1.15"
                strokeLinejoin="round"
                fill="var(--card)"
              />
              <line x1="60" y1="62" x2="60" y2="73" stroke="var(--foreground)" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="60" cy="54" r="3" fill={seasonConfig.accentColor} />
            </motion.g>
          )}

          {season === "winter" && (
            <motion.g
              style={{ transformOrigin: "60px 58px" }}
              animate={animateMotion ? { rotate: [0, 360] } : undefined}
              transition={
                animateMotion
                  ? { duration: 30, repeat: Infinity, ease: "linear" }
                  : undefined
              }
            >
              <g stroke="var(--foreground)" strokeWidth="1.2" strokeLinecap="round">
                <line x1="60" y1="42" x2="60" y2="74" />
                <line x1="46.1" y1="50" x2="73.9" y2="66" />
                <line x1="46.1" y1="66" x2="73.9" y2="50" />
                <path d="M57 45 L60 48 L63 45" fill="none" />
                <path d="M57 71 L60 68 L63 71" fill="none" />
              </g>
              <circle cx="60" cy="58" r="3.2" fill={seasonConfig.accentColor} />
            </motion.g>
          )}
        </svg>
      </motion.div>
    </motion.div>
  );
}

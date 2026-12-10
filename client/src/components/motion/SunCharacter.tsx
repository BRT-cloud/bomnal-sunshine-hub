/**
 * 봄날의 햇살 - 빛나는 태양 광휘 엠블럼 (SunCharacter)
 *
 * - 따뜻한 황금빛 코어 글로우와 호흡하는 16방위 태양 광선
 * - 천천히 회전하는 궤도 링과 계절별 센터피스
 * - 클릭/키보드 입력 시 확산되는 금빛 햇살 파동 인터랙션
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
    md: "w-32 h-32 md:w-36 md:h-36",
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
      aria-label="봄날의 햇살 엠블럼 인터랙션"
      title="클릭하여 햇살 퍼짐 보기"
      whileHover={animateMotion ? { scale: 1.07 } : undefined}
      whileTap={animateMotion ? { scale: 0.95 } : undefined}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative flex items-center justify-center select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full ${sizeStyles} ${className}`}
    >
      {/* 배경 황금빛 광륜 */}
      <motion.div
        className="absolute -inset-3 rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, rgba(254, 240, 138, 0.72) 0%, ${seasonConfig.haloColor} 48%, transparent 75%)`,
        }}
        animate={animateMotion ? { scale: [0.95, 1.12, 0.95], opacity: [0.7, 1, 0.7] } : undefined}
        transition={
          animateMotion
            ? { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
        aria-hidden="true"
      />

      {/* 클릭 시 확산되는 금빛 & 계절 포인트 파동 */}
      <AnimatePresence>
        {animateMotion && burstKey > 0 && (
          <motion.span
            key={`burst-${burstKey}`}
            initial={{ scale: 0.65, opacity: 0.85 }}
            animate={{ scale: 1.65, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-1 rounded-full border-2 border-[var(--season-accent)] pointer-events-none"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {animateMotion && burstKey > 0 && (
          <motion.span
            key={`burst-gold-${burstKey}`}
            initial={{ scale: 0.75, opacity: 0.75 }}
            animate={{ scale: 1.45, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-2 rounded-full border border-amber-300 pointer-events-none"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* 레이어 1: 외곽 회전 궤도 링 */}
      <motion.svg
        viewBox="0 0 160 160"
        className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
        animate={animateMotion ? { rotate: 360 } : undefined}
        transition={
          animateMotion
            ? { duration: 40, repeat: Infinity, ease: "linear" }
            : undefined
        }
      >
        <circle
          cx="80"
          cy="80"
          r="72"
          fill="none"
          stroke="var(--season-accent)"
          strokeWidth="0.9"
          strokeDasharray="3 6"
          opacity="0.38"
        />
        {[0, 90, 180, 270].map((angle) => (
          <circle
            key={angle}
            cx="80"
            cy="8"
            r="2.2"
            fill="var(--season-accent)"
            opacity="0.7"
            transform={`rotate(${angle} 80 80)`}
          />
        ))}
      </motion.svg>

      {/* 레이어 2: 16방위 호흡하는 햇살 광선 */}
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
                ? { opacity: [0.35, 0.92, 0.35] }
                : { opacity: 0.6 }
            }
            transition={
              animateMotion
                ? {
                    duration: 3,
                    delay: idx * 0.14,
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
              y2={idx % 2 === 0 ? "27" : "22"}
              stroke={idx % 2 === 0 ? "var(--season-accent)" : "#D97706"}
              strokeWidth={idx % 2 === 0 ? "1.8" : "1.1"}
              strokeLinecap="round"
            />
          </motion.g>
        ))}
      </motion.svg>

      {/* 레이어 3: 빛나는 태양 원반 & 계절 센터피스 */}
      <motion.div
        animate={
          animateMotion && burstKey > 0
            ? { rotate: [0, 20, -8, 0] }
            : undefined
        }
        key={`spin-${burstKey}`}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="relative w-[64%] h-[64%]"
      >
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible">
          <defs>
            <radialGradient id="sunCoreGrad" cx="38%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#FFFDF2" />
              <stop offset="55%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor={seasonConfig.accentColor} stopOpacity="0.88" />
            </radialGradient>
          </defs>

          <circle
            cx="60"
            cy="60"
            r="46"
            fill="url(#sunCoreGrad)"
            stroke="var(--card)"
            strokeWidth="2.5"
          />

          <circle
            cx="60"
            cy="60"
            r="38"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeOpacity="0.65"
          />

          {/* 중앙 계절별 키네틱 스탬프 */}
          {season === "spring" && (
            <motion.g
              style={{ transformOrigin: "60px 60px" }}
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
                  d="M60 41 C63.5 47, 63.5 53, 60 56 C56.5 53, 56.5 47, 60 41 Z"
                  stroke="var(--foreground)"
                  strokeWidth="1.15"
                  fill="#FFFDF8"
                  fillOpacity="0.88"
                  transform={`rotate(${deg} 60 60)`}
                />
              ))}
              <circle cx="60" cy="60" r="3.6" fill={seasonConfig.accentColor} />
            </motion.g>
          )}

          {season === "summer" && (
            <motion.g
              style={{ transformOrigin: "60px 60px" }}
              animate={animateMotion ? { scale: [1, 1.09, 1], rotate: [0, 45, 0] } : undefined}
              transition={
                animateMotion
                  ? { duration: 6, repeat: Infinity, ease: "easeInOut" }
                  : undefined
              }
            >
              <rect
                x="48"
                y="48"
                width="24"
                height="24"
                rx="3"
                fill="#FFFFFF"
                fillOpacity="0.55"
                stroke="var(--foreground)"
                strokeWidth="1.15"
              />
              <rect
                x="48"
                y="48"
                width="24"
                height="24"
                rx="3"
                fill="none"
                stroke={seasonConfig.accentColor}
                strokeWidth="1.25"
                transform="rotate(45 60 60)"
              />
              <circle cx="60" cy="60" r="3.4" fill={seasonConfig.accentColor} />
            </motion.g>
          )}

          {season === "autumn" && (
            <motion.g
              style={{ transformOrigin: "60px 60px" }}
              animate={animateMotion ? { rotate: [-6, 6, -6] } : undefined}
              transition={
                animateMotion
                  ? { duration: 5, repeat: Infinity, ease: "easeInOut" }
                  : undefined
              }
            >
              <path
                d="M60 37 L64 47 L73 45 L67 54 L73 60 L63 60 L60 68 L57 60 L47 60 L53 54 L47 45 L56 47 Z"
                stroke="var(--foreground)"
                strokeWidth="1.15"
                strokeLinejoin="round"
                fill="#FFFBF4"
                fillOpacity="0.88"
              />
              <line x1="60" y1="64" x2="60" y2="75" stroke="var(--foreground)" strokeWidth="1.25" strokeLinecap="round" />
              <circle cx="60" cy="55" r="3.2" fill={seasonConfig.accentColor} />
            </motion.g>
          )}

          {season === "winter" && (
            <motion.g
              style={{ transformOrigin: "60px 60px" }}
              animate={animateMotion ? { rotate: [0, 360] } : undefined}
              transition={
                animateMotion
                  ? { duration: 30, repeat: Infinity, ease: "linear" }
                  : undefined
              }
            >
              <g stroke="var(--foreground)" strokeWidth="1.3" strokeLinecap="round">
                <line x1="60" y1="42" x2="60" y2="78" />
                <line x1="44.4" y1="51" x2="75.6" y2="69" />
                <line x1="44.4" y1="69" x2="75.6" y2="51" />
                <path d="M57 45.5 L60 48.5 L63 45.5" fill="none" />
                <path d="M57 74.5 L60 71.5 L63 74.5" fill="none" />
              </g>
              <circle cx="60" cy="60" r="3.4" fill={seasonConfig.accentColor} />
            </motion.g>
          )}
        </svg>
      </motion.div>
    </motion.div>
  );
}

/**
 * 봄날의 햇살 - 스크롤 연동 계절 포인트 실 (ScrollThread)
 *
 * - 상단 2px 스크롤 진행 헤어라인 스레드 (계절별 포인트 색상 자동 연동)
 * - 데스크톱 우측 여백을 따라 스크롤에 맞춰 그려지는 연속 웨이브 실 SVG
 * - prefers-reduced-motion 및 motionEnabled 토글 존중
 */
import { motion, useScroll, useSpring, useReducedMotion } from "framer-motion";

interface ScrollThreadProps {
  motionEnabled?: boolean;
}

export default function ScrollThread({ motionEnabled = true }: ScrollThreadProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  if (!motionEnabled || prefersReducedMotion) {
    return null;
  }

  return (
    <>
      {/* 1. 최상단 2px 스크롤 진행 스레드 */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none origin-left bg-[var(--season-accent)]"
        style={{ scaleX: smoothProgress }}
        aria-hidden="true"
      />

      {/* 2. 우측 여백 세로 웨이브 실 (xl 이상) */}
      <div
        className="hidden xl:block fixed right-5 top-20 bottom-12 w-8 pointer-events-none z-10 select-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 600"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
        >
          {/* 가이드 잉크 트랙 */}
          <path
            d="M16 4 C26 70, 6 135, 18 205 C28 275, 6 345, 18 420 C26 485, 8 540, 16 596"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="1"
            strokeDasharray="3 5"
          />

          {/* 스크롤에 연동해 그려지는 계절 포인트 실 */}
          <motion.path
            d="M16 4 C26 70, 6 135, 18 205 C28 275, 6 345, 18 420 C26 485, 8 540, 16 596"
            fill="none"
            stroke="var(--season-accent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{ pathLength: smoothProgress }}
          />

          {/* 이정표 미세 도트 */}
          {[
            { cx: 16, cy: 4 },
            { cx: 18, cy: 205 },
            { cx: 18, cy: 420 },
            { cx: 16, cy: 596 },
          ].map((pt, idx) => (
            <motion.circle
              key={idx}
              cx={pt.cx}
              cy={pt.cy}
              r="2.4"
              fill={idx === 0 ? "var(--season-accent)" : "var(--foreground)"}
              opacity={idx === 0 ? 0.85 : 0.25}
              animate={{ scale: [1, 1.35, 1] }}
              transition={{
                duration: 3.4,
                delay: idx * 0.7,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </svg>
      </div>
    </>
  );
}

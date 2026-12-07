/**
 * 봄날의 햇살 - 에디토리얼 포스터 마스트헤드 섹션
 *
 * - 상단 투명 헤더 뒤(y=0)까지 자연스럽게 이어지는 종이 일광 워시
 * - 여백과 타이포그래피만으로 시선을 잡는 대형 H1 헤드라인
 * - 연속된 주홍빛 햇살 실(Sunbeam Thread)과 핸드 잉크드 햇살 인장
 */
import { motion, useReducedMotion } from "framer-motion";
import type { Season } from "../lib/season";
import { SEASONS, getCurrentDateInfo } from "../lib/season";
import SunCharacter from "./motion/SunCharacter";

interface HeroSectionProps {
  season: Season;
  motionEnabled?: boolean;
}

export default function HeroSection({
  season,
  motionEnabled = true,
}: HeroSectionProps) {
  const currentSeason = SEASONS[season];
  const dateInfo = getCurrentDateInfo();
  const prefersReducedMotion = useReducedMotion();
  const animateMotion = motionEnabled && !prefersReducedMotion;

  const formattedDate = `${dateInfo.year}. ${String(dateInfo.month).padStart(2, "0")}. ${String(dateInfo.date).padStart(2, "0")}`;

  return (
    <section
      className="relative -mt-16 pt-24 pb-10 md:pt-32 md:pb-12 overflow-hidden border-b border-ink/15"
      id="hero"
    >
      {/* y=0부터 자연스럽게 스며드는 계절별 종이 워시 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: currentSeason.ambientGradient }}
        aria-hidden="true"
      />

      <div className="container relative z-10">
        {/* 풀-와이드 타이포그래피 헤드라인 */}
        <motion.h1
          initial={animateMotion ? { opacity: 0, y: 10 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="text-[clamp(2.25rem,5.4vw,4.5rem)] leading-[1.08] tracking-[-0.045em] font-semibold text-foreground max-w-5xl"
        >
          오늘 필요한 도구를,
          <br className="hidden sm:inline" /> 햇살처럼 가까이.
        </motion.h1>

        {/* 비대칭 에디토리얼 하단 12컬럼 행 */}
        <div className="mt-7 md:mt-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-7 space-y-4">
            {/* 주홍빛 햇살 실 SVG 헤어라인 */}
            <svg
              viewBox="0 0 360 18"
              className="w-60 sm:w-72 h-4 overflow-visible"
              aria-hidden="true"
            >
              <motion.path
                d="M2 12 C48 12, 68 3, 118 5 C166 7, 186 15, 238 11 C282 7, 314 13, 358 9"
                fill="none"
                stroke="#D93829"
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={animateMotion ? { pathLength: 0, opacity: 0.4 } : false}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={
                  animateMotion
                    ? { duration: 0.95, delay: 0.1, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 0 }
                }
              />
            </svg>

            <p className="text-[0.9375rem] leading-[1.6] text-muted-foreground max-w-[50ch]">
              {dateInfo.month}월의 {currentSeason.name}, {currentSeason.subtitle}
            </p>
          </div>

          <div className="md:col-span-5 flex items-end justify-between md:justify-end gap-5">
            <span className="text-[0.8125rem] tabular-nums text-muted-foreground pb-1">
              {formattedDate}
            </span>
            <SunCharacter
              size="md"
              season={season}
              motionEnabled={motionEnabled}
              className="shrink-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

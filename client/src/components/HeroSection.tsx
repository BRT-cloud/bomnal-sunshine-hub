/**
 * 봄날의 햇살 - 에디토리얼 마스트헤드 섹션
 *
 * - 상단 투명 헤더 뒤(y=0)까지 자연스럽게 이어지는 계절별 일광 워시
 * - 불필요한 아이브로우 뱃지나 말풍선 없이 헤드라인으로 즉시 진입
 * - 우측 아키텍처럴 솔라 아스트롤라베 심볼 (데스크톱)
 */
import { motion, useReducedMotion } from "framer-motion";
import type { Season } from "../lib/season";
import { SEASONS, getCurrentDateInfo } from "../lib/season";
import SunCharacter from "./motion/SunCharacter";

interface HeroSectionProps {
  season: Season;
}

export default function HeroSection({ season }: HeroSectionProps) {
  const currentSeason = SEASONS[season];
  const dateInfo = getCurrentDateInfo();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      className="relative -mt-16 pt-24 pb-8 md:pt-28 md:pb-10 overflow-hidden border-b border-border/70"
      id="hero"
    >
      {/* y=0부터 자연스럽게 번지는 계절별 일광 그라데이션 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: currentSeason.ambientGradient }}
        aria-hidden="true"
      />

      <div className="container relative z-10">
        <div className="flex items-center justify-between gap-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl space-y-3"
          >
            <h1
              className="text-[clamp(1.875rem,3.8vw,3rem)] leading-[1.18] tracking-[-0.03em] font-bold text-foreground"
              style={{ fontFamily: "var(--font-display)" }}
            >
              오늘 필요한 도구를, 햇살처럼 가까이.
            </h1>

            <p className="text-[0.9375rem] leading-[1.6] text-muted-foreground max-w-[56ch]">
              {dateInfo.month}월의 {currentSeason.name}, {currentSeason.subtitle}
            </p>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:flex shrink-0 items-center justify-center"
          >
            <SunCharacter size="md" season={season} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

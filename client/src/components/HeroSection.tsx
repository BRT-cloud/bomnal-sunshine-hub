/**
 * 봄날의 햇살 - 키네틱 에디토리얼 포스터 마스트헤드 (HeroSection)
 *
 * - 단어별 마스크 상승 키네틱 타이포그래피 (70ms 스태거)
 * - 마우스 포인터 연동 Zero-Rerender 패럴랙스 (useMotionValue + useSpring)
 * - 계절 포인트 색상이 연동되는 이중 가닥 햇살 실과 흐르는 대시 펄스
 * - 실시간 날짜 연동 기본값 + 사계절 배경 미리보기 전환 스위치(자동/봄/여름/가을/겨울)
 */
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";
import type { Season } from "../lib/season";
import { SEASONS, SEASON_ORDER, getCurrentDateInfo } from "../lib/season";
import SunCharacter from "./motion/SunCharacter";

interface HeroSectionProps {
  season: Season;
  seasonOverride: Season | "auto";
  onSelectSeason: (value: Season | "auto") => void;
  motionEnabled?: boolean;
}

const HEADLINE_WORDS_LINE1 = ["오늘", "필요한", "도구를,"];
const HEADLINE_WORDS_LINE2 = ["햇살처럼", "가까이."];

export default function HeroSection({
  season,
  seasonOverride,
  onSelectSeason,
  motionEnabled = true,
}: HeroSectionProps) {
  const currentSeason = SEASONS[season];
  const dateInfo = getCurrentDateInfo();
  const prefersReducedMotion = useReducedMotion();
  const animateMotion = motionEnabled && !prefersReducedMotion;

  const formattedDate = `${dateInfo.year}. ${String(dateInfo.month).padStart(2, "0")}. ${String(dateInfo.date).padStart(2, "0")}`;

  // 마우스 포인터 기반 패럴랙스 (리렌더 없이 GPU transform만 구동)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 22 });

  const washX = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const washY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const sealX = useTransform(smoothX, [-0.5, 0.5], [8, -8]);
  const sealY = useTransform(smoothY, [-0.5, 0.5], [6, -6]);

  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!animateMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const seasonOptions: Array<{ value: Season | "auto"; label: string }> = [
    { value: "auto", label: "자동" },
    ...SEASON_ORDER.map((id) => ({ value: id, label: SEASONS[id].name })),
  ];

  return (
    <section
      className="relative -mt-16 pt-24 pb-10 md:pt-32 md:pb-12 overflow-hidden border-b border-foreground/15"
      id="hero"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
    >
      {/* y=0부터 자연스럽게 스며드는 계절별 종이 워시 (포인터 패럴랙스) */}
      <motion.div
        className="absolute -inset-4 pointer-events-none"
        style={{
          background: currentSeason.ambientGradient,
          x: animateMotion ? washX : 0,
          y: animateMotion ? washY : 0,
        }}
        aria-hidden="true"
      />

      <div className="container relative z-10">
        {/* 마스크 상승 키네틱 타이포그래피 헤드라인 */}
        <h1 className="text-[clamp(2.25rem,5.4vw,4.5rem)] leading-[1.08] tracking-[-0.045em] font-semibold text-foreground max-w-5xl">
          <span className="inline-flex flex-wrap gap-x-[0.26em]">
            {HEADLINE_WORDS_LINE1.map((word, idx) => (
              <span
                key={`l1-${word}`}
                className="overflow-hidden inline-block align-bottom pb-[0.06em]"
              >
                <motion.span
                  className="inline-block"
                  initial={animateMotion ? { y: "110%", opacity: 0 } : false}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={
                    animateMotion
                      ? {
                          duration: 0.56,
                          delay: idx * 0.07,
                          ease: [0.22, 1, 0.36, 1],
                        }
                      : { duration: 0 }
                  }
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </span>
          <br className="hidden sm:inline" />{" "}
          <span className="inline-flex flex-wrap gap-x-[0.26em]">
            {HEADLINE_WORDS_LINE2.map((word, idx) => (
              <span
                key={`l2-${word}`}
                className="overflow-hidden inline-block align-bottom pb-[0.06em]"
              >
                <motion.span
                  className="inline-block"
                  initial={animateMotion ? { y: "110%", opacity: 0 } : false}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={
                    animateMotion
                      ? {
                          duration: 0.56,
                          delay: (HEADLINE_WORDS_LINE1.length + idx) * 0.07,
                          ease: [0.22, 1, 0.36, 1],
                        }
                      : { duration: 0 }
                  }
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </span>
        </h1>

        {/* 비대칭 에디토리얼 하단 12컬럼 행 */}
        <div className="mt-7 md:mt-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-7 space-y-4">
            {/* 이중 가닥 계절 포인트 실 SVG 헤어라인 */}
            <svg
              viewBox="0 0 380 22"
              className="w-64 sm:w-80 h-5 overflow-visible"
              aria-hidden="true"
            >
              {/* 보조 잉크 파동 실 */}
              <motion.path
                d="M2 15 C58 8, 92 20, 148 12 C202 5, 236 17, 294 11 C328 7, 354 14, 378 10"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="1"
                strokeDasharray="3 5"
                strokeLinecap="round"
                initial={animateMotion ? { pathLength: 0, opacity: 0 } : false}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={
                  animateMotion
                    ? { duration: 1.05, delay: 0.2, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 0 }
                }
              />

              {/* 메인 계절 포인트 실 */}
              <motion.path
                d="M2 12 C48 12, 72 3, 124 5 C172 7, 196 17, 248 11 C292 6, 330 14, 378 9"
                fill="none"
                stroke="var(--season-accent)"
                strokeWidth="1.65"
                strokeLinecap="round"
                initial={animateMotion ? { pathLength: 0, opacity: 0.35 } : false}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={
                  animateMotion
                    ? { duration: 1, delay: 0.14, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 0 }
                }
              />

              {/* 실 위를 흘러가는 햇살 펄스 대시 */}
              {animateMotion && (
                <motion.path
                  d="M2 12 C48 12, 72 3, 124 5 C172 7, 196 17, 248 11 C292 6, 330 14, 378 9"
                  fill="none"
                  stroke="var(--background)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="14 200"
                  animate={{ strokeDashoffset: [214, -214] }}
                  transition={{ duration: 4.8, repeat: Infinity, ease: "linear" }}
                />
              )}
            </svg>

            <motion.p
              key={`${season}-${seasonOverride}`}
              initial={animateMotion ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={
                animateMotion
                  ? { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0 }
              }
              className="text-[0.9375rem] leading-[1.6] text-muted-foreground max-w-[52ch]"
            >
              {seasonOverride === "auto"
                ? `${dateInfo.month}월의 ${currentSeason.name}, ${currentSeason.subtitle}`
                : `${currentSeason.months} ${currentSeason.name} 배경 미리보기, ${currentSeason.subtitle}`}
            </motion.p>
          </div>

          <div className="md:col-span-5 flex flex-col items-start md:items-end justify-end gap-4">
            <div className="flex items-end justify-between md:justify-end gap-5 w-full md:w-auto">
              <div className="space-y-2 pb-1">
                <span className="block text-[0.8125rem] tabular-nums text-muted-foreground md:text-right">
                  {formattedDate}
                </span>

                {/* 계절 배경 미리보기 전환 스위치 */}
                <div
                  role="radiogroup"
                  aria-label="계절 배경 미리보기"
                  id="season-preview-switcher"
                  className="inline-flex items-center border border-foreground/20 rounded-[2px] bg-card/75 p-0.5"
                >
                  {seasonOptions.map((opt) => {
                    const isSelected = seasonOverride === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        id={`season-btn-${opt.value}`}
                        onClick={() => onSelectSeason(opt.value)}
                        className={`relative px-2.5 py-1 text-[0.8125rem] font-medium rounded-[2px] transition-colors duration-150 whitespace-nowrap ${
                          isSelected
                            ? "text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId={animateMotion ? "season-switcher-pill" : undefined}
                            transition={{ type: "spring", stiffness: 440, damping: 34 }}
                            className="absolute inset-0 rounded-[2px] bg-primary"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <motion.div
                style={{
                  x: animateMotion ? sealX : 0,
                  y: animateMotion ? sealY : 0,
                }}
                initial={animateMotion ? { opacity: 0, scale: 0.9 } : false}
                animate={{ opacity: 1, scale: 1 }}
                transition={
                  animateMotion
                    ? { duration: 0.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 0 }
                }
              >
                <SunCharacter
                  size="md"
                  season={season}
                  motionEnabled={motionEnabled}
                  className="shrink-0"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

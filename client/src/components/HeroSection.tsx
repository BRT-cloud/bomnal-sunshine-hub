/**
 * 봄날의 햇살 - 따스한 햇살 마스트헤드 섹션 (HeroSection)
 *
 * - Gowun Batang 명조체 H1 마스크 상승 키네틱 타이포그래피
 * - 마우스 포인터 패럴랙스에 반응하는 햇살 광휘와 SunCharacter
 * - 계절 배경 미리보기 전환 스위치 (자동 / 봄 / 여름 / 가을 / 겨울)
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
const HEADLINE_WORDS_LINE2 = ["봄날의", "햇살처럼", "가까이."];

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

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 22 });

  const washX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const washY = useTransform(smoothY, [-0.5, 0.5], [-9, 9]);
  const sealX = useTransform(smoothX, [-0.5, 0.5], [9, -9]);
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
      className="relative -mt-16 pt-24 pb-8 md:pt-28 md:pb-10 overflow-hidden border-b border-border/80"
      id="hero"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
    >
      {/* y=0부터 번지는 계절별 햇살 광휘 */}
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
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* 좌측: 명조 H1 + 햇살 안내 */}
          <div className="md:col-span-8 space-y-4">
            <h1
              className="text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.15] tracking-[-0.03em] font-bold text-foreground"
              style={{ fontFamily: "var(--font-display)" }}
            >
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
                              duration: 0.55,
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
              <br />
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
                              duration: 0.55,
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

            <motion.p
              key={`${season}-${seasonOverride}`}
              initial={animateMotion ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={
                animateMotion
                  ? { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0 }
              }
              className="text-[0.9375rem] leading-[1.6] text-muted-foreground max-w-[54ch]"
            >
              {seasonOverride === "auto"
                ? `${dateInfo.month}월의 ${currentSeason.name}, ${currentSeason.subtitle}`
                : `${currentSeason.months} ${currentSeason.name} 배경 미리보기, ${currentSeason.subtitle}`}
            </motion.p>
          </div>

          {/* 우측: 빛나는 태양 엠블럼 & 계절 미리보기 전환 */}
          <div className="md:col-span-4 flex flex-col items-start md:items-end gap-4">
            <div className="flex items-center justify-between md:justify-end gap-5 w-full md:w-auto">
              <div className="space-y-2">
                <span className="block text-[0.8125rem] tabular-nums text-muted-foreground md:text-right">
                  {formattedDate}
                </span>

                {/* 계절 배경 미리보기 전환 스위치 */}
                <div
                  role="radiogroup"
                  aria-label="계절 배경 미리보기"
                  id="season-preview-switcher"
                  className="inline-flex items-center rounded-full sunlit-glass p-1"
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
                        className={`relative px-2.5 py-1 text-[0.8125rem] font-medium rounded-full transition-colors duration-150 whitespace-nowrap ${
                          isSelected
                            ? "text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId={animateMotion ? "season-switcher-pill" : undefined}
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-primary"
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
                    ? { duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 0 }
                }
                className="hidden sm:block"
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

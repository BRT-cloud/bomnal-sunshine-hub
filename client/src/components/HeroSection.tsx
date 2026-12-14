/**
 * 봄날의 햇살 - 컴팩트 햇살 마스트헤드 섹션 (HeroSection)
 *
 * - 상단 높이를 과감히 축소해 큰 원형 도구 궤도가 화면의 주인공이 되도록 구성
 * - Gowun Batang 명조체 한 줄 H1 + 계절 안내 문구
 * - 소형 SunCharacter + 날짜 + 계절 미리보기 전환 스위치 (자동 / 봄 / 여름 / 가을 / 겨울)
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

  const washX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const washY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);
  const sealX = useTransform(smoothX, [-0.5, 0.5], [5, -5]);
  const sealY = useTransform(smoothY, [-0.5, 0.5], [4, -4]);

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
      className="relative -mt-16 pt-[4.75rem] pb-4 md:pt-[4.75rem] md:pb-5 overflow-hidden border-b border-border/75"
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
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
          {/* 좌측: 컴팩트 한 줄 명조 H1 + 계절 안내 */}
          <div className="min-w-0">
            <motion.h1
              initial={animateMotion ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="text-[1.35rem] sm:text-[1.6rem] lg:text-[1.85rem] leading-[1.2] tracking-[-0.025em] font-bold text-foreground"
              style={{ fontFamily: "var(--font-display)" }}
            >
              오늘 필요한 도구를, 봄날의 햇살처럼 가까이.
            </motion.h1>

            <motion.p
              key={`${season}-${seasonOverride}`}
              initial={animateMotion ? { opacity: 0, y: 4 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={
                animateMotion
                  ? { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0 }
              }
              className="mt-1 text-[0.8125rem] md:text-[0.9375rem] leading-[1.5] text-muted-foreground max-w-[62ch]"
            >
              {seasonOverride === "auto"
                ? `${dateInfo.month}월의 ${currentSeason.name}, ${currentSeason.subtitle}`
                : `${currentSeason.months} ${currentSeason.name} 배경 미리보기, ${currentSeason.subtitle}`}
            </motion.p>
          </div>

          {/* 우측: 한 줄로 정돈된 날짜 + 계절 전환 스위치 + 소형 태양 엠블럼 */}
          <div className="flex items-center justify-between lg:justify-end gap-3.5 shrink-0">
            <span className="text-[0.8125rem] tabular-nums text-muted-foreground whitespace-nowrap">
              {formattedDate}
            </span>

            {/* 계절 배경 미리보기 전환 스위치 */}
            <div
              role="radiogroup"
              aria-label="계절 배경 미리보기"
              id="season-preview-switcher"
              className="inline-flex items-center rounded-full sunlit-glass p-0.5"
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

            <motion.div
              style={{
                x: animateMotion ? sealX : 0,
                y: animateMotion ? sealY : 0,
              }}
              className="hidden sm:block shrink-0"
            >
              <SunCharacter
                size="sm"
                season={season}
                motionEnabled={motionEnabled}
                className="!w-11 !h-11 md:!w-12 md:!h-12"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

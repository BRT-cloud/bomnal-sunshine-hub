/**
 * 봄날의 햇살 - 원형 궤도 도구 스테이지 (OrbitalToolStage)
 *
 * - 원형 태양 궤도 위에 모든 도구가 연결되어 배치되는 비박스형 인터랙티브 무대
 * - 스크롤(useScroll + useSpring)에 연동해 궤도가 부드럽게 회전하며, 상단 스포트라이트 노드가 순차적으로 커지며 부각
 * - 카테고리 탭 전환 시 중앙에서 방사형으로 꽃잎처럼 펼쳐지는(Radial Bloom) 스프링 모션
 * - 중앙 햇살 카드에서 즉시 도구 실행 및 관리자 수정/삭제 가능
 * - 도구가 없을 때는 카테고리 원형 궤도 스테이션으로 전환
 */
import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Link2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { LinkItem, Category } from "../../data/links";

interface OrbitalToolStageProps {
  links: LinkItem[];
  categories: Category[];
  activeCategory: string | "all";
  onSelectCategory: (cat: string | "all") => void;
  isAdmin?: boolean;
  onEdit?: (link: LinkItem) => void;
  onDelete?: (id: string) => void;
  onOpenAdd?: () => void;
  motionEnabled?: boolean;
  search?: string;
  currentCategoryInfo?: Category | null;
}

const ACCENT_COLORS: Record<string, string> = {
  "strip-sunbeam": "var(--season-accent)",
  "strip-sage": "#1D7050",
  "strip-sky": "#1D5B8A",
  "strip-coral": "#C24D1A",
  "strip-lavender": "#614E9E",
};

function getHostname(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./i, "");
  } catch {
    return rawUrl.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  }
}

function OrbitalEmptyOrbit({
  categories,
  activeCategory,
  onSelectCategory,
  isAdmin,
  onOpenAdd,
  animateMotion,
  search,
  currentCategoryInfo,
}: {
  categories: Category[];
  activeCategory: string | "all";
  onSelectCategory: (cat: string | "all") => void;
  isAdmin?: boolean;
  onOpenAdd?: () => void;
  animateMotion: boolean;
  search?: string;
  currentCategoryInfo?: Category | null;
}) {
  const [isLg, setIsLg] = useState(true);

  useEffect(() => {
    const check = () => setIsLg(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const radius = isLg ? 210 : 172;
  const total = Math.max(categories.length, 1);

  return (
    <div className="relative py-6 md:py-10 flex flex-col items-center justify-center">
      {/* 데스크톱 원형 카테고리 태양 궤도 */}
      <div className="hidden md:flex relative w-[520px] lg:w-[580px] h-[500px] lg:h-[560px] items-center justify-center">
        {/* 연결 궤도 SVG */}
        <svg
          viewBox="-260 -260 520 520"
          className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
          aria-hidden="true"
        >
          <motion.circle
            cx="0"
            cy="0"
            r={radius}
            fill="none"
            stroke="var(--season-accent)"
            strokeWidth="1.25"
            strokeDasharray="6 8"
            strokeOpacity="0.4"
            animate={animateMotion ? { rotate: 360 } : undefined}
            transition={
              animateMotion
                ? { duration: 60, repeat: Infinity, ease: "linear" }
                : undefined
            }
          />
          <circle
            cx="0"
            cy="0"
            r={radius - 26}
            fill="none"
            stroke="var(--border)"
            strokeWidth="1"
          />
          {categories.map((cat, i) => {
            const angle = ((i * (360 / total) - 90) * Math.PI) / 180;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            return (
              <line
                key={cat.id}
                x1="0"
                y1="0"
                x2={x}
                y2={y}
                stroke="var(--season-accent)"
                strokeWidth="1"
                strokeOpacity="0.16"
              />
            );
          })}
        </svg>

        {/* 궤도 위 카테고리 스테이션 */}
        {categories.map((cat, i) => {
          const angle = ((i * (360 / total) - 90) * Math.PI) / 180;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          const isSelected = activeCategory === cat.id;

          return (
            <motion.button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isSelected ? "all" : cat.id)}
              initial={animateMotion ? { x: 0, y: 0, scale: 0.4, opacity: 0 } : false}
              animate={{ x, y, scale: isSelected ? 1.15 : 1, opacity: 1 }}
              whileHover={animateMotion ? { scale: 1.14 } : undefined}
              transition={{
                type: "spring",
                stiffness: 240,
                damping: 22,
                delay: animateMotion ? i * 0.06 : 0,
              }}
              className={`absolute z-10 flex flex-col items-center gap-1.5 group focus-visible:outline-none`}
              title={`${cat.label} 목차 보기`}
            >
              <span
                className={`w-12 h-12 rounded-full flex items-center justify-center text-[1.125rem] border transition-colors duration-150 ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary shadow-md"
                    : "sunlit-glass text-foreground group-hover:border-[var(--season-accent)]"
                }`}
              >
                {cat.icon}
              </span>
              <span className="text-[0.8125rem] font-semibold text-foreground bg-card/85 px-2.5 py-0.5 rounded-full border border-border whitespace-nowrap">
                {cat.label}
              </span>
            </motion.button>
          );
        })}

        {/* 중앙 안내 카드 */}
        <motion.div
          initial={animateMotion ? { opacity: 0, scale: 0.92 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 w-[268px] lg:w-[296px] p-6 rounded-3xl sunlit-glass text-center"
        >
          <h2
            className="text-[1.125rem] font-bold text-foreground"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {search
              ? `"${search}" 검색 결과가 없습니다`
              : activeCategory === "all"
                ? "첫 번째 도구를 궤도에 올려보세요"
                : `'${currentCategoryInfo?.label || ""}' 도구가 아직 없습니다`}
          </h2>
          <p className="text-[0.9375rem] text-muted-foreground mt-2 leading-[1.55]">
            {isAdmin
              ? "도구를 등록하면 이 태양 궤도를 따라 하나씩 빛나며 펼쳐집니다."
              : "선생님께서 도구를 준비하고 있습니다. 잠시 후 다시 확인해주세요."}
          </p>
          {isAdmin && onOpenAdd && (
            <button
              type="button"
              onClick={onOpenAdd}
              className="mt-4 h-10 px-5 rounded-full bg-primary text-primary-foreground text-[0.9375rem] font-semibold hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>새 도구 등록하기</span>
            </button>
          )}
        </motion.div>
      </div>

      {/* 모바일 빈 상태 */}
      <div className="md:hidden w-full max-w-md mx-auto p-7 rounded-3xl sunlit-glass text-center">
        <h2
          className="text-[1.125rem] font-bold text-foreground"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {search
            ? `"${search}"에 해당하는 도구가 없습니다`
            : activeCategory === "all"
              ? "아직 등록된 도구가 없습니다"
              : `'${currentCategoryInfo?.label || ""}' 도구가 없습니다`}
        </h2>
        <p className="text-[0.9375rem] text-muted-foreground mt-2 leading-[1.6]">
          {isAdmin
            ? "상단의 '도구 추가' 버튼을 눌러 자주 쓰는 웹앱 링크를 등록해보세요."
            : "선생님께서 도구를 준비하고 있습니다. 잠시 후 다시 확인해주세요."}
        </p>
        {isAdmin && onOpenAdd && (
          <button
            type="button"
            onClick={onOpenAdd}
            className="mt-5 h-10 px-5 rounded-full bg-primary text-primary-foreground text-[0.9375rem] font-semibold hover:opacity-90 inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>새 도구 등록하기</span>
          </button>
        )}
      </div>
    </div>
  );
}

function OrbitalActiveTrack({
  links,
  categories,
  activeCategory,
  isAdmin,
  onEdit,
  onDelete,
  animateMotion,
}: {
  links: LinkItem[];
  categories: Category[];
  activeCategory: string | "all";
  isAdmin?: boolean;
  onEdit?: (link: LinkItem) => void;
  onDelete?: (id: string) => void;
  animateMotion: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [orbitFloat, setOrbitFloat] = useState(0);
  const [isLg, setIsLg] = useState(true);

  useEffect(() => {
    const check = () => setIsLg(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // 카테고리나 목록이 바뀔 때 0번 인덱스로 복귀
  useEffect(() => {
    setActiveIndex(0);
    setOrbitFloat(0);
  }, [activeCategory, links.length]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (links.length <= 1) return;
    const clamped = Math.max(0, Math.min(1, latest));
    const floatPos = clamped * (links.length - 1);
    setOrbitFloat(floatPos);
    const nearest = Math.round(floatPos);
    setActiveIndex((prev) => (prev === nearest ? prev : nearest));
  });

  const safeIndex = Math.min(activeIndex, Math.max(links.length - 1, 0));
  const focusedLink = links[safeIndex] ?? links[0];
  const focusedCategory = categories.find((c) => c.id === focusedLink.category);
  const focusedAccent =
    ACCENT_COLORS[focusedCategory?.colorClass ?? "strip-sunbeam"] ??
    "var(--season-accent)";

  const scrollToIndex = (targetIdx: number) => {
    const bounded = Math.max(0, Math.min(links.length - 1, targetIdx));
    setActiveIndex(bounded);

    if (!animateMotion || links.length <= 1) {
      setOrbitFloat(bounded);
    }

    const track = trackRef.current;
    if (track && links.length > 1) {
      const rect = track.getBoundingClientRect();
      const stageHeight = Math.min(Math.max(window.innerHeight - 88, 540), 660);
      const scrollable = Math.max(track.offsetHeight - stageHeight, 0);
      if (scrollable > 20) {
        const trackTop = rect.top + window.scrollY - 72;
        const targetY = trackTop + (bounded / (links.length - 1)) * scrollable;
        window.scrollTo({
          top: Math.max(0, targetY),
          behavior: animateMotion ? "smooth" : "auto",
        });
        return;
      }
    }
    setOrbitFloat(bounded);
  };

  const trackHeight =
    links.length > 1 ? Math.min(820 + (links.length - 1) * 260, 2500) : 580;
  const radius = isLg ? 228 : 186;
  const count = links.length;
  const angleStep = 360 / count;

  return (
    <div>
      {/* ── 데스크톱(md+): 스크롤 연동 원형 궤도 스테이지 ── */}
      <div
        ref={trackRef}
        className="hidden md:block relative"
        style={{ height: trackHeight }}
      >
        <div className="sticky top-20 h-[560px] lg:h-[620px] flex flex-col items-center justify-center">
          <div className="relative w-[560px] lg:w-[660px] h-[520px] lg:h-[580px] flex items-center justify-center">
            {/* 원형 궤도 연결 SVG */}
            <svg
              viewBox="-280 -280 560 560"
              className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
              aria-hidden="true"
            >
              {/* 외곽 햇살 점선 궤도 */}
              <motion.circle
                cx="0"
                cy="0"
                r={radius + 22}
                fill="none"
                stroke="var(--season-accent)"
                strokeWidth="0.9"
                strokeDasharray="2 8"
                strokeOpacity="0.34"
                animate={animateMotion ? { rotate: 360 } : undefined}
                transition={
                  animateMotion
                    ? { duration: 72, repeat: Infinity, ease: "linear" }
                    : undefined
                }
              />

              {/* 노드들을 하나로 잇는 주 원형 궤도 */}
              <circle
                cx="0"
                cy="0"
                r={radius}
                fill="none"
                stroke="var(--season-accent)"
                strokeWidth="1.6"
                strokeOpacity="0.38"
              />

              {/* 상단 스포트라이트 하이라이트 호 */}
              <path
                d={`M ${Math.cos((-116 * Math.PI) / 180) * radius} ${Math.sin((-116 * Math.PI) / 180) * radius} A ${radius} ${radius} 0 0 1 ${Math.cos((-64 * Math.PI) / 180) * radius} ${Math.sin((-64 * Math.PI) / 180) * radius}`}
                fill="none"
                stroke="var(--season-accent)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeOpacity="0.78"
              />

              {/* 궤도 노드와 중심을 잇는 방사형 햇살 선 */}
              {links.map((item, i) => {
                const deg = (i - orbitFloat) * angleStep - 90;
                const rad = (deg * Math.PI) / 180;
                const x = Math.cos(rad) * radius;
                const y = Math.sin(rad) * radius;
                const isFocused = i === safeIndex;
                return (
                  <line
                    key={item.id}
                    x1="0"
                    y1="0"
                    x2={x}
                    y2={y}
                    stroke="var(--season-accent)"
                    strokeWidth={isFocused ? "1.6" : "0.9"}
                    strokeOpacity={isFocused ? 0.52 : 0.14}
                  />
                );
              })}
            </svg>

            {/* 원형 궤도를 따라 회전하며 부각되는 도구 노드들 */}
            <AnimatePresence mode="popLayout">
              {links.map((item, i) => {
                const deg = (i - orbitFloat) * angleStep - 90;
                const rad = (deg * Math.PI) / 180;
                const x = Math.cos(rad) * radius;
                const y = Math.sin(rad) * radius;

                // 상단 스포트라이트(-90deg)에 가까울수록 크게 확대
                const proximity = Math.max(0, Math.cos(rad + Math.PI / 2));
                const isFocused = i === safeIndex;
                const nodeScale = isFocused
                  ? 1.24
                  : 0.84 + proximity * 0.16;
                const itemCat = categories.find((c) => c.id === item.category);
                const itemAccent =
                  ACCENT_COLORS[itemCat?.colorClass ?? "strip-sunbeam"] ??
                  "var(--season-accent)";
                const useFallback = !item.icon || item.icon === "🔗";

                return (
                  <motion.button
                    key={`${activeCategory}-${item.id}`}
                    type="button"
                    onClick={() => scrollToIndex(i)}
                    initial={
                      animateMotion
                        ? { x: 0, y: 0, scale: 0.35, opacity: 0 }
                        : false
                    }
                    animate={{
                      x,
                      y,
                      scale: nodeScale,
                      opacity: isFocused ? 1 : 0.72 + proximity * 0.24,
                    }}
                    exit={animateMotion ? { scale: 0.4, opacity: 0 } : undefined}
                    whileHover={animateMotion ? { scale: nodeScale * 1.08 } : undefined}
                    transition={{
                      type: "spring",
                      stiffness: 240,
                      damping: 24,
                      opacity: { duration: 0.22 },
                      scale: { type: "spring", stiffness: 280, damping: 22 },
                    }}
                    style={{ zIndex: isFocused ? 30 : 12 + Math.round(proximity * 10) }}
                    className="absolute flex flex-col items-center gap-1 focus-visible:outline-none group"
                    aria-label={`${item.title} 선택`}
                    aria-current={isFocused ? "true" : undefined}
                  >
                    <span
                      className={`w-13 h-13 rounded-full flex items-center justify-center text-[1.25rem] border transition-[background-color,border-color,box-shadow] duration-200 ${
                        isFocused
                          ? "bg-card text-foreground border-[var(--season-accent)] shadow-[0_0_0_5px_var(--season-halo),0_12px_28px_-6px_rgba(90,58,16,0.2)]"
                          : "sunlit-glass text-foreground group-hover:border-[var(--season-accent)]"
                      }`}
                    >
                      {useFallback ? (
                        <Link2
                          className="w-5 h-5"
                          style={{ color: itemAccent }}
                          aria-hidden="true"
                        />
                      ) : (
                        <span>{item.icon}</span>
                      )}
                    </span>

                    <span
                      className={`max-w-[110px] truncate px-2.5 py-0.5 rounded-full text-[0.8125rem] border transition-colors duration-150 ${
                        isFocused
                          ? "bg-primary text-primary-foreground border-primary font-semibold"
                          : "bg-card/85 text-foreground border-border font-medium"
                      }`}
                    >
                      {item.title}
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>

            {/* 궤도 정중앙의 확대 스포트라이트 도구 카드 */}
            <AnimatePresence mode="wait">
              <motion.article
                key={focusedLink.id}
                id={`link-card-${focusedLink.id}`}
                initial={
                  animateMotion ? { opacity: 0, scale: 0.92, y: 8 } : false
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={animateMotion ? { opacity: 0, scale: 0.94, y: -8 } : undefined}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-25 w-[272px] lg:w-[308px] p-5 lg:p-6 rounded-3xl sunlit-glass text-left"
              >
                {/* 상단 카테고리 점 & 이름 + 관리자 버튼 */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: focusedAccent }}
                      aria-hidden="true"
                    />
                    <span className="text-[0.8125rem] font-medium text-muted-foreground truncate">
                      {focusedCategory?.label || "도구"}
                    </span>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1 shrink-0">
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(focusedLink)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors duration-150"
                          title="도구 수정"
                          aria-label={`${focusedLink.title} 수정`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(focusedLink.id)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-secondary transition-colors duration-150"
                          title="도구 삭제"
                          aria-label={`${focusedLink.title} 삭제`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* 제목 & 설명 */}
                <h3
                  className="mt-3 text-[1.125rem] font-bold text-foreground leading-[1.35] truncate"
                  title={focusedLink.title}
                >
                  {focusedLink.title}
                </h3>
                <p className="mt-1.5 text-[0.9375rem] text-muted-foreground leading-[1.55] line-clamp-2 min-h-[2.9rem]">
                  {focusedLink.description || "등록된 설명이 없습니다."}
                </p>

                {/* 하단 실행 버튼 */}
                <div className="mt-4 pt-3.5 border-t border-border/80 flex items-center justify-between gap-3">
                  <span
                    className="text-[0.8125rem] text-muted-foreground tabular-nums truncate max-w-[110px]"
                    title={focusedLink.url}
                  >
                    {getHostname(focusedLink.url)}
                  </span>

                  <a
                    href={focusedLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    id={`open-link-${focusedLink.id}`}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-primary text-primary-foreground text-[0.8125rem] font-semibold hover:opacity-90 transition-opacity duration-150 shrink-0 group/open"
                  >
                    <span>이 도구 열어보기</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover/open:translate-x-0.5 group-hover/open:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* 하단 궤도 탐색 컨트롤 */}
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToIndex(safeIndex - 1)}
              disabled={safeIndex === 0}
              className="w-9 h-9 rounded-full sunlit-glass flex items-center justify-center text-foreground disabled:opacity-35 hover:border-[var(--season-accent)] transition-colors duration-150"
              aria-label="이전 도구"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-[0.8125rem] font-semibold tabular-nums text-foreground px-3 py-1 rounded-full sunlit-glass">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(count).padStart(2, "0")}
            </span>

            <button
              type="button"
              onClick={() => scrollToIndex(safeIndex + 1)}
              disabled={safeIndex >= count - 1}
              className="w-9 h-9 rounded-full sunlit-glass flex items-center justify-center text-foreground disabled:opacity-35 hover:border-[var(--season-accent)] transition-colors duration-150"
              aria-label="다음 도구"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {count > 1 && (
              <span className="text-[0.8125rem] text-muted-foreground ml-2 hidden lg:inline">
                스크롤하거나 궤도의 도구를 클릭해 탐색하세요
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── 모바일(< md): 원형 아크 스트립 + 스포트라이트 카드 ── */}
      <div className="md:hidden space-y-5 py-2">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-none py-2 px-1">
          {links.map((item, i) => {
            const isSelected = i === safeIndex;
            const useFallback = !item.icon || item.icon === "🔗";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(i)}
                className={`shrink-0 flex flex-col items-center gap-1.5 transition-transform duration-200 ${
                  isSelected ? "scale-105" : "opacity-75"
                }`}
              >
                <span
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-[1.125rem] border ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-md"
                      : "sunlit-glass text-foreground"
                  }`}
                >
                  {useFallback ? <Link2 className="w-5 h-5" /> : <span>{item.icon}</span>}
                </span>
                <span className="text-[0.8125rem] font-medium text-foreground max-w-[84px] truncate">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.article
            key={`mobile-${focusedLink.id}`}
            initial={animateMotion ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={animateMotion ? { opacity: 0, y: -8 } : undefined}
            transition={{ duration: 0.2 }}
            className="p-5 rounded-3xl sunlit-glass"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: focusedAccent }}
                />
                <span className="text-[0.8125rem] font-medium text-muted-foreground">
                  {focusedCategory?.label || "도구"}
                </span>
              </div>
              {isAdmin && (
                <div className="flex items-center gap-1">
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(focusedLink)}
                      className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg"
                      aria-label={`${focusedLink.title} 수정`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(focusedLink.id)}
                      className="p-1.5 text-muted-foreground hover:text-destructive rounded-lg"
                      aria-label={`${focusedLink.title} 삭제`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <h3 className="mt-3 text-[1.125rem] font-bold text-foreground">
              {focusedLink.title}
            </h3>
            <p className="mt-1.5 text-[0.9375rem] text-muted-foreground leading-[1.6]">
              {focusedLink.description || "등록된 설명이 없습니다."}
            </p>

            <div className="mt-4 pt-3.5 border-t border-border/80 flex items-center justify-between gap-3">
              <span className="text-[0.8125rem] text-muted-foreground tabular-nums truncate">
                {getHostname(focusedLink.url)}
              </span>
              <a
                href={focusedLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-primary text-primary-foreground text-[0.8125rem] font-semibold"
              >
                <span>도구 열기</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function OrbitalToolStage(props: OrbitalToolStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const animateMotion = (props.motionEnabled ?? true) && !prefersReducedMotion;

  if (props.links.length === 0) {
    return (
      <OrbitalEmptyOrbit
        categories={props.categories}
        activeCategory={props.activeCategory}
        onSelectCategory={props.onSelectCategory}
        isAdmin={props.isAdmin}
        onOpenAdd={props.onOpenAdd}
        animateMotion={animateMotion}
        search={props.search}
        currentCategoryInfo={props.currentCategoryInfo}
      />
    );
  }

  return (
    <OrbitalActiveTrack
      links={props.links}
      categories={props.categories}
      activeCategory={props.activeCategory}
      isAdmin={props.isAdmin}
      onEdit={props.onEdit}
      onDelete={props.onDelete}
      animateMotion={animateMotion}
    />
  );
}

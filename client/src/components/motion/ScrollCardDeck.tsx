/**
 * 봄날의 햇살 - 3D 스택 카드 넘기기 덱 (ScrollCardDeck)
 *
 * - 화면 중앙에 딱 하나의 대표 도구 카드만 전면으로 부각되고, 나머지 카드들은 뒷편에 3D 겹침 스택으로 대기
 * - 스크롤(useScroll + useSpring)에 따라 전면 카드가 3D 회전/틸트되며 넘어가고, 뒤 카드가 앞으로 순차 부상
 * - 마우스/터치 좌우 드래그(swipe), 키보드 좌우 화살표, 이전/다음 버튼, 뒷카드 클릭 모두 지원
 * - 등록된 도구가 없을 때도 5개 카테고리 3D 스택 데모 덱으로 동일한 카드 넘기기 모션 체험 가능
 */
import { useState, useEffect, useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Globe,
  Link2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { LinkItem, Category } from "../../data/links";

interface ScrollCardDeckProps {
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

interface DeckCardItem {
  id: string;
  title: string;
  description: string;
  url?: string;
  icon?: string;
  categoryLabel: string;
  colorClass: string;
  isPlaceholder?: boolean;
  originalLink?: LinkItem;
  categoryId?: string;
}

const PREVIEW_VIRTUAL_WIDTH = 1280;

function LiveSitePreview({
  url,
  title,
  icon,
  useFallback,
  accentColor,
  shouldLoad,
}: {
  url: string;
  title: string;
  icon?: string;
  useFallback: boolean;
  accentColor: string;
  shouldLoad: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 380, height: 280 });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [url]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };

    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = Math.max(size.width / PREVIEW_VIRTUAL_WIDTH, 0.18);
  const virtualHeight = Math.ceil(size.height / scale);

  return (
    <div
      ref={viewportRef}
      className="relative flex-1 w-full h-full overflow-hidden bg-background"
    >
      {/* 로딩 중 또는 iframe 차단 시 배경 햇살 폴백 */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center p-5 text-center transition-opacity duration-300 ${
          loaded ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        style={{
          background:
            "radial-gradient(circle at 75% 20%, var(--season-beam) 0%, var(--card-accent-soft) 55%, var(--background) 100%)",
        }}
      >
        <div
          className="w-14 h-14 rounded-2xl bg-card/95 border border-border/80 shadow-[0_12px_28px_-10px_rgba(90,58,16,0.18)] flex items-center justify-center text-[1.75rem]"
          style={{ color: accentColor }}
        >
          {useFallback ? (
            <Link2 className="w-6 h-6" aria-hidden="true" />
          ) : (
            <span>{icon}</span>
          )}
        </div>
        <span className="mt-3 text-[0.8125rem] font-medium text-foreground truncate max-w-[240px]">
          {title}
        </span>
        <span className="mt-1 text-[0.8125rem] text-muted-foreground">
          메인 화면 불러오는 중...
        </span>
      </div>

      {/* 실시간 축소 iframe (스크롤/드래그 간섭 방지를 위해 pointer-events 비활성화) */}
      {shouldLoad && (
        <iframe
          src={url}
          title={`${title} 메인 화면 미리보기`}
          loading="lazy"
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          onLoad={() => setLoaded(true)}
          tabIndex={-1}
          aria-hidden="true"
          className={`absolute top-0 left-0 border-0 bg-white pointer-events-none select-none transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          style={{
            width: `${PREVIEW_VIRTUAL_WIDTH}px`,
            height: `${virtualHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
      )}

      {/* 호버 시 노출되는 새 탭 열기 안내 배지 */}
      <div className="absolute inset-x-0 bottom-0 p-3 flex justify-end bg-gradient-to-t from-black/25 via-black/5 to-transparent opacity-0 group-hover/preview:opacity-100 transition-opacity duration-200 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-card/95 border border-border/80 text-[0.8125rem] font-semibold text-foreground shadow-sm">
          <span>새 탭으로 열기</span>
          <ArrowUpRight
            className="w-3.5 h-3.5"
            style={{ color: accentColor }}
            aria-hidden="true"
          />
        </span>
      </div>
    </div>
  );
}

function StackedDeckTrack({
  items,
  isAdmin,
  onEdit,
  onDelete,
  onOpenAdd,
  onSelectCategory,
  animateMotion,
  deckKey,
}: {
  items: DeckCardItem[];
  isAdmin?: boolean;
  onEdit?: (link: LinkItem) => void;
  onDelete?: (id: string) => void;
  onOpenAdd?: () => void;
  onSelectCategory: (cat: string | "all") => void;
  animateMotion: boolean;
  deckKey: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollFloat, setScrollFloat] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
    setScrollFloat(0);
  }, [deckKey, items.length]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (items.length <= 1) return;
    const clamped = Math.max(0, Math.min(1, latest));
    const floatPos = clamped * (items.length - 1);
    setScrollFloat(floatPos);
    const nearest = Math.round(floatPos);
    setActiveIndex((prev) => (prev === nearest ? prev : nearest));
  });

  const safeIndex = Math.min(activeIndex, Math.max(items.length - 1, 0));

  const scrollToIndex = (targetIdx: number) => {
    if (items.length === 0) return;
    const bounded = Math.max(0, Math.min(items.length - 1, targetIdx));
    setActiveIndex(bounded);

    if (!animateMotion || items.length <= 1) {
      setScrollFloat(bounded);
    }

    const track = trackRef.current;
    if (track && items.length > 1) {
      const rect = track.getBoundingClientRect();
      const stageHeight = Math.min(Math.max(window.innerHeight - 96, 520), 680);
      const scrollable = Math.max(track.offsetHeight - stageHeight, 0);
      if (scrollable > 20) {
        const trackTop = rect.top + window.scrollY - 72;
        const targetY = trackTop + (bounded / (items.length - 1)) * scrollable;
        window.scrollTo({
          top: Math.max(0, targetY),
          behavior: animateMotion ? "smooth" : "auto",
        });
        return;
      }
    }
    setScrollFloat(bounded);
  };

  // 좌우 화살표 키보드로 카드 넘기기
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        scrollToIndex(safeIndex - 1);
      } else if (e.key === "ArrowRight") {
        scrollToIndex(safeIndex + 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -75 || info.velocity.x < -400) {
      if (safeIndex < items.length - 1) {
        scrollToIndex(safeIndex + 1);
      }
    } else if (info.offset.x > 75 || info.velocity.x > 400) {
      if (safeIndex > 0) {
        scrollToIndex(safeIndex - 1);
      }
    }
  };

  const trackHeight =
    items.length > 1
      ? Math.min(Math.max(1050, items.length * 380), 3600)
      : 600;

  return (
    <div
      ref={trackRef}
      className="relative"
      style={{ height: trackHeight }}
    >
      <div className="sticky top-[4.5rem] h-[calc(100vh-5.5rem)] min-h-[540px] max-h-[680px] flex flex-col items-center justify-center">
        {/* 3D 원근 무대 */}
        <div
          className="relative w-full max-w-[980px] h-[410px] sm:h-[440px] md:h-[460px] flex items-center justify-center"
          style={{ perspective: "1400px" }}
        >
          {items.map((item, i) => {
            const delta = i - scrollFloat;

            // 화면에 보이지 않는 너무 멀거나 이미 완전히 넘어간 카드는 렌더 생략
            if (delta < -1.15 || delta > 3.6) {
              return null;
            }

            const isFront = i === safeIndex;
            const accentColor =
              ACCENT_COLORS[item.colorClass] ?? "var(--season-accent)";
            const useFallback = !item.icon || item.icon === "🔗";

            // 3D 카드 넘기기 & 뒷편 스택 기하학 계산
            let x = 0;
            let y = 0;
            let scale = 1;
            let rotateZ = 0;
            let rotateY = 0;
            let opacity = 1;
            let zIndex = 40;

            if (delta < 0) {
              // 전면에서 스크롤되어 돌아가며 날아가는 카드
              const p = Math.min(Math.abs(delta), 1);
              x = animateMotion ? -p * 290 : 0;
              y = animateMotion ? -p * 52 : 0;
              rotateZ = animateMotion ? -p * 15 : 0;
              rotateY = animateMotion ? p * 24 : 0;
              scale = 1 - p * 0.08;
              opacity = Math.max(0, 1 - p * 1.45);
              zIndex = 50;
            } else {
              // 전면(delta=0) 및 뒷편에 쌓여 대기하는 카드들(delta=1,2,3)
              const depth = Math.min(delta, 3.2);
              scale = 1 - depth * 0.055;
              y = depth * 22;
              x = animateMotion ? depth * (i % 2 === 0 ? 12 : -12) : 0;
              rotateZ = animateMotion ? depth * (i % 2 === 0 ? 2.2 : -2.2) : 0;
              opacity = Math.max(0, 1 - depth * 0.25);
              zIndex = 40 - Math.round(depth * 10);
            }

            const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
              if (!isFront) return;
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
              e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
            };

            return (
              <motion.article
                key={`${deckKey}-${item.id}`}
                id={isFront && item.originalLink ? `link-card-${item.id}` : undefined}
                onMouseMove={handleMouseMove}
                onClick={!isFront && delta > 0 ? () => scrollToIndex(i) : undefined}
                drag={isFront && animateMotion && items.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.35}
                onDragEnd={isFront ? handleDragEnd : undefined}
                animate={{
                  x,
                  y,
                  scale,
                  rotateZ,
                  rotateY,
                  opacity,
                }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 26,
                  opacity: { duration: 0.18 },
                }}
                style={{
                  zIndex,
                  transformStyle: "preserve-3d",
                  pointerEvents: delta < -0.35 ? "none" : "auto",
                }}
                className={`absolute inset-0 sunlit-card ${item.colorClass} p-6 sm:p-9 lg:p-11 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center group ${
                  isFront
                    ? "cursor-grab active:cursor-grabbing shadow-[0_28px_64px_-18px_rgba(90,58,16,0.2)]"
                    : "cursor-pointer"
                }`}
              >
                {/* 포인터 추적 햇살 스포트라이트 */}
                <span
                  className="archive-spotlight absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100"
                  aria-hidden="true"
                />

                {/* 상단 포인트 광선 라인 */}
                <span
                  className="absolute top-0 inset-x-10 h-[3px] rounded-full opacity-80"
                  style={{ backgroundColor: "var(--card-accent)" }}
                  aria-hidden="true"
                />

                {/* 좌측 콘텐츠 영역 */}
                <div className="relative z-10 md:col-span-6 flex flex-col justify-between gap-5 h-full">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-[0.8125rem] font-medium text-muted-foreground">
                        <span className="inline-flex items-center gap-2 text-foreground font-semibold">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: accentColor }}
                            aria-hidden="true"
                          />
                          <span>{item.categoryLabel}</span>
                        </span>
                        <span className="text-border" aria-hidden="true">
                          |
                        </span>
                        <span className="tabular-nums">
                          {String(i + 1).padStart(2, "0")} /{" "}
                          {String(items.length).padStart(2, "0")}
                        </span>
                      </div>

                      {isAdmin && item.originalLink && (
                        <div className="flex items-center gap-1 shrink-0">
                          {onEdit && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEdit(item.originalLink!);
                              }}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors duration-150"
                              title="도구 수정"
                              aria-label={`${item.title} 수정`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {onDelete && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(item.id);
                              }}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-rose-50 transition-colors duration-150"
                              title="도구 삭제"
                              aria-label={`${item.title} 삭제`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <h3
                      className="mt-4 text-[1.5rem] sm:text-[1.875rem] lg:text-[2.15rem] font-bold tracking-[-0.025em] text-foreground leading-[1.22] line-clamp-2"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {item.title}
                    </h3>

                    <p className="mt-3 text-[0.9375rem] text-muted-foreground leading-[1.68] line-clamp-3 max-w-[48ch]">
                      {item.description}
                    </p>
                  </div>

                  {/* 하단 실행 버튼 영역 */}
                  <div className="pt-4 border-t border-border/75 flex flex-wrap items-center justify-between gap-3">
                    {item.url ? (
                      <>
                        <span
                          className="text-[0.8125rem] text-muted-foreground tabular-nums truncate max-w-[200px]"
                          title={item.url}
                        >
                          {getHostname(item.url)}
                        </span>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          id={isFront ? `open-link-${item.id}` : undefined}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-primary text-primary-foreground text-[0.9375rem] font-semibold hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 shadow-xs group/open"
                        >
                          <span>이 도구 열어보기</span>
                          <ArrowUpRight
                            className="w-4 h-4 transition-transform duration-200 ease-out group-hover/open:translate-x-0.5 group-hover/open:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </>
                    ) : (
                      <>
                        <span className="text-[0.8125rem] text-muted-foreground">
                          {isAdmin
                            ? "도구를 등록하면 이 3D 카드 덱에 추가됩니다"
                            : "준비 중인 도구 목차입니다"}
                        </span>
                        <div className="flex items-center gap-2">
                          {item.categoryId && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectCategory(item.categoryId!);
                              }}
                              className="h-10 px-4 rounded-full border border-border bg-card text-[0.8125rem] font-semibold text-foreground hover:border-[var(--season-accent)] transition-colors duration-150"
                            >
                              이 목차 보기
                            </button>
                          )}
                          {isAdmin && onOpenAdd && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenAdd();
                              }}
                              className="h-10 px-4 rounded-full bg-primary text-primary-foreground text-[0.8125rem] font-semibold hover:opacity-90 inline-flex items-center gap-1.5"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>도구 추가</span>
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* 우측 실시간 사이트 미리보기 쇼케이스 패널 */}
                <div
                  className="relative z-10 hidden md:flex md:col-span-6 h-full min-h-[280px] rounded-2xl border border-border/75 overflow-hidden flex-col justify-between p-3 lg:p-3.5 group/preview"
                  style={{
                    background:
                      "radial-gradient(circle at 82% 14%, var(--season-beam) 0%, var(--card-accent-soft) 50%, var(--background) 100%)",
                  }}
                >
                  {/* 인터랙티브 미니 브라우저 프레임 */}
                  <div
                    onClick={
                      item.url
                        ? (e) => {
                            e.stopPropagation();
                            window.open(item.url, "_blank", "noopener,noreferrer");
                          }
                        : undefined
                    }
                    className={`relative z-10 flex-1 rounded-xl bg-card/95 border border-border/80 shadow-[0_18px_40px_-14px_rgba(90,58,16,0.18)] flex flex-col overflow-hidden transition-transform duration-300 ease-out ${
                      item.url ? "cursor-pointer group-hover/preview:-translate-y-0.5" : ""
                    }`}
                  >
                    {/* 상단 미니 브라우저 주소 바 */}
                    <div className="px-3 py-2 border-b border-border/70 bg-background/85 flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-400/75" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/75" />
                      </div>

                      <div className="flex-1 min-w-0 h-7 px-2.5 rounded-full bg-card border border-border/70 flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
                        <Globe
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: accentColor }}
                          aria-hidden="true"
                        />
                        <span className="truncate tabular-nums">
                          {item.url ? getHostname(item.url) : item.categoryLabel}
                        </span>
                      </div>

                      {item.url ? (
                        <ArrowUpRight
                          className="w-4 h-4 shrink-0 text-muted-foreground group-hover/preview:text-foreground transition-colors duration-150"
                          aria-hidden="true"
                        />
                      ) : (
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: accentColor }}
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    {/* 본문: 실제 URL이 있으면 실시간 축소 iframe, 없으면 카테고리 프리뷰 */}
                    {item.url ? (
                      <LiveSitePreview
                        url={item.url}
                        title={item.title}
                        icon={item.icon}
                        useFallback={useFallback}
                        accentColor={accentColor}
                        shouldLoad={delta >= -1.0 && delta <= 1.15}
                      />
                    ) : (
                      <div className="flex-1 p-3.5 lg:p-4 flex flex-col justify-between gap-3">
                        <div
                          className="rounded-xl p-3 border border-border/60 flex items-center gap-3.5"
                          style={{
                            background:
                              "linear-gradient(135deg, var(--card-accent-soft) 0%, rgba(255,255,255,0.68) 100%)",
                          }}
                        >
                          <div
                            className="w-13 h-13 rounded-2xl bg-card border border-border/80 shadow-[0_10px_24px_-8px_rgba(90,58,16,0.18)] flex items-center justify-center text-[1.65rem] shrink-0"
                            style={{ color: accentColor }}
                          >
                            {useFallback ? (
                              <Link2 className="w-6 h-6" aria-hidden="true" />
                            ) : (
                              <span>{item.icon}</span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1 text-left">
                            <div className="text-[0.8125rem] font-semibold text-foreground truncate">
                              {item.title}
                            </div>
                            <div className="mt-0.5 text-[0.8125rem] text-muted-foreground truncate">
                              {item.categoryLabel}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 flex-1">
                          <div className="rounded-xl border border-border/65 bg-background/75 p-3 flex flex-col justify-between">
                            <div className="flex items-end gap-1.5 h-10" aria-hidden="true">
                              {[0.45, 0.85, 0.62, 1, 0.55].map((ratio, barIdx) => (
                                <motion.span
                                  key={barIdx}
                                  className="flex-1 rounded-full origin-bottom"
                                  style={{
                                    height: `${Math.round(ratio * 100)}%`,
                                    backgroundColor: accentColor,
                                    opacity: 0.32 + ratio * 0.55,
                                  }}
                                  animate={
                                    isFront && animateMotion
                                      ? { scaleY: [0.65, 1, 0.72] }
                                      : undefined
                                  }
                                  transition={
                                    isFront && animateMotion
                                      ? {
                                          duration: 2.1 + barIdx * 0.28,
                                          repeat: Infinity,
                                          ease: "easeInOut",
                                        }
                                      : undefined
                                  }
                                />
                              ))}
                            </div>
                            <span className="mt-2 text-[0.8125rem] font-medium text-muted-foreground text-left">
                              목차 카드
                            </span>
                          </div>

                          <div className="rounded-xl border border-border/65 bg-background/75 p-3 flex flex-col justify-between text-left">
                            <span
                              className="text-[1.75rem] font-bold leading-none tabular-nums tracking-tight"
                              style={{
                                fontFamily: "var(--font-display)",
                                color: accentColor,
                              }}
                            >
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <span className="mt-2 text-[0.8125rem] font-medium text-muted-foreground">
                              총 {String(items.length).padStart(2, "0")}개 중
                            </span>
                          </div>
                        </div>

                        <div className="rounded-lg px-3 py-2 bg-secondary/65 border border-border/60 flex items-center justify-between gap-2 text-[0.8125rem]">
                          <span className="font-medium text-foreground truncate">
                            도구 등록 시 메인 화면 표시
                          </span>
                          <ArrowUpRight
                            className="w-4 h-4 shrink-0"
                            style={{ color: accentColor }}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* 하단 덱 내비게이션 & 진행 바 */}
        <div className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-3 z-40">
          <button
            type="button"
            onClick={() => scrollToIndex(safeIndex - 1)}
            disabled={safeIndex === 0}
            className="w-10 h-10 rounded-full sunlit-glass flex items-center justify-center text-foreground disabled:opacity-35 hover:border-[var(--season-accent)] transition-colors duration-150"
            aria-label="이전 카드"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* 클릭 가능한 카드 진행 도트 */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full sunlit-glass">
            {items.map((it, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => scrollToIndex(idx)}
                  aria-label={`${idx + 1}번 카드 ${it.title}`}
                  className={`h-2 rounded-full transition-[width,background-color] duration-200 ${
                    active
                      ? "w-7 bg-primary"
                      : "w-2 bg-foreground/25 hover:bg-foreground/45"
                  }`}
                />
              );
            })}
            <span className="ml-2 text-[0.8125rem] font-semibold tabular-nums text-foreground">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => scrollToIndex(safeIndex + 1)}
            disabled={safeIndex >= items.length - 1}
            className="w-10 h-10 rounded-full sunlit-glass flex items-center justify-center text-foreground disabled:opacity-35 hover:border-[var(--season-accent)] transition-colors duration-150"
            aria-label="다음 카드"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {items.length > 1 && (
            <span className="text-[0.8125rem] text-muted-foreground hidden lg:inline ml-2">
              스크롤하거나 카드를 좌우로 넘겨보세요
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ScrollCardDeck({
  links,
  categories,
  activeCategory,
  onSelectCategory,
  isAdmin,
  onEdit,
  onDelete,
  onOpenAdd,
  motionEnabled = true,
  search,
  currentCategoryInfo,
}: ScrollCardDeckProps) {
  const prefersReducedMotion = useReducedMotion();
  const animateMotion = motionEnabled && !prefersReducedMotion;

  // 도구가 있을 때는 실제 도구 덱, 비어 있을 때는 5개 카테고리 3D 미리보기 덱으로 표시
  const deckItems: DeckCardItem[] =
    links.length > 0
      ? links.map((link) => {
          const cat = categories.find((c) => c.id === link.category);
          return {
            id: link.id,
            title: link.title,
            description: link.description || "등록된 설명이 없습니다.",
            url: link.url,
            icon: link.icon,
            categoryLabel: cat?.label || "도구",
            colorClass: cat?.colorClass ?? "strip-sunbeam",
            originalLink: link,
          };
        })
      : search
        ? [
            {
              id: "empty-search",
              title: `"${search}" 검색 결과가 없습니다`,
              description: "다른 검색어를 입력하거나 전체 목차에서 도구를 찾아보세요.",
              icon: "🔎",
              categoryLabel: currentCategoryInfo?.label || "검색 결과",
              colorClass: currentCategoryInfo?.colorClass ?? "strip-sunbeam",
              isPlaceholder: true,
            },
          ]
        : categories.map((cat) => ({
            id: `preview-${cat.id}`,
            title: cat.label,
            description:
              cat.description ||
              "이 목차에 도구를 등록하면 스크롤에 맞춰 3D 카드로 한 장씩 펼쳐집니다.",
            icon: cat.icon,
            categoryLabel: "목차 미리보기",
            colorClass: cat.colorClass,
            isPlaceholder: true,
            categoryId: cat.id,
          }));

  return (
    <StackedDeckTrack
      items={deckItems}
      isAdmin={isAdmin}
      onEdit={onEdit}
      onDelete={onDelete}
      onOpenAdd={onOpenAdd}
      onSelectCategory={onSelectCategory}
      animateMotion={animateMotion}
      deckKey={`${activeCategory}-${search || "all"}-${links.length}`}
    />
  );
}

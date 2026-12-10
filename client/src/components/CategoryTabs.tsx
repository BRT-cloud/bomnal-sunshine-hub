/**
 * 봄날의 햇살 - 유기적 햇살 유리 세그먼트 카테고리 탭
 *
 * - 둥근 유리 레일 위를 부드럽게 미끄러지는 활성 알약 인디케이터(layoutId)
 * - 카테고리별 숫자 변경 시 부드러운 수직 팝 애니메이션
 * - 관리자 전용 목차 편집 바로가기
 */
import { motion, useReducedMotion } from "framer-motion";
import { FolderTree } from "lucide-react";
import type { Category } from "../data/links";

interface CategoryTabsProps {
  categories: Category[];
  activeCategory: string | "all";
  onChange: (cat: string | "all") => void;
  counts: Record<string, number>;
  isAdmin?: boolean;
  onOpenManageCategories?: () => void;
  motionEnabled?: boolean;
}

const DOT_COLORS: Record<string, string> = {
  "strip-sunbeam": "var(--season-accent)",
  "strip-sage": "#1D7050",
  "strip-sky": "#1D5B8A",
  "strip-coral": "#C24D1A",
  "strip-lavender": "#614E9E",
};

export default function CategoryTabs({
  categories,
  activeCategory,
  onChange,
  counts,
  isAdmin,
  onOpenManageCategories,
  motionEnabled = true,
}: CategoryTabsProps) {
  const prefersReducedMotion = useReducedMotion();
  const animateMotion = motionEnabled && !prefersReducedMotion;
  const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="flex items-center gap-2.5 max-w-full overflow-x-auto scrollbar-none pb-0.5">
      <div
        role="tablist"
        aria-label="카테고리 선택"
        id="category-tabs"
        className="inline-flex items-center gap-1 p-1 rounded-full sunlit-glass shrink-0"
      >
        {/* 전체 탭 */}
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === "all"}
          id="tab-all"
          onClick={() => onChange("all")}
          className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-150 ${
            activeCategory === "all"
              ? "text-primary-foreground font-semibold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {activeCategory === "all" && (
            <motion.span
              layoutId={animateMotion ? "active-category-pill" : undefined}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="absolute inset-0 rounded-full bg-primary shadow-xs"
              aria-hidden="true"
            />
          )}
          <span className="relative z-10">전체</span>
          <motion.span
            key={`all-${totalCount}`}
            initial={animateMotion ? { y: -4, opacity: 0 } : false}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 text-[0.8125rem] tabular-nums inline-block ${
              activeCategory === "all"
                ? "text-primary-foreground/90 font-semibold"
                : "text-muted-foreground"
            }`}
          >
            {totalCount}
          </motion.span>
        </button>

        {/* 개별 카테고리 탭 */}
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          const count = counts[cat.id] || 0;
          const dotColor = DOT_COLORS[cat.colorClass] ?? "var(--season-accent)";

          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              id={`tab-${cat.id}`}
              onClick={() => onChange(cat.id)}
              className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-150 ${
                isActive
                  ? "text-primary-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={animateMotion ? "active-category-pill" : undefined}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-primary shadow-xs"
                  aria-hidden="true"
                />
              )}
              <span
                className="relative z-10 w-1.5 h-1.5 rounded-full shrink-0"
                style={{
                  backgroundColor: isActive ? "#FFFFFF" : dotColor,
                }}
                aria-hidden="true"
              />
              <span className="relative z-10">{cat.label}</span>
              <motion.span
                key={`${cat.id}-${count}`}
                initial={animateMotion ? { y: -4, opacity: 0 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className={`relative z-10 text-[0.8125rem] tabular-nums inline-block ${
                  isActive
                    ? "text-primary-foreground/90 font-semibold"
                    : "text-muted-foreground"
                }`}
              >
                {count}
              </motion.span>
            </button>
          );
        })}
      </div>

      {/* 관리자 전용 목차 편집 바로가기 */}
      {isAdmin && onOpenManageCategories && (
        <button
          type="button"
          onClick={onOpenManageCategories}
          className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-[0.8125rem] font-medium
                     border border-dashed border-border hover:border-[var(--season-accent)] text-muted-foreground hover:text-foreground
                     bg-card/65 hover:bg-card whitespace-nowrap transition-[color,background-color,border-color] duration-150 shrink-0"
          title="상단 목차(카테고리) 추가, 수정, 삭제"
        >
          <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
          <span>목차 편집</span>
        </button>
      )}
    </div>
  );
}

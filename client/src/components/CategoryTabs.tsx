/**
 * 봄날의 햇살 - 세그먼트 카테고리 탭 컴포넌트
 *
 * - 연결된 세그먼트 레일 형태의 카테고리 탭
 * - Framer Motion layoutId 기반 부드러운 활성 인디케이터 (reduced-motion 존중)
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
}

const DOT_COLORS: Record<string, string> = {
  "strip-sunbeam": "#C2811A",
  "strip-sage": "#2F7D57",
  "strip-sky": "#256F9C",
  "strip-coral": "#C84B4B",
  "strip-lavender": "#6454A4",
};

export default function CategoryTabs({
  categories,
  activeCategory,
  onChange,
  counts,
  isAdmin,
  onOpenManageCategories,
}: CategoryTabsProps) {
  const prefersReducedMotion = useReducedMotion();
  const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="flex items-center gap-2.5 max-w-full overflow-x-auto scrollbar-none pb-0.5">
      <div
        role="tablist"
        aria-label="카테고리 선택"
        id="category-tabs"
        className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-secondary/90 border border-border/70 shrink-0"
      >
        {/* 전체 탭 */}
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === "all"}
          id="tab-all"
          onClick={() => onChange("all")}
          className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-150 ${activeCategory === "all"
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
            }`}
        >
          {activeCategory === "all" && (
            <motion.span
              layoutId={prefersReducedMotion ? undefined : "active-category-pill"}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="absolute inset-0 rounded-lg bg-card border border-border/60 shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
              aria-hidden="true"
            />
          )}
          <span className="relative z-10">전체</span>
          <span
            className={`relative z-10 text-[0.8125rem] tabular-nums font-semibold ${activeCategory === "all" ? "text-primary" : "text-muted-foreground"
              }`}
          >
            {totalCount}
          </span>
        </button>

        {/* 개별 카테고리 탭 */}
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          const count = counts[cat.id] || 0;
          const dotColor = DOT_COLORS[cat.colorClass] ?? "#C2811A";

          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              id={`tab-${cat.id}`}
              onClick={() => onChange(cat.id)}
              className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-150 ${isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
                }`}
            >
              {isActive && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : "active-category-pill"}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-card border border-border/60 shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
                  aria-hidden="true"
                />
              )}
              <span
                className="relative z-10 w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: dotColor }}
                aria-hidden="true"
              />
              <span className="relative z-10">{cat.label}</span>
              <span
                className={`relative z-10 text-[0.8125rem] tabular-nums font-semibold ${isActive ? "text-primary" : "text-muted-foreground"
                  }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 관리자 전용 목차 편집 바로가기 */}
      {isAdmin && onOpenManageCategories && (
        <button
          type="button"
          onClick={onOpenManageCategories}
          className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-[0.8125rem] font-medium
                     border border-dashed border-border hover:border-primary/60 text-muted-foreground hover:text-foreground
                     bg-card/60 hover:bg-card whitespace-nowrap transition-[color,background-color,border-color] duration-150 shrink-0"
          title="상단 목차(카테고리) 추가, 수정, 삭제"
        >
          <FolderTree className="w-3.5 h-3.5" />
          <span>목차 편집</span>
        </button>
      )}
    </div>
  );
}

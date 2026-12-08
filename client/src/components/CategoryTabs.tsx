/**
 * 봄날의 햇살 - 에디토리얼 밑줄 인덱스 탭 컴포넌트
 *
 * - 1px 하단 헤어라인 규칙 위에 놓이는 밑줄 인덱스 탭
 * - 활성 탭 하단 계절 포인트 2px 인디케이터 (layoutId 전환)
 * - 숫자 변화 시 부드러운 수직 카운트 팝 애니메이션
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
  "strip-sage": "#2D6A4F",
  "strip-sky": "#1E5F8A",
  "strip-coral": "#C84630",
  "strip-lavender": "#5C4B99",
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
    <div className="flex items-end gap-5 max-w-full overflow-x-auto scrollbar-none">
      <div
        role="tablist"
        aria-label="카테고리 선택"
        id="category-tabs"
        className="inline-flex items-center gap-5 sm:gap-6 shrink-0"
      >
        {/* 전체 탭 */}
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === "all"}
          id="tab-all"
          onClick={() => onChange("all")}
          className={`relative inline-flex items-center gap-1.5 pb-3 text-[0.9375rem] whitespace-nowrap transition-colors duration-150 ${
            activeCategory === "all"
              ? "font-semibold text-foreground"
              : "font-medium text-muted-foreground hover:text-foreground"
          }`}
        >
          <span>전체</span>
          <motion.span
            key={`all-${totalCount}`}
            initial={animateMotion ? { y: -4, opacity: 0 } : false}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`text-[0.8125rem] tabular-nums inline-block ${
              activeCategory === "all"
                ? "text-[var(--season-accent)] font-semibold"
                : "text-muted-foreground"
            }`}
          >
            {totalCount}
          </motion.span>
          {activeCategory === "all" && (
            <motion.span
              layoutId={animateMotion ? "active-category-line" : undefined}
              transition={{ type: "spring", stiffness: 460, damping: 36 }}
              className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--season-accent)]"
              aria-hidden="true"
            />
          )}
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
              className={`relative inline-flex items-center gap-1.5 pb-3 text-[0.9375rem] whitespace-nowrap transition-colors duration-150 ${
                isActive
                  ? "font-semibold text-foreground"
                  : "font-medium text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                className="w-[5px] h-[5px] rounded-full shrink-0"
                style={{ backgroundColor: dotColor }}
                aria-hidden="true"
              />
              <span>{cat.label}</span>
              <motion.span
                key={`${cat.id}-${count}`}
                initial={animateMotion ? { y: -4, opacity: 0 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className={`text-[0.8125rem] tabular-nums inline-block ${
                  isActive
                    ? "text-[var(--season-accent)] font-semibold"
                    : "text-muted-foreground"
                }`}
              >
                {count}
              </motion.span>
              {isActive && (
                <motion.span
                  layoutId={animateMotion ? "active-category-line" : undefined}
                  transition={{ type: "spring", stiffness: 460, damping: 36 }}
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--season-accent)]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 관리자 전용 목차 편집 바로가기 */}
      {isAdmin && onOpenManageCategories && (
        <button
          type="button"
          onClick={onOpenManageCategories}
          className="inline-flex items-center gap-1.5 pb-3 text-[0.8125rem] font-medium
                     text-muted-foreground hover:text-foreground whitespace-nowrap transition-colors duration-150 shrink-0"
          title="상단 목차(카테고리) 추가, 수정, 삭제"
        >
          <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
          <span>목차 편집</span>
        </button>
      )}
    </div>
  );
}

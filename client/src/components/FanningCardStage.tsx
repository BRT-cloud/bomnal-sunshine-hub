/**
 * 봄날의 햇살 - 펼침 카드 덱 스테이지 (FanningCardStage)
 *
 * - 메뉴(카테고리) 선택 시 카드들이 부채처럼 펼쳐지는 스프링 모션 그래픽
 * - 스크롤 진입 시 행별로 순차 부상하는 스크롤 모션
 * - 빈 상태에서는 따뜻한 햇살 유리 안내 카드 노출
 */
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import LinkCard from "./LinkCard";
import type { LinkItem, Category } from "../data/links";

interface FanningCardStageProps {
  links: LinkItem[];
  categories: Category[];
  activeCategory: string | "all";
  isAdmin?: boolean;
  onEdit?: (link: LinkItem) => void;
  onDelete?: (id: string) => void;
  onOpenAdd?: () => void;
  motionEnabled?: boolean;
  search?: string;
  currentCategoryInfo?: Category | null;
}

export default function FanningCardStage({
  links,
  categories,
  activeCategory,
  isAdmin,
  onEdit,
  onDelete,
  onOpenAdd,
  motionEnabled = true,
  search,
  currentCategoryInfo,
}: FanningCardStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const animateMotion = motionEnabled && !prefersReducedMotion;

  const getColorClass = (category: string): string => {
    const cat = categories.find((c) => c.id === category);
    return cat?.colorClass ?? "strip-sunbeam";
  };

  if (links.length === 0) {
    return (
      <motion.div
        initial={animateMotion ? { opacity: 0, y: 12 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="text-center py-16 px-6 rounded-3xl sunlit-glass max-w-xl mx-auto my-8"
      >
        <h2
          className="text-[1.125rem] font-bold text-foreground"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {search
            ? `"${search}"에 해당하는 도구를 찾지 못했습니다`
            : activeCategory === "all"
              ? "아직 등록된 도구가 없습니다"
              : `'${currentCategoryInfo?.label || ""}' 목차에 등록된 도구가 없습니다`}
        </h2>
        <p className="text-[0.9375rem] text-muted-foreground mt-2 max-w-[44ch] mx-auto leading-[1.6]">
          {isAdmin
            ? "상단의 '도구 추가' 버튼을 눌러 자주 쓰는 웹앱이나 수업 도구의 링크를 등록해보세요."
            : "선생님께서 도구를 준비하고 있습니다. 잠시 후 다시 확인해주세요."}
        </p>

        {isAdmin && onOpenAdd && (
          <motion.button
            type="button"
            whileHover={animateMotion ? { scale: 1.03 } : undefined}
            whileTap={animateMotion ? { scale: 0.97 } : undefined}
            onClick={onOpenAdd}
            className="mt-6 h-10 px-5 rounded-full bg-primary text-primary-foreground text-[0.9375rem] font-semibold hover:opacity-90 transition-opacity duration-150 inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>새 도구 등록하기</span>
          </motion.button>
        )}
      </motion.div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${activeCategory}-${search || "all"}`}
        initial={animateMotion ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        exit={animateMotion ? { opacity: 0 } : undefined}
        transition={{ duration: 0.2 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {links.map((link, i) => {
          const fanTilt = ((i % 3) - 1) * 5;
          return (
            <motion.div
              key={link.id}
              layout={animateMotion ? "position" : false}
              initial={
                animateMotion
                  ? {
                      opacity: 0,
                      y: 44,
                      rotate: fanTilt,
                      scale: 0.88,
                    }
                  : false
              }
              whileInView={{
                opacity: 1,
                y: 0,
                rotate: 0,
                scale: 1,
              }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 22,
                delay: animateMotion ? Math.min(i * 0.065, 0.42) : 0,
              }}
            >
              <LinkCard
                link={link}
                colorClass={getColorClass(link.category)}
                isAdmin={isAdmin}
                onEdit={onEdit}
                onDelete={onDelete}
                index={i}
              />
            </motion.div>
          );
        })}
      </motion.div>
    </AnimatePresence>
  );
}

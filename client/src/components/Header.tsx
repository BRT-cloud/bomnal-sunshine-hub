/**
 * 봄날의 햇살 - 에디토리얼 헤더 컴포넌트
 *
 * - 스크롤 전 투명/무테 헤더, 스크롤 시 계절 배경에 맞춘 프로스트 헤더 분리
 * - 호버 시 계절 포인트 실 매듭이 살아 움직이는 핸드 잉크드 심볼
 * - 잉크 반전 호버 컨트롤 및 crisp tap 피드백
 */
import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Plus, FolderTree, Lock, LogOut } from "lucide-react";
import { useAdmin } from "../lib/admin";
import { toast } from "sonner";

interface HeaderProps {
  onOpenAdd: () => void;
  onOpenManageCategories: () => void;
  onOpenLogin: () => void;
  motionEnabled?: boolean;
}

export default function Header({
  onOpenAdd,
  onOpenManageCategories,
  onOpenLogin,
  motionEnabled = true,
}: HeaderProps) {
  const { isAdmin, logout } = useAdmin();
  const prefersReducedMotion = useReducedMotion();
  const animateMotion = motionEnabled && !prefersReducedMotion;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    toast.info("관리자 모드에서 로그아웃되었습니다.");
  };

  return (
    <header
      className={`sticky top-0 z-40 h-16 transition-[background-color,border-color] duration-200 ease-out ${
        scrolled
          ? "backdrop-blur-md border-b border-foreground/15"
          : "border-b border-transparent"
      }`}
      style={{
        backgroundColor: scrolled ? "var(--header-bg)" : "transparent",
      }}
    >
      <div className="container flex items-center justify-between h-full gap-4">
        {/* Brand Wordmark */}
        <motion.a
          href="#top"
          whileHover={animateMotion ? "hover" : undefined}
          className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[2px] py-1 pr-2"
          title="봄날의 햇살"
        >
          <motion.svg
            viewBox="0 0 24 24"
            className="w-6 h-6 shrink-0"
            variants={{
              hover: {
                rotate: [0, -10, 14, 0],
                scale: 1.08,
                transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
              },
            }}
            aria-hidden="true"
          >
            <motion.path
              d="M3 16 C7 15, 9 7, 13.5 7.5 C17.5 8, 16.5 14.5, 13.5 15 C10.5 15.5, 10.5 9.5, 14.5 9 C18.5 8.5, 19.5 13, 21.5 11.5"
              fill="none"
              stroke="var(--season-accent)"
              strokeWidth="1.7"
              strokeLinecap="round"
              variants={{
                hover: {
                  pathLength: [0.2, 1],
                  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            />
            <circle cx="13.5" cy="11.5" r="2.2" fill="var(--foreground)" />
          </motion.svg>

          <span className="text-[1.125rem] leading-none font-bold tracking-[-0.03em] text-foreground whitespace-nowrap">
            봄날의 햇살
          </span>
        </motion.a>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {isAdmin ? (
            <>
              <motion.button
                type="button"
                whileTap={animateMotion ? { scale: 0.97 } : undefined}
                onClick={onOpenManageCategories}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[2px] text-[0.8125rem] font-medium
                           border border-foreground/20 text-foreground bg-transparent hover:border-foreground hover:bg-foreground hover:text-background
                           transition-[color,background-color,border-color] duration-150"
                title="상단 목차(카테고리) 추가, 수정, 삭제, 순서변경"
              >
                <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">목차 관리</span>
              </motion.button>

              <motion.button
                type="button"
                id="add-link-button"
                whileTap={animateMotion ? { scale: 0.97 } : undefined}
                onClick={onOpenAdd}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[2px] text-[0.8125rem] font-semibold
                           bg-primary text-primary-foreground hover:opacity-90
                           transition-opacity duration-150"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>도구 추가</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={animateMotion ? { scale: 0.97 } : undefined}
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-[2px] text-[0.8125rem] font-medium
                           text-muted-foreground hover:text-foreground underline underline-offset-4 decoration-foreground/25
                           transition-colors duration-150"
                title="관리자 로그아웃"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">로그아웃</span>
              </motion.button>
            </>
          ) : (
            <motion.button
              type="button"
              whileTap={animateMotion ? { scale: 0.97 } : undefined}
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[2px] text-[0.8125rem] font-medium
                         border border-foreground/20 text-foreground bg-transparent hover:border-foreground hover:bg-foreground hover:text-background
                         transition-[color,background-color,border-color] duration-150"
              id="admin-login-button"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>관리자 모드</span>
            </motion.button>
          )}
        </div>
      </div>
    </header>
  );
}

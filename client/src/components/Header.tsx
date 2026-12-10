/**
 * 봄날의 햇살 - 따뜻한 햇살 유리 헤더 컴포넌트
 *
 * - 스크롤 전 투명 헤더, 스크롤 시 계절별 유리 질감 표면 분리
 * - Gowun Batang 워드마크와 회전하는 태양 광휘 심볼
 * - 관리자 모드 진입 / 도구 추가 / 목차 관리 / 로그아웃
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
      className={`sticky top-0 z-40 h-16 transition-[background-color,border-color,box-shadow] duration-200 ease-out ${
        scrolled
          ? "backdrop-blur-md border-b border-border shadow-[0_4px_20px_-8px_rgba(90,58,16,0.08)]"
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
          className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full py-1 pr-2"
          title="봄날의 햇살"
        >
          <motion.svg
            viewBox="0 0 28 28"
            className="w-7 h-7 shrink-0"
            variants={{
              hover: {
                rotate: 45,
                scale: 1.08,
                transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
              },
            }}
            aria-hidden="true"
          >
            <circle
              cx="14"
              cy="14"
              r="11"
              fill="var(--season-halo)"
              fillOpacity="0.45"
            />
            <circle cx="14" cy="14" r="5" fill="var(--season-accent)" />
            <g stroke="var(--season-accent)" strokeWidth="1.6" strokeLinecap="round">
              <line x1="14" y1="2" x2="14" y2="6" />
              <line x1="14" y1="22" x2="14" y2="26" />
              <line x1="2" y1="14" x2="6" y2="14" />
              <line x1="22" y1="14" x2="26" y2="14" />
              <line x1="5.5" y1="5.5" x2="8.4" y2="8.4" />
              <line x1="19.6" y1="19.6" x2="22.5" y2="22.5" />
              <line x1="5.5" y1="22.5" x2="8.4" y2="19.6" />
              <line x1="19.6" y1="8.4" x2="22.5" y2="5.5" />
            </g>
          </motion.svg>

          <span
            className="text-[1.25rem] leading-none font-bold tracking-[-0.02em] text-foreground whitespace-nowrap"
            style={{ fontFamily: "var(--font-display)" }}
          >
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
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[0.8125rem] font-medium
                           sunlit-glass text-foreground hover:border-[var(--season-accent)]
                           transition-[border-color,background-color] duration-150"
                title="상단 목차(카테고리) 추가, 수정, 삭제, 순서변경"
              >
                <FolderTree className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
                <span className="hidden sm:inline">목차 관리</span>
              </motion.button>

              <motion.button
                type="button"
                id="add-link-button"
                whileTap={animateMotion ? { scale: 0.97 } : undefined}
                onClick={onOpenAdd}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[0.8125rem] font-semibold
                           bg-primary text-primary-foreground hover:opacity-90
                           transition-opacity duration-150 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>도구 추가</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={animateMotion ? { scale: 0.97 } : undefined}
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-[0.8125rem] font-medium
                           text-muted-foreground hover:text-foreground hover:bg-secondary/60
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
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[0.8125rem] font-medium
                         sunlit-glass text-foreground hover:border-[var(--season-accent)]
                         transition-[border-color,background-color] duration-150"
              id="admin-login-button"
            >
              <Lock className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
              <span>관리자 모드</span>
            </motion.button>
          )}
        </div>
      </div>
    </header>
  );
}

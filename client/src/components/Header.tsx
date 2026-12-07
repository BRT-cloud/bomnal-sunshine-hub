/**
 * 봄날의 햇살 - 헤더 컴포넌트
 *
 * - 스크롤 전 투명/무테 헤더, 스크롤 시 프로스트 글래스 분리
 * - 기하학적 태양 심볼과 명조 워드마크
 * - 관리자 모드 진입 / 도구 추가 / 목차 관리 / 로그아웃
 */
import { useState, useEffect } from "react";
import { Plus, FolderTree, Lock, LogOut } from "lucide-react";
import { useAdmin } from "../lib/admin";
import { toast } from "sonner";

interface HeaderProps {
  onOpenAdd: () => void;
  onOpenManageCategories: () => void;
  onOpenLogin: () => void;
}

export default function Header({
  onOpenAdd,
  onOpenManageCategories,
  onOpenLogin,
}: HeaderProps) {
  const { isAdmin, logout } = useAdmin();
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
      className={`sticky top-0 z-40 h-16 transition-[background-color,border-color,box-shadow] duration-200 ease-out ${scrolled
          ? "bg-white/85 backdrop-blur-md border-b border-border/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
          : "bg-transparent border-b border-transparent"
        }`}
    >
      <div className="container flex items-center justify-between h-full gap-4">
        {/* Brand Wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg py-1 pr-2"
          title="봄날의 햇살"
        >
          <svg
            viewBox="0 0 32 32"
            className="w-8 h-8 shrink-0 transition-transform duration-300 ease-out group-hover:rotate-45"
            aria-hidden="true"
          >
            <circle
              cx="16"
              cy="16"
              r="11.5"
              fill="none"
              stroke="#B87A14"
              strokeWidth="1"
              strokeOpacity="0.35"
            />
            <circle cx="16" cy="16" r="4.5" fill="#B87A14" />
            <g stroke="#B87A14" strokeWidth="1.6" strokeLinecap="round">
              <line x1="16" y1="3" x2="16" y2="7.5" />
              <line x1="16" y1="24.5" x2="16" y2="29" />
              <line x1="3" y1="16" x2="7.5" y2="16" />
              <line x1="24.5" y1="16" x2="29" y2="16" />
              <line x1="6.8" y1="6.8" x2="10" y2="10" />
              <line x1="22" y1="22" x2="25.2" y2="25.2" />
              <line x1="6.8" y1="25.2" x2="10" y2="22" />
              <line x1="22" y1="10" x2="25.2" y2="6.8" />
            </g>
          </svg>

          <span
            className="text-[1.25rem] leading-none font-bold tracking-[-0.02em] text-foreground whitespace-nowrap"
            style={{ fontFamily: "var(--font-display)" }}
          >
            봄날의 햇살
          </span>
        </a>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={onOpenManageCategories}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[0.8125rem] font-medium
                           bg-card text-foreground border border-border hover:bg-secondary
                           active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150"
                title="상단 목차(카테고리) 추가, 수정, 삭제, 순서변경"
              >
                <FolderTree className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="hidden sm:inline">목차 관리</span>
              </button>

              <button
                type="button"
                id="add-link-button"
                onClick={onOpenAdd}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-[0.8125rem] font-semibold
                           bg-primary text-primary-foreground hover:bg-[#94600C]
                           active:scale-[0.98] transition-[background-color,transform] duration-150 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>도구 추가</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-[0.8125rem] font-medium
                           text-muted-foreground hover:text-destructive hover:bg-rose-50
                           transition-[color,background-color] duration-150"
                title="관리자 로그아웃"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">로그아웃</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-[0.8125rem] font-medium
                         bg-card/90 hover:bg-card text-foreground border border-border hover:border-[#CBD2DC]
                         active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              id="admin-login-button"
            >
              <Lock className="w-3.5 h-3.5 text-muted-foreground" />
              <span>관리자 모드</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

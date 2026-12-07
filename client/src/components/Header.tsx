/**
 * 봄날의 햇살 - 에디토리얼 헤더 컴포넌트
 *
 * - 스크롤 전 투명/무테 헤더, 스크롤 시 아카이벌 종이 배경과 1px 잉크 경계선 분리
 * - 핸드 잉크드 주홍빛 햇살 매듭 심볼과 정갈한 산세리프 워드마크
 * - 잉크 반전 호버 컨트롤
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
      className={`sticky top-0 z-40 h-16 transition-[background-color,border-color] duration-200 ease-out ${scrolled
          ? "bg-[#ECEBE5]/92 backdrop-blur-md border-b border-ink/15"
          : "bg-transparent border-b border-transparent"
        }`}
    >
      <div className="container flex items-center justify-between h-full gap-4">
        {/* Brand Wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[2px] py-1 pr-2"
          title="봄날의 햇살"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6 shrink-0 transition-transform duration-300 ease-out group-hover:rotate-12"
            aria-hidden="true"
          >
            <path
              d="M3 16 C7 15, 9 7, 13.5 7.5 C17.5 8, 16.5 14.5, 13.5 15 C10.5 15.5, 10.5 9.5, 14.5 9 C18.5 8.5, 19.5 13, 21.5 11.5"
              fill="none"
              stroke="#D93829"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <circle cx="13.5" cy="11.5" r="2.2" fill="#111113" />
          </svg>

          <span className="text-[1.125rem] leading-none font-bold tracking-[-0.03em] text-foreground whitespace-nowrap">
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
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[2px] text-[0.8125rem] font-medium
                           border border-ink/20 text-foreground bg-transparent hover:border-ink hover:bg-ink hover:text-background
                           active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150"
                title="상단 목차(카테고리) 추가, 수정, 삭제, 순서변경"
              >
                <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">목차 관리</span>
              </button>

              <button
                type="button"
                id="add-link-button"
                onClick={onOpenAdd}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[2px] text-[0.8125rem] font-semibold
                           bg-[#C93022] text-white hover:bg-[#A82519]
                           active:scale-[0.98] transition-[background-color,transform] duration-150"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>도구 추가</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-[2px] text-[0.8125rem] font-medium
                           text-muted-foreground hover:text-foreground underline underline-offset-4 decoration-ink/25
                           transition-colors duration-150"
                title="관리자 로그아웃"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">로그아웃</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[2px] text-[0.8125rem] font-medium
                         border border-ink/20 text-foreground bg-transparent hover:border-ink hover:bg-ink hover:text-background
                         active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150"
              id="admin-login-button"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>관리자 모드</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

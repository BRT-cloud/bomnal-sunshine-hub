/**
 * 봄날의 햇살 - 햇살 유리 검색바 컴포넌트
 *
 * - 부드러운 라운드 햇살 유리 입력창
 * - 슬래시(/) 단축키 포커스 및 클리어 버튼 지원
 */
import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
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
      e.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="relative" id="search-bar">
      <Search
        className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="도구 이름, 설명 또는 주소 검색"
        aria-label="도구 검색"
        className="w-full h-11 pl-10 pr-11 rounded-full sunlit-glass text-[0.9375rem] text-foreground
                   placeholder:text-muted-foreground/75
                   focus:outline-none focus:border-[var(--season-accent)] focus:ring-3 focus:ring-[var(--season-halo)]
                   transition-[border-color,box-shadow] duration-150"
        id="search-input"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full
                     bg-secondary hover:bg-muted flex items-center justify-center
                     text-muted-foreground hover:text-foreground transition-colors duration-150"
          aria-label="검색어 지우기"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      ) : (
        <kbd
          className="hidden sm:inline-flex items-center justify-center absolute right-3.5 top-1/2 -translate-y-1/2
                     min-w-[1.375rem] h-[1.375rem] px-1.5 rounded-full border border-border bg-secondary/80
                     text-[0.8125rem] font-medium text-muted-foreground pointer-events-none select-none"
          aria-hidden="true"
        >
          /
        </kbd>
      )}
    </div>
  );
}

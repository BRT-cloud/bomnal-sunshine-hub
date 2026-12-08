/**
 * 봄날의 햇살 - 키네틱 아카이브 도구 셀 컴포넌트
 *
 * - 플러시 1px 헤어라인 인쇄 그리드(grid) 및 인덱스 목록(list) 뷰 지원
 * - 마우스 포인터 추적 스포트라이트 글로우 (계절 포인트 색상 자동 연동)
 * - 슬롯머신 듀얼 화살표 대각선 글라이드 마이크로 모션
 * - stretched-link 패턴으로 셀 전체 클릭 가능 (관리자 버튼은 z-10 분리)
 */
import { ArrowUpRight, Link2, Pencil, Trash2 } from "lucide-react";
import type { LinkItem } from "../data/links";

interface LinkCardProps {
  link: LinkItem;
  colorClass: string;
  isAdmin?: boolean;
  onEdit?: (link: LinkItem) => void;
  onDelete?: (id: string) => void;
  index?: number;
  viewMode?: "grid" | "list";
}

function getHostname(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./i, "");
  } catch {
    return rawUrl.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  }
}

function SlotArrow() {
  return (
    <span className="relative inline-block w-4 h-4 overflow-hidden shrink-0" aria-hidden="true">
      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-full group-hover:-translate-y-full" />
      <ArrowUpRight className="w-4 h-4 absolute inset-0 -translate-x-full translate-y-full text-[var(--season-accent)] transition-transform duration-200 ease-out group-hover:translate-x-0 group-hover:translate-y-0" />
    </span>
  );
}

export default function LinkCard({
  link,
  colorClass,
  isAdmin,
  onEdit,
  onDelete,
  viewMode = "grid",
}: LinkCardProps) {
  const hostname = getHostname(link.url);
  const useVectorFallback = !link.icon || link.icon === "🔗";

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  if (viewMode === "list") {
    return (
      <article
        onMouseMove={handleMouseMove}
        className={`archive-cell ${colorClass} relative group px-3 sm:px-5 py-4 sm:py-5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-baseline border-b border-foreground/15 overflow-hidden`}
        id={`link-card-${link.id}`}
      >
        {/* 포인터 스포트라이트 글로우 */}
        <span
          className="archive-spotlight absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100"
          aria-hidden="true"
        />

        {/* 좌측 호버 포인트 바 */}
        <span
          className="absolute left-0 top-0 bottom-0 w-[2px] scale-y-0 group-hover:scale-y-100 origin-top transition-transform duration-200 ease-out z-10"
          style={{ backgroundColor: "var(--card-accent)" }}
          aria-hidden="true"
        />

        {/* 제목 + 카테고리 점 */}
        <div className="relative z-10 md:col-span-4 flex items-center gap-3 min-w-0">
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0 transition-transform duration-200 ease-out group-hover:scale-150"
            style={{ backgroundColor: "var(--card-accent)" }}
            aria-hidden="true"
          />
          <h3
            className="text-[1.125rem] font-semibold tracking-[-0.03em] text-foreground leading-[1.3] truncate"
            title={link.title}
          >
            {link.title}
          </h3>
        </div>

        {/* 설명 */}
        <p className="relative z-10 md:col-span-5 text-[0.9375rem] text-muted-foreground leading-[1.6] truncate">
          {link.description || "등록된 설명이 없습니다."}
        </p>

        {/* 도메인 + 열기 링크 + 관리자 버튼 */}
        <div className="relative z-10 md:col-span-3 flex items-center justify-between md:justify-end gap-3 min-w-0">
          <span
            className="text-[0.8125rem] text-muted-foreground tabular-nums truncate"
            title={link.url}
          >
            {hostname}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            {isAdmin && (
              <div className="relative z-20 flex items-center gap-1">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(link)}
                    className="w-7 h-7 rounded-[2px] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors duration-150"
                    title="도구 수정"
                    aria-label={`${link.title} 수정`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(link.id)}
                    className="w-7 h-7 rounded-[2px] flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-secondary transition-colors duration-150"
                    title="도구 삭제"
                    aria-label={`${link.title} 삭제`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-foreground group-hover:text-[var(--season-accent)] transition-colors duration-150 after:absolute after:inset-0 focus-visible:outline-none"
              id={`open-link-${link.id}`}
              aria-label={`${link.title} 열기`}
            >
              <SlotArrow />
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onMouseMove={handleMouseMove}
      className={`archive-cell ${colorClass} p-6 sm:p-7 border-r border-b border-foreground/15 flex flex-col justify-between min-h-[216px] relative group overflow-hidden`}
      id={`link-card-${link.id}`}
    >
      {/* 포인터 스포트라이트 글로우 */}
      <span
        className="archive-spotlight absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100"
        aria-hidden="true"
      />

      {/* 상단 2px 카테고리 포인트 리빌 라인 */}
      <span
        className="absolute top-0 left-0 right-0 h-[2px] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-200 ease-out z-10"
        style={{ backgroundColor: "var(--card-accent)" }}
        aria-hidden="true"
      />

      <div className="relative z-10">
        {/* 상단: 카테고리 점 + 아이콘 + 우측 관리자 버튼 */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0 transition-transform duration-200 ease-out group-hover:scale-150"
              style={{ backgroundColor: "var(--card-accent)" }}
              aria-hidden="true"
            />
            <span className="w-8 h-8 rounded-[2px] border border-foreground/15 bg-card/80 flex items-center justify-center text-[0.9375rem] text-foreground transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:rotate-3">
              {useVectorFallback ? (
                <Link2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <span>{link.icon}</span>
              )}
            </span>
          </div>

          {isAdmin && (
            <div className="relative z-20 flex items-center gap-1 shrink-0">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(link)}
                  className="w-8 h-8 rounded-[2px] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors duration-150"
                  title="도구 수정"
                  aria-label={`${link.title} 수정`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(link.id)}
                  className="w-8 h-8 rounded-[2px] flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-secondary transition-colors duration-150"
                  title="도구 삭제"
                  aria-label={`${link.title} 삭제`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* 제목 + 설명 */}
        <h3
          className="mt-5 text-[1.125rem] font-semibold tracking-[-0.03em] text-foreground leading-[1.3] truncate"
          title={link.title}
        >
          {link.title}
        </h3>
        <p className="mt-2.5 text-[0.9375rem] text-muted-foreground leading-[1.6] line-clamp-2 min-h-[3rem]">
          {link.description || "등록된 설명이 없습니다."}
        </p>
      </div>

      {/* 하단 도메인 + 열기 */}
      <div className="relative z-10 mt-6 pt-4 border-t border-foreground/10 flex items-center justify-between gap-3">
        <span
          className="text-[0.8125rem] text-muted-foreground tabular-nums truncate max-w-[65%]"
          title={link.url}
        >
          {hostname}
        </span>

        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-foreground group-hover:text-[var(--season-accent)] transition-colors duration-150 after:absolute after:inset-0 focus-visible:outline-none shrink-0"
          id={`open-link-${link.id}`}
        >
          <span>도구 열기</span>
          <SlotArrow />
        </a>
      </div>
    </article>
  );
}

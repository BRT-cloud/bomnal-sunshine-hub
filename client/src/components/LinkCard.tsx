/**
 * 봄날의 햇살 - 유기적 햇살 유리 카드 컴포넌트 (LinkCard)
 *
 * - 부드러운 rounded-3xl sunlit-card 및 마우스 추적 스포트라이트 광원
 * - 슬롯머신 듀얼 화살표 대각선 글라이드 마이크로 모션
 * - stretched-link 패턴으로 카드 전체 클릭 가능 (관리자 버튼은 z-20 분리)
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
}: LinkCardProps) {
  const hostname = getHostname(link.url);
  const useVectorFallback = !link.icon || link.icon === "🔗";

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      className={`sunlit-card ${colorClass} p-6 flex flex-col justify-between min-h-[212px] group`}
      id={`link-card-${link.id}`}
    >
      {/* 포인터 추적 햇살 스포트라이트 */}
      <span
        className="archive-spotlight absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100"
        aria-hidden="true"
      />

      {/* 상단 은은한 포인트 글로우 라인 */}
      <span
        className="absolute top-0 inset-x-8 h-[2px] rounded-full opacity-55 group-hover:opacity-100 group-hover:inset-x-4 transition-[opacity,left,right] duration-200 ease-out"
        style={{ backgroundColor: "var(--card-accent)" }}
        aria-hidden="true"
      />

      <div className="relative z-10">
        {/* 상단: 아이콘 + 제목 + 관리자 버튼 */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <span
              className="shrink-0 w-11 h-11 rounded-2xl border border-border/60 flex items-center justify-center text-[1.25rem] transition-transform duration-200 ease-out group-hover:scale-105 group-hover:rotate-3"
              style={{
                backgroundColor: "var(--card-accent-soft)",
                color: "var(--card-accent)",
              }}
            >
              {useVectorFallback ? (
                <Link2 className="w-5 h-5" aria-hidden="true" />
              ) : (
                <span>{link.icon}</span>
              )}
            </span>

            <div className="min-w-0">
              <h3
                className="text-[1.125rem] font-bold tracking-[-0.02em] text-foreground leading-[1.3] truncate"
                title={link.title}
              >
                {link.title}
              </h3>
              <p
                className="text-[0.8125rem] text-muted-foreground tabular-nums truncate mt-0.5"
                title={link.url}
              >
                {hostname}
              </p>
            </div>
          </div>

          {isAdmin && (
            <div className="relative z-20 flex items-center gap-1 shrink-0">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(link)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors duration-150"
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
                  className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-rose-50 transition-colors duration-150"
                  title="도구 삭제"
                  aria-label={`${link.title} 삭제`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* 설명 문구 */}
        <p className="mt-4 text-[0.9375rem] text-muted-foreground leading-[1.6] line-clamp-2 min-h-[3rem]">
          {link.description || "등록된 설명이 없습니다."}
        </p>
      </div>

      {/* 하단 실행 링크 */}
      <div className="relative z-10 mt-5 pt-3.5 border-t border-border/70 flex items-center justify-between">
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-foreground group-hover:text-[var(--season-accent)] transition-colors duration-150 after:absolute after:inset-0 focus-visible:outline-none"
          id={`open-link-${link.id}`}
        >
          <span>이 도구 열어보기</span>
          <SlotArrow />
        </a>
      </div>
    </article>
  );
}

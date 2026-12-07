/**
 * 봄날의 햇살 - 도구 카드 컴포넌트
 *
 * - 모던 갤러리 스타일 카드 (tool-card + 카테고리 포인트 라인)
 * - 카드 전체 클릭 가능한 stretched-link 패턴 (관리자 버튼은 z-10으로 분리)
 * - 관리자 모드에서만 수정/삭제 버튼 노출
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

export default function LinkCard({
  link,
  colorClass,
  isAdmin,
  onEdit,
  onDelete,
}: LinkCardProps) {
  const hostname = getHostname(link.url);
  const useVectorFallback = !link.icon || link.icon === "🔗";

  return (
    <article
      className={`tool-card ${colorClass} group flex flex-col justify-between`}
      id={`link-card-${link.id}`}
    >
      {/* 상단 2px 카테고리 포인트 헤어라인 */}
      <div
        className="h-[2px] w-full"
        style={{ backgroundColor: "var(--card-accent)" }}
        aria-hidden="true"
      />

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
        <div>
          {/* 상단: 아이콘 + 제목/도메인 + 관리자 버튼 */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="shrink-0 w-11 h-11 rounded-xl border border-black/[0.04] flex items-center justify-center text-[1.25rem] transition-transform duration-200 ease-out group-hover:scale-105"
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
              </div>

              <div className="min-w-0">
                <h3
                  className="text-[1.125rem] font-semibold tracking-[-0.02em] text-foreground leading-[1.35] truncate"
                  title={link.title}
                >
                  {link.title}
                </h3>
                <p
                  className="text-[0.8125rem] text-muted-foreground leading-[1.45] truncate mt-0.5"
                  title={link.url}
                >
                  {hostname}
                </p>
              </div>
            </div>

            {isAdmin && (
              <div className="relative z-10 flex items-center gap-1 shrink-0">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(link)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors duration-150"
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
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-rose-50 transition-colors duration-150"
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

        {/* 하단 링크 영역 */}
        <div className="pt-3.5 border-t border-border/60 flex items-center justify-between">
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-foreground group-hover:text-primary transition-colors duration-150 after:absolute after:inset-0 focus-visible:outline-none"
            id={`open-link-${link.id}`}
          >
            <span>도구 열기</span>
            <ArrowUpRight
              className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </article>
  );
}

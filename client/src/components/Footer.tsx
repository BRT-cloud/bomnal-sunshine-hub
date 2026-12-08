/**
 * 봄날의 햇살 - 에디토리얼 콜로폰 푸터 컴포넌트
 */

interface FooterProps {
  motionEnabled?: boolean;
  onToggleMotion?: () => void;
}

export default function Footer({
  motionEnabled = true,
  onToggleMotion,
}: FooterProps) {
  return (
    <footer className="mt-auto border-t border-foreground/15 bg-card/55 backdrop-blur-xs relative z-10">
      <div className="container py-7">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Left: Brand */}
          <div className="flex items-center gap-2.5">
            <svg
              viewBox="0 0 24 24"
              className="w-[18px] h-[18px] shrink-0"
              aria-hidden="true"
            >
              <path
                d="M3 16 C7 15, 9 7, 13.5 7.5 C17.5 8, 16.5 14.5, 13.5 15 C10.5 15.5, 10.5 9.5, 14.5 9 C18.5 8.5, 19.5 13, 21.5 11.5"
                fill="none"
                stroke="var(--season-accent)"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle cx="13.5" cy="11.5" r="2.2" fill="var(--foreground)" />
            </svg>
            <span className="text-[0.9375rem] font-semibold tracking-[-0.02em] text-foreground">
              봄날의 햇살
            </span>
            <span className="text-[0.8125rem] text-muted-foreground">
              교사용 교육 도구 허브
            </span>
          </div>

          {/* Center */}
          <span className="text-[0.8125rem] text-muted-foreground">
            배래쌤이 운영하는 도구 허브입니다
          </span>

          {/* Right: Info & Motion Toggle */}
          <div className="flex flex-wrap items-center gap-4 text-[0.8125rem] text-muted-foreground">
            <span>어떤 브라우저에서도 그대로 이어집니다</span>
            {onToggleMotion && (
              <button
                type="button"
                onClick={onToggleMotion}
                className="underline underline-offset-4 decoration-foreground/25 hover:text-foreground hover:decoration-foreground transition-colors duration-150"
                aria-pressed={!motionEnabled}
              >
                {motionEnabled ? "모션 끄기" : "모션 켜기"}
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

/**
 * 봄날의 햇살 - 따뜻한 햇살 푸터 컴포넌트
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
    <footer className="mt-auto border-t border-border/80 bg-card/60 backdrop-blur-xs relative z-10">
      <div className="container py-7">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Left: Brand */}
          <div className="flex items-center gap-2.5">
            <svg
              viewBox="0 0 24 24"
              className="w-[18px] h-[18px] shrink-0"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="8.5"
                fill="none"
                stroke="var(--season-accent)"
                strokeWidth="1"
                strokeOpacity="0.4"
              />
              <circle cx="12" cy="12" r="3.4" fill="var(--season-accent)" />
              <g stroke="var(--season-accent)" strokeWidth="1.4" strokeLinecap="round">
                <line x1="12" y1="2" x2="12" y2="5.5" />
                <line x1="12" y1="18.5" x2="12" y2="22" />
                <line x1="2" y1="12" x2="5.5" y2="12" />
                <line x1="18.5" y1="12" x2="22" y2="12" />
              </g>
            </svg>
            <span
              className="text-[0.9375rem] font-bold text-foreground"
              style={{ fontFamily: "var(--font-display)" }}
            >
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

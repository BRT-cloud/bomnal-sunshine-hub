/**
 * 봄날의 햇살 - 절제된 사계절 배경 모션 (AmbientScene)
 *
 * - 데스크톱(>=768px) 및 reduced-motion 미설정 시에만 활성화
 * - 낮은 투명도의 미니멀 벡터 실루엣만 뷰포트 외곽으로 부드럽게 부유
 */
import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import type { Season } from "../../lib/season";

interface FloatingMotif {
  id: number;
  startX: number;
  delay: number;
  duration: number;
  size: number;
  swayDistance: number;
  rotation: number;
  variant: number;
}

interface AmbientSceneProps {
  season?: Season;
}

export default function AmbientScene({ season = "spring" }: AmbientSceneProps) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setEnabled(window.innerWidth >= 768 && !mediaQuery.matches);
    };

    update();
    window.addEventListener("resize", update);
    mediaQuery.addEventListener("change", update);
    return () => {
      window.removeEventListener("resize", update);
      mediaQuery.removeEventListener("change", update);
    };
  }, []);

  const motifs: FloatingMotif[] = useMemo(() => {
    const count = 9;
    return Array.from({ length: count }, (_, i) => {
      // 좌/우 외곽 가장자리에 우선 배치해 중앙 콘텐츠 가독성 유지
      const sideX = i % 2 === 0 ? 4 + (i * 3) % 18 : 78 + (i * 4) % 18;
      return {
        id: i,
        startX: sideX,
        delay: i * 1.9,
        duration: 16 + (i % 4) * 3,
        size: 14 + (i % 3) * 4,
        swayDistance: 18 + (i % 3) * 12,
        rotation: (i * 41) % 360,
        variant: i % 2,
      };
    });
  }, []);

  if (!enabled) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 hidden md:block select-none"
      aria-hidden="true"
    >
      {motifs.map((m) => (
        <motion.div
          key={m.id}
          className="absolute"
          style={{
            left: `${m.startX}vw`,
            top: "-36px",
            width: m.size,
            height: m.size,
          }}
          initial={{ y: -36, opacity: 0, rotate: m.rotation }}
          animate={{
            y: "106vh",
            x: [0, m.swayDistance, -m.swayDistance * 0.6, m.swayDistance * 0.5, 0],
            rotate: [m.rotation, m.rotation + 140, m.rotation + 260],
            opacity: [0, 0.24, 0.26, 0.18, 0],
          }}
          transition={{
            duration: m.duration,
            repeat: Infinity,
            delay: m.delay,
            ease: "easeInOut",
          }}
        >
          {season === "spring" && (
            <svg viewBox="0 0 24 28" fill="none" className="w-full h-full">
              <path
                d="M12 2 C17 6, 20 14, 15.5 22 C13 26, 11 26, 8.5 22 C4 14, 7 6, 12 2 Z"
                fill="#F3C5C5"
                stroke="#D98A8A"
                strokeWidth="0.9"
              />
            </svg>
          )}

          {season === "summer" &&
            (m.variant === 0 ? (
              <svg viewBox="0 0 24 28" fill="none" className="w-full h-full">
                <path
                  d="M12 2 C18 8, 19 20, 12 26 C5 20, 6 8, 12 2 Z"
                  fill="#BBDFCB"
                  stroke="#5E9C7B"
                  strokeWidth="0.9"
                />
                <line x1="12" y1="6" x2="12" y2="24" stroke="#5E9C7B" strokeWidth="0.8" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                <circle
                  cx="12"
                  cy="12"
                  r="8"
                  fill="#FEF3C7"
                  stroke="#D89B39"
                  strokeWidth="0.9"
                />
              </svg>
            ))}

          {season === "autumn" && (
            <svg viewBox="0 0 28 28" fill="none" className="w-full h-full">
              {m.variant === 0 ? (
                <path
                  d="M14 2 L16 8 L22 6.5 L19.5 12 L25 14 L20.5 17.5 L22 22 L15.5 21 L14 26 L12.5 21 L6 22 L7.5 17.5 L3 14 L8.5 12 L6 6.5 L12 8 Z"
                  fill="#F4C7A1"
                  stroke="#C26D3A"
                  strokeWidth="0.9"
                />
              ) : (
                <path
                  d="M14 25 C14 19, 8 15, 5 9 C9 4, 19 4, 23 9 C20 15, 14 19, 14 25 Z"
                  fill="#F7E29C"
                  stroke="#C2811A"
                  strokeWidth="0.9"
                />
              )}
            </svg>
          )}

          {season === "winter" && (
            <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
              <g stroke="#7AB3D4" strokeWidth="1.2" strokeLinecap="round">
                <line x1="12" y1="3" x2="12" y2="21" />
                <line x1="4.2" y1="7.5" x2="19.8" y2="16.5" />
                <line x1="4.2" y1="16.5" x2="19.8" y2="7.5" />
              </g>
              <circle cx="12" cy="12" r="1.8" fill="#BAE6FD" />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
}

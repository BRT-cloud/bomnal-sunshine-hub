/**
 * 봄날의 햇살 - 아카이벌 인쇄 스튜디오 배경 모션 (AmbientScene)
 *
 * - 데스크톱(>=768px), OS reduced-motion 미설정 및 motionEnabled 시에만 활성화
 * - 좌/우 여백 가장자리로 아주 옅게 흐르는 잉크 획과 주홍빛 실 조각
 */
import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import type { Season } from "../../lib/season";

interface InkFragment {
  id: number;
  startX: number;
  delay: number;
  duration: number;
  size: number;
  swayDistance: number;
  rotation: number;
  isThread: boolean;
}

interface AmbientSceneProps {
  season?: Season;
  motionEnabled?: boolean;
}

export default function AmbientScene({
  season = "spring",
  motionEnabled = true,
}: AmbientSceneProps) {
  const [desktopAllowed, setDesktopAllowed] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setDesktopAllowed(window.innerWidth >= 768 && !mediaQuery.matches);
    };

    update();
    window.addEventListener("resize", update);
    mediaQuery.addEventListener("change", update);
    return () => {
      window.removeEventListener("resize", update);
      mediaQuery.removeEventListener("change", update);
    };
  }, []);

  const fragments: InkFragment[] = useMemo(() => {
    const count = 8;
    return Array.from({ length: count }, (_, i) => {
      const sideX = i % 2 === 0 ? 2.5 + (i * 2.5) % 9 : 88 + (i * 2.5) % 9;
      return {
        id: i,
        startX: sideX,
        delay: i * 2.2,
        duration: 18 + (i % 4) * 3.5,
        size: 16 + (i % 3) * 4,
        swayDistance: 12 + (i % 3) * 8,
        rotation: (i * 43) % 360,
        isThread: i % 3 === 0,
      };
    });
  }, []);

  if (!desktopAllowed || !motionEnabled) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 hidden md:block select-none"
      aria-hidden="true"
    >
      {fragments.map((f) => (
        <motion.div
          key={f.id}
          className="absolute"
          style={{
            left: `${f.startX}vw`,
            top: "-32px",
            width: f.size,
            height: f.size,
          }}
          initial={{ y: -32, opacity: 0, rotate: f.rotation }}
          animate={{
            y: "105vh",
            x: [0, f.swayDistance, -f.swayDistance * 0.6, f.swayDistance * 0.4, 0],
            rotate: [f.rotation, f.rotation + 110, f.rotation + 210],
            opacity: [0, 0.18, 0.2, 0.14, 0],
          }}
          transition={{
            duration: f.duration,
            repeat: Infinity,
            delay: f.delay,
            ease: "easeInOut",
          }}
        >
          {f.isThread ? (
            <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
              <path
                d="M3 16 C8 15, 11 7, 16 8 C20 9, 19 16, 22 14"
                stroke="#D93829"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          ) : season === "winter" ? (
            <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
              <g stroke="#111113" strokeWidth="1" strokeLinecap="round">
                <line x1="12" y1="4" x2="12" y2="20" />
                <line x1="5" y1="8" x2="19" y2="16" />
                <line x1="5" y1="16" x2="19" y2="8" />
              </g>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
              <path
                d="M12 3 C16 7, 17 15, 12 21 C7 15, 8 7, 12 3 Z"
                stroke="#111113"
                strokeWidth="1"
                fill="none"
              />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
}

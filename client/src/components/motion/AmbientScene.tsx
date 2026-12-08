/**
 * 봄날의 햇살 - 풀스크린 사계절 맞춤 배경 모션 그래픽 (AmbientScene)
 *
 * - 3~5월 봄: 벚꽃빛 일광 오브, 봄바람 실 리본, 흩날리는 벚꽃잎과 5엽 꽃송이
 * - 6~8월 여름: 청량한 민트-하늘 오브, 대각선 여름 햇살 광선, 퍼지는 물결 파동, 나뭇잎과 햇빛 다이아몬드
 * - 9~11월 가을: 황금빛 노을 오브, 가을 바람결 획, 붉은 단풍잎과 노란 은행잎 낙하
 * - 12~2월 겨울: 겨울 하늘/서리 상단 워시, 다중 깊이 눈송이/눈결정/서리별, 코너 서리 반짝임
 * - AnimatePresence crossfade 전환 & prefers-reduced-motion / motionEnabled 토글 완벽 대응
 */
import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Season } from "../../lib/season";

interface DepthParticle {
  id: number;
  startX: number;
  delay: number;
  duration: number;
  size: number;
  swayDistance: number;
  rotation: number;
  variant: number;
  peakOpacity: number;
}

interface AmbientSceneProps {
  season?: Season;
  motionEnabled?: boolean;
}

const SUMMER_RIPPLES = [
  { id: 0, left: "14%", top: "24%", size: 110, delay: 0, duration: 7.5 },
  { id: 1, left: "82%", top: "68%", size: 140, delay: 2.8, duration: 8.5 },
  { id: 2, left: "72%", top: "20%", size: 88, delay: 4.5, duration: 7 },
];

const WINTER_GLINTS = [
  { id: 0, left: "10%", top: "22%", delay: 0 },
  { id: 1, left: "88%", top: "28%", delay: 1.4 },
  { id: 2, left: "16%", top: "76%", delay: 2.2 },
  { id: 3, left: "84%", top: "82%", delay: 0.8 },
];

export default function AmbientScene({
  season = "spring",
  motionEnabled = true,
}: AmbientSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const update = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const particles: DepthParticle[] = useMemo(() => {
    const count = isDesktop ? (season === "winter" ? 24 : 20) : 9;
    return Array.from({ length: count }, (_, i) => {
      const lane = isDesktop
        ? i % 3 === 0
          ? 2 + ((i * 5) % 15)
          : i % 3 === 1
            ? 82 + ((i * 4) % 15)
            : 18 + ((i * 17) % 64)
        : 6 + ((i * 11) % 88);
      const isForeground = i % 4 === 0;
      const baseSpeed = season === "winter" ? 13 : season === "autumn" ? 14 : 15;
      return {
        id: i,
        startX: lane,
        delay: i * (isDesktop ? 0.95 : 1.6),
        duration: isForeground ? baseSpeed + (i % 3) * 2 : baseSpeed + 5 + (i % 4) * 2.5,
        size: isForeground ? 22 + (i % 3) * 4 : 14 + (i % 3) * 3,
        swayDistance:
          season === "autumn"
            ? 34 + (i % 4) * 14
            : season === "winter"
              ? 18 + (i % 3) * 10
              : 24 + (i % 4) * 10,
        rotation: (i * 41) % 360,
        variant: i % 3,
        peakOpacity: isForeground ? 0.42 : 0.28,
      };
    });
  }, [isDesktop, season]);

  if (!motionEnabled || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={season}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {/* ── 1. 계절별 백 레이어 대기 워시 & 오브 ── */}
          {season === "spring" && (
            <>
              <motion.div
                className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(244, 187, 178, 0.44) 0%, transparent 70%)",
                }}
                animate={{
                  x: [0, 60, 15, -25, 0],
                  y: [0, 35, 75, 20, 0],
                  scale: [1, 1.08, 0.96, 1.04, 1],
                }}
                transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute bottom-[-120px] right-[-100px] w-[580px] h-[580px] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(247, 206, 178, 0.36) 0%, rgba(217, 56, 41, 0.08) 45%, transparent 72%)",
                }}
                animate={{
                  x: [0, -65, -20, 35, 0],
                  y: [0, -40, -80, -25, 0],
                  scale: [1, 0.94, 1.06, 0.98, 1],
                }}
                transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* 봄바람 리본 */}
              <motion.svg
                viewBox="0 0 280 180"
                className="hidden md:block absolute top-16 left-[-24px] w-72 h-44 opacity-30"
                animate={{ y: [0, 12, 0], opacity: [0.2, 0.34, 0.2] }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              >
                <path
                  d="M-10 34 C55 18, 88 96, 154 84 C198 76, 224 128, 270 138"
                  fill="none"
                  stroke="#D93829"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </motion.svg>
            </>
          )}

          {season === "summer" && (
            <>
              <motion.div
                className="absolute -top-24 -left-20 w-[540px] h-[540px] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(167, 224, 202, 0.42) 0%, transparent 70%)",
                }}
                animate={{
                  x: [0, 55, 20, -20, 0],
                  y: [0, 30, 65, 20, 0],
                  scale: [1, 1.07, 0.97, 1.03, 1],
                }}
                transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute bottom-[-110px] right-[-90px] w-[580px] h-[580px] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(168, 220, 232, 0.38) 0%, rgba(31, 110, 82, 0.08) 45%, transparent 72%)",
                }}
                animate={{
                  x: [0, -60, -20, 30, 0],
                  y: [0, -35, -75, -20, 0],
                }}
                transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* 대각선 여름 햇살 광선 */}
              <motion.div
                className="hidden md:block absolute -top-32 right-[12%] w-44 h-[140vh] -rotate-[22deg] origin-top"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255, 252, 230, 0.36) 0%, rgba(167, 224, 202, 0.08) 55%, transparent 100%)",
                }}
                animate={{ opacity: [0.35, 0.65, 0.35], x: [0, 24, 0] }}
                transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="hidden md:block absolute -top-32 right-[28%] w-24 h-[135vh] -rotate-[22deg] origin-top"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255, 252, 230, 0.28) 0%, transparent 85%)",
                }}
                animate={{ opacity: [0.25, 0.55, 0.25], x: [0, -18, 0] }}
                transition={{ duration: 11, delay: 1.5, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* 퍼져나가는 물결 파동 링 */}
              {isDesktop &&
                SUMMER_RIPPLES.map((rp) => (
                  <motion.span
                    key={rp.id}
                    className="absolute rounded-full border border-[#1F6E52]/30"
                    style={{
                      left: rp.left,
                      top: rp.top,
                      width: rp.size,
                      height: rp.size,
                    }}
                    animate={{
                      scale: [0.35, 1.85],
                      opacity: [0.34, 0],
                    }}
                    transition={{
                      duration: rp.duration,
                      delay: rp.delay,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                ))}
            </>
          )}

          {season === "autumn" && (
            <>
              <motion.div
                className="absolute -top-24 -left-24 w-[540px] h-[540px] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(235, 192, 144, 0.44) 0%, transparent 70%)",
                }}
                animate={{
                  x: [0, 70, 20, -30, 0],
                  y: [0, 40, 80, 25, 0],
                  scale: [1, 1.07, 0.96, 1.03, 1],
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute bottom-[-120px] right-[-100px] w-[580px] h-[580px] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(226, 152, 114, 0.28) 0%, rgba(194, 65, 29, 0.08) 45%, transparent 72%)",
                }}
                animate={{
                  x: [0, -65, -20, 30, 0],
                  y: [0, -45, -80, -25, 0],
                }}
                transition={{ duration: 29, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* 가을 바람결 잉크 획 */}
              <motion.svg
                viewBox="0 0 320 120"
                className="hidden md:block absolute top-[38%] left-[-30px] w-80 h-32 opacity-25"
                animate={{ x: [0, 35, 0], opacity: [0.16, 0.3, 0.16] }}
                transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
              >
                <path
                  d="M0 70 C75 40, 140 95, 225 60 C268 42, 295 58, 318 46"
                  fill="none"
                  stroke="#C2411D"
                  strokeWidth="1.2"
                  strokeDasharray="6 8"
                  strokeLinecap="round"
                />
              </motion.svg>
            </>
          )}

          {season === "winter" && (
            <>
              {/* 상단 겨울 하늘빛 서리 오로라 워시 */}
              <motion.div
                className="absolute -top-28 inset-x-[-10%] h-[420px]"
                style={{
                  background:
                    "radial-gradient(ellipse 68% 60% at 30% 15%, rgba(176, 208, 236, 0.45) 0%, rgba(27, 86, 128, 0.08) 55%, transparent 80%)",
                }}
                animate={{
                  x: [0, 38, -25, 0],
                  opacity: [0.72, 0.95, 0.72],
                }}
                transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute bottom-[-120px] right-[-80px] w-[580px] h-[580px] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(188, 214, 238, 0.42) 0%, rgba(27, 86, 128, 0.09) 45%, transparent 72%)",
                }}
                animate={{
                  x: [0, -50, -15, 25, 0],
                  y: [0, -35, -70, -20, 0],
                }}
                transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* 코너 서리 결정 반짝임 */}
              {isDesktop &&
                WINTER_GLINTS.map((g) => (
                  <motion.svg
                    key={g.id}
                    viewBox="0 0 24 24"
                    className="absolute w-5 h-5"
                    style={{ left: g.left, top: g.top }}
                    animate={{
                      scale: [0.6, 1.15, 0.6],
                      opacity: [0.15, 0.45, 0.15],
                      rotate: [0, 45, 0],
                    }}
                    transition={{
                      duration: 4.5,
                      delay: g.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <path
                      d="M12 2 L13.6 10.4 L22 12 L13.6 13.6 L12 22 L10.4 13.6 L2 12 L10.4 10.4 Z"
                      fill="#FFFFFF"
                      stroke="#1B5680"
                      strokeWidth="0.9"
                    />
                  </motion.svg>
                ))}
            </>
          )}

          {/* ── 2. 다중 깊이 계절 낙하 모티프 ── */}
          {particles.map((m) => (
            <motion.div
              key={`${season}-${m.id}`}
              className="absolute"
              style={{
                left: `${m.startX}vw`,
                top: "-42px",
                width: m.size,
                height: m.size,
              }}
              initial={{ y: -42, opacity: 0, rotate: m.rotation }}
              animate={{
                y: "108vh",
                x: [
                  0,
                  m.swayDistance,
                  -m.swayDistance * 0.75,
                  m.swayDistance * 0.55,
                  0,
                ],
                rotate:
                  season === "winter"
                    ? [m.rotation, m.rotation + 120, m.rotation + 240]
                    : [m.rotation, m.rotation + 180, m.rotation + 360],
                scaleX: season === "winter" ? 1 : [1, 0.48, 1, 0.56, 1],
                opacity: [0, m.peakOpacity, m.peakOpacity * 1.05, m.peakOpacity * 0.75, 0],
              }}
              transition={{
                duration: m.duration,
                repeat: Infinity,
                delay: m.delay,
                ease: "easeInOut",
              }}
            >
              {/* 봄: 벚꽃잎, 5엽 꽃송이, 주홍빛 실 */}
              {season === "spring" &&
                (m.variant === 0 ? (
                  <svg viewBox="0 0 24 28" fill="none" className="w-full h-full">
                    <path
                      d="M12 2 C17 6, 20 14, 15.5 22 C13 26, 11 26, 8.5 22 C4 14, 7 6, 12 2 Z"
                      fill="#F7C9C4"
                      fillOpacity="0.65"
                      stroke="#D93829"
                      strokeWidth="0.95"
                    />
                  </svg>
                ) : m.variant === 1 ? (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    {[0, 72, 144, 216, 288].map((deg) => (
                      <ellipse
                        key={deg}
                        cx="12"
                        cy="6.5"
                        rx="2.3"
                        ry="4.2"
                        fill="#FCE4E1"
                        fillOpacity="0.7"
                        stroke="#D93829"
                        strokeWidth="0.75"
                        transform={`rotate(${deg} 12 12)`}
                      />
                    ))}
                    <circle cx="12" cy="12" r="1.6" fill="#D93829" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 28 24" fill="none" className="w-full h-full">
                    <path
                      d="M2 16 C8 14, 11 6, 17 8 C22 10, 20 17, 26 14"
                      stroke="#D93829"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                  </svg>
                ))}

              {/* 여름: 보태니컬 나뭇잎, 동심원 물방울, 햇빛 다이아몬드 */}
              {season === "summer" &&
                (m.variant === 0 ? (
                  <svg viewBox="0 0 24 28" fill="none" className="w-full h-full">
                    <path
                      d="M12 2 C19 8, 19 20, 12 26 C5 20, 5 8, 12 2 Z"
                      fill="#9ED4B8"
                      fillOpacity="0.55"
                      stroke="#1F6E52"
                      strokeWidth="0.95"
                    />
                    <line x1="12" y1="6" x2="12" y2="24" stroke="#1F6E52" strokeWidth="0.85" />
                  </svg>
                ) : m.variant === 1 ? (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <circle
                      cx="12"
                      cy="12"
                      r="8"
                      fill="#DCF3EE"
                      fillOpacity="0.45"
                      stroke="#1F6E52"
                      strokeWidth="0.95"
                    />
                    <circle cx="9.5" cy="9.5" r="2" fill="#FFFFFF" opacity="0.75" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <path
                      d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z"
                      stroke="#1F6E52"
                      strokeWidth="0.95"
                      fill="#E7F6F1"
                      fillOpacity="0.65"
                    />
                  </svg>
                ))}

              {/* 가을: 단풍잎, 은행잎, 바람결 실 */}
              {season === "autumn" &&
                (m.variant === 0 ? (
                  <svg viewBox="0 0 28 28" fill="none" className="w-full h-full">
                    <path
                      d="M14 2 L16 8 L22 6.5 L19.5 12 L25 14 L20.5 17.5 L22 22 L15.5 21 L14 26 L12.5 21 L6 22 L7.5 17.5 L3 14 L8.5 12 L6 6.5 L12 8 Z"
                      fill="#E59872"
                      fillOpacity="0.6"
                      stroke="#C2411D"
                      strokeWidth="0.95"
                    />
                  </svg>
                ) : m.variant === 1 ? (
                  <svg viewBox="0 0 28 28" fill="none" className="w-full h-full">
                    <path
                      d="M14 25 C14 19, 8 15, 5 9 C9 4, 19 4, 23 9 C20 15, 14 19, 14 25 Z"
                      fill="#ECC872"
                      fillOpacity="0.6"
                      stroke="#9A6B16"
                      strokeWidth="0.95"
                    />
                    <line x1="14" y1="25" x2="14" y2="12" stroke="#9A6B16" strokeWidth="0.85" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 28 24" fill="none" className="w-full h-full">
                    <path
                      d="M2 15 C8 13, 12 6, 17 8 C22 10, 21 17, 26 14"
                      stroke="#C2411D"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                ))}

              {/* 겨울: 6방위 눈결정, 눈송이, 서리 다이아몬드 */}
              {season === "winter" &&
                (m.variant === 0 ? (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <g stroke="#1B5680" strokeWidth="1.15" strokeLinecap="round">
                      <line x1="12" y1="2" x2="12" y2="22" />
                      <line x1="3.3" y1="7" x2="20.7" y2="17" />
                      <line x1="3.3" y1="17" x2="20.7" y2="7" />
                      <path d="M9.5 4.5 L12 7 L14.5 4.5" />
                      <path d="M9.5 19.5 L12 17 L14.5 19.5" />
                      <path d="M5.5 10.5 L8 12 L6.2 14.5" />
                      <path d="M18.5 13.5 L16 12 L17.8 9.5" />
                    </g>
                    <circle cx="12" cy="12" r="1.8" fill="#FFFFFF" />
                  </svg>
                ) : m.variant === 1 ? (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <circle
                      cx="12"
                      cy="12"
                      r="5.5"
                      fill="#FFFFFF"
                      fillOpacity="0.82"
                      stroke="#1B5680"
                      strokeWidth="0.8"
                    />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <polygon
                      points="12,3 19,12 12,21 5,12"
                      stroke="#1B5680"
                      strokeWidth="0.95"
                      fill="#FFFFFF"
                      fillOpacity="0.68"
                    />
                  </svg>
                ))}
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

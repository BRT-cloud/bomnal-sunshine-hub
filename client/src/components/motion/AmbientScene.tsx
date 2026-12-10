/**
 * 봄날의 햇살 - 풀스크린 쏟아지는 햇살 & 사계절 모션 그래픽 (AmbientScene)
 *
 * - 우측 상단 태양 광륜(Solar Halo)의 부드러운 호흡 글로우
 * - 화면 대각선 전체로 은은하고 선명하게 쏟아져 내리는 5개의 볼류메트릭 햇살 광선 커튼
 * - 햇살 속에서 반짝이며 부유하는 빛 알갱이(Sun-Motes) 20개 (모바일 10개)
 * - 사계절별 맞춤 모티프 (봄 벚꽃잎, 여름 나뭇잎/물결 파동, 가을 단풍/은행잎, 겨울 눈결정/눈송이)
 * - AnimatePresence crossfade 전환 & prefers-reduced-motion / motionEnabled 토글 대응
 */
import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Season } from "../../lib/season";
import { SEASONS } from "../../lib/season";

interface SunMote {
  id: number;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
}

interface SeasonalParticle {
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

const SUNBEAM_SHAFTS = [
  { id: 0, right: "4%", width: 170, delay: 0, duration: 9.5, baseOpacity: 0.62 },
  { id: 1, right: "18%", width: 110, delay: 1.4, duration: 11.5, baseOpacity: 0.48 },
  { id: 2, right: "31%", width: 180, delay: 0.8, duration: 13.5, baseOpacity: 0.42 },
  { id: 3, right: "48%", width: 92, delay: 2.2, duration: 10.5, baseOpacity: 0.36 },
  { id: 4, right: "64%", width: 130, delay: 3.1, duration: 12.5, baseOpacity: 0.3 },
];

const SUMMER_RIPPLES = [
  { id: 0, left: "14%", top: "26%", size: 118, delay: 0, duration: 7.5 },
  { id: 1, left: "82%", top: "70%", size: 144, delay: 2.6, duration: 8.5 },
  { id: 2, left: "70%", top: "22%", size: 92, delay: 4.2, duration: 7 },
];

const WINTER_GLINTS = [
  { id: 0, left: "12%", top: "22%", delay: 0 },
  { id: 1, left: "86%", top: "28%", delay: 1.3 },
  { id: 2, left: "18%", top: "76%", delay: 2.1 },
  { id: 3, left: "82%", top: "80%", delay: 0.7 },
];

export default function AmbientScene({
  season = "spring",
  motionEnabled = true,
}: AmbientSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(true);
  const seasonConfig = SEASONS[season];

  useEffect(() => {
    const update = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // 햇살 속 빛 알갱이(Sun-Motes) 생성
  const sunMotes: SunMote[] = useMemo(() => {
    const count = isDesktop ? 20 : 10;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: 12 + ((i * 17) % 82),
      top: 8 + ((i * 23) % 78),
      size: 4 + (i % 4) * 2.5,
      duration: 6 + (i % 5) * 1.8,
      delay: (i % 7) * 0.7,
      driftX: -18 - (i % 3) * 10,
      driftY: -20 - (i % 4) * 12,
    }));
  }, [isDesktop]);

  // 계절별 낙하 모티프 생성
  const particles: SeasonalParticle[] = useMemo(() => {
    const count = isDesktop ? (season === "winter" ? 20 : 16) : 8;
    return Array.from({ length: count }, (_, i) => {
      const lane = isDesktop
        ? i % 3 === 0
          ? 3 + ((i * 5) % 16)
          : i % 3 === 1
            ? 81 + ((i * 4) % 15)
            : 20 + ((i * 17) % 60)
        : 6 + ((i * 11) % 88);
      const isForeground = i % 4 === 0;
      const baseSpeed = season === "winter" ? 13 : season === "autumn" ? 14 : 15;
      return {
        id: i,
        startX: lane,
        delay: i * (isDesktop ? 1.05 : 1.7),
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
        peakOpacity: isForeground ? 0.5 : 0.34,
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
          {/* ── 1. 우측 상단에서 퍼지는 햇살 광륜 (Radiant Solar Halo) ── */}
          <motion.div
            className="absolute -top-32 -right-28 w-[520px] h-[520px] md:w-[740px] md:h-[740px] rounded-full"
            style={{
              background: `radial-gradient(circle, rgba(255, 250, 224, 0.9) 0%, ${seasonConfig.haloColor} 38%, transparent 72%)`,
            }}
            animate={{
              scale: [1, 1.12, 1],
              opacity: [0.78, 1, 0.78],
            }}
            transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.div
            className="hidden md:block absolute -top-16 -right-12 w-[360px] h-[360px] rounded-full"
            style={{
              background: `radial-gradient(circle, rgba(255, 255, 255, 0.85) 0%, ${seasonConfig.beamColor} 50%, transparent 76%)`,
            }}
            animate={{
              scale: [1.05, 0.94, 1.05],
              opacity: [0.65, 0.92, 0.65],
            }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* ── 2. 대각선으로 쏟아지는 햇살 광선 커튼 (Sunbeam Curtain) ── */}
          {SUNBEAM_SHAFTS.map((shaft) => (
            <motion.div
              key={shaft.id}
              className="absolute -top-[22vh] h-[155vh] origin-top rotate-[28deg]"
              style={{
                right: shaft.right,
                width: isDesktop ? shaft.width : Math.round(shaft.width * 0.6),
                background: `linear-gradient(180deg, rgba(255, 252, 232, 0.78) 0%, ${seasonConfig.beamColor} 38%, rgba(255, 252, 232, 0.08) 82%, transparent 100%)`,
                filter: "blur(8px)",
              }}
              animate={{
                x: [0, 26, -12, 0],
                scaleX: [1, 1.14, 0.94, 1],
                opacity: [
                  shaft.baseOpacity * 0.72,
                  shaft.baseOpacity,
                  shaft.baseOpacity * 0.8,
                  shaft.baseOpacity * 0.72,
                ],
              }}
              transition={{
                duration: shaft.duration,
                delay: shaft.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}

          {/* ── 3. 햇살 속에서 반짝이며 부유하는 빛 알갱이 (Luminous Sun-Motes) ── */}
          {sunMotes.map((mote) => (
            <motion.span
              key={`mote-${mote.id}`}
              className="absolute rounded-full"
              style={{
                left: `${mote.left}%`,
                top: `${mote.top}%`,
                width: mote.size,
                height: mote.size,
                background:
                  "radial-gradient(circle, rgba(255, 255, 255, 0.95) 0%, rgba(254, 240, 138, 0.65) 55%, transparent 100%)",
                boxShadow: "0 0 12px rgba(251, 191, 36, 0.45)",
              }}
              animate={{
                x: [0, mote.driftX, 0],
                y: [0, mote.driftY, 0],
                scale: [0.7, 1.3, 0.7],
                opacity: [0.18, 0.85, 0.18],
              }}
              transition={{
                duration: mote.duration,
                delay: mote.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}

          {/* ── 4. 여름 물결 파동 / 겨울 서리 반짝임 보조 레이어 ── */}
          {season === "summer" &&
            isDesktop &&
            SUMMER_RIPPLES.map((rp) => (
              <motion.span
                key={`ripple-${rp.id}`}
                className="absolute rounded-full border border-[#1D7050]/28"
                style={{
                  left: rp.left,
                  top: rp.top,
                  width: rp.size,
                  height: rp.size,
                }}
                animate={{
                  scale: [0.35, 1.85],
                  opacity: [0.36, 0],
                }}
                transition={{
                  duration: rp.duration,
                  delay: rp.delay,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            ))}

          {season === "winter" &&
            isDesktop &&
            WINTER_GLINTS.map((g) => (
              <motion.svg
                key={`glint-${g.id}`}
                viewBox="0 0 24 24"
                className="absolute w-5 h-5"
                style={{ left: g.left, top: g.top }}
                animate={{
                  scale: [0.65, 1.2, 0.65],
                  opacity: [0.2, 0.55, 0.2],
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
                  stroke="#1D5B8A"
                  strokeWidth="0.9"
                />
              </motion.svg>
            ))}

          {/* ── 5. 사계절 낙하 모티프 ── */}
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
              {/* 봄: 따뜻한 벚꽃잎, 5엽 꽃송이, 금빛 햇살 조각 */}
              {season === "spring" &&
                (m.variant === 0 ? (
                  <svg viewBox="0 0 24 28" fill="none" className="w-full h-full">
                    <path
                      d="M12 2 C17 6, 20 14, 15.5 22 C13 26, 11 26, 8.5 22 C4 14, 7 6, 12 2 Z"
                      fill="#FBCFE8"
                      fillOpacity="0.72"
                      stroke="#E17A8C"
                      strokeWidth="0.9"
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
                        fill="#FFF0F3"
                        fillOpacity="0.8"
                        stroke="#E17A8C"
                        strokeWidth="0.75"
                        transform={`rotate(${deg} 12 12)`}
                      />
                    ))}
                    <circle cx="12" cy="12" r="1.8" fill="#C47412" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <path
                      d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z"
                      fill="#FEF08A"
                      fillOpacity="0.75"
                      stroke="#C47412"
                      strokeWidth="0.85"
                    />
                  </svg>
                ))}

              {/* 여름: 보태니컬 나뭇잎, 물방울, 햇빛 다이아몬드 */}
              {season === "summer" &&
                (m.variant === 0 ? (
                  <svg viewBox="0 0 24 28" fill="none" className="w-full h-full">
                    <path
                      d="M12 2 C19 8, 19 20, 12 26 C5 20, 5 8, 12 2 Z"
                      fill="#A7F3D0"
                      fillOpacity="0.65"
                      stroke="#1D7050"
                      strokeWidth="0.9"
                    />
                    <line x1="12" y1="6" x2="12" y2="24" stroke="#1D7050" strokeWidth="0.85" />
                  </svg>
                ) : m.variant === 1 ? (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <circle
                      cx="12"
                      cy="12"
                      r="8"
                      fill="#ECFDF5"
                      fillOpacity="0.55"
                      stroke="#1D7050"
                      strokeWidth="0.9"
                    />
                    <circle cx="9.5" cy="9.5" r="2" fill="#FFFFFF" opacity="0.85" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <path
                      d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z"
                      stroke="#1D7050"
                      strokeWidth="0.9"
                      fill="#FEF9C3"
                      fillOpacity="0.7"
                    />
                  </svg>
                ))}

              {/* 가을: 단풍잎, 은행잎, 금빛 바람결 */}
              {season === "autumn" &&
                (m.variant === 0 ? (
                  <svg viewBox="0 0 28 28" fill="none" className="w-full h-full">
                    <path
                      d="M14 2 L16 8 L22 6.5 L19.5 12 L25 14 L20.5 17.5 L22 22 L15.5 21 L14 26 L12.5 21 L6 22 L7.5 17.5 L3 14 L8.5 12 L6 6.5 L12 8 Z"
                      fill="#FDBA74"
                      fillOpacity="0.72"
                      stroke="#C24D1A"
                      strokeWidth="0.95"
                    />
                  </svg>
                ) : m.variant === 1 ? (
                  <svg viewBox="0 0 28 28" fill="none" className="w-full h-full">
                    <path
                      d="M14 25 C14 19, 8 15, 5 9 C9 4, 19 4, 23 9 C20 15, 14 19, 14 25 Z"
                      fill="#FDE047"
                      fillOpacity="0.65"
                      stroke="#A16207"
                      strokeWidth="0.95"
                    />
                    <line x1="14" y1="25" x2="14" y2="12" stroke="#A16207" strokeWidth="0.85" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 28 24" fill="none" className="w-full h-full">
                    <path
                      d="M2 15 C8 13, 12 6, 17 8 C22 10, 21 17, 26 14"
                      stroke="#C24D1A"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                ))}

              {/* 겨울: 6방위 눈결정, 눈송이, 서리 다이아몬드 */}
              {season === "winter" &&
                (m.variant === 0 ? (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <g stroke="#1D5B8A" strokeWidth="1.15" strokeLinecap="round">
                      <line x1="12" y1="2" x2="12" y2="22" />
                      <line x1="3.3" y1="7" x2="20.7" y2="17" />
                      <line x1="3.3" y1="17" x2="20.7" y2="7" />
                      <path d="M9.5 4.5 L12 7 L14.5 4.5" />
                      <path d="M9.5 19.5 L12 17 L14.5 19.5" />
                      <path d="M5.5 10.5 L8 12 L6.2 14.5" />
                      <path d="M18.5 13.5 L16 12 L17.8 9.5" />
                    </g>
                    <circle cx="12" cy="12" r="2" fill="#FFFFFF" />
                  </svg>
                ) : m.variant === 1 ? (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <circle
                      cx="12"
                      cy="12"
                      r="5.5"
                      fill="#FFFFFF"
                      fillOpacity="0.88"
                      stroke="#1D5B8A"
                      strokeWidth="0.8"
                    />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <polygon
                      points="12,3 19,12 12,21 5,12"
                      stroke="#1D5B8A"
                      strokeWidth="0.9"
                      fill="#FFFFFF"
                      fillOpacity="0.72"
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

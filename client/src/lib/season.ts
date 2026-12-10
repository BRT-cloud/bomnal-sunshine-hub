/**
 * 봄날의 햇살 - 사계절 테마 관리
 *
 * 시스템 날짜(현재 월)를 기준으로 100% 자동 연동:
 * - 3, 4, 5월: 봄 (Spring)
 * - 6, 7, 8월: 여름 (Summer)
 * - 9, 10, 11월: 가을 (Autumn)
 * - 12, 1, 2월: 겨울 (Winter)
 */

export type Season = "spring" | "summer" | "autumn" | "winter";

export const SEASON_ORDER: Season[] = ["spring", "summer", "autumn", "winter"];

export interface SeasonConfig {
  id: Season;
  name: string;
  months: string;
  icon: string;
  greeting: string;
  subtitle: string;
  badgeBg: string;
  badgeText: string;
  sunAccent: string;
  ambientGradient: string;
  accentColor: string;
  ringColor: string;
  beamColor: string;
  haloColor: string;
}

export const SEASONS: Record<Season, SeasonConfig> = {
  spring: {
    id: "spring",
    name: "봄",
    months: "3월 ~ 5월",
    icon: "🌸",
    greeting: "창가로 스며드는 따스한 봄날의 햇살",
    subtitle: "새 학기의 수업과 학급 운영을 돕는 도구를 햇살처럼 가까이 모았습니다.",
    badgeBg: "bg-[#FFFDF8] border-border",
    badgeText: "text-foreground",
    sunAccent: "flower",
    ambientGradient:
      "radial-gradient(ellipse 80% 70% at 84% 8%, rgba(253, 224, 138, 0.56) 0%, rgba(254, 215, 170, 0.28) 42%, transparent 78%)",
    accentColor: "#C47412",
    ringColor: "rgba(196, 116, 18, 0.22)",
    beamColor: "rgba(254, 224, 138, 0.5)",
    haloColor: "rgba(251, 191, 36, 0.34)",
  },
  summer: {
    id: "summer",
    name: "여름",
    months: "6월 ~ 8월",
    icon: "🌿",
    greeting: "맑은 초록빛 사이로 쏟아지는 여름 햇살",
    subtitle: "활기찬 교실에 맞춰 필요한 도구를 시원하고 빠르게 꺼내 쓰세요.",
    badgeBg: "bg-[#F9FEFA] border-border",
    badgeText: "text-foreground",
    sunAccent: "sunglasses",
    ambientGradient:
      "radial-gradient(ellipse 80% 70% at 84% 8%, rgba(247, 244, 174, 0.46) 0%, rgba(167, 243, 208, 0.28) 42%, transparent 78%)",
    accentColor: "#1D7050",
    ringColor: "rgba(29, 112, 80, 0.22)",
    beamColor: "rgba(247, 244, 174, 0.44)",
    haloColor: "rgba(167, 243, 208, 0.36)",
  },
  autumn: {
    id: "autumn",
    name: "가을",
    months: "9월 ~ 11월",
    icon: "🍁",
    greeting: "노을빛 창문을 채우는 포근한 가을 햇살",
    subtitle: "배움의 깊이를 더해주는 수업과 교육과정 도구를 차분히 정리했습니다.",
    badgeBg: "bg-[#FFFBF4] border-border",
    badgeText: "text-foreground",
    sunAccent: "maple",
    ambientGradient:
      "radial-gradient(ellipse 80% 70% at 84% 8%, rgba(253, 214, 152, 0.52) 0%, rgba(251, 146, 60, 0.22) 45%, transparent 78%)",
    accentColor: "#C24D1A",
    ringColor: "rgba(194, 77, 26, 0.22)",
    beamColor: "rgba(253, 214, 152, 0.48)",
    haloColor: "rgba(251, 146, 60, 0.28)",
  },
  winter: {
    id: "winter",
    name: "겨울",
    months: "12월 ~ 2월",
    icon: "❄️",
    greeting: "하얀 겨울 하늘을 비추는 포근한 햇살",
    subtitle: "한 해를 따뜻하게 갈무리하고 다음 학기를 준비하는 도구 공간입니다.",
    badgeBg: "bg-[#FAFCFF] border-border",
    badgeText: "text-foreground",
    sunAccent: "earmuffs",
    ambientGradient:
      "radial-gradient(ellipse 80% 70% at 84% 8%, rgba(254, 243, 199, 0.48) 0%, rgba(186, 230, 253, 0.34) 45%, transparent 78%)",
    accentColor: "#1D5B8A",
    ringColor: "rgba(29, 91, 138, 0.22)",
    beamColor: "rgba(254, 243, 199, 0.44)",
    haloColor: "rgba(186, 230, 253, 0.42)",
  },
};

/**
 * 시스템 날짜(현재 월)를 기준으로 계절 자동 판별
 */
export function getCurrentSeason(): Season {
  const month = new Date().getMonth() + 1; // 1 ~ 12
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter"; // 12, 1, 2
}

/**
 * 실시간 날짜 정보 반환
 */
export function getCurrentDateInfo(): {
  year: number;
  month: number;
  date: number;
  season: Season;
  seasonName: string;
  seasonIcon: string;
} {
  const now = new Date();
  const season = getCurrentSeason();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    date: now.getDate(),
    season,
    seasonName: SEASONS[season].name,
    seasonIcon: SEASONS[season].icon,
  };
}

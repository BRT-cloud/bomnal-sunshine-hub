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
}

export const SEASONS: Record<Season, SeasonConfig> = {
  spring: {
    id: "spring",
    name: "봄",
    months: "3월 ~ 5월",
    icon: "🌸",
    greeting: "맑은 봄볕이 머무는 교실의 아침",
    subtitle: "새 학기의 수업과 학급 운영을 돕는 도구를 한곳에 모았습니다.",
    badgeBg: "bg-amber-50 border-amber-200/80",
    badgeText: "text-amber-900",
    sunAccent: "flower",
    ambientGradient:
      "radial-gradient(ellipse 75% 65% at 72% 18%, rgba(254, 240, 210, 0.72) 0%, rgba(253, 232, 232, 0.25) 45%, rgba(248, 249, 250, 0) 78%)",
    accentColor: "#B87A14",
    ringColor: "rgba(184, 122, 20, 0.22)",
  },
  summer: {
    id: "summer",
    name: "여름",
    months: "6월 ~ 8월",
    icon: "🌿",
    greeting: "선명한 초록빛과 청량한 여름 햇살",
    subtitle: "활기찬 교실에 맞춰 필요한 도구를 빠르게 꺼내 쓰세요.",
    badgeBg: "bg-emerald-50 border-emerald-200/80",
    badgeText: "text-emerald-900",
    sunAccent: "sunglasses",
    ambientGradient:
      "radial-gradient(ellipse 75% 65% at 72% 18%, rgba(254, 249, 195, 0.65) 0%, rgba(209, 250, 229, 0.26) 45%, rgba(248, 249, 250, 0) 78%)",
    accentColor: "#2F7D57",
    ringColor: "rgba(47, 125, 87, 0.2)",
  },
  autumn: {
    id: "autumn",
    name: "가을",
    months: "9월 ~ 11월",
    icon: "🍁",
    greeting: "깊어가는 계절과 차분한 오후의 햇살",
    subtitle: "배움의 밀도를 높여주는 수업과 교육과정 도구를 정리했습니다.",
    badgeBg: "bg-orange-50 border-orange-200/80",
    badgeText: "text-orange-950",
    sunAccent: "maple",
    ambientGradient:
      "radial-gradient(ellipse 75% 65% at 72% 18%, rgba(254, 235, 200, 0.7) 0%, rgba(254, 215, 170, 0.24) 45%, rgba(248, 249, 250, 0) 78%)",
    accentColor: "#B45309",
    ringColor: "rgba(180, 83, 9, 0.2)",
  },
  winter: {
    id: "winter",
    name: "겨울",
    months: "12월 ~ 2월",
    icon: "❄️",
    greeting: "고요한 겨울빛과 온기를 담은 햇살",
    subtitle: "한 해를 차분히 갈무리하고 다음 학기를 준비하는 도구 공간입니다.",
    badgeBg: "bg-sky-50 border-sky-200/80",
    badgeText: "text-sky-950",
    sunAccent: "earmuffs",
    ambientGradient:
      "radial-gradient(ellipse 75% 65% at 72% 18%, rgba(224, 242, 254, 0.65) 0%, rgba(254, 243, 199, 0.3) 48%, rgba(248, 249, 250, 0) 78%)",
    accentColor: "#256F9C",
    ringColor: "rgba(37, 111, 156, 0.2)",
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

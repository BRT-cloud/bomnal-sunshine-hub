/**
 * 봄날의 햇살 — 메인 홈 페이지
 *
 * - 시스템 날짜 기반 4계절 전체 배경 & 모션 자동 전환 (봄 3~5월, 여름 6~8월, 가을 9~11월, 겨울 12~2월)
 * - 사계절 미리보기 전환 스위치 (자동/봄/여름/가을/겨울)
 * - 스크롤 연동 진행 스레드(ScrollThread) 및 계절별 풀스크린 모션(AmbientScene)
 * - 키네틱 타이포그래피 & 포인터 패럴랙스 마스트헤드(HeroSection)
 * - 스프링 레이아웃 모핑(AnimatePresence + layout) 기반 격자/목록 아카이브 전환
 */
import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Header from "../components/Header";
import HeroSection from "../components/HeroSection";
import CategoryTabs from "../components/CategoryTabs";
import SearchBar from "../components/SearchBar";
import LinkCard from "../components/LinkCard";
import Footer from "../components/Footer";
import AddLinkModal from "../components/AddLinkModal";
import AdminLoginModal from "../components/AdminLoginModal";
import CategoryManageModal from "../components/CategoryManageModal";
import AmbientScene from "../components/motion/AmbientScene";
import ScrollThread from "../components/motion/ScrollThread";
import type { LinkItem, Category } from "../data/links";
import type { Season } from "../lib/season";
import { getCurrentSeason } from "../lib/season";
import {
  getAllLinks,
  removeLink,
  getAllCategories,
  resetLinks,
  refreshFromCloud,
  pushLocalToCloud,
} from "../lib/storage";
import { isCloudSyncEnabled } from "../lib/api";
import { useAdmin } from "../lib/admin";
import {
  Plus,
  FolderTree,
  RotateCcw,
  Cloud,
  CloudUpload,
  ShieldCheck,
  LayoutGrid,
  List,
} from "lucide-react";
import { toast } from "sonner";

const ACCENT_DOT_COLORS: Record<string, string> = {
  "strip-sunbeam": "var(--season-accent)",
  "strip-sage": "#2D6A4F",
  "strip-sky": "#1E5F8A",
  "strip-coral": "#C84630",
  "strip-lavender": "#5C4B99",
};

function KineticSolarCompass({ animateMotion }: { animateMotion: boolean }) {
  return (
    <div
      className="relative w-16 h-16 mx-auto mb-5 flex items-center justify-center"
      aria-hidden="true"
    >
      {/* 동심원 햇살 파동 */}
      {animateMotion && (
        <motion.span
          className="absolute inset-0 rounded-full border border-[var(--season-accent)]/35"
          animate={{ scale: [0.85, 1.35], opacity: [0.55, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}

      {/* 외곽 회전 눈금 링 */}
      <motion.svg
        viewBox="0 0 64 64"
        className="w-full h-full overflow-visible"
        animate={animateMotion ? { rotate: 360 } : undefined}
        transition={
          animateMotion
            ? { duration: 24, repeat: Infinity, ease: "linear" }
            : undefined
        }
      >
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        {[0, 90, 180, 270].map((deg) => (
          <line
            key={deg}
            x1="32"
            y1="2"
            x2="32"
            y2="7"
            stroke="var(--foreground)"
            strokeWidth="1.2"
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
      </motion.svg>

      {/* 흔들리는 계절 포인트 나침반 바늘 */}
      <motion.svg
        viewBox="0 0 64 64"
        className="absolute inset-0 w-full h-full"
        animate={animateMotion ? { rotate: [-14, 18, -10, 12, -14] } : undefined}
        transition={
          animateMotion
            ? { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
      >
        <polygon points="32,13 36,32 32,29 28,32" fill="var(--season-accent)" />
        <polygon points="32,51 36,32 32,35 28,32" fill="var(--foreground)" opacity="0.35" />
        <circle cx="32" cy="32" r="2.5" fill="var(--foreground)" />
      </motion.svg>
    </div>
  );
}

export default function Home() {
  const { isAdmin, password } = useAdmin();
  const prefersReducedMotion = useReducedMotion();
  const [links, setLinks] = useState<LinkItem[]>(getAllLinks);
  const [categories, setCategories] = useState<Category[]>(getAllCategories);
  const [activeCategory, setActiveCategory] = useState<string | "all">("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [isPushingCloud, setIsPushingCloud] = useState(false);
  const [seasonOverride, setSeasonOverride] = useState<Season | "auto">("auto");

  const activeSeason: Season =
    seasonOverride === "auto" ? getCurrentSeason() : seasonOverride;

  const animateMotion = motionEnabled && !prefersReducedMotion;

  // 모달 상태
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // 루트 html 요소에 data-season 동기화 (body 배경 및 포털/토스트 전체 반영)
  useEffect(() => {
    document.documentElement.setAttribute("data-season", activeSeason);
  }, [activeSeason]);

  // 데이터 동기화
  const refreshLinks = useCallback(() => {
    setLinks(getAllLinks());
  }, []);

  const refreshCategories = useCallback(() => {
    const cats = getAllCategories();
    setCategories(cats);
    setActiveCategory((prev) =>
      prev === "all" || cats.some((c) => c.id === prev) ? prev : "all",
    );
  }, []);

  // 마운트 시 로컬스토리지 이벤트 리스너 등록 & 구글 시트 백그라운드 갱신
  useEffect(() => {
    window.addEventListener("links-updated", refreshLinks);
    window.addEventListener("categories-updated", refreshCategories);

    if (isCloudSyncEnabled()) {
      refreshFromCloud().then((res) => {
        if (res.success) {
          refreshLinks();
          refreshCategories();
        }
      });
    }

    return () => {
      window.removeEventListener("links-updated", refreshLinks);
      window.removeEventListener("categories-updated", refreshCategories);
    };
  }, [refreshLinks, refreshCategories]);

  // 카테고리별 개수 카운트
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const cat of categories) {
      c[cat.id] = links.filter((l) => l.category === cat.id).length;
    }
    return c;
  }, [links, categories]);

  // 검색 및 카테고리 필터링
  const filteredLinks = useMemo(() => {
    let result = links;
    if (activeCategory !== "all") {
      result = result.filter((l) => l.category === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((l) => {
        const catObj = categories.find((c) => c.id === l.category);
        const catLabel = catObj ? catObj.label.toLowerCase() : "";
        return (
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.url.toLowerCase().includes(q) ||
          catLabel.includes(q)
        );
      });
    }
    return result;
  }, [links, activeCategory, search, categories]);

  const getColorClass = (category: string): string => {
    const cat = categories.find((c) => c.id === category);
    return cat?.colorClass ?? "strip-sunbeam";
  };

  // 삭제 처리
  const handleDelete = useCallback(
    (id: string) => {
      const target = links.find((l) => l.id === id);
      const title = target ? `"${target.title}"` : "이";
      if (window.confirm(`${title} 도구를 정말 삭제하시겠습니까?`)) {
        removeLink(id);
        refreshLinks();
        toast.success("도구가 삭제되었습니다.");
      }
    },
    [links, refreshLinks],
  );

  // 로컬 데이터를 구글 시트로 강제 동기화 (원클릭)
  const handlePushToCloud = async () => {
    if (!isCloudSyncEnabled()) {
      toast.error(
        "구글 시트 연동 URL이 아직 설정되지 않았습니다. apps-script/SETUP.md를 참고해주세요.",
      );
      return;
    }
    setIsPushingCloud(true);
    try {
      const res = await pushLocalToCloud(password);
      if (res.success) {
        toast.success("현재 브라우저의 도구와 목차가 구글 시트에 안전하게 저장되었습니다.");
      } else {
        toast.error(`시트 저장 실패: ${res.error}`);
      }
    } finally {
      setIsPushingCloud(false);
    }
  };

  // 전체 도구 초기화
  const handleResetLinks = useCallback(() => {
    if (
      window.confirm(
        "모든 도구를 초기화하시겠습니까?\n직접 추가한 모든 링크가 삭제됩니다.",
      )
    ) {
      resetLinks();
      refreshLinks();
      toast.success("도구가 초기화되었습니다.");
    }
  }, [refreshLinks]);

  const currentCategoryInfo = useMemo(() => {
    if (activeCategory === "all") return null;
    return categories.find((c) => c.id === activeCategory);
  }, [activeCategory, categories]);

  return (
    <div
      id="top"
      data-season={activeSeason}
      className={`min-h-screen flex flex-col season-canvas text-foreground relative ${
        !motionEnabled ? "reduce-motion" : ""
      }`}
    >
      {/* 스크롤 연동 상단 & 우측 여백 실 */}
      <ScrollThread motionEnabled={motionEnabled} />

      {/* 사계절 풀스크린 맞춤 모션 그래픽 */}
      <AmbientScene season={activeSeason} motionEnabled={motionEnabled} />

      {/* 헤더 */}
      <Header
        onOpenAdd={() => {
          setEditingLink(null);
          setShowAddModal(true);
        }}
        onOpenManageCategories={() => setShowCategoryModal(true)}
        onOpenLogin={() => setShowLoginModal(true)}
        motionEnabled={motionEnabled}
      />

      {/* 키네틱 에디토리얼 마스트헤드 + 계절 미리보기 전환 */}
      <HeroSection
        season={activeSeason}
        seasonOverride={seasonOverride}
        onSelectSeason={setSeasonOverride}
        motionEnabled={motionEnabled}
      />

      {/* 메인 콘텐츠 영역 */}
      <main className="container flex-1 pt-8 pb-20 relative z-10" id="main-content">
        {/* 관리자 툴바 (관리자 모드 로그인 시 노출) */}
        <AnimatePresence>
          {isAdmin && (
            <motion.div
              initial={animateMotion ? { opacity: 0, y: -8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={animateMotion ? { opacity: 0, y: -8 } : undefined}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mb-8 px-4 py-3 rounded-[2px] bg-card/85 backdrop-blur-xs border border-foreground/20 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 text-[0.9375rem] font-semibold text-foreground">
                <span className="w-7 h-7 rounded-[2px] border border-foreground/15 bg-background text-[var(--season-accent)] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>관리자 모드</span>
                <span className="text-[0.8125rem] font-normal text-muted-foreground hidden lg:inline">
                  항목을 수정하거나 새 도구를 등록할 수 있습니다
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isCloudSyncEnabled() ? (
                  <button
                    type="button"
                    onClick={handlePushToCloud}
                    disabled={isPushingCloud}
                    className="h-9 px-3 rounded-[2px] bg-background border border-foreground/20 text-[0.8125rem] font-medium text-foreground hover:border-foreground hover:bg-foreground hover:text-background transition-colors duration-150 inline-flex items-center gap-1.5"
                    title="현재 브라우저에 저장된 도구 목록을 구글 시트에 즉시 덮어씁니다"
                  >
                    <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isPushingCloud ? "동기화 중..." : "시트로 내보내기"}</span>
                  </button>
                ) : (
                  <span className="h-9 px-3 rounded-[2px] bg-secondary text-[0.8125rem] font-medium text-muted-foreground inline-flex items-center gap-1.5">
                    <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>로컬 저장 모드</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setShowCategoryModal(true)}
                  className="h-9 px-3 rounded-[2px] bg-background border border-foreground/20 text-[0.8125rem] font-medium text-foreground hover:border-foreground hover:bg-foreground hover:text-background transition-colors duration-150 inline-flex items-center gap-1.5"
                >
                  <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>목차 관리</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingLink(null);
                    setShowAddModal(true);
                  }}
                  className="h-9 px-3.5 rounded-[2px] bg-primary text-primary-foreground text-[0.8125rem] font-semibold hover:opacity-90 transition-opacity duration-150 inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>도구 추가</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetLinks}
                  className="h-9 w-9 rounded-[2px] border border-transparent text-muted-foreground hover:text-destructive hover:border-foreground/20 transition-colors duration-150 inline-flex items-center justify-center"
                  title="전체 도구 초기화"
                  aria-label="전체 도구 초기화"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 에디토리얼 인덱스 바: 카테고리 탭 + 검색 + 뷰 전환 */}
        <div className="border-b border-foreground/15 mb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <CategoryTabs
            categories={categories}
            activeCategory={activeCategory}
            onChange={setActiveCategory}
            counts={counts}
            isAdmin={isAdmin}
            onOpenManageCategories={() => setShowCategoryModal(true)}
            motionEnabled={motionEnabled}
          />

          <div className="pb-2.5 flex items-center gap-3 shrink-0">
            <div className="flex-1 lg:w-64">
              <SearchBar value={search} onChange={setSearch} />
            </div>

            <div
              role="radiogroup"
              aria-label="보기 방식"
              className="inline-flex items-center border border-foreground/20 rounded-[2px] bg-background/70 shrink-0"
            >
              <button
                type="button"
                role="radio"
                aria-checked={viewMode === "grid"}
                onClick={() => setViewMode("grid")}
                className={`h-9 px-2.5 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium transition-colors duration-150 ${
                  viewMode === "grid"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="격자 보기"
                aria-label="격자 보기"
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">격자</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={viewMode === "list"}
                onClick={() => setViewMode("list")}
                className={`h-9 px-2.5 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium transition-colors duration-150 border-l border-foreground/20 ${
                  viewMode === "list"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="목록 보기"
                aria-label="목록 보기"
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">목록</span>
              </button>
            </div>
          </div>
        </div>

        {/* 선택된 카테고리 안내 라인 */}
        <AnimatePresence mode="wait">
          {currentCategoryInfo && (
            <motion.div
              key={currentCategoryInfo.id}
              initial={animateMotion ? { opacity: 0, x: -6 } : false}
              animate={{ opacity: 1, x: 0 }}
              exit={animateMotion ? { opacity: 0, x: 6 } : undefined}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mb-6 flex items-center gap-2.5 text-[0.9375rem] text-muted-foreground"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  backgroundColor:
                    ACCENT_DOT_COLORS[currentCategoryInfo.colorClass] ??
                    "var(--season-accent)",
                }}
                aria-hidden="true"
              />
              <span className="font-semibold text-foreground">
                {currentCategoryInfo.label}
              </span>
              <span className="text-foreground/25" aria-hidden="true">
                |
              </span>
              <span>{currentCategoryInfo.description}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 아카이브 링크 그리드 / 인덱스 목록 (스프링 레이아웃 모핑) */}
        {filteredLinks.length > 0 ? (
          viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-foreground/15">
              <AnimatePresence mode="popLayout">
                {filteredLinks.map((link, i) => (
                  <motion.div
                    key={link.id}
                    layout={animateMotion ? "position" : false}
                    initial={animateMotion ? { opacity: 0, y: 10, scale: 0.98 } : false}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={animateMotion ? { opacity: 0, scale: 0.96 } : undefined}
                    transition={{
                      duration: 0.24,
                      delay: animateMotion ? Math.min(i * 0.03, 0.22) : 0,
                      ease: [0.22, 1, 0.36, 1],
                      layout: { type: "spring", stiffness: 360, damping: 32 },
                    }}
                  >
                    <LinkCard
                      link={link}
                      colorClass={getColorClass(link.category)}
                      isAdmin={isAdmin}
                      onEdit={(item) => setEditingLink(item)}
                      onDelete={handleDelete}
                      index={i}
                      viewMode="grid"
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="border-t border-foreground/15">
              <AnimatePresence mode="popLayout">
                {filteredLinks.map((link, i) => (
                  <motion.div
                    key={link.id}
                    layout={animateMotion ? "position" : false}
                    initial={animateMotion ? { opacity: 0, y: 6 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={animateMotion ? { opacity: 0, y: -4 } : undefined}
                    transition={{
                      duration: 0.2,
                      delay: animateMotion ? Math.min(i * 0.025, 0.18) : 0,
                      ease: [0.22, 1, 0.36, 1],
                      layout: { type: "spring", stiffness: 380, damping: 34 },
                    }}
                  >
                    <LinkCard
                      link={link}
                      colorClass={getColorClass(link.category)}
                      isAdmin={isAdmin}
                      onEdit={(item) => setEditingLink(item)}
                      onDelete={handleDelete}
                      index={i}
                      viewMode="list"
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )
        ) : (
          /* 키네틱 솔라 컴퍼스 빈 화면 */
          <motion.div
            initial={animateMotion ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="text-center py-16 px-6 rounded-[2px] bg-card/75 backdrop-blur-xs border border-foreground/15 max-w-xl mx-auto my-8"
          >
            <KineticSolarCompass animateMotion={animateMotion} />
            <h2 className="text-[1.125rem] font-semibold tracking-[-0.03em] text-foreground">
              {search
                ? `"${search}"에 해당하는 도구를 찾지 못했습니다`
                : activeCategory === "all"
                  ? "아직 등록된 도구가 없습니다"
                  : `'${currentCategoryInfo?.label || ""}' 목차에 등록된 도구가 없습니다`}
            </h2>
            <p className="text-[0.9375rem] text-muted-foreground mt-2 max-w-[44ch] mx-auto leading-[1.6]">
              {isAdmin
                ? "상단의 '도구 추가' 버튼을 눌러 자주 쓰는 웹앱이나 수업 도구의 링크를 등록해보세요."
                : "교사용 도구를 준비하고 있습니다. 잠시 후 다시 확인해주세요."}
            </p>

            {isAdmin && (
              <motion.button
                type="button"
                whileHover={animateMotion ? { scale: 1.02 } : undefined}
                whileTap={animateMotion ? { scale: 0.98 } : undefined}
                onClick={() => {
                  setEditingLink(null);
                  setShowAddModal(true);
                }}
                className="mt-6 h-10 px-5 rounded-[2px] bg-foreground text-background text-[0.9375rem] font-semibold hover:bg-primary hover:text-primary-foreground transition-colors duration-150 inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>새 도구 등록하기</span>
              </motion.button>
            )}
          </motion.div>
        )}
      </main>

      {/* 푸터 */}
      <Footer
        motionEnabled={motionEnabled}
        onToggleMotion={() => setMotionEnabled((prev) => !prev)}
      />

      {/* 모달창들 (퇴장 트랜지션 포함) */}
      <AnimatePresence>
        {(showAddModal || editingLink) && (
          <AddLinkModal
            key="modal-add-link"
            initialData={editingLink}
            onClose={() => {
              setShowAddModal(false);
              setEditingLink(null);
            }}
          />
        )}

        {showCategoryModal && (
          <CategoryManageModal
            key="modal-category-manage"
            onClose={() => setShowCategoryModal(false)}
            onUpdated={refreshCategories}
          />
        )}

        {showLoginModal && (
          <AdminLoginModal
            key="modal-admin-login"
            onClose={() => setShowLoginModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

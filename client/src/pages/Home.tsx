/**
 * 봄날의 햇살 — 메인 홈 페이지
 *
 * - 시스템 날짜 기반 4계절 전체 배경 & 쏟아지는 햇살 모션 자동 전환 (3~5월 봄, 6~8월 여름, 9~11월 가을, 12~2월 겨울)
 * - 사계절 미리보기 전환 스위치 (자동/봄/여름/가을/겨울)
 * - 원형 궤도 도구 스테이지 (OrbitalToolStage) & 펼침 카드 덱 (FanningCardStage) 전환
 * - 구글 스프레드시트 실시간 동기화 상태 및 원클릭 전송
 */
import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Header from "../components/Header";
import HeroSection from "../components/HeroSection";
import CategoryTabs from "../components/CategoryTabs";
import SearchBar from "../components/SearchBar";
import Footer from "../components/Footer";
import AddLinkModal from "../components/AddLinkModal";
import AdminLoginModal from "../components/AdminLoginModal";
import CategoryManageModal from "../components/CategoryManageModal";
import AmbientScene from "../components/motion/AmbientScene";
import ScrollThread from "../components/motion/ScrollThread";
import OrbitalToolStage from "../components/motion/OrbitalToolStage";
import FanningCardStage from "../components/FanningCardStage";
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
  Orbit,
  Layers,
} from "lucide-react";
import { toast } from "sonner";

const ACCENT_DOT_COLORS: Record<string, string> = {
  "strip-sunbeam": "var(--season-accent)",
  "strip-sage": "#1D7050",
  "strip-sky": "#1D5B8A",
  "strip-coral": "#C24D1A",
  "strip-lavender": "#614E9E",
};

export default function Home() {
  const { isAdmin, password } = useAdmin();
  const prefersReducedMotion = useReducedMotion();
  const [links, setLinks] = useState<LinkItem[]>(getAllLinks);
  const [categories, setCategories] = useState<Category[]>(getAllCategories);
  const [activeCategory, setActiveCategory] = useState<string | "all">("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"orbit" | "fan">("orbit");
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

  // 루트 html 요소에 data-season 동기화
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

  const openAddModal = () => {
    setEditingLink(null);
    setShowAddModal(true);
  };

  return (
    <div
      id="top"
      data-season={activeSeason}
      className={`min-h-screen flex flex-col season-canvas text-foreground relative ${
        !motionEnabled ? "reduce-motion" : ""
      }`}
    >
      {/* 스크롤 연동 상단 & 우측 여백 햇살 실 */}
      <ScrollThread motionEnabled={motionEnabled} />

      {/* 쏟아지는 햇살 & 사계절 풀스크린 모션 그래픽 */}
      <AmbientScene season={activeSeason} motionEnabled={motionEnabled} />

      {/* 헤더 */}
      <Header
        onOpenAdd={openAddModal}
        onOpenManageCategories={() => setShowCategoryModal(true)}
        onOpenLogin={() => setShowLoginModal(true)}
        motionEnabled={motionEnabled}
      />

      {/* 따스한 햇살 마스트헤드 + 계절 미리보기 전환 */}
      <HeroSection
        season={activeSeason}
        seasonOverride={seasonOverride}
        onSelectSeason={setSeasonOverride}
        motionEnabled={motionEnabled}
      />

      {/* 메인 콘텐츠 영역 */}
      <main className="container flex-1 pt-7 pb-20 relative z-10" id="main-content">
        {/* 관리자 툴바 (관리자 모드 로그인 시 노출) */}
        <AnimatePresence>
          {isAdmin && (
            <motion.div
              initial={animateMotion ? { opacity: 0, y: -8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={animateMotion ? { opacity: 0, y: -8 } : undefined}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mb-7 px-5 py-3.5 rounded-3xl sunlit-glass flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 text-[0.9375rem] font-semibold text-foreground">
                <span className="w-8 h-8 rounded-full border border-border bg-background text-[var(--season-accent)] flex items-center justify-center shrink-0">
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
                    className="h-9 px-3.5 rounded-full bg-card border border-border text-[0.8125rem] font-medium text-foreground hover:border-[var(--season-accent)] transition-colors duration-150 inline-flex items-center gap-1.5"
                    title="현재 브라우저에 저장된 도구 목록을 구글 시트에 즉시 덮어씁니다"
                  >
                    <CloudUpload className="w-3.5 h-3.5 text-[var(--season-accent)]" aria-hidden="true" />
                    <span>{isPushingCloud ? "동기화 중..." : "시트로 내보내기"}</span>
                  </button>
                ) : (
                  <span className="h-9 px-3.5 rounded-full bg-secondary/80 text-[0.8125rem] font-medium text-muted-foreground inline-flex items-center gap-1.5">
                    <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>로컬 저장 모드</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setShowCategoryModal(true)}
                  className="h-9 px-3.5 rounded-full bg-card border border-border text-[0.8125rem] font-medium text-foreground hover:border-[var(--season-accent)] transition-colors duration-150 inline-flex items-center gap-1.5"
                >
                  <FolderTree className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
                  <span>목차 관리</span>
                </button>

                <button
                  type="button"
                  onClick={openAddModal}
                  className="h-9 px-4 rounded-full bg-primary text-primary-foreground text-[0.8125rem] font-semibold hover:opacity-90 transition-opacity duration-150 inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>도구 추가</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetLinks}
                  className="h-9 w-9 rounded-full border border-transparent text-muted-foreground hover:text-destructive hover:bg-rose-50 transition-colors duration-150 inline-flex items-center justify-center"
                  title="전체 도구 초기화"
                  aria-label="전체 도구 초기화"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 카테고리 레일 + 검색 + 원형 궤도 / 펼침 카드 전환 */}
        <div className="mb-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <CategoryTabs
            categories={categories}
            activeCategory={activeCategory}
            onChange={setActiveCategory}
            counts={counts}
            isAdmin={isAdmin}
            onOpenManageCategories={() => setShowCategoryModal(true)}
            motionEnabled={motionEnabled}
          />

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex-1 lg:w-64">
              <SearchBar value={search} onChange={setSearch} />
            </div>

            {/* 원형 궤도 / 펼침 카드 보기 전환 */}
            <div
              role="radiogroup"
              aria-label="도구 표시 방식"
              id="view-mode-switcher"
              className="inline-flex items-center rounded-full sunlit-glass p-1 shrink-0"
            >
              <button
                type="button"
                role="radio"
                aria-checked={viewMode === "orbit"}
                onClick={() => setViewMode("orbit")}
                className={`relative h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-[0.8125rem] font-medium transition-colors duration-150 ${
                  viewMode === "orbit"
                    ? "text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="원형 궤도로 보기"
                aria-label="원형 궤도로 보기"
              >
                {viewMode === "orbit" && (
                  <motion.span
                    layoutId={animateMotion ? "view-mode-pill" : undefined}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                )}
                <Orbit className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                <span className="relative z-10 hidden sm:inline">원형 궤도</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={viewMode === "fan"}
                onClick={() => setViewMode("fan")}
                className={`relative h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-[0.8125rem] font-medium transition-colors duration-150 ${
                  viewMode === "fan"
                    ? "text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="펼침 카드로 보기"
                aria-label="펼침 카드로 보기"
              >
                {viewMode === "fan" && (
                  <motion.span
                    layoutId={animateMotion ? "view-mode-pill" : undefined}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                )}
                <Layers className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                <span className="relative z-10 hidden sm:inline">펼침 카드</span>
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

        {/* 원형 궤도 스테이지 vs 펼침 카드 스테이지 */}
        {viewMode === "orbit" ? (
          <OrbitalToolStage
            links={filteredLinks}
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            isAdmin={isAdmin}
            onEdit={(item) => setEditingLink(item)}
            onDelete={handleDelete}
            onOpenAdd={openAddModal}
            motionEnabled={motionEnabled}
            search={search}
            currentCategoryInfo={currentCategoryInfo}
          />
        ) : (
          <FanningCardStage
            links={filteredLinks}
            categories={categories}
            activeCategory={activeCategory}
            isAdmin={isAdmin}
            onEdit={(item) => setEditingLink(item)}
            onDelete={handleDelete}
            onOpenAdd={openAddModal}
            motionEnabled={motionEnabled}
            search={search}
            currentCategoryInfo={currentCategoryInfo}
          />
        )}
      </main>

      {/* 푸터 */}
      <Footer
        motionEnabled={motionEnabled}
        onToggleMotion={() => setMotionEnabled((prev) => !prev)}
      />

      {/* 모달창들 */}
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

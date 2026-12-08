/**
 * 봄날의 햇살 - 링크 추가 및 수정 모달
 *
 * - 아카이벌 종이와 잉크 양식 모달
 * - 안전한 URL 자동 보정 (https:// 자동 추가, javascript: 차단)
 * - 접근성: Escape 키 지원, aria-modal
 */
import { useState, useRef, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X, Plus, Pencil, Link as LinkIcon } from "lucide-react";
import { getAllCategories, addLink, updateLink, sanitizeUrl } from "../lib/storage";
import type { LinkItem, Category } from "../data/links";
import { toast } from "sonner";

interface AddLinkModalProps {
  onClose: () => void;
  initialData?: LinkItem | null;
}

const QUICK_ICONS = ["🔗", "📖", "📋", "🎓", "🤝", "🎨", "🎮", "🌟", "📊", "💡", "📝", "✂️"];

const ACCENT_DOT_COLORS: Record<string, string> = {
  "strip-sunbeam": "var(--season-accent)",
  "strip-sage": "#2D6A4F",
  "strip-sky": "#1E5F8A",
  "strip-coral": "#C84630",
  "strip-lavender": "#5C4B99",
};

export default function AddLinkModal({
  onClose,
  initialData,
}: AddLinkModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [categories, setCategories] = useState<Category[]>(getAllCategories);
  const [title, setTitle] = useState(initialData?.title || "");
  const [url, setUrl] = useState(initialData?.url || "");
  const [description, setDescription] = useState(
    initialData?.description || "",
  );
  const [category, setCategory] = useState<string>(
    initialData?.category || categories[0]?.id || "teaching",
  );
  const [icon, setIcon] = useState(initialData?.icon || "🔗");
  const overlayRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const list = getAllCategories();
    setCategories(list);
    if (!initialData && list.length > 0 && !list.some((c) => c.id === category)) {
      setCategory(list[0].id);
    }
  }, [category, initialData]);

  useEffect(() => {
    titleRef.current?.focus();
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("도구 이름을 입력해주세요.");
      return;
    }

    const cleanUrl = sanitizeUrl(url);
    if (!cleanUrl || cleanUrl === "#") {
      toast.error("올바른 웹 주소(URL)를 입력해주세요.");
      return;
    }

    if (initialData) {
      updateLink(initialData.id, {
        title: title.trim(),
        url: cleanUrl,
        description: description.trim(),
        category,
        icon: icon.trim() || "🔗",
      });
      toast.success(`"${title.trim()}" 도구가 수정되었습니다.`);
    } else {
      addLink({
        title: title.trim(),
        url: cleanUrl,
        description: description.trim(),
        category,
        icon: icon.trim() || "🔗",
      });
      toast.success(`"${title.trim()}" 도구가 추가되었습니다.`);
    }

    onClose();
    window.dispatchEvent(new Event("links-updated"));
  };

  return (
    <motion.div
      ref={overlayRef}
      onClick={handleOverlayClick}
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 backdrop-blur-[2px] p-4"
      id="add-link-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-modal-title"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md bg-card rounded-[2px] p-6 relative border border-foreground max-h-[92vh] overflow-y-auto"
      >
        {/* 닫기 버튼 */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-[2px] flex items-center justify-center
                     text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors duration-150"
          aria-label="닫기"
        >
          <X className="w-4 h-4" />
        </button>

        {/* 헤더 */}
        <div className="mb-5 pb-4 border-b border-foreground/15">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[2px] border border-foreground/20 bg-background text-[var(--season-accent)] flex items-center justify-center shrink-0">
              {initialData ? (
                <Pencil className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Plus className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div>
              <h3
                id="add-modal-title"
                className="text-[1.125rem] font-semibold tracking-[-0.03em] text-foreground"
              >
                {initialData ? "도구 정보 수정" : "새로운 도구 추가"}
              </h3>
              <p className="text-[0.8125rem] text-muted-foreground mt-0.5">
                {initialData
                  ? "도구의 이름, 링크 주소, 목차를 수정합니다."
                  : "자주 쓰는 웹앱이나 수업 도구의 링크를 등록하세요."}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 아이콘 + 제목 */}
          <div className="flex gap-3 items-start">
            <div className="shrink-0">
              <label
                htmlFor="input-icon"
                className="text-[0.8125rem] font-medium text-muted-foreground mb-1.5 block"
              >
                아이콘
              </label>
              <input
                id="input-icon"
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-12 h-11 text-center text-[1.125rem] rounded-[2px] border border-foreground/25 bg-background
                           focus:outline-none focus:border-foreground transition-[border-color] duration-150"
                maxLength={4}
                title="이모지 또는 글자"
              />
            </div>
            <div className="flex-1">
              <label
                htmlFor="input-title"
                className="text-[0.8125rem] font-medium text-muted-foreground mb-1.5 block"
              >
                도구 이름 *
              </label>
              <input
                ref={titleRef}
                id="input-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 우리 반 자리배치기"
                className="w-full h-11 px-3.5 rounded-[2px] border border-foreground/25 bg-background text-[0.9375rem] text-foreground
                           focus:outline-none focus:border-foreground
                           placeholder:text-muted-foreground/60 font-medium transition-[border-color] duration-150"
              />
            </div>
          </div>

          {/* 빠른 아이콘 추천 */}
          <div>
            <span className="text-[0.8125rem] font-medium text-muted-foreground block mb-1.5">
              추천 아이콘
            </span>
            <div className="grid grid-cols-6 gap-1.5">
              {QUICK_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`h-9 rounded-[2px] text-[0.9375rem] flex items-center justify-center border transition-[background-color,border-color] duration-150 ${
                    icon === ic
                      ? "bg-background border-foreground"
                      : "bg-secondary/50 border-transparent hover:bg-secondary"
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          {/* URL */}
          <div>
            <label
              htmlFor="input-url"
              className="text-[0.8125rem] font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5"
            >
              <LinkIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>웹 주소 (URL) *</span>
            </label>
            <input
              id="input-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="예: https://my-tool.vercel.app"
              className="w-full h-11 px-3.5 rounded-[2px] border border-foreground/25 bg-background text-[0.9375rem] text-foreground
                         focus:outline-none focus:border-foreground
                         placeholder:text-muted-foreground/60 transition-[border-color] duration-150"
            />
          </div>

          {/* 설명 */}
          <div>
            <label
              htmlFor="input-description"
              className="text-[0.8125rem] font-medium text-muted-foreground mb-1.5 block"
            >
              간단한 설명
            </label>
            <textarea
              id="input-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="어떤 기능을 하는 도구인지 간단히 적어주세요."
              rows={2}
              className="w-full px-3.5 py-2.5 rounded-[2px] border border-foreground/25 bg-background text-[0.9375rem] text-foreground
                         focus:outline-none focus:border-foreground resize-none
                         placeholder:text-muted-foreground/60 transition-[border-color] duration-150"
            />
          </div>

          {/* 목차 (카테고리) 선택 */}
          <div>
            <span className="text-[0.8125rem] font-medium text-muted-foreground mb-2 block">
              소속 목차 (카테고리)
            </span>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const selected = category === cat.id;
                const dotColor = ACCENT_DOT_COLORS[cat.colorClass] ?? "#D93829";
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] text-[0.8125rem] font-medium border transition-[color,background-color,border-color] duration-150 ${
                      selected
                        ? "border-foreground bg-foreground text-background font-semibold"
                        : "border-foreground/20 bg-background text-muted-foreground hover:text-foreground hover:border-foreground/40"
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: dotColor }}
                      aria-hidden="true"
                    />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 하단 버튼 */}
          <div className="flex gap-2.5 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-[2px] border border-foreground/25 text-[0.9375rem] font-medium
                         text-foreground hover:bg-secondary transition-colors duration-150"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 h-11 rounded-[2px] bg-primary text-primary-foreground text-[0.9375rem] font-semibold
                         hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150"
            >
              {initialData ? "수정 완료" : "추가하기"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

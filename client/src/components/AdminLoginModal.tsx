/**
 * 봄날의 햇살 - 관리자 로그인 모달
 */
import { useState, useRef, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Lock, X, Eye, EyeOff, Loader2 } from "lucide-react";
import { loginAdmin } from "../lib/admin";
import { toast } from "sonner";

interface AdminLoginModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function AdminLoginModal({
  onClose,
  onSuccess,
}: AdminLoginModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError(true);
      toast.error("비밀번호를 입력해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      const success = await loginAdmin(password.trim());
      if (success) {
        toast.success("관리자 모드로 전환되었습니다.", {
          description: "도구 추가, 수정, 삭제 및 목차 관리가 가능합니다.",
        });
        onSuccess?.();
        onClose();
      } else {
        setError(true);
        toast.error("비밀번호가 일치하지 않습니다.", {
          description: "관리자 비밀번호를 다시 확인해주세요.",
        });
        setPassword("");
        inputRef.current?.focus();
      }
    } catch {
      toast.error("인증 처리 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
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
      id="admin-login-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm bg-card rounded-[2px] p-6 relative border border-foreground"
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
        <div className="mb-6 pb-4 border-b border-foreground/15">
          <div className="w-10 h-10 rounded-[2px] border border-foreground/20 bg-background text-[var(--season-accent)] flex items-center justify-center mb-3.5">
            <Lock className="w-4 h-4" aria-hidden="true" />
          </div>
          <h3
            id="admin-modal-title"
            className="text-[1.125rem] font-semibold tracking-[-0.03em] text-foreground"
          >
            관리자 모드
          </h3>
          <p className="text-[0.9375rem] text-muted-foreground mt-1 leading-[1.5]">
            도구를 추가하거나 목차를 수정하려면 비밀번호를 입력하세요.
          </p>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password-input"
              className="text-[0.8125rem] font-medium text-muted-foreground mb-1.5 block"
            >
              비밀번호
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                id="admin-password-input"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(false);
                }}
                placeholder="비밀번호 입력"
                className={`w-full h-11 px-3.5 pr-11 rounded-[2px] border text-[0.9375rem] bg-background
                           focus:outline-none transition-[border-color] duration-150
                           ${
                             error
                               ? "border-destructive text-destructive"
                               : "border-foreground/25 text-foreground focus:border-foreground"
                           }`}
                autoComplete="current-password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-[2px] transition-colors duration-150"
                aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {error && (
              <p className="text-[0.8125rem] text-destructive mt-1.5">
                비밀번호가 올바르지 않습니다.
              </p>
            )}
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 h-11 rounded-[2px] border border-foreground/25 text-[0.9375rem] font-medium
                         text-foreground hover:bg-secondary transition-colors duration-150"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 h-11 rounded-[2px] bg-foreground text-background text-[0.9375rem] font-semibold
                         hover:bg-primary hover:text-primary-foreground active:scale-[0.98] transition-[background-color,transform] duration-150 flex items-center justify-center gap-1.5"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>확인</span>
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

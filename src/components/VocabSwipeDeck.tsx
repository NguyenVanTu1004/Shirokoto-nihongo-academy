/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef, useMemo, startTransition } from "react";
import {
  Volume2,
  RotateCw,
  CheckCircle2,
  RotateCcw,
  Undo2,
  Sparkles,
  BookOpen,
  Keyboard,
  ArrowLeft,
  ArrowRight,
  Trophy,
  RefreshCw,
} from "lucide-react";
import { Vocabulary } from "../types";

interface VocabSwipeDeckProps {
  vocabs: Vocabulary[];
  learnedVocabIds: string[];
  level: string;
  onMarkLearned: (vocab: Vocabulary) => void;
  onMarkNeedsReview: (vocab: Vocabulary) => void;
  onSpeakJapanese: (text: string) => void;
}

interface HistoryStep {
  vocab: Vocabulary;
  action: "learned" | "review";
}

const SWIPE_THRESHOLD = 95;
const VELOCITY_THRESHOLD = 0.42; // px / ms for effortless flick-to-throw

export const VocabSwipeDeck: React.FC<VocabSwipeDeckProps> = React.memo(({
  vocabs,
  learnedVocabIds,
  level,
  onMarkLearned,
  onMarkNeedsReview,
  onSpeakJapanese,
}) => {
  const [deck, setDeck] = useState<Vocabulary[]>(vocabs);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFlipping3d, setIsFlipping3d] = useState(false);
  const [sessionLearned, setSessionLearned] = useState<Vocabulary[]>([]);
  const [sessionReview, setSessionReview] = useState<Vocabulary[]>([]);
  const [history, setHistory] = useState<HistoryStep[]>([]);
  const [feedbackToast, setFeedbackToast] = useState<{ text: string; type: "learned" | "review" } | null>(null);

  const learnedIdSet = useMemo(() => new Set(learnedVocabIds), [learnedVocabIds]);

  // Direct DOM refs for 120 FPS compositor-only drag & physics throw (zero React renders during drag)
  const cardOuterRef = useRef<HTMLDivElement | null>(null);
  const nextCardRef = useRef<HTMLDivElement | null>(null);
  const rightStampRef = useRef<HTMLDivElement | null>(null);
  const leftStampRef = useRef<HTMLDivElement | null>(null);
  const rightRingRef = useRef<HTMLDivElement | null>(null);
  const leftRingRef = useRef<HTMLDivElement | null>(null);

  const isAnimatingOutRef = useRef(false);
  const pointerStateRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    dx: 0,
    dy: 0,
    vx: 0,
    moved: false,
  });
  const rafIdRef = useRef<number | null>(null);
  const swipeTimerRef = useRef<number | null>(null);
  const parentSyncTimerRef = useRef<number | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const triggerFlip = useCallback(() => {
    if (isAnimatingOutRef.current) return;
    setIsFlipping3d(true);
    requestAnimationFrame(() => {
      setIsFlipped((prev) => !prev);
    });
    if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    flipTimerRef.current = window.setTimeout(() => {
      setIsFlipping3d(false);
      flipTimerRef.current = null;
    }, 320);
  }, []);

  const applyDragVisuals = useCallback((dx: number, dy: number, withTransition = false) => {
    const cardEl = cardOuterRef.current;
    if (!cardEl) return;

    const clampedRot = Math.max(-16, Math.min(16, (dx / 240) * 14));
    const dampY = Math.max(-42, Math.min(42, dy * 0.26));

    cardEl.style.transition = withTransition
      ? "transform 240ms cubic-bezier(0.22, 1.12, 0.36, 1), opacity 180ms ease-out"
      : "none";
    cardEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dampY.toFixed(1)}px, 0) rotate(${clampedRot.toFixed(2)}deg)`;
    cardEl.style.opacity = "1";

    // Smoothly elevate & scale up the Next Card underneath as the active card moves away!
    const progress = Math.min(1, Math.abs(dx) / (SWIPE_THRESHOLD * 1.45));
    if (nextCardRef.current) {
      const nextScale = 0.94 + progress * 0.06;
      const nextY = 18 - progress * 18;
      nextCardRef.current.style.transition = withTransition
        ? "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out"
        : "none";
      nextCardRef.current.style.transform = `translate3d(0, ${nextY.toFixed(1)}px, 0) scale(${nextScale.toFixed(4)})`;
      nextCardRef.current.style.opacity = (0.72 + progress * 0.28).toFixed(3);
    }

    const rightAlpha = dx > 18 ? Math.min(1, (dx - 18) / (SWIPE_THRESHOLD - 18)) : 0;
    const leftAlpha = dx < -18 ? Math.min(1, (-dx - 18) / (SWIPE_THRESHOLD - 18)) : 0;

    if (rightStampRef.current) {
      rightStampRef.current.style.transition = withTransition ? "opacity 160ms ease-out" : "none";
      rightStampRef.current.style.opacity = rightAlpha.toFixed(3);
    }
    if (leftStampRef.current) {
      leftStampRef.current.style.transition = withTransition ? "opacity 160ms ease-out" : "none";
      leftStampRef.current.style.opacity = leftAlpha.toFixed(3);
    }
    if (rightRingRef.current) {
      rightRingRef.current.style.transition = withTransition ? "opacity 160ms ease-out" : "none";
      rightRingRef.current.style.opacity = rightAlpha.toFixed(3);
    }
    if (leftRingRef.current) {
      leftRingRef.current.style.transition = withTransition ? "opacity 160ms ease-out" : "none";
      leftRingRef.current.style.opacity = leftAlpha.toFixed(3);
    }
  }, []);

  const resetCardInstant = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    pointerStateRef.current.active = false;
    pointerStateRef.current.dx = 0;
    pointerStateRef.current.dy = 0;
    pointerStateRef.current.vx = 0;
    pointerStateRef.current.moved = false;
    applyDragVisuals(0, 0, false);
  }, [applyDragVisuals]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      if (swipeTimerRef.current !== null) window.clearTimeout(swipeTimerRef.current);
      if (parentSyncTimerRef.current !== null) window.clearTimeout(parentSyncTimerRef.current);
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Reset deck cleanly when level or source vocab list changes (O(1) signature)
  const vocabSignature = `${vocabs.length}:${vocabs[0]?.id || ""}:${vocabs[vocabs.length - 1]?.id || ""}`;
  useEffect(() => {
    if (swipeTimerRef.current !== null) {
      window.clearTimeout(swipeTimerRef.current);
      swipeTimerRef.current = null;
    }
    isAnimatingOutRef.current = false;
    setDeck(vocabs);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsFlipping3d(false);
    setSessionLearned([]);
    setSessionReview([]);
    setHistory([]);
    resetCardInstant();
  }, [level, vocabSignature, resetCardInstant]);

  const currentCard = deck[currentIndex] || null;
  const nextCard = deck[currentIndex + 1] || null;

  const showQuickToast = useCallback((text: string, type: "learned" | "review") => {
    setFeedbackToast({ text, type });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setFeedbackToast(null);
      toastTimerRef.current = null;
    }, 1500);
  }, []);

  const commitSwipe = useCallback(
    (direction: "right" | "left", releaseVelocity = 0) => {
      if (!currentCard || isAnimatingOutRef.current) return;
      isAnimatingOutRef.current = true;
      pointerStateRef.current.active = false;

      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      const cardEl = cardOuterRef.current;
      // Scale throw distance & speed naturally with fling velocity
      const speedFactor = Math.min(1.5, Math.max(0.85, Math.abs(releaseVelocity) * 1.15));
      const flyDurationMs = Math.round(215 / speedFactor);
      const throwDistance = 680;
      const targetX = direction === "right" ? throwDistance : -throwDistance;
      const targetY = Math.max(-60, Math.min(70, pointerStateRef.current.dy * 0.35 + 24));
      const targetRot = direction === "right" ? 22 : -22;

      if (cardEl) {
        cardEl.style.transition = `transform ${flyDurationMs}ms cubic-bezier(0.22, 0.85, 0.36, 1), opacity ${Math.round(flyDurationMs * 0.9)}ms ease-in`;
        cardEl.style.transform = `translate3d(${targetX}px, ${targetY.toFixed(1)}px, 0) rotate(${targetRot}deg)`;
        cardEl.style.opacity = "0";
      }

      // Smoothly glide Next Card into full foreground position while active card flies off!
      if (nextCardRef.current) {
        nextCardRef.current.style.transition = `transform ${flyDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${flyDurationMs}ms ease-out`;
        nextCardRef.current.style.transform = "translate3d(0, 0, 0) scale(1)";
        nextCardRef.current.style.opacity = "1";
      }

      if (rightStampRef.current) {
        rightStampRef.current.style.opacity = direction === "right" ? "1" : "0";
      }
      if (leftStampRef.current) {
        leftStampRef.current.style.opacity = direction === "left" ? "1" : "0";
      }
      if (rightRingRef.current) {
        rightRingRef.current.style.opacity = direction === "right" ? "1" : "0";
      }
      if (leftRingRef.current) {
        leftRingRef.current.style.opacity = direction === "left" ? "1" : "0";
      }

      const swipedCard = currentCard;
      swipeTimerRef.current = window.setTimeout(() => {
        swipeTimerRef.current = null;

        // 1. Advance local deck cleanly FIRST (zero parent App.tsx hitch during transition!)
        setCurrentIndex((prev) => prev + 1);
        setIsFlipped(false);
        setIsFlipping3d(false);

        if (direction === "right") {
          setSessionLearned((prev) => (prev.some((v) => v.id === swipedCard.id) ? prev : [...prev, swipedCard]));
          setHistory((prev) => [...prev, { vocab: swipedCard, action: "learned" }]);
          showQuickToast(`Đã thuộc "${swipedCard.word}" (+10 XP)`, "learned");
        } else {
          setSessionReview((prev) => (prev.some((v) => v.id === swipedCard.id) ? prev : [...prev, swipedCard]));
          setHistory((prev) => [...prev, { vocab: swipedCard, action: "review" }]);
          showQuickToast(`Đưa "${swipedCard.word}" vào hàng ôn SRS`, "review");
        }

        resetCardInstant();
        isAnimatingOutRef.current = false;

        // 2. Sync XP / SRS to heavy parent App.tsx slightly AFTER the new card has painted cleanly
        parentSyncTimerRef.current = window.setTimeout(() => {
          startTransition(() => {
            if (direction === "right") {
              onMarkLearned(swipedCard);
            } else {
              onMarkNeedsReview(swipedCard);
            }
          });
        }, 70);
      }, flyDurationMs);
    },
    [currentCard, onMarkLearned, onMarkNeedsReview, showQuickToast, resetCardInstant]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0 || currentIndex === 0 || isAnimatingOutRef.current) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    if (last.action === "learned") {
      setSessionLearned((prev) => prev.filter((v) => v.id !== last.vocab.id));
    } else {
      setSessionReview((prev) => prev.filter((v) => v.id !== last.vocab.id));
    }
    setCurrentIndex((prev) => Math.max(0, prev - 1));
    setIsFlipped(false);
    setIsFlipping3d(false);
    resetCardInstant();
  }, [history, currentIndex, resetCardInstant]);

  // Native Pointer Events for silky 120 FPS drag + velocity throw
  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (isAnimatingOutRef.current) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest("button")) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    const now = performance.now();
    pointerStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: now,
      dx: 0,
      dy: 0,
      vx: 0,
      moved: false,
    };
    if (cardOuterRef.current) {
      cardOuterRef.current.style.transition = "none";
    }
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const st = pointerStateRef.current;
      if (!st.active || st.pointerId !== e.pointerId) return;

      const now = performance.now();
      const dt = Math.max(1, now - st.lastTime);
      const dx = e.clientX - st.startX;
      const dy = e.clientY - st.startY;
      // Exponential smoothing on velocity prevents spiky flicks
      const instantVx = (e.clientX - st.lastX) / dt;
      st.vx = st.vx * 0.45 + instantVx * 0.55;
      st.lastX = e.clientX;
      st.lastTime = now;
      st.dx = dx;
      st.dy = dy;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 10) {
        st.moved = true;
      }

      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(() => {
          rafIdRef.current = null;
          if (pointerStateRef.current.active) {
            applyDragVisuals(pointerStateRef.current.dx, pointerStateRef.current.dy, false);
          }
        });
      }
    },
    [applyDragVisuals]
  );

  const finishPointerDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const st = pointerStateRef.current;
      if (!st.active || st.pointerId !== e.pointerId) return;

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      const { dx, vx, moved } = st;
      st.active = false;
      st.pointerId = -1;

      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      if (!moved) {
        applyDragVisuals(0, 0, false);
        triggerFlip();
        return;
      }

      if (dx >= SWIPE_THRESHOLD || (dx > 28 && vx > VELOCITY_THRESHOLD)) {
        commitSwipe("right", vx);
      } else if (dx <= -SWIPE_THRESHOLD || (dx < -28 && vx < -VELOCITY_THRESHOLD)) {
        commitSwipe("left", vx);
      } else {
        // Silky springy snap-back
        applyDragVisuals(0, 0, true);
      }
    },
    [applyDragVisuals, commitSwipe, triggerFlip]
  );

  // Keyboard shortcuts: Space (Flip), ArrowRight (Learned), ArrowLeft (Review), R/A (Speak), Z (Undo)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toUpperCase() || "";
      if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT" || target?.isContentEditable) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        if (currentCard) triggerFlip();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        commitSwipe("right", 0.9);
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        commitSwipe("left", -0.9);
      } else if (e.key === "r" || e.key === "R" || e.key === "a" || e.key === "A") {
        if (currentCard) {
          e.preventDefault();
          onSpeakJapanese(currentCard.word);
        }
      } else if (e.key === "z" || e.key === "Z") {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentCard, commitSwipe, onSpeakJapanese, handleUndo, triggerFlip]);

  const handleStartReviewOnly = () => {
    if (sessionReview.length === 0) return;
    setDeck([...sessionReview]);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsFlipping3d(false);
    setSessionLearned([]);
    setSessionReview([]);
    setHistory([]);
    resetCardInstant();
  };

  const handleRestartFullDeck = () => {
    setDeck(vocabs);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsFlipping3d(false);
    setSessionLearned([]);
    setSessionReview([]);
    setHistory([]);
    resetCardInstant();
  };

  if (vocabs.length === 0) {
    return (
      <div className="bg-white/95 border border-[#362C68]/15 rounded-3xl p-10 text-center shadow-sm">
        <BookOpen className="w-12 h-12 text-[#362C68]/40 mx-auto mb-3" />
        <p className="font-bold text-[#231E46] text-lg">Không có từ vựng nào phù hợp với bộ lọc hiện tại</p>
        <p className="text-sm text-[#574F7D] mt-1">Thử chuyển cấp độ JLPT hoặc bấm "Nhập nhanh Excel/CSV" để nạp thêm bộ thẻ mới.</p>
      </div>
    );
  }

  const totalCount = deck.length;
  const progressPct = totalCount > 0 ? Math.min(100, Math.round((currentIndex / totalCount) * 100)) : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-5 select-none">
      {/* Progress & Session Stats Bar */}
      <div className="bg-white/95 border border-[#362C68]/15 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="oasis-on-dark px-2.5 py-1 rounded-lg bg-[#362C68] text-white text-xs font-extrabold tracking-wide">
              FLASHCARD {level}
            </span>
            <span className="text-sm font-bold text-[#231E46]">
              Thẻ {Math.min(currentIndex + 1, totalCount)} / {totalCount}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-bold">
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Đã thuộc: {sessionLearned.length}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5" /> Cần ôn lại: {sessionReview.length}
            </span>
          </div>
        </div>
        <div className="w-full h-2 bg-[#E9E8F8] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#362C68] via-[#5C8EE6] to-[#10B981] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Live Feedback Toast */}
      <div role="status" aria-live="polite" className="min-h-7 flex items-center justify-center px-2">
        {feedbackToast ? (
          <div
            className={`px-3.5 py-1 rounded-full text-xs font-bold shadow-sm border transition-opacity ${
              feedbackToast.type === "learned"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            {feedbackToast.text}
          </div>
        ) : (
          <p className="text-xs text-[#574F7D] font-medium flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
            <span className="inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5 text-amber-600" /> Kéo trái: Chưa thuộc
            </span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#362C68]">
              Bấm thẻ / Space: Lật 3D
            </span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1">
              Kéo phải: Đã thuộc <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
            </span>
          </p>
        )}
      </div>

      {/* Main Card Stage — isolated overflow-x-clip stops layout/scroll recalculation while throwing! */}
      {!currentCard ? (
        <div className="bg-white/95 border border-[#362C68]/15 rounded-3xl p-6 sm:p-8 text-center shadow-md space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#E9E8F8] text-[#362C68] flex items-center justify-center mx-auto shadow-inner">
            <Trophy className="w-9 h-9 text-amber-500" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-[#231E46]">Hoàn thành phiên học Flashcard!</h3>
            <p className="text-sm text-[#574F7D] mt-1">
              Bạn đã hoàn tất {totalCount} thẻ từ vựng cấp độ {level}.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-md mx-auto">
            <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200">
              <div className="text-2xl font-black text-emerald-700">{sessionLearned.length}</div>
              <div className="text-xs font-bold text-emerald-800 mt-0.5">Đã thuộc (+{sessionLearned.length * 10} XP)</div>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200">
              <div className="text-2xl font-black text-amber-800">{sessionReview.length}</div>
              <div className="text-xs font-bold text-amber-800 mt-0.5">Chưa thuộc (Đã lưu SRS)</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {sessionReview.length > 0 && (
              <button
                type="button"
                onClick={handleStartReviewOnly}
                className="oasis-on-dark px-6 py-3 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white font-bold text-sm shadow-md flex items-center gap-2 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
              >
                <RefreshCw className="w-4 h-4" /> Ôn ngay {sessionReview.length} từ chưa thuộc
              </button>
            )}
            <button
              type="button"
              onClick={handleRestartFullDeck}
              className="px-5 py-3 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf4] text-[#231E46] font-bold text-sm border border-[#362C68]/15 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
            >
              Học lại toàn bộ bộ thẻ
            </button>
          </div>
        </div>
      ) : (
        <div
          className="relative h-[475px] sm:h-[505px] flex items-center justify-center overflow-x-clip px-4"
          style={{
            contain: "layout style",
            perspective: isFlipping3d ? "1200px" : "none",
          }}
        >
          {/* Background Next Card Preview (glides up smoothly as you throw active card!) */}
          {nextCard && (
            <div
              ref={nextCardRef}
              className="flashcard-3d-next absolute w-[calc(100%-2rem)] max-w-[780px] h-[440px] sm:h-[470px] pointer-events-none"
              style={{
                transform: "translate3d(0, 18px, 0) scale(0.94)",
                opacity: 0.72,
                willChange: "transform, opacity",
                contain: "layout style paint",
              }}
            >
              <div className="h-full flex flex-col items-center justify-center opacity-40">
                <span className="text-xs font-bold uppercase tracking-widest text-[#574F7D] mb-2">Thẻ tiếp theo</span>
                <div className="text-5xl font-black text-[#231E46]">{nextCard.word}</div>
              </div>
            </div>
          )}

          {/* Active Draggable + 3D Flippable Card (Single flattened GPU plane during drag!) */}
          <div
            ref={cardOuterRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointerDrag}
            onPointerCancel={finishPointerDrag}
            style={{
              touchAction: "pan-y",
              willChange: "transform, opacity",
              transform: "translate3d(0, 0, 0) rotate(0deg)",
            }}
            className="relative w-full max-w-[780px] h-[440px] sm:h-[470px] cursor-grab active:cursor-grabbing z-10"
          >
            {/* GPU-only Swipe Glow Rings (opacity only — 0 borderColor repaint) */}
            <div
              ref={rightRingRef}
              style={{ opacity: 0, willChange: "opacity" }}
              className="absolute inset-0 rounded-[2rem] border-[3px] border-emerald-500 pointer-events-none z-20"
            />
            <div
              ref={leftRingRef}
              style={{ opacity: 0, willChange: "opacity" }}
              className="absolute inset-0 rounded-[2rem] border-[3px] border-amber-500 pointer-events-none z-20"
            />

            {/* Swipe Stamp: ĐÃ THUỘC (Right) */}
            <div
              ref={rightStampRef}
              style={{ opacity: 0, willChange: "opacity" }}
              className="absolute top-6 left-6 z-30 pointer-events-none px-4 py-1.5 rounded-xl border-2 border-emerald-500 bg-emerald-50 text-emerald-700 font-black text-base tracking-wider -rotate-12 shadow-xs"
            >
              ĐÃ THUỘC ✓
            </div>

            {/* Swipe Stamp: CHƯA THUỘC (Left) */}
            <div
              ref={leftStampRef}
              style={{ opacity: 0, willChange: "opacity" }}
              className="absolute top-6 right-6 z-30 pointer-events-none px-4 py-1.5 rounded-xl border-2 border-amber-600 bg-amber-50 text-amber-700 font-black text-base tracking-wider rotate-12 shadow-xs"
            >
              CHƯA THUỘC ↺
            </div>

            {/* 3D Inner Flipper: preserve-3d ONLY active while flipping, flattened to 1 GPU texture during drag! */}
            <div
              style={{
                transformStyle: isFlipping3d ? "preserve-3d" : "flat",
                transform: isFlipping3d
                  ? isFlipped
                    ? "rotateY(180deg)"
                    : "rotateY(0deg)"
                  : "none",
                transition: isFlipping3d ? "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
              }}
              className="flashcard-3d-shell relative w-full h-full"
            >
              {/* FRONT FACE (Only mounted/visible when front OR mid-3D-flip -> cuts GPU texture load in HALF while dragging!) */}
              {(!isFlipped || isFlipping3d) && (
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    contain: "layout style paint",
                    background: "linear-gradient(155deg, #FFFFFF 0%, #FAFBFD 52%, #F3F5FD 100%)",
                  }}
                  className="flashcard-3d-face absolute inset-[2.5px] p-5 sm:p-9 flex flex-col justify-between overflow-hidden"
                >
                  <div className="pointer-events-none absolute inset-2.5 rounded-[1.45rem] border border-[#362C68]/[0.06]" />
                  <div className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-[#8DB9F0]/70 to-transparent" />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-lg bg-[#E9E8F8] text-[#362C68] text-xs sm:text-sm font-extrabold">
                        {currentCard.jlpt_level}
                      </span>
                      {currentCard.lesson && (
                        <span className="px-3 py-1 rounded-lg bg-[#F5B69E]/30 text-[#7A3520] text-xs sm:text-sm font-bold">
                          Bài {currentCard.lesson}
                        </span>
                      )}
                      {learnedIdSet.has(currentCard.id) && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                          Đã từng thuộc
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Phát âm từ tiếng Nhật (Phím R)"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeakJapanese(currentCard.word);
                      }}
                      className="p-3 rounded-xl bg-[#E9E8F8] hover:bg-[#362C68] text-[#362C68] hover:text-[#FFFFFF] transition shadow-xs cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                      title="Phát âm tiếng Nhật (Phím R)"
                    >
                      <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>
                  </div>

                  <div className="text-center my-auto px-2 sm:px-4">
                    <div className="text-5xl sm:text-6xl md:text-7xl font-black text-[#231E46] tracking-tight leading-tight break-words">
                      {currentCard.word}
                    </div>
                    {currentCard.hiragana && currentCard.hiragana !== currentCard.word && (
                      <div className="mt-3 sm:mt-4 text-xl sm:text-2xl font-bold text-[#362C68]/85 break-words">
                        {currentCard.hiragana}
                      </div>
                    )}
                    <div className="mt-4 sm:mt-5 flex flex-wrap justify-center gap-2">
                      {(currentCard.tags || [])
                        .filter((t) => typeof t === "string" && !t.startsWith("GT:") && !/^Bài\s*\d+$/i.test(t))
                        .slice(0, 3)
                        .map((tag, i) => {
                          const isHanViet = tag.startsWith("HV:");
                          return (
                            <span
                              key={i}
                              className={
                                isHanViet
                                  ? "px-3 py-1 rounded-full bg-[#FFF3EC] text-[#8A3B20] border border-[#F5B69E]/60 text-xs sm:text-sm font-bold"
                                  : "px-3 py-1 rounded-full bg-[#F4F5FC] text-[#574F7D] border border-[#362C68]/10 text-xs sm:text-sm font-semibold"
                              }
                            >
                              {isHanViet ? `Hán Việt: ${tag.slice(3)}` : `#${tag}`}
                            </span>
                          );
                        })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#574F7D] pt-3 sm:pt-4 border-t border-[#362C68]/10">
                    <span className="font-semibold">Mặt trước • Từ vựng</span>
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#362C68]">
                      <RotateCw className="w-4 h-4 shrink-0" /> Bấm thẻ hoặc nhấn Space để xem nghĩa
                    </span>
                  </div>
                </div>
              )}

              {/* BACK FACE (Only mounted/visible when back OR mid-3D-flip!) */}
              {(isFlipped || isFlipping3d) && (
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: isFlipping3d ? "rotateY(180deg)" : "none",
                    contain: "layout style paint",
                    background: "linear-gradient(150deg, #F8F7FF 0%, #FFFFFF 48%, #FFF4EE 100%)",
                  }}
                  className="flashcard-3d-face absolute inset-[2.5px] p-5 sm:p-9 flex flex-col justify-between overflow-hidden"
                >
                  <div className="pointer-events-none absolute inset-2.5 rounded-[1.45rem] border border-[#362C68]/[0.06]" />
                  <div className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-[#F5B69E]/80 to-transparent" />

                  <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                    <div className="min-w-0 truncate">
                      <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#574F7D]">
                        {currentCard.word} • {currentCard.hiragana}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeakJapanese(currentCard.example_sentence || currentCard.word);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#E9E8F8] hover:bg-[#362C68] text-[#362C68] hover:text-[#FFFFFF] text-xs sm:text-sm font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                    >
                      <Volume2 className="w-4 h-4" /> Nghe ví dụ
                    </button>
                  </div>

                  <div className="my-auto space-y-3 sm:space-y-4 overflow-y-auto py-2 pr-1">
                    <div className="text-center">
                      <div className="text-2xl sm:text-4xl font-black text-[#231E46] leading-snug break-words">
                        {currentCard.meaning_vi}
                      </div>
                      {currentCard.meaning_en && (
                        <div className="text-sm sm:text-base font-semibold text-[#574F7D] mt-1.5 break-words">
                          {currentCard.meaning_en}
                        </div>
                      )}
                    </div>

                    {currentCard.example_sentence && (
                      <div className="p-4 sm:p-5 rounded-2xl bg-white/95 border border-[#8DB9F0]/45 shadow-[inset_0_1.5px_0_rgba(255,255,255,1),0_4px_12px_-6px_rgba(54,44,104,0.14)] space-y-1.5">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[#362C68] flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-[#D97757] shrink-0" /> Câu ví dụ ngữ cảnh
                        </div>
                        <p className="text-base sm:text-lg font-bold text-[#231E46] break-words">{currentCard.example_sentence}</p>
                        {currentCard.example_sentence_reading && (
                          <p className="text-xs sm:text-sm text-[#574F7D] break-words">{currentCard.example_sentence_reading}</p>
                        )}
                        {currentCard.example_sentence_vi && (
                          <p className="text-sm sm:text-base text-[#362C68] font-medium pt-0.5">
                            → {currentCard.example_sentence_vi}
                          </p>
                        )}
                      </div>
                    )}

                    {currentCard.notes && (
                      <p className="text-xs sm:text-sm text-[#574F7D] bg-[#E9E8F8]/60 px-4 py-2.5 rounded-xl border border-[#362C68]/10 break-words">
                        <strong>Ghi chú:</strong> {currentCard.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#574F7D] pt-3 sm:pt-4 border-t border-[#362C68]/10 shrink-0">
                    <span className="font-semibold">Mặt sau • Nghĩa &amp; Ví dụ</span>
                    <span className="font-bold text-[#362C68]">← Chưa thuộc | Đã thuộc →</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Controls Bar */}
      {currentCard && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 pt-1">
          <button
            type="button"
            onClick={() => commitSwipe("left", -0.9)}
            className="px-4 sm:px-6 py-3 sm:py-3.5 rounded-2xl bg-white hover:bg-amber-50 text-amber-800 border-2 border-amber-300 font-extrabold text-sm sm:text-base shadow-sm flex items-center gap-2 transition active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/45"
          >
            <RotateCcw className="w-5 h-5" /> Chưa thuộc (←)
          </button>

          <button
            type="button"
            onClick={triggerFlip}
            className="px-4 sm:px-6 py-3 sm:py-3.5 rounded-2xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] border border-[#362C68]/20 font-extrabold text-sm sm:text-base shadow-sm flex items-center gap-2 transition active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
          >
            <RotateCw className="w-5 h-5" /> Lật thẻ (Space)
          </button>

          <button
            type="button"
            onClick={() => commitSwipe("right", 0.9)}
            className="oasis-on-dark px-4 sm:px-6 py-3 sm:py-3.5 rounded-2xl bg-[#362C68] hover:bg-[#231E46] text-white font-extrabold text-sm sm:text-base shadow-md flex items-center gap-2 transition active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
          >
            <CheckCircle2 className="w-5 h-5" /> Đã thuộc (→)
          </button>

          <button
            type="button"
            aria-label="Hoàn tác thẻ trước (Phím Z)"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="p-3 sm:p-3.5 rounded-2xl bg-white hover:bg-[#E9E8F8] text-[#362C68] border border-[#362C68]/15 disabled:opacity-40 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
            title="Hoàn tác thẻ trước (Phím Z)"
          >
            <Undo2 className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Keyboard Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-semibold text-[#574F7D] bg-white/85 rounded-xl py-2.5 px-5 border border-[#362C68]/10">
        <span className="inline-flex items-center gap-1 text-[#362C68] font-bold">
          <Keyboard className="w-3.5 h-3.5" /> Phím tắt:
        </span>
        <span><kbd className="px-1.5 py-0.5 bg-[#E9E8F8] rounded text-[#231E46]">Space</kbd> Lật 3D</span>
        <span><kbd className="px-1.5 py-0.5 bg-[#E9E8F8] rounded text-[#231E46]">→</kbd> Đã thuộc</span>
        <span><kbd className="px-1.5 py-0.5 bg-[#E9E8F8] rounded text-[#231E46]">←</kbd> Chưa thuộc</span>
        <span><kbd className="px-1.5 py-0.5 bg-[#E9E8F8] rounded text-[#231E46]">R</kbd> Nghe phát âm</span>
        <span><kbd className="px-1.5 py-0.5 bg-[#E9E8F8] rounded text-[#231E46]">Z</kbd> Hoàn tác</span>
      </div>
    </div>
  );
});

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  BookMarked,
  Search,
  Volume2,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Eye,
  EyeOff,
  Lightbulb,
  SlidersHorizontal,
  Zap,
  XCircle,
  RotateCcw,
  AlertTriangle,
  BookOpen,
  X,
  Trophy,
} from "lucide-react";
import { Grammar } from "../types";

interface GrammarStudyStudioProps {
  grammars: Grammar[];
  selectedLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  learnedGrammarIds: string[];
  bookmarkedGrammars: string[];
  onToggleLearned: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onSpeakJapanese: (text: string) => void;
  onAwardXp?: (xp: number, message: string) => void;
}

export const GrammarStudyStudio: React.FC<GrammarStudyStudioProps> = ({
  grammars,
  selectedLevel,
  learnedGrammarIds,
  bookmarkedGrammars,
  onToggleLearned,
  onToggleBookmark,
  onSpeakJapanese,
  onAwardXp,
}) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "unlearned" | "learned" | "bookmarked">("all");
  const [showReading, setShowReading] = useState(true);
  const [mode, setMode] = useState<"study" | "quiz">("study");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Mini Quiz State
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const learnedSet = useMemo(() => new Set(learnedGrammarIds), [learnedGrammarIds]);
  const bookmarkSet = useMemo(() => new Set(bookmarkedGrammars), [bookmarkedGrammars]);

  const levelGrammars = useMemo(
    () => grammars.filter((g) => g.level === selectedLevel),
    [grammars, selectedLevel]
  );

  const filteredGrammars = useMemo(() => {
    const q = search.trim().toLowerCase();
    return levelGrammars.filter((g) => {
      if (statusFilter === "learned" && !learnedSet.has(g.id)) return false;
      if (statusFilter === "unlearned" && learnedSet.has(g.id)) return false;
      if (statusFilter === "bookmarked" && !bookmarkSet.has(g.id)) return false;
      if (!q) return true;
      return (
        (g.grammar || "").toLowerCase().includes(q) ||
        (g.meaning || "").toLowerCase().includes(q) ||
        (g.usage || "").toLowerCase().includes(q) ||
        (g.explanation || "").toLowerCase().includes(q) ||
        (g.examples || []).some(
          (ex) =>
            (ex.japanese || "").toLowerCase().includes(q) ||
            (ex.vietnamese || "").toLowerCase().includes(q)
        )
      );
    });
  }, [levelGrammars, statusFilter, search, learnedSet, bookmarkSet]);

  // Keep selectedId valid when level or filter changes
  useEffect(() => {
    if (filteredGrammars.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filteredGrammars.some((g) => g.id === selectedId)) {
      setSelectedId(filteredGrammars[0].id);
    }
  }, [filteredGrammars, selectedId]);

  // Reset quiz when level changes
  useEffect(() => {
    setQuizIndex(0);
    setQuizPicked(null);
    setQuizCorrect(0);
    setQuizDone(false);
  }, [selectedLevel]);

  const activeIndex = useMemo(
    () => filteredGrammars.findIndex((g) => g.id === selectedId),
    [filteredGrammars, selectedId]
  );
  const activeGrammar = activeIndex >= 0 ? filteredGrammars[activeIndex] : null;

  const learnedInLevel = useMemo(
    () => levelGrammars.filter((g) => learnedSet.has(g.id)).length,
    [levelGrammars, learnedSet]
  );
  const progressPct = levelGrammars.length > 0 ? Math.round((learnedInLevel / levelGrammars.length) * 100) : 0;

  // Build up to 10 smart mini-quiz questions from levelGrammars
  const quizQuestions = useMemo(() => {
    if (levelGrammars.length < 2) return [];
    const pool = [...levelGrammars];
    // Deterministic shuffle per level
    let seed = selectedLevel.charCodeAt(1) * 997 + pool.length * 31;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, Math.min(10, pool.length));
    return chosen.map((target) => {
      const others = levelGrammars.filter((g) => g.id !== target.id);
      const distractors: Grammar[] = [];
      let tries = 0;
      while (distractors.length < Math.min(3, others.length) && tries < 40) {
        tries++;
        const pick = others[Math.floor(rand() * others.length)];
        if (pick && !distractors.some((d) => d.id === pick.id)) distractors.push(pick);
      }
      const options = [
        { label: target.grammar, usage: target.usage, isCorrect: true },
        ...distractors.map((d) => ({ label: d.grammar, usage: d.usage, isCorrect: false })),
      ];
      for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
      }
      const sampleEx = target.examples?.[0] || null;
      return { target, sampleEx, options };
    });
  }, [levelGrammars, selectedLevel]);

  const handlePickQuiz = useCallback(
    (optIdx: number) => {
      if (quizPicked !== null) return;
      const q = quizQuestions[quizIndex];
      if (!q) return;
      setQuizPicked(optIdx);
      if (q.options[optIdx]?.isCorrect) {
        setQuizCorrect((c) => c + 1);
      }
    },
    [quizPicked, quizQuestions, quizIndex]
  );

  const handleNextQuiz = useCallback(() => {
    if (quizIndex + 1 >= quizQuestions.length) {
      setQuizDone(true);
      const xp = quizCorrect * 10 + 10;
      onAwardXp?.(xp, `Hoàn thành Mini Quiz Ngữ Pháp ${selectedLevel}! +${xp} XP`);
    } else {
      setQuizIndex((i) => i + 1);
      setQuizPicked(null);
    }
  }, [quizIndex, quizQuestions.length, quizCorrect, onAwardXp, selectedLevel]);

  return (
    <div className="space-y-5">
      {/* Top Hero & Filter Bar */}
      <div className="rounded-[1.75rem] bg-white/94 border border-[#362C68]/14 p-5 sm:p-6 shadow-[0_14px_34px_-16px_rgba(54,44,104,0.2)] space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9E8F8] text-[#362C68] text-xs font-extrabold">
              <BookMarked className="w-3.5 h-3.5" />
              Sổ Tay Tự Học Ngữ Pháp Thông Minh • JLPT {selectedLevel}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#231E46] tracking-tight">
              Ngữ Pháp JLPT {selectedLevel} ({levelGrammars.length} mẫu chuẩn)
            </h2>
            <p className="text-xs sm:text-sm text-[#574F7D]">
              Mỗi mẫu đi kèm <strong className="text-[#231E46]">công thức chia thể</strong>,{" "}
              <strong className="text-[#231E46]">giải thích sắc thái</strong> và{" "}
              <strong className="text-[#231E46]">ví dụ từng trường hợp cụ thể có phát âm &amp; Hiragana</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Progress Pill */}
            <div className="px-4 py-2.5 rounded-2xl bg-[#F4F5FC] border border-[#362C68]/10 min-w-[170px]">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-[#574F7D]">
                <span>Tiến độ {selectedLevel}</span>
                <span className="text-[#362C68]">{learnedInLevel}/{levelGrammars.length} ({progressPct}%)</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E2E4F4] mt-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#362C68] to-[#8DB9F0] transition-all duration-300"
                  style={{ width: `${Math.max(progressPct, learnedInLevel > 0 ? 5 : 0)}%` }}
                />
              </div>
            </div>

            {/* Study / Quiz Switch */}
            <div role="tablist" aria-label="Chế độ học ngữ pháp" className="flex flex-wrap bg-[#E9E8F8] p-1 rounded-xl">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "study"}
                onClick={() => setMode("study")}
                className={`px-3.5 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                  mode === "study"
                    ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                    : "text-[#574F7D] hover:text-[#231E46]"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Học chi tiết
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "quiz"}
                disabled={quizQuestions.length === 0}
                onClick={() => {
                  setMode("quiz");
                  setQuizIndex(0);
                  setQuizPicked(null);
                  setQuizCorrect(0);
                  setQuizDone(false);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                  mode === "quiz"
                    ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                    : "text-[#574F7D] hover:text-[#231E46]"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                Tự kiểm tra ({quizQuestions.length})
              </button>
            </div>
          </div>
        </div>

        {/* Search & Filter Row (Study Mode) */}
        {mode === "study" && (
          <div className="pt-3.5 border-t border-[#362C68]/10 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#574F7D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Tìm kiếm mẫu ngữ pháp"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mẫu ngữ pháp (vd: ばかり, によって, nhờ vào, càng...)"
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#F6F7FD] border border-[#362C68]/15 text-sm text-[#231E46] outline-none focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15 transition"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#574F7D] hover:text-[#231E46] hover:bg-[#E9E8F8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: `Tất cả (${levelGrammars.length})` },
                  { id: "unlearned", label: `Chưa thuộc (${levelGrammars.length - learnedInLevel})` },
                  { id: "learned", label: `Đã thuộc (${learnedInLevel})` },
                  { id: "bookmarked", label: `Đã lưu ★` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={statusFilter === f.id}
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                    statusFilter === f.id
                      ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                      : "bg-[#F4F5FC] text-[#574F7D] hover:bg-[#E9E8F8] hover:text-[#231E46]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-pressed={showReading}
              onClick={() => setShowReading((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                showReading
                  ? "bg-[#E9E8F8] border-[#8DB9F0]/60 text-[#362C68]"
                  : "bg-white border-[#362C68]/15 text-[#574F7D]"
              }`}
              title="Bật/tắt cách đọc Hiragana bên dưới câu ví dụ để tự luyện đọc Kanji"
            >
              {showReading ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {showReading ? "Hiragana: Bật" : "Hiragana: Ẩn"}
            </button>
          </div>
        )}
      </div>

      {/* ====== MODE 1: MASTER-DETAIL SMART STUDY VIEW ====== */}
      {mode === "study" ? (
        filteredGrammars.length === 0 ? (
          <div className="rounded-3xl bg-white/92 border border-[#362C68]/12 p-10 sm:p-12 text-center space-y-3">
            <BookMarked className="w-10 h-10 text-[#362C68]/40 mx-auto" />
            <p className="font-black text-[#231E46]">Không tìm thấy mẫu ngữ pháp phù hợp</p>
            <p className="text-xs text-[#574F7D]">Hãy thử xóa từ khóa tìm kiếm hoặc chuyển bộ lọc sang “Tất cả”.</p>
            {(search || statusFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
                className="oasis-on-dark mt-1 px-4 py-2 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT COLUMN: Clean Scannable Grammar Index */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 bg-white/94 border border-[#362C68]/14 rounded-3xl shadow-sm overflow-hidden">
              <div className="px-4 py-3 bg-[#F4F5FC] border-b border-[#362C68]/10 flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#574F7D]">
                <span>Danh mục mẫu câu ({filteredGrammars.length})</span>
                <span>Bấm để học</span>
              </div>
              <div className="max-h-[300px] lg:max-h-[700px] overflow-y-auto divide-y divide-[#362C68]/8">
                {filteredGrammars.map((g, idx) => {
                  const isActive = g.id === activeGrammar?.id;
                  const isLearned = learnedSet.has(g.id);
                  const isStarred = bookmarkSet.has(g.id);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      aria-current={isActive ? "true" : undefined}
                      onClick={() => setSelectedId(g.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors flex items-start justify-between gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#362C68]/45 ${
                        isActive
                          ? "bg-[#E9E8F8]/90 border-l-4 border-l-[#362C68]"
                          : "hover:bg-[#F7F8FE] border-l-4 border-l-transparent"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-extrabold text-[#574F7D] shrink-0">
                            {String(idx + 1).padStart(2, "0")}.
                          </span>
                          <span className="text-sm sm:text-[15px] font-black text-[#231E46] truncate">
                            {g.grammar}
                          </span>
                        </div>
                        <p className="text-xs text-[#574F7D] line-clamp-1 mt-0.5 pl-6">{g.meaning}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 pt-0.5">
                        {isStarred && <Bookmark className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />}
                        {isLearned && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT COLUMN: Detailed Learning Sheet */}
            <div className="lg:col-span-8">
              {activeGrammar && (
                <div className="bg-white/96 border border-[#362C68]/14 rounded-[2rem] p-5 sm:p-8 shadow-[0_16px_38px_-18px_rgba(54,44,104,0.22)] space-y-6">
                  {/* Pattern Title + Action Buttons */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#362C68]/10">
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="oasis-on-dark px-2.5 py-0.5 rounded-lg bg-[#362C68] text-white text-xs font-extrabold">
                          JLPT {activeGrammar.level}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#E9E8F8] text-[#362C68] text-xs font-extrabold">
                          Mẫu {activeIndex + 1} / {filteredGrammars.length}
                        </span>
                        {learnedSet.has(activeGrammar.id) && (
                          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold">
                            ✓ Đã thuộc
                          </span>
                        )}
                      </div>
                      <h3 className="text-2xl sm:text-4xl font-black text-[#231E46] tracking-tight break-words">
                        {activeGrammar.grammar}
                      </h3>
                      <div className="inline-flex items-start gap-2 text-base font-extrabold text-[#362C68]">
                        <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                        <span>{activeGrammar.meaning}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSpeakJapanese(activeGrammar.grammar.replace(/[～~＋+]/g, ""))}
                        className="px-3.5 py-2 rounded-xl bg-[#E9E8F8] hover:bg-[#362C68] text-[#362C68] hover:text-[#FFFFFF] text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                      >
                        <Volume2 className="w-4 h-4" /> Nghe mẫu
                      </button>
                      <button
                        type="button"
                        aria-pressed={bookmarkSet.has(activeGrammar.id)}
                        onClick={() => onToggleBookmark(activeGrammar.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                          bookmarkSet.has(activeGrammar.id)
                            ? "bg-amber-50 border-amber-300 text-amber-800"
                            : "bg-white border-[#362C68]/15 text-[#574F7D] hover:bg-[#F4F5FC]"
                        }`}
                      >
                        <Bookmark
                          className={`w-4 h-4 ${bookmarkSet.has(activeGrammar.id) ? "fill-amber-400 text-amber-500" : ""}`}
                        />
                        Lưu
                      </button>
                      <button
                        type="button"
                        aria-pressed={learnedSet.has(activeGrammar.id)}
                        onClick={() => onToggleLearned(activeGrammar.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                          learnedSet.has(activeGrammar.id)
                            ? "oasis-on-dark bg-[#059669] hover:bg-[#047857] text-white"
                            : "oasis-on-dark bg-[#362C68] hover:bg-[#231E46] text-white"
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {learnedSet.has(activeGrammar.id) ? "Đã thuộc" : "Đánh dấu thuộc"}
                      </button>
                    </div>
                  </div>

                  {/* Formula / Usage Box */}
                  <div className="rounded-2xl bg-gradient-to-r from-[#EEF3FF] via-[#F5F4FF] to-[#FFF6F2] border border-[#8DB9F0]/50 p-4 sm:p-5 space-y-1.5">
                    <div className="text-[11px] font-black uppercase tracking-widest text-[#362C68] flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Công thức kết nối &amp; cách chia thể
                    </div>
                    <div className="text-base sm:text-lg font-black text-[#231E46] font-mono tracking-tight break-words">
                      {activeGrammar.usage || "Xem chi tiết cách dùng bên dưới"}
                    </div>
                  </div>

                  {/* Detailed Explanation */}
                  {activeGrammar.explanation && activeGrammar.explanation !== activeGrammar.meaning && (
                    <div className="space-y-1.5">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#574F7D]">
                        Giải thích sắc thái &amp; cách dùng
                      </div>
                      <p className="text-sm sm:text-[15px] text-[#231E46]/90 leading-relaxed bg-[#F8F9FE] border border-[#362C68]/10 rounded-2xl p-4">
                        {activeGrammar.explanation}
                      </p>
                    </div>
                  )}

                  {/* Concrete Case-by-Case Examples */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#362C68] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#D97757] shrink-0" />
                        Ví dụ sử dụng cho từng trường hợp cụ thể ({activeGrammar.examples?.length || 0} ví dụ)
                      </div>
                      <span className="text-[11px] font-semibold text-[#574F7D]">
                        Bấm loa để luyện nghe – nhại theo (Shadowing)
                      </span>
                    </div>

                    <div className="space-y-3">
                      {(activeGrammar.examples || []).map((ex, exIdx) => (
                        <div
                          key={exIdx}
                          className="rounded-2xl bg-white border border-[#362C68]/14 p-4 sm:p-5 shadow-xs hover:border-[#8DB9F0] transition space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-[#FFF3EC] text-[#9A3F22] border border-[#F5B69E]/60 text-[11px] font-extrabold">
                              {ex.caseLabel || `Ví dụ ${exIdx + 1}`}
                            </span>
                            <button
                              type="button"
                              onClick={() => onSpeakJapanese(ex.japanese)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#E9E8F8] hover:bg-[#362C68] text-[#362C68] hover:text-[#FFFFFF] text-xs font-extrabold flex items-center gap-1 transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                              title="Nghe phát âm câu ví dụ"
                            >
                              <Volume2 className="w-3.5 h-3.5" /> Nghe câu
                            </button>
                          </div>

                          <p className="text-lg sm:text-xl font-black text-[#231E46] leading-snug pt-0.5 break-words">
                            {ex.japanese}
                          </p>

                          {showReading && ex.reading && (
                            <p className="text-xs sm:text-sm font-semibold text-[#574F7D] break-words">
                              {ex.reading}
                            </p>
                          )}

                          <p className="text-sm font-bold text-[#362C68] pt-1 border-t border-[#362C68]/8">
                            → {ex.vietnamese}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Comparisons if present */}
                  {activeGrammar.comparisons && activeGrammar.comparisons.length > 0 && (
                    <div className="space-y-2.5">
                      {activeGrammar.comparisons.map((comp, cIdx) => (
                        <div
                          key={cIdx}
                          className="rounded-2xl bg-amber-50/90 border border-amber-200 p-4 space-y-1"
                        >
                          <div className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                            Phân biệt với: {comp.similarGrammar}
                          </div>
                          <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed">{comp.difference}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Bottom Prev / Next Navigation */}
                  <div className="pt-4 border-t border-[#362C68]/10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={activeIndex <= 0}
                      onClick={() => {
                        if (activeIndex > 0) setSelectedId(filteredGrammars[activeIndex - 1].id);
                      }}
                      className="px-3 sm:px-4 py-2.5 rounded-xl bg-[#F4F5FC] hover:bg-[#E9E8F8] disabled:opacity-40 text-[#231E46] text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Mẫu trước
                    </button>
                    <span className="text-xs font-bold text-[#574F7D] tabular-nums">
                      {activeIndex + 1} / {filteredGrammars.length}
                    </span>
                    <button
                      type="button"
                      disabled={activeIndex >= filteredGrammars.length - 1}
                      onClick={() => {
                        if (activeIndex < filteredGrammars.length - 1) {
                          setSelectedId(filteredGrammars[activeIndex + 1].id);
                        }
                      }}
                      className="oasis-on-dark px-3 sm:px-4 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] disabled:opacity-40 text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                    >
                      Mẫu tiếp theo
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      ) : (
        /* ====== MODE 2: SMART MINI-QUIZ SELF-TEST ====== */
        <div className="max-w-3xl mx-auto">
          {quizDone ? (
            <div className="rounded-[2rem] bg-white/95 border-2 border-emerald-200 p-6 sm:p-10 text-center space-y-5 shadow-md">
              <div className="oasis-on-dark w-16 h-16 rounded-2xl bg-gradient-to-br from-[#362C68] to-[#4D88D6] text-white mx-auto flex items-center justify-center shadow-lg">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-[#231E46]">
                Hoàn thành tự kiểm tra Ngữ pháp {selectedLevel}!
              </h3>
              <p className="text-base font-bold text-[#362C68]">
                Kết quả: <span className="text-emerald-700 text-2xl font-black">{quizCorrect} / {quizQuestions.length}</span> câu đúng
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuizIndex(0);
                    setQuizPicked(null);
                    setQuizCorrect(0);
                    setQuizDone(false);
                  }}
                  className="oasis-on-dark px-5 py-3 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                >
                  <RotateCcw className="w-4 h-4" /> Làm lại bộ câu hỏi
                </button>
                <button
                  type="button"
                  onClick={() => setMode("study")}
                  className="px-5 py-3 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-sm font-extrabold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                >
                  Quay lại Sổ tay Ngữ pháp
                </button>
              </div>
            </div>
          ) : quizQuestions[quizIndex] ? (
            <div className="rounded-[2rem] bg-white/96 border border-[#362C68]/15 p-5 sm:p-8 shadow-md space-y-6">
              <div className="flex items-center justify-between">
                <span className="oasis-on-dark px-3 py-1 rounded-lg bg-[#362C68] text-white text-xs font-extrabold">
                  Câu {quizIndex + 1} / {quizQuestions.length}
                </span>
                <span className="text-xs font-extrabold text-emerald-700">✓ Đúng: {quizCorrect}</span>
              </div>

              <div className="rounded-2xl bg-[#F6F7FD] border border-[#362C68]/10 p-5 space-y-2.5">
                <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#574F7D]">
                  Chọn mẫu ngữ pháp tương ứng với ý nghĩa &amp; ngữ cảnh sau
                </div>
                <div className="text-xl sm:text-2xl font-black text-[#231E46]">
                  “{quizQuestions[quizIndex].target.meaning}”
                </div>
                {quizQuestions[quizIndex].sampleEx && (
                  <p className="text-sm text-[#574F7D] pt-1 border-t border-[#362C68]/10">
                    Ngữ cảnh ví dụ: <strong className="text-[#362C68]">{quizQuestions[quizIndex].sampleEx?.vietnamese}</strong>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {quizQuestions[quizIndex].options.map((opt, idx) => {
                  const picked = quizPicked === idx;
                  let cls = "bg-white hover:bg-[#F4F5FC] border-[#362C68]/15 text-[#231E46]";
                  if (quizPicked !== null) {
                    if (opt.isCorrect) cls = "bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-200";
                    else if (picked) cls = "bg-rose-50 border-rose-400 text-rose-900";
                    else cls = "bg-[#F6F7FD] border-[#362C68]/12 text-[#574F7D] opacity-80";
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={quizPicked !== null}
                      onClick={() => handlePickQuiz(idx)}
                      className={`p-4 rounded-2xl border-2 text-left transition flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${cls}`}
                    >
                      <div className="min-w-0">
                        <div className="text-base font-black break-words">{opt.label}</div>
                        {quizPicked !== null && opt.usage && (
                          <div className="text-[11px] font-semibold opacity-90 mt-0.5 break-words">{opt.usage}</div>
                        )}
                      </div>
                      {quizPicked !== null && opt.isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                      {quizPicked !== null && picked && !opt.isCorrect && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {quizPicked !== null && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-2xl bg-[#F4F5FC] border border-[#362C68]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 text-sm min-w-0">
                    <div className="font-black text-[#231E46] break-words">
                      {quizQuestions[quizIndex].sampleEx?.japanese || quizQuestions[quizIndex].target.grammar}
                    </div>
                    {quizQuestions[quizIndex].sampleEx?.reading && (
                      <div className="text-xs text-[#574F7D] break-words">{quizQuestions[quizIndex].sampleEx?.reading}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuiz}
                    className="oasis-on-dark shrink-0 px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                  >
                    {quizIndex + 1 >= quizQuestions.length ? "Xem tổng kết" : "Câu tiếp theo →"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl bg-white/95 border border-[#362C68]/15 p-10 text-center space-y-3">
              <BookMarked className="w-10 h-10 text-[#362C68]/40 mx-auto" />
              <p className="font-black text-[#231E46]">Chưa đủ dữ liệu ngữ pháp {selectedLevel} để tạo bài tự kiểm tra</p>
              <button
                type="button"
                onClick={() => setMode("study")}
                className="oasis-on-dark px-4 py-2 rounded-xl bg-[#362C68] text-white text-xs font-extrabold cursor-pointer"
              >
                Quay lại chế độ học chi tiết
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

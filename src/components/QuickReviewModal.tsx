/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Zap, 
  Volume2, 
  Check, 
  AlertTriangle, 
  Layers, 
  RotateCcw,
  Sparkles,
  HelpCircle,
  BookOpen
} from "lucide-react";
import { Vocabulary, UserStats } from "../types";

interface QuickReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLevel: string;
  vocabularyList: Vocabulary[];
  speakJapanese: (text: string) => void;
  setUserStats: React.Dispatch<React.SetStateAction<UserStats>>;
  showToast: (message: string) => void;
}

export function QuickReviewModal({
  isOpen,
  onClose,
  selectedLevel,
  vocabularyList,
  speakJapanese,
  setUserStats,
  showToast
}: QuickReviewModalProps) {
  const [quickReviewWords, setQuickReviewWords] = useState<Vocabulary[]>([]);
  const [currentReviewIndex, setCurrentReviewIndex] = useState<number>(0);
  const [isReviewFlipped, setIsReviewFlipped] = useState<boolean>(false);
  const [reviewResults, setReviewResults] = useState<{ id: string; word: string; translation: string; status: "mastered" | "need_work" }[]>([]);
  const [autoSpeakOnFlip, setAutoSpeakOnFlip] = useState<boolean>(true);

  // Advanced configuration state
  const [showConfig, setShowConfig] = useState<boolean>(true);
  const [reviewLevel, setReviewLevel] = useState<string>(selectedLevel);
  const [reviewLesson, setReviewLesson] = useState<string>("all");
  const [reviewType, setReviewType] = useState<"all" | "ai" | "system">("all");
  const [reviewLimit, setReviewLimit] = useState<number>(10);

  // Local helper functions to prevent circular import problems
  const getLocalItemLesson = (id: string, level: string): number => {
    const match = id.match(/_lesson_(\d+)/);
    if (match) {
      return parseInt(match[1], 10);
    }
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = (hash << 5) - hash + id.charCodeAt(i);
    }
    const baseVal = Math.abs(hash) % 25 + 1;
    if (level === "N5") return baseVal;
    if (level === "N4") return baseVal + 26; // Match correct ranges in App.tsx
    if (level === "N3") return baseVal + 51;
    if (level === "N2") return baseVal + 76;
    if (level === "N1") return baseVal + 101;
    return baseVal;
  };

  const getLocalLessonsForLevel = (level: string): number[] => {
    if (level === "N5") {
      return Array.from({ length: 25 }, (_, i) => i + 1);
    } else if (level === "N4") {
      return Array.from({ length: 25 }, (_, i) => i + 26);
    } else if (level === "N3") {
      return Array.from({ length: 25 }, (_, i) => i + 51);
    } else if (level === "N2") {
      return Array.from({ length: 25 }, (_, i) => i + 76);
    } else {
      return Array.from({ length: 25 }, (_, i) => i + 101);
    }
  };

  // Get filtered words based on config criteria
  const getFilteredWords = () => {
    let list = vocabularyList.filter((v) => v.jlpt_level === reviewLevel);

    // Filter by specific lesson (Bài)
    if (reviewLesson !== "all") {
      const lessonNum = parseInt(reviewLesson, 10);
      list = list.filter((v) => {
        const vLesson = v.lesson || getLocalItemLesson(v.id, v.jlpt_level);
        return vLesson === lessonNum;
      });
    }

    // Filter by vocabulary type (custom scanned or preset system words)
    if (reviewType === "ai") {
      list = list.filter((v) => v.id.startsWith("v_ai"));
    } else if (reviewType === "system") {
      list = list.filter((v) => !v.id.startsWith("v_ai"));
    }

    return list;
  };

  const startQuickReview = () => {
    const filtered = getFilteredWords();
    if (filtered.length === 0) {
      showToast("Không tìm thấy từ vựng nào khớp với bộ lọc cấu hình!");
      return;
    }
    const shuffled = [...filtered].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, reviewLimit);
    setQuickReviewWords(selected);
    setCurrentReviewIndex(0);
    setIsReviewFlipped(false);
    setReviewResults([]);
    setShowConfig(false);
  };

  useEffect(() => {
    if (isOpen) {
      setReviewLevel(selectedLevel);
      setReviewLesson("all");
      setReviewType("all");
      setReviewLimit(10);
      setShowConfig(true);
    }
  }, [isOpen, selectedLevel]);

  if (!isOpen) return null;

  const matchedWords = getFilteredWords();
  const totalWords = quickReviewWords.length;
  const isCompleted = currentReviewIndex >= totalWords;
  const currentWord = quickReviewWords[currentReviewIndex];

  // Results calculations
  const masteredCount = reviewResults.filter(r => r.status === "mastered").length;
  const needWorkCount = reviewResults.filter(r => r.status === "need_work").length;
  const successRate = totalWords > 0 ? Math.round((masteredCount / totalWords) * 100) : 0;

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in print:hidden">
      {/* Scoped CSS Injector */}
      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>

      <div className="max-w-2xl w-full bg-[#0b131a] border border-white/10 rounded-[2.5rem] p-6 md:p-8 relative overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Glow background effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-36 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-10 w-48 h-24 bg-emerald-500/10 rounded-full blur-[60px] pointer-events-none"></div>

        {/* Title Header */}
        <div className="flex justify-between items-center border-b border-white/5 pb-4 shrink-0 relative z-10">
          <div className="space-y-1">
            <h4 className="text-lg md:text-xl font-black text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-400 animate-pulse" />
              Luyện Tập & Kiểm Tra Phản Xạ
            </h4>
            <p className="text-xs text-slate-400">
              {showConfig ? (
                "Thiết lập cấu hình lọc ôn tập thông minh của Nguyễn Văn Tứ"
              ) : (
                <>Đang ôn luyện <span className="text-emerald-400 font-extrabold uppercase">{totalWords} từ</span> trình độ <span className="text-indigo-300 font-extrabold uppercase">JLPT {reviewLevel}</span></>
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            className="bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white p-2 rounded-xl transition-all cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto my-6 relative z-10 flex flex-col justify-center">
          {showConfig ? (
            // CONFIGURATION PANEL SCREEN
            <div className="space-y-5 py-2">
              {/* Level Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-indigo-300 uppercase tracking-wider block">1. Chọn Trình Độ Cấp Độ (JLPT Level)</label>
                <div className="grid grid-cols-5 gap-2">
                  {["N5", "N4", "N3", "N2", "N1"].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setReviewLevel(lvl);
                        setReviewLesson("all");
                      }}
                      className={`py-2.5 text-xs font-black rounded-xl border transition-all cursor-pointer ${
                        reviewLevel === lvl 
                          ? "bg-indigo-600/30 border-indigo-500 text-white shadow shadow-indigo-500/20" 
                          : "bg-slate-950/40 border-white/5 text-slate-400 hover:bg-slate-900"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lesson Specific Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-indigo-300 uppercase tracking-wider block">2. Phân Loại Theo Bài Học (Lesson)</label>
                <select
                  value={reviewLesson}
                  onChange={(e) => setReviewLesson(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 text-emerald-400 text-xs font-black rounded-xl p-3 outline-none cursor-pointer focus:border-emerald-500"
                >
                  <option value="all">Tất cả bài học (Full Level)</option>
                  {getLocalLessonsForLevel(reviewLevel).map((lNum) => {
                    const count = vocabularyList.filter(
                      (v) => v.jlpt_level === reviewLevel && (v.lesson || getLocalItemLesson(v.id, v.jlpt_level)) === lNum
                    ).length;
                    return (
                      <option key={lNum} value={String(lNum)}>
                        Bài {lNum} ({count} từ vựng)
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Vocabulary Source Mode Selectors */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-indigo-300 uppercase tracking-wider block">3. Chế Độ Lọc Từ Vựng (Vocabulary Source)</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: "all", label: "Tất cả từ" },
                    { key: "ai", label: "Chỉ từ quét AI ⭐" },
                    { key: "system", label: "Chỉ từ mặc định 📚" }
                  ].map((mode) => (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => setReviewType(mode.key as any)}
                      className={`py-2.5 px-1 text-[11px] font-bold rounded-xl border transition-all cursor-pointer ${
                        reviewType === mode.key 
                          ? "bg-emerald-600/20 border-emerald-500 text-emerald-300" 
                          : "bg-slate-950/40 border-white/5 text-slate-400 hover:bg-slate-900"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Review limit Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-indigo-300 uppercase tracking-wider block">4. Số Lượng Câu Hỏi Kiểm Tra (Limit)</label>
                <div className="grid grid-cols-5 gap-2">
                  {[5, 10, 15, 20, 30].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewLimit(num)}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        reviewLimit === num 
                          ? "bg-purple-600/30 border-purple-500 text-purple-300 shadow shadow-purple-950/50" 
                          : "bg-slate-950/40 border-white/5 text-slate-400 hover:bg-slate-900"
                      }`}
                    >
                      {num} từ
                    </button>
                  ))}
                </div>
              </div>

              {/* Selection summary results container */}
              <div className="p-3.5 bg-indigo-950/25 border border-indigo-500/10 rounded-2xl flex items-center justify-between text-xs font-medium">
                <span className="text-slate-400">Kết quả khớp bộ lọc hiện tại:</span>
                <span className="text-indigo-300 font-extrabold bg-indigo-500/15 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
                  {matchedWords.length} từ vựng
                </span>
              </div>
            </div>
          ) : !isCompleted && currentWord ? (
            // ACTIVE FLASHCARD PANEL SCREEN
            <div className="space-y-6">
              {/* Progress indicators wrapper */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-bold">Thẻ số {currentReviewIndex + 1} / {totalWords}</span>
                  <span className="text-emerald-400 font-bold">Đã nhớ: {masteredCount} | Chưa nhớ: {needWorkCount}</span>
                </div>
                
                {/* Progress bar */}
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-indigo-500 transition-all duration-300"
                    style={{ width: `${(currentReviewIndex / totalWords) * 100}%` }}
                  />
                </div>
              </div>

              {/* Interactive 3D perspective flip box */}
              <div className="perspective-1000 w-full">
                <div 
                  onClick={() => {
                    const next = !isReviewFlipped;
                    setIsReviewFlipped(next);
                    if (next && autoSpeakOnFlip) {
                      speakJapanese(currentWord.word);
                    }
                  }}
                  className={`relative w-full h-72 md:h-80 cursor-pointer transition-transform duration-500 transform-style-3d ${
                    isReviewFlipped ? "rotate-y-180" : ""
                  }`}
                >
                  {/* CARD FRONT FACE */}
                  <div className="absolute inset-0 bg-gradient-to-b from-[#111c24] to-[#162430] border border-white/10 hover:border-indigo-500/30 rounded-[2rem] p-6 flex flex-col justify-between items-center backface-hidden shadow-xl">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakJapanese(currentWord.word);
                      }}
                      className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-indigo-500/20 active:scale-95 text-slate-300 rounded-lg transition-all"
                      title="Nghe phát âm từ vựng"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>

                    <div className="my-auto flex flex-col items-center">
                      <span className="text-4xl md:text-5xl font-black text-indigo-300 tracking-wide font-sans mb-3 text-center">
                        {currentWord.word}
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap justify-center">
                        <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                          JLPT {currentWord.jlpt_level}
                        </span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full font-bold tracking-wider">
                          Bài {currentWord.lesson || getLocalItemLesson(currentWord.id, currentWord.jlpt_level)}
                        </span>
                      </div>
                    </div>

                    <span className="text-xs text-slate-500 font-semibold mb-2 animate-pulse text-center">
                      💡 Chạm vào thẻ hoặc nhấn nút dưới để lật nghĩa
                    </span>
                  </div>

                  {/* CARD BACK FACE */}
                  <div className="absolute inset-0 bg-gradient-to-b from-[#0f212f] to-[#122838] border border-emerald-500/20 rounded-[2rem] p-6 flex flex-col justify-between items-center backface-hidden rotate-y-180 shadow-xl overflow-y-auto w-full">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakJapanese(currentWord.word);
                      }}
                      className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-emerald-500/20 active:scale-95 text-slate-300 rounded-lg transition-all"
                      title="Nghe phát âm từ vựng"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>

                    <div className="my-auto text-center space-y-4 w-full">
                      <div>
                        <span className="text-xs text-slate-400 font-bold tracking-wider uppercase block">Cách Đọc</span>
                        <span className="text-3xl font-black text-indigo-300 tracking-widest font-mono block">
                          {currentWord.hiragana}
                        </span>
                      </div>

                      <div className="max-w-[90%] mx-auto">
                        <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase block">Nghĩa Tiếng Việt</span>
                        <span className="text-xl font-extrabold text-emerald-400 leading-snug block mt-1">
                          {currentWord.meaning_vi}
                        </span>
                      </div>

                      {currentWord.example_sentence && (
                        <div className="bg-slate-950/40 border border-white/5 p-3 rounded-2xl text-left text-xs max-w-md mx-auto space-y-1">
                          <p className="font-bold text-slate-200">{currentWord.example_sentence}</p>
                          {currentWord.example_sentence_reading && (
                            <p className="text-slate-400 font-medium text-[10px]">{currentWord.example_sentence_reading}</p>
                          )}
                          <p className="text-indigo-200 italic font-medium">{currentWord.example_sentence_vi}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-1.5 flex-wrap justify-center mt-2 max-w-[80%]">
                      {currentWord.tags && currentWord.tags.map((tag, idx) => (
                        <span key={idx} className="bg-white/5 border border-white/5 text-[9px] text-slate-400 px-2.5 py-0.5 rounded-full font-bold">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Auto audio play configuration checkbox */}
              <div className="flex justify-center select-none">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-slate-400 font-medium hover:text-slate-200">
                  <input
                    type="checkbox"
                    checked={autoSpeakOnFlip}
                    onChange={(e) => setAutoSpeakOnFlip(e.target.checked)}
                    className="accent-emerald-500 rounded cursor-pointer"
                  />
                  <span>Tự động phát âm từ tiếng Nhật khi lật thẻ</span>
                </label>
              </div>
            </div>
          ) : (
            // PERFORMANCE REPORT SUMMARY SCREEN
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-3xl mb-1 animate-bounce">
                  🏆
                </div>
                <h4 className="text-xl font-extrabold text-white">Luyện Tập Thành Công!</h4>
                <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                  Tuyệt vời! Bạn vừa trải qua phiên ôn luyện phản xạ nhanh. Hệ thống đã ghi nhận thêm <span className="text-emerald-400 font-bold block sm:inline">+50 XP tích lũy!</span>
                </p>
              </div>

              {/* Score Overview Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white/3 border border-white/5 rounded-2xl p-3 text-center">
                  <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider block">Điểm tích lũy</span>
                  <span className="text-xl font-mono font-black text-emerald-400 mt-1 block">+{50} XP</span>
                </div>
                <div className="bg-white/3 border border-white/5 rounded-2xl p-3 text-center">
                  <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider block">Tỷ lệ thuộc</span>
                  <span className="text-xl font-mono font-black text-indigo-300 mt-1 block">{successRate}%</span>
                </div>
                <div className="bg-white/3 border border-white/5 rounded-2xl p-3 text-center">
                  <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider block">Thẻ nhớ tinh</span>
                  <span className="text-xl font-mono font-black text-white mt-1 block">{masteredCount} / {totalWords}</span>
                </div>
              </div>

              {/* Word Ledger of Results */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block text-left">Báo cáo hiệu suất ôn tập</span>
                <div className="max-h-[180px] overflow-y-auto space-y-1.5 border border-white/5 bg-[#070b0e] rounded-2xl p-3">
                  {reviewResults.map((result, i) => (
                    <div 
                      key={i} 
                      className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0"
                    >
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => speakJapanese(result.word)}
                          className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white transition-all cursor-pointer"
                          title="Phát âm lại"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-bold text-white text-sm">{result.word}</span>
                        <span className="text-slate-400 text-[10px]">({result.translation})</span>
                      </div>

                      {result.status === "mastered" ? (
                        <span className="inline-flex items-center gap-1 text-[9px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold">
                          <Check className="w-2.5 h-2.5" /> Đã Thuộc
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[9px] bg-rose-500/10 text-rose-400 px-2.5 py-0.5 rounded-full font-bold">
                          <AlertTriangle className="w-2.5 h-2.5" /> Cần Ôn Lập
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Footer Controls */}
        <div className="border-t border-white/5 pt-4 shrink-0 mt-auto relative z-10">
          {showConfig ? (
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 rounded-xl text-xs font-black text-slate-200 transition-all cursor-pointer uppercase tracking-wider"
              >
                Đóng
              </button>
              <button
                onClick={startQuickReview}
                disabled={matchedWords.length === 0}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-indigo-600 disabled:from-slate-800 disabled:to-slate-900 disabled:text-slate-500 border-none hover:brightness-110 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-emerald-500/10 cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4 text-emerald-300 animate-pulse" />
                Bắt Đầu Ôn Tập ({Math.min(matchedWords.length, reviewLimit)} Từ)
              </button>
            </div>
          ) : !isCompleted ? (
            <div className="flex gap-3 justify-center">
              {!isReviewFlipped ? (
                <button
                  onClick={() => {
                    setIsReviewFlipped(true);
                    if (autoSpeakOnFlip && currentWord) {
                      speakJapanese(currentWord.word);
                    }
                  }}
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white font-black rounded-xl transition-all cursor-pointer text-sm shadow shadow-indigo-900/30 flex items-center justify-center gap-2"
                >
                  <Layers className="w-4 h-4 animate-pulse" />
                  Xem Cách Đọc & Nghĩa (Lật Thẻ)
                </button>
              ) : (
                <div className="w-full grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      if (currentWord) {
                        setReviewResults(prev => [
                          ...prev,
                          {
                            id: currentWord.id,
                            word: currentWord.word,
                            translation: currentWord.meaning_vi,
                            status: "need_work" as const
                          }
                        ]);
                        setIsReviewFlipped(false);
                        setCurrentReviewIndex(prev => prev + 1);
                      }
                    }}
                    className="py-3 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-300 font-extrabold rounded-xl transition-all cursor-pointer text-xs uppercase tracking-wide flex items-center justify-center gap-1.5"
                  >
                    ✕ Chưa Thuộc (Ôn Tiếp)
                  </button>
                  <button
                    onClick={() => {
                      if (currentWord) {
                        setReviewResults(prev => [
                          ...prev,
                          {
                            id: currentWord.id,
                            word: currentWord.word,
                            translation: currentWord.meaning_vi,
                            status: "mastered" as const
                          }
                        ]);
                        setIsReviewFlipped(false);
                        if (currentReviewIndex + 1 === totalWords) {
                          setUserStats((prev) => ({ ...prev, xp: prev.xp + 50 }));
                          showToast("Xuất sắc! Bạn đã hoàn thành các thẻ ôn tập và tích lũy thêm +50 XP! 🎉");
                        }
                        setCurrentReviewIndex(prev => prev + 1);
                      }
                    }}
                    className="py-3 bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/30 text-emerald-300 font-black rounded-xl transition-all cursor-pointer text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 shadow shadow-emerald-950/20"
                  >
                    ✓ Đã Thuộc Làu
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfig(true)}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 rounded-xl text-xs font-black text-slate-200 transition-all cursor-pointer uppercase tracking-wider"
              >
                Cấu Hình Lọc Mới
              </button>
              <button
                onClick={startQuickReview}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-indigo-600 border-none hover:brightness-110 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-emerald-500/10 cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Luyện Lại Bộ Này
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  BookMarked,
  Layers,
  Clock,
  Volume2,
  Search,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  Award,
  X,
} from "lucide-react";
import { Vocabulary, Kanji, Grammar, SRSCard, ExamAttempt } from "../types";

export interface LearningDashboardProps {
  selectedLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  vocabularyList: Vocabulary[];
  kanjiList: Kanji[];
  grammarList: Grammar[];
  learnedVocabIds: string[];
  learnedKanjiIds: string[];
  learnedGrammarIds: string[];
  activeReviews: SRSCard[];
  examHistory: ExamAttempt[];
  speakJapanese: (text: string) => void;
  onNavigateTab: (tab: "vocab" | "kanji" | "grammar" | "srs" | "exams") => void;
  onOpenKanji?: (kanji: Kanji) => void;
  onMoveVocabToReview?: (vocab: Vocabulary) => void;
}

type ShelfTab = "vocab" | "kanji" | "grammar" | "review";

export const LearningDashboard: React.FC<LearningDashboardProps> = ({
  selectedLevel,
  vocabularyList,
  kanjiList,
  grammarList,
  learnedVocabIds,
  learnedKanjiIds,
  learnedGrammarIds,
  activeReviews,
  examHistory,
  speakJapanese,
  onNavigateTab,
  onOpenKanji,
  onMoveVocabToReview,
}) => {
  const [shelfTab, setShelfTab] = useState<ShelfTab>("vocab");
  const [scopeAllLevels, setScopeAllLevels] = useState<boolean>(false);
  const [query, setQuery] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState<number>(24);

  const learnedVocabSet = useMemo(() => new Set(learnedVocabIds), [learnedVocabIds]);
  const learnedKanjiSet = useMemo(() => new Set(learnedKanjiIds), [learnedKanjiIds]);
  const learnedGrammarSet = useMemo(() => new Set(learnedGrammarIds), [learnedGrammarIds]);

  // Real progress strictly for current selected JLPT level (no fake or mismatched stats)
  const levelProgress = useMemo(() => {
    const levelVocabs = vocabularyList.filter((v) => v.jlpt_level === selectedLevel);
    const levelKanjis = kanjiList.filter((k) => k.jlpt_level === selectedLevel);
    const levelGrammars = grammarList.filter((g) => g.level === selectedLevel);

    const vocabDone = levelVocabs.filter((v) => learnedVocabSet.has(v.id)).length;
    const kanjiDone = levelKanjis.filter((k) => learnedKanjiSet.has(k.id)).length;
    const grammarDone = levelGrammars.filter((g) => learnedGrammarSet.has(g.id)).length;

    const vocabPct = levelVocabs.length > 0 ? Math.round((vocabDone / levelVocabs.length) * 100) : 0;
    const kanjiPct = levelKanjis.length > 0 ? Math.round((kanjiDone / levelKanjis.length) * 100) : 0;
    const grammarPct = levelGrammars.length > 0 ? Math.round((grammarDone / levelGrammars.length) * 100) : 0;

    const totalItems = levelVocabs.length + levelKanjis.length + levelGrammars.length;
    const totalDone = vocabDone + kanjiDone + grammarDone;
    const overallPct = totalItems > 0 ? Math.round((totalDone / totalItems) * 100) : 0;

    return {
      vocabDone,
      vocabTotal: levelVocabs.length,
      vocabPct,
      kanjiDone,
      kanjiTotal: levelKanjis.length,
      kanjiPct,
      grammarDone,
      grammarTotal: levelGrammars.length,
      grammarPct,
      totalDone,
      totalItems,
      overallPct,
    };
  }, [vocabularyList, kanjiList, grammarList, selectedLevel, learnedVocabSet, learnedKanjiSet, learnedGrammarSet]);

  // Scoped learned lists (current level OR all N5-N1)
  const scopedLearnedVocabs = useMemo(() => {
    return vocabularyList.filter(
      (v) => learnedVocabSet.has(v.id) && (scopeAllLevels || v.jlpt_level === selectedLevel)
    );
  }, [vocabularyList, learnedVocabSet, scopeAllLevels, selectedLevel]);

  const scopedLearnedKanjis = useMemo(() => {
    return kanjiList.filter(
      (k) => learnedKanjiSet.has(k.id) && (scopeAllLevels || k.jlpt_level === selectedLevel)
    );
  }, [kanjiList, learnedKanjiSet, scopeAllLevels, selectedLevel]);

  const scopedLearnedGrammars = useMemo(() => {
    return grammarList.filter(
      (g) => learnedGrammarSet.has(g.id) && (scopeAllLevels || g.level === selectedLevel)
    );
  }, [grammarList, learnedGrammarSet, scopeAllLevels, selectedLevel]);

  const scopedDueReviews = useMemo(() => {
    return activeReviews.filter((c) => scopeAllLevels || c.level === selectedLevel || c.level === "Custom");
  }, [activeReviews, scopeAllLevels, selectedLevel]);

  // Filtered by search keyword
  const q = query.trim().toLowerCase();

  const filteredVocabs = useMemo(() => {
    if (!q) return scopedLearnedVocabs;
    return scopedLearnedVocabs.filter(
      (v) =>
        v.word.toLowerCase().includes(q) ||
        v.hiragana.toLowerCase().includes(q) ||
        v.meaning_vi.toLowerCase().includes(q)
    );
  }, [scopedLearnedVocabs, q]);

  const filteredKanjis = useMemo(() => {
    if (!q) return scopedLearnedKanjis;
    return scopedLearnedKanjis.filter(
      (k) =>
        k.kanji.includes(q) ||
        k.meaning_vi.toLowerCase().includes(q) ||
        k.onyomi.some((o) => o.toLowerCase().includes(q)) ||
        k.kunyomi.some((kn) => kn.toLowerCase().includes(q))
    );
  }, [scopedLearnedKanjis, q]);

  const filteredGrammars = useMemo(() => {
    if (!q) return scopedLearnedGrammars;
    return scopedLearnedGrammars.filter(
      (g) =>
        g.grammar.toLowerCase().includes(q) ||
        g.meaning.toLowerCase().includes(q) ||
        g.usage.toLowerCase().includes(q)
    );
  }, [scopedLearnedGrammars, q]);

  const filteredReviews = useMemo(() => {
    if (!q) return scopedDueReviews;
    return scopedDueReviews.filter(
      (c) =>
        c.front.toLowerCase().includes(q) ||
        (c.reading || "").toLowerCase().includes(q) ||
        c.back.toLowerCase().includes(q)
    );
  }, [scopedDueReviews, q]);

  const latestExam = examHistory.length > 0 ? examHistory[0] : null;

  const switchShelfTab = (next: ShelfTab) => {
    setShelfTab(next);
    setVisibleCount(24);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* SECTION 1: CLEAR PROGRESS OVERVIEW FOR CURRENT JLPT LEVEL */}
      <section className="bg-white/95 border border-[#362C68]/12 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-black text-[#231E46] tracking-tight">
                Tiến trình học JLPT {selectedLevel}
              </h2>
              <span className="px-3 py-1 rounded-full bg-[#E9E8F8] text-[#362C68] text-xs font-extrabold">
                Hoàn thành {levelProgress.overallPct}%
              </span>
            </div>
            <p className="text-sm text-[#574F7D]">
              Đã nắm <strong className="text-[#231E46]">{levelProgress.totalDone}</strong> /{" "}
              {levelProgress.totalItems.toLocaleString("vi-VN")} mục kiến thức cốt lõi của cấp độ {selectedLevel}.
            </p>
          </div>

          {activeReviews.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigateTab("srs")}
              className="oasis-on-dark self-start sm:self-auto px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs sm:text-sm font-extrabold shadow-sm flex items-center gap-2 transition cursor-pointer shrink-0"
            >
              <Clock className="w-4 h-4 text-[#F5B69E]" />
              Ôn ngay {activeReviews.length} thẻ đến hạn
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* 3 Crisp Linear Progress Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Vocabulary Progress */}
          <div
            className={`rounded-2xl border p-4 sm:p-5 transition ${
              shelfTab === "vocab"
                ? "bg-[#F6F7FD] border-[#362C68]/35 shadow-xs"
                : "bg-[#FAFBFD] border-[#362C68]/10 hover:border-[#362C68]/25"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => switchShelfTab("vocab")}
                className="flex items-center gap-2 text-left cursor-pointer group"
              >
                <span className="w-9 h-9 rounded-xl bg-[#E9E8F8] text-[#362C68] flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#574F7D]">
                    Từ vựng {selectedLevel}
                  </div>
                  <div className="text-lg font-black text-[#231E46] leading-tight mt-0.5">
                    {levelProgress.vocabDone}{" "}
                    <span className="text-xs font-semibold text-[#574F7D]">
                      / {levelProgress.vocabTotal.toLocaleString("vi-VN")} từ
                    </span>
                  </div>
                </div>
              </button>
              <span className="text-sm font-black text-[#362C68]">{levelProgress.vocabPct}%</span>
            </div>

            <div className="mt-3.5 h-2.5 w-full rounded-full bg-[#E9E8F8] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#362C68] transition-all duration-500"
                style={{ width: `${Math.min(100, levelProgress.vocabPct)}%` }}
              />
            </div>

            <div className="mt-3.5 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => switchShelfTab("vocab")}
                className="font-bold text-[#574F7D] hover:text-[#231E46] cursor-pointer"
              >
                Xem từ đã thuộc
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab("vocab")}
                className="font-extrabold text-[#362C68] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                Học tiếp <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Kanji Progress */}
          <div
            className={`rounded-2xl border p-4 sm:p-5 transition ${
              shelfTab === "kanji"
                ? "bg-[#F6F7FD] border-[#362C68]/35 shadow-xs"
                : "bg-[#FAFBFD] border-[#362C68]/10 hover:border-[#362C68]/25"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => switchShelfTab("kanji")}
                className="flex items-center gap-2 text-left cursor-pointer group"
              >
                <span className="w-9 h-9 rounded-xl bg-[#E8F1FD] text-[#2E5FA8] flex items-center justify-center shrink-0">
                  <BookMarked className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#574F7D]">
                    Chữ Hán {selectedLevel}
                  </div>
                  <div className="text-lg font-black text-[#231E46] leading-tight mt-0.5">
                    {levelProgress.kanjiDone}{" "}
                    <span className="text-xs font-semibold text-[#574F7D]">
                      / {levelProgress.kanjiTotal.toLocaleString("vi-VN")} chữ
                    </span>
                  </div>
                </div>
              </button>
              <span className="text-sm font-black text-[#2E5FA8]">{levelProgress.kanjiPct}%</span>
            </div>

            <div className="mt-3.5 h-2.5 w-full rounded-full bg-[#E8F1FD] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#3D75C4] transition-all duration-500"
                style={{ width: `${Math.min(100, levelProgress.kanjiPct)}%` }}
              />
            </div>

            <div className="mt-3.5 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => switchShelfTab("kanji")}
                className="font-bold text-[#574F7D] hover:text-[#231E46] cursor-pointer"
              >
                Xem chữ đã học
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab("kanji")}
                className="font-extrabold text-[#2E5FA8] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                Tập viết <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Grammar Progress */}
          <div
            className={`rounded-2xl border p-4 sm:p-5 transition ${
              shelfTab === "grammar"
                ? "bg-[#F6F7FD] border-[#362C68]/35 shadow-xs"
                : "bg-[#FAFBFD] border-[#362C68]/10 hover:border-[#362C68]/25"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => switchShelfTab("grammar")}
                className="flex items-center gap-2 text-left cursor-pointer group"
              >
                <span className="w-9 h-9 rounded-xl bg-[#E6F7F0] text-[#059669] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#574F7D]">
                    Ngữ pháp {selectedLevel}
                  </div>
                  <div className="text-lg font-black text-[#231E46] leading-tight mt-0.5">
                    {levelProgress.grammarDone}{" "}
                    <span className="text-xs font-semibold text-[#574F7D]">
                      / {levelProgress.grammarTotal.toLocaleString("vi-VN")} mẫu
                    </span>
                  </div>
                </div>
              </button>
              <span className="text-sm font-black text-[#059669]">{levelProgress.grammarPct}%</span>
            </div>

            <div className="mt-3.5 h-2.5 w-full rounded-full bg-[#E6F7F0] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#059669] transition-all duration-500"
                style={{ width: `${Math.min(100, levelProgress.grammarPct)}%` }}
              />
            </div>

            <div className="mt-3.5 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => switchShelfTab("grammar")}
                className="font-bold text-[#574F7D] hover:text-[#231E46] cursor-pointer"
              >
                Xem mẫu đã nắm
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab("grammar")}
                className="font-extrabold text-[#059669] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                Học tiếp <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: PERSONAL LEARNED & REVIEW SHELF (ACTUAL WORDS, KANJI, GRAMMAR) */}
      <section className="bg-white/95 border border-[#362C68]/12 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#362C68]/10 pb-4">
          {/* Category Tabs */}
          <div role="tablist" aria-label="Danh sách kiến thức đã học" className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "vocab", label: "Từ vựng đã thuộc", count: scopedLearnedVocabs.length },
                { id: "kanji", label: "Chữ Hán đã học", count: scopedLearnedKanjis.length },
                { id: "grammar", label: "Ngữ pháp đã nắm", count: scopedLearnedGrammars.length },
                { id: "review", label: "Cần ôn hôm nay", count: scopedDueReviews.length },
              ] as const
            ).map((tab) => {
              const active = shelfTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchShelfTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                      : "bg-[#F4F5FC] text-[#574F7D] hover:bg-[#E9E8F8] hover:text-[#231E46]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-black ${
                      active ? "bg-white/20 text-[#FFFFFF]" : "bg-white text-[#362C68]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Level Scope + Search */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Phạm vi cấp độ hiển thị"
              className="inline-flex rounded-xl bg-[#F4F5FC] border border-[#362C68]/12 p-1 text-xs font-extrabold shrink-0"
            >
              <button
                type="button"
                aria-pressed={!scopeAllLevels}
                onClick={() => {
                  setScopeAllLevels(false);
                  setVisibleCount(24);
                }}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  !scopeAllLevels ? "bg-white text-[#231E46] shadow-xs" : "text-[#574F7D] hover:text-[#231E46]"
                }`}
              >
                Chỉ {selectedLevel}
              </button>
              <button
                type="button"
                aria-pressed={scopeAllLevels}
                onClick={() => {
                  setScopeAllLevels(true);
                  setVisibleCount(24);
                }}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  scopeAllLevels ? "bg-white text-[#231E46] shadow-xs" : "text-[#574F7D] hover:text-[#231E46]"
                }`}
              >
                Tất cả N5–N1
              </button>
            </div>

            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#574F7D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Tìm trong danh sách đã học"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm từ, chữ Hán, nghĩa..."
                className="w-full pl-8 pr-8 py-2 rounded-xl bg-[#F6F7FD] border border-[#362C68]/15 text-xs text-[#231E46] focus:outline-none focus:ring-2 focus:ring-[#362C68]/25"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Xóa từ khóa tìm kiếm"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#574F7D] hover:text-[#231E46] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* TAB CONTENT: LEARNED VOCABULARY */}
        {shelfTab === "vocab" && (
          <>
            {filteredVocabs.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#362C68]/25 mx-auto" />
                <p className="text-sm font-bold text-[#231E46]">
                  {q
                    ? "Không tìm thấy từ vựng đã thuộc khớp từ khóa này."
                    : `Bạn chưa đánh dấu thuộc từ vựng nào ở ${scopeAllLevels ? "các cấp độ" : selectedLevel}.`}
                </p>
                <p className="text-xs text-[#574F7D]">
                  Khi học thẻ từ vựng và kéo phải (Đã thuộc), từng từ sẽ được lưu gọn vào đây để bạn tra lại bất cứ lúc nào.
                </p>
                {!q && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab("vocab")}
                    className="oasis-on-dark mt-1 px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold cursor-pointer transition"
                  >
                    Bắt đầu học Từ vựng {selectedLevel} →
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredVocabs.slice(0, visibleCount).map((vocab) => (
                    <div
                      key={vocab.id}
                      className="rounded-2xl border border-[#362C68]/12 bg-[#FAFBFD] hover:bg-white hover:border-[#362C68]/30 p-4 transition flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-lg font-black text-[#231E46] break-words">{vocab.word}</span>
                            <span className="px-2 py-0.5 rounded-md bg-[#E9E8F8] text-[#362C68] text-[10px] font-extrabold">
                              {vocab.jlpt_level}
                            </span>
                          </div>
                          {vocab.hiragana && vocab.hiragana !== vocab.word && (
                            <div className="text-xs font-semibold text-[#574F7D] mt-0.5">{vocab.hiragana}</div>
                          )}
                        </div>

                        <button
                          type="button"
                          aria-label={`Nghe phát âm ${vocab.word}`}
                          onClick={() => speakJapanese(vocab.word)}
                          className="p-2 rounded-xl bg-[#E9E8F8] hover:bg-[#362C68] text-[#362C68] hover:text-[#FFFFFF] transition cursor-pointer shrink-0"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-sm font-bold text-[#231E46] leading-snug">{vocab.meaning_vi}</p>

                      {onMoveVocabToReview && (
                        <div className="pt-2 border-t border-[#362C68]/8 flex items-center justify-between text-[11px]">
                          <span className="text-[#059669] font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Đã thuộc
                          </span>
                          <button
                            type="button"
                            onClick={() => onMoveVocabToReview(vocab)}
                            className="text-[#574F7D] hover:text-[#362C68] font-bold flex items-center gap-1 cursor-pointer"
                            title="Chuyển từ này vào danh sách cần ôn lại"
                          >
                            <RotateCcw className="w-3 h-3" /> Ôn lại
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {filteredVocabs.length > visibleCount && (
                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 24)}
                      className="px-4 py-2 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-xs font-extrabold cursor-pointer transition"
                    >
                      Xem thêm ({filteredVocabs.length - visibleCount} từ nữa)
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* TAB CONTENT: LEARNED KANJI */}
        {shelfTab === "kanji" && (
          <>
            {filteredKanjis.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <BookMarked className="w-10 h-10 text-[#362C68]/25 mx-auto" />
                <p className="text-sm font-bold text-[#231E46]">
                  {q
                    ? "Không tìm thấy chữ Hán đã học khớp từ khóa này."
                    : `Bạn chưa đánh dấu hoàn thành chữ Hán nào ở ${scopeAllLevels ? "các cấp độ" : selectedLevel}.`}
                </p>
                <p className="text-xs text-[#574F7D]">
                  Mỗi chữ Kanji bạn học và đánh dấu đã thuộc trong Thư viện Kanji sẽ hiện đầy đủ tại đây.
                </p>
                {!q && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab("kanji")}
                    className="oasis-on-dark mt-1 px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold cursor-pointer transition"
                  >
                    Vào Thư viện Kanji {selectedLevel} →
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {filteredKanjis.slice(0, visibleCount).map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => (onOpenKanji ? onOpenKanji(k) : onNavigateTab("kanji"))}
                    className="rounded-2xl border border-[#362C68]/12 bg-[#FAFBFD] hover:bg-white hover:border-[#362C68]/35 p-4 text-left transition cursor-pointer flex flex-col justify-between gap-2 group"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-4xl font-black text-[#231E46] leading-none group-hover:text-[#362C68]">
                        {k.kanji}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#E8F1FD] text-[#2E5FA8] text-[10px] font-extrabold">
                        {k.jlpt_level}
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-[#231E46] line-clamp-1">{k.meaning_vi}</div>
                      <div className="text-[11px] text-[#574F7D] line-clamp-1 mt-0.5">
                        {[...k.onyomi.slice(0, 1), ...k.kunyomi.slice(0, 1)].join(" • ") || `${k.stroke_count} nét`}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {/* TAB CONTENT: LEARNED GRAMMAR */}
        {shelfTab === "grammar" && (
          <>
            {filteredGrammars.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <Layers className="w-10 h-10 text-[#362C68]/25 mx-auto" />
                <p className="text-sm font-bold text-[#231E46]">
                  {q
                    ? "Không tìm thấy mẫu ngữ pháp đã nắm khớp từ khóa này."
                    : `Bạn chưa đánh dấu nắm vững mẫu ngữ pháp nào ở ${scopeAllLevels ? "các cấp độ" : selectedLevel}.`}
                </p>
                <p className="text-xs text-[#574F7D]">
                  Hãy mở mục Học Ngữ Pháp và bấm “Đã thuộc” sau khi luyện xong từng mẫu câu để theo dõi tiến độ tại đây.
                </p>
                {!q && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab("grammar")}
                    className="oasis-on-dark mt-1 px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold cursor-pointer transition"
                  >
                    Mở Học Ngữ Pháp {selectedLevel} →
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredGrammars.slice(0, visibleCount).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onNavigateTab("grammar")}
                    className="rounded-2xl border border-[#362C68]/12 bg-[#FAFBFD] hover:bg-white hover:border-[#362C68]/35 p-4 text-left transition cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-black text-[#231E46]">{g.grammar}</span>
                      <span className="px-2 py-0.5 rounded-md bg-[#E6F7F0] text-[#059669] text-[10px] font-extrabold shrink-0">
                        {g.level}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#362C68]">{g.meaning}</p>
                    {g.usage && <p className="text-[11px] text-[#574F7D] line-clamp-1">{g.usage}</p>}
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {/* TAB CONTENT: DUE FOR REVIEW TODAY */}
        {shelfTab === "review" && (
          <>
            {filteredReviews.length === 0 ? (
              <div className="py-10 text-center space-y-2.5">
                <CheckCircle2 className="w-10 h-10 text-[#059669] mx-auto" />
                <p className="text-sm font-bold text-[#231E46]">
                  Tuyệt vời! Bạn không có thẻ nào quá hạn ôn tập.
                </p>
                <p className="text-xs text-[#574F7D]">
                  Khi học từ mới và kéo trái (Chưa thuộc), các từ cần nhớ kỹ hơn sẽ xuất hiện ở đây.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredReviews.slice(0, visibleCount).map((card) => (
                    <div
                      key={card.id}
                      className="rounded-2xl border border-[#F5B69E]/60 bg-[#FFF9F6] p-4 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-lg font-black text-[#231E46] break-words">{card.front}</span>
                          <span className="px-2 py-0.5 rounded-md bg-white border border-[#362C68]/12 text-[#362C68] text-[10px] font-extrabold">
                            {card.level}
                          </span>
                        </div>
                        {card.reading && <div className="text-xs font-semibold text-[#574F7D]">{card.reading}</div>}
                        <p className="text-xs font-bold text-[#231E46]">{card.back}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Nghe phát âm ${card.front}`}
                        onClick={() => speakJapanese(card.front)}
                        className="p-2 rounded-xl bg-white hover:bg-[#362C68] text-[#362C68] hover:text-[#FFFFFF] border border-[#362C68]/12 transition cursor-pointer shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigateTab("srs")}
                    className="oasis-on-dark px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition"
                  >
                    Bắt đầu phiên ôn tập ({filteredReviews.length} thẻ) <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* SECTION 3 (ONLY WHEN USER HAS TAKEN AT LEAST 1 EXAM): LATEST MOCK EXAM RESULT */}
      {latestExam && (
        <section className="bg-white/95 border border-[#362C68]/12 rounded-2xl px-5 py-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#E9E8F8] text-[#362C68] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#574F7D]">
                Bài thi JLPT gần nhất ({examHistory.length} lượt đã làm)
              </div>
              <div className="text-sm font-black text-[#231E46] truncate">
                {latestExam.examTitle} —{" "}
                <span className="text-[#362C68]">
                  {latestExam.score}/{latestExam.totalQuestions} câu đúng
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("exams")}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-xs font-extrabold flex items-center gap-1 cursor-pointer transition shrink-0"
          >
            Xem lịch sử &amp; thi tiếp <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </section>
      )}
    </div>
  );
};

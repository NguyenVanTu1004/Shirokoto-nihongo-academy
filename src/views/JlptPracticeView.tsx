/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Award,
  BookOpen,
  Languages,
  FileText,
  Headphones,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Volume2,
  Eye,
  EyeOff,
  History,
  Sparkles,
  ArrowRight,
  Trophy,
  Target,
  Flag,
} from "lucide-react";
import { Vocabulary, Kanji, ExamAttempt } from "../types";
import { jlptQuestionBank, JlptQuestion, JlptLevel, JlptSectionType } from "../data/jlptExamData";

type PracticeMode = "hub" | "vocab" | "kanji" | "grammar" | "reading" | "listening" | "mock" | "history";

interface DbKanjiQuizMeta {
  id: string;
  jlpt_level: JlptLevel;
  series_no: number;
  quiz_no: number;
  title: string;
  question_count: number;
  source_url: string;
  audited_fixes_count: number;
  source?: "jtest" | "kanji123";
}

interface JlptPracticeViewProps {
  selectedLevel: JlptLevel;
  vocabs: Vocabulary[];
  kanjis: Kanji[];
  examHistory: ExamAttempt[];
  onSaveAttempt: (attempt: ExamAttempt) => void;
  onAwardXp: (xp: number) => void;
}

const SECTION_META: {
  id: JlptSectionType;
  label: string;
  jpLabel: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "vocab",
    label: "Ôn Từ vựng",
    jpLabel: "文字・語彙",
    desc: "Điền từ vào ngữ cảnh, chọn nghĩa chuẩn & kết hợp từ vựng theo cấp độ.",
    icon: <BookOpen className="w-5 h-5" />,
  },
  {
    id: "kanji",
    label: "Ôn Kanji",
    jpLabel: "漢字読み・表記",
    desc: "Nhận diện cách đọc Hiragana của chữ Hán & chọn đúng Kanji theo ngữ cảnh.",
    icon: <Languages className="w-5 h-5" />,
  },
  {
    id: "grammar",
    label: "Ngữ pháp & Dạng ★",
    jpLabel: "文法・並べ替え",
    desc: "Trắc nghiệm mẫu câu JLPT chuẩn kèm dạng sắp xếp vị trí dấu sao ＿ ＿ ★ ＿.",
    icon: <Sparkles className="w-5 h-5" />,
  },
  {
    id: "reading",
    label: "Đọc hiểu & Dịch song ngữ",
    jpLabel: "読解",
    desc: "Đọc đoạn văn chuẩn JLPT, trả lời câu hỏi ý chính kèm bản dịch Việt đối chiếu.",
    icon: <FileText className="w-5 h-5" />,
  },
  {
    id: "listening",
    label: "Nghe hiểu & Script",
    jpLabel: "聴解",
    desc: "Luyện nghe hội thoại tiếng Nhật chỉnh tốc độ 0.75x–1.15x, bật/tắt Script dịch.",
    icon: <Headphones className="w-5 h-5" />,
  },
];

export const JlptPracticeView: React.FC<JlptPracticeViewProps> = ({
  selectedLevel,
  vocabs,
  kanjis,
  examHistory,
  onSaveAttempt,
  onAwardXp,
}) => {
  const [mode, setMode] = useState<PracticeMode>("hub");
  const [activeQuestions, setActiveQuestions] = useState<JlptQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showTranslations, setShowTranslations] = useState<Record<string, boolean>>({});
  const [showScripts, setShowScripts] = useState<Record<string, boolean>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [highlightedQId, setHighlightedQId] = useState<string | null>(null);
  const [speechRate, setSpeechRate] = useState<number>(1.0);

  // MySQL-backed 229 JLPT Kanji Quizzes (JTest + Kanji123, deduplicated & audited)
  const [dbKanjiQuizzes, setDbKanjiQuizzes] = useState<DbKanjiQuizMeta[]>([]);
  const [quizSourceFilter, setQuizSourceFilter] = useState<"all" | "jtest" | "kanji123">("all");
  const [loadingDbQuizzes, setLoadingDbQuizzes] = useState(false);
  const [loadingQuizId, setLoadingQuizId] = useState<string | null>(null);
  const [activeCustomTitle, setActiveCustomTitle] = useState<string | null>(null);
  const runnerTopRef = useRef<HTMLDivElement | null>(null);

  const realKanjiQuestionTotal = useMemo(
    () => dbKanjiQuizzes.reduce((acc, q) => acc + Number(q.question_count || 0), 0),
    [dbKanjiQuizzes]
  );

  const filteredDbQuizzes = useMemo(() => {
    if (quizSourceFilter === "all") return dbKanjiQuizzes;
    return dbKanjiQuizzes.filter((q) => {
      const src = q.source || (q.id.startsWith("k123_") ? "kanji123" : "jtest");
      return src === quizSourceFilter;
    });
  }, [dbKanjiQuizzes, quizSourceFilter]);

  const jtestCount = useMemo(
    () => dbKanjiQuizzes.filter((q) => (q.source || (q.id.startsWith("k123_") ? "kanji123" : "jtest")) === "jtest").length,
    [dbKanjiQuizzes]
  );
  const kanji123Count = useMemo(
    () => dbKanjiQuizzes.filter((q) => (q.source || (q.id.startsWith("k123_") ? "kanji123" : "jtest")) === "kanji123").length,
    [dbKanjiQuizzes]
  );

  // Reset active session cleanly when global JLPT level changes
  useEffect(() => {
    setMode("hub");
    setActiveQuestions([]);
    setActiveCustomTitle(null);
    setQuizSourceFilter("all");
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(0);
    setElapsedSeconds(0);
    setShowTranslations({});
    setShowScripts({});
  }, [selectedLevel]);

  // Fetch MySQL Kanji Quiz catalog for the selected JLPT level
  useEffect(() => {
    let cancelled = false;
    setLoadingDbQuizzes(true);
    fetch(`/api/jlpt/kanji-quizzes?level=${encodeURIComponent(selectedLevel)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.success && Array.isArray(data.quizzes)) {
          setDbKanjiQuizzes(data.quizzes);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingDbQuizzes(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedLevel]);

  // Countdown timer for active sessions
  useEffect(() => {
    if (mode === "hub" || mode === "history" || submitted || activeQuestions.length === 0) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mode, submitted, activeQuestions.length]);

  // Dynamically generate extra vocab & kanji drill questions from the user's current level library
  const levelQuestionsBySection = useMemo(() => {
    const base = jlptQuestionBank.filter((q) => q.level === selectedLevel);
    const levelVocabs = vocabs.filter((v) => v.jlpt_level === selectedLevel);
    const levelKanjis = kanjis.filter((k) => k.jlpt_level === selectedLevel);

    const dynamicVocabQs: JlptQuestion[] = levelVocabs.slice(0, 6).map((v, idx) => {
      const distractors = levelVocabs
        .filter((x) => x.id !== v.id)
        .sort((a, b) => ((a.id.charCodeAt(3) + idx) % 7) - ((b.id.charCodeAt(3) + idx) % 7))
        .slice(0, 3)
        .map((x) => x.meaning_vi);
      const allOpts = [v.meaning_vi, ...distractors];
      while (allOpts.length < 4) allOpts.push("Nghĩa khác");
      const correctIdx = idx % 4;
      const rotated = [...allOpts.slice(4 - correctIdx), ...allOpts.slice(0, 4 - correctIdx)];
      return {
        id: `dyn_v_${selectedLevel}_${v.id}`,
        level: selectedLevel,
        type: "vocab",
        subFormat: "meaning",
        question: `Từ vựng 【${v.word}】 (${v.hiragana}) có nghĩa tiếng Việt nào sau đây?`,
        options: rotated,
        correctIndex: rotated.indexOf(v.meaning_vi),
        explanation: `${v.word} (${v.hiragana}) nghĩa là "${v.meaning_vi}". Ví dụ: ${v.example_sentence} (${v.example_sentence_vi})`,
      };
    });

    const dynamicKanjiQs: JlptQuestion[] = levelKanjis.slice(0, 6).map((k, idx) => {
      const distractors = levelKanjis
        .filter((x) => x.id !== k.id)
        .sort((a, b) => ((a.stroke_count + idx) % 5) - ((b.stroke_count + idx) % 5))
        .slice(0, 3)
        .map((x) => x.meaning_vi);
      const allOpts = [k.meaning_vi, ...distractors];
      while (allOpts.length < 4) allOpts.push("Âm Hán Việt khác");
      const shift = (idx + 1) % 4;
      const rotated = [...allOpts.slice(4 - shift), ...allOpts.slice(0, 4 - shift)];
      return {
        id: `dyn_k_${selectedLevel}_${k.id}`,
        level: selectedLevel,
        type: "kanji",
        subFormat: "kanji_read",
        question: `Chữ Hán 【${k.kanji}】 (Bộ ${k.radicals || "cơ bản"}, ${k.stroke_count} nét) mang âm Hán Việt & nghĩa nào?`,
        options: rotated,
        correctIndex: rotated.indexOf(k.meaning_vi),
        explanation: `【${k.kanji}】 = ${k.meaning_vi}. On: ${k.onyomi.join(", ") || "—"} | Kun: ${k.kunyomi.join(", ") || "—"}.`,
      };
    });

    return {
      vocab: [...base.filter((q) => q.type === "vocab"), ...dynamicVocabQs],
      kanji: [...base.filter((q) => q.type === "kanji"), ...dynamicKanjiQs],
      grammar: base.filter((q) => q.type === "grammar"),
      reading: base.filter((q) => q.type === "reading"),
      listening: base.filter((q) => q.type === "listening"),
      allMock: [
        ...base.filter((q) => q.type === "vocab"),
        ...dynamicVocabQs.slice(0, 2),
        ...base.filter((q) => q.type === "kanji"),
        ...dynamicKanjiQs.slice(0, 2),
        ...base.filter((q) => q.type === "grammar"),
        ...base.filter((q) => q.type === "reading"),
        ...base.filter((q) => q.type === "listening"),
      ],
    };
  }, [selectedLevel, vocabs, kanjis]);

  const speakAudio = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ja-JP";
    utter.rate = speechRate;
    window.speechSynthesis.speak(utter);
  };

  const startPractice = (targetMode: PracticeMode, customQuestions?: JlptQuestion[], customTitle?: string) => {
    let qs: JlptQuestion[] = [];
    let minutes = 10;

    if (customQuestions && customQuestions.length > 0) {
      qs = customQuestions;
      minutes = Math.max(5, Math.ceil(qs.length * 1.2));
    } else if (targetMode === "mock") {
      qs = levelQuestionsBySection.allMock;
      minutes = selectedLevel === "N5" ? 20 : selectedLevel === "N4" ? 25 : 30;
    } else if (targetMode === "vocab" || targetMode === "kanji" || targetMode === "grammar" || targetMode === "reading" || targetMode === "listening") {
      qs = levelQuestionsBySection[targetMode];
      minutes = targetMode === "reading" || targetMode === "listening" ? 12 : 10;
    }

    setMode(targetMode);
    setActiveCustomTitle(customTitle || null);
    setActiveQuestions(qs);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(minutes * 60);
    setElapsedSeconds(0);
    setShowTranslations({});
    setShowScripts({});
    setFlaggedQuestions({});
    setHighlightedQId(null);
  };

  const scrollToQuestion = (qId: string) => {
    const el = document.getElementById(`jlpt-q-${qId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedQId(qId);
      window.setTimeout(() => {
        setHighlightedQId((curr) => (curr === qId ? null : curr));
      }, 1400);
    }
  };

  const mapDbKanjiQuestion = (q: any, level: JlptLevel): JlptQuestion => {
    const target = String(q.target_word || "");
    const isKanjiTarget = /[\u3400-\u9FFF\uF900-\uFAFF]/.test(target);
    const isBlankOrDef = target === "Điền Kanji" || target === "Chọn từ đúng nghĩa";
    const baseExp = isBlankOrDef
      ? `Đáp án chuẩn là 「${q.options[q.correct_index]}」.`
      : isKanjiTarget
        ? `Cách đọc chuẩn của 「${target}」 là 「${q.options[q.correct_index]}」.`
        : `Chữ Hán/viết chuẩn của 「${target}」 trong câu là 「${q.options[q.correct_index]}」.`;
    const prefix = isBlankOrDef ? `[${target}]` : `(${target})`;
    return {
      id: q.id,
      level,
      type: "kanji",
      subFormat: isKanjiTarget ? "kanji_read" : "kanji_write",
      question: `問 ${q.question_no}${q.sub_no > 1 ? `.${q.sub_no}` : ""} ${prefix}: ${q.sentence}`,
      options: q.options,
      correctIndex: q.correct_index,
      explanation: q.audit_note ? `${baseExp} [Kiểm định: ${q.audit_note}]` : baseExp,
    };
  };

  const handleStartRealKanjiDrill = async (limit = 20) => {
    setLoadingQuizId("random_kanji");
    try {
      const res = await fetch(`/api/jlpt/kanji-questions/random?level=${encodeURIComponent(selectedLevel)}&limit=${limit}`);
      const data = await res.json();
      if (res.ok && data?.success && Array.isArray(data.questions) && data.questions.length > 0) {
        const mapped = data.questions.map((q: any) => mapDbKanjiQuestion(q, selectedLevel));
        startPractice("kanji", mapped, `Luyện Đề Kanji Thực Tế ${selectedLevel} (${mapped.length} câu ngẫu nhiên)`);
        return;
      }
    } catch (err) {
      console.error("[handleStartRealKanjiDrill]", err);
    } finally {
      setLoadingQuizId(null);
    }
    startPractice("kanji");
  };

  const handleStartRealFullMock = async () => {
    setLoadingQuizId("real_mock");
    try {
      const res = await fetch(`/api/jlpt/kanji-questions/random?level=${encodeURIComponent(selectedLevel)}&limit=6`);
      const data = await res.json();
      if (res.ok && data?.success && Array.isArray(data.questions) && data.questions.length > 0) {
        const realKanjiPart = data.questions.map((q: any) => mapDbKanjiQuestion(q, selectedLevel));
        const nonKanjiMock = levelQuestionsBySection.allMock.filter((q) => q.type !== "kanji");
        const combined = [...realKanjiPart, ...nonKanjiMock];
        startPractice("mock", combined, `Đề Thi Thử Tổng Hợp JLPT ${selectedLevel}`);
        return;
      }
    } catch (err) {
      console.error("[handleStartRealFullMock]", err);
    } finally {
      setLoadingQuizId(null);
    }
    startPractice("mock");
  };

  const handleStartDbKanjiQuiz = async (quizMeta: DbKanjiQuizMeta) => {
    setLoadingQuizId(quizMeta.id);
    try {
      const res = await fetch(`/api/jlpt/kanji-quizzes/${encodeURIComponent(quizMeta.id)}`);
      const data = await res.json();
      if (!res.ok || !data?.success || !Array.isArray(data.questions)) return;

      const mapped: JlptQuestion[] = data.questions.map((q: any) =>
        mapDbKanjiQuestion(q, quizMeta.jlpt_level)
      );

      const isK123 = quizMeta.source === "kanji123" || quizMeta.id.startsWith("k123_");
      const titleLabel = isK123
        ? `Kanji123 • JLPT ${quizMeta.jlpt_level} — Đề ${quizMeta.quiz_no}`
        : quizMeta.series_no > 1
          ? `JTest • JLPT ${quizMeta.jlpt_level} — Bộ ${quizMeta.series_no} • Quiz ${quizMeta.quiz_no}`
          : `JTest • JLPT ${quizMeta.jlpt_level} — Quiz ${quizMeta.quiz_no}`;
      startPractice("kanji", mapped, titleLabel);
    } catch (err) {
      console.error("[handleStartDbKanjiQuiz]", err);
    } finally {
      setLoadingQuizId(null);
    }
  };

  const handleSubmitSession = () => {
    if (submitted || activeQuestions.length === 0) return;
    setSubmitted(true);

    let correctCount = 0;
    const wrongList: ExamAttempt["incorrectQuestions"] = [];

    activeQuestions.forEach((q) => {
      const picked = answers[q.id];
      if (picked === q.correctIndex) {
        correctCount++;
      } else {
        wrongList.push({
          id: q.id,
          type: q.type,
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          userSelectedIndex: picked ?? -1,
        });
      }
    });

    const modeTitleMap: Record<string, string> = {
      vocab: `Ôn Từ vựng JLPT ${selectedLevel}`,
      kanji: `Ôn Kanji JLPT ${selectedLevel}`,
      grammar: `Ôn Ngữ pháp & Dạng ★ JLPT ${selectedLevel}`,
      reading: `Đọc hiểu & Dịch song ngữ JLPT ${selectedLevel}`,
      listening: `Nghe hiểu JLPT ${selectedLevel}`,
      mock: `Đề thi thử tổng hợp JLPT ${selectedLevel}`,
    };

    const attempt: ExamAttempt = {
      id: `att_${Date.now()}`,
      examId: `${mode}_${selectedLevel}`,
      examTitle: activeCustomTitle || modeTitleMap[mode] || `Luyện đề JLPT ${selectedLevel}`,
      level: selectedLevel,
      score: correctCount,
      totalQuestions: activeQuestions.length,
      timeSpentSeconds: elapsedSeconds,
      date: new Date().toLocaleString("vi-VN"),
      answers,
      incorrectQuestions: wrongList,
    };

    onSaveAttempt(attempt);
    onAwardXp(correctCount * 15 + 20);
  };

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const levelHistory = examHistory.filter((h) => h.level === selectedLevel);
  const currentScore = activeQuestions.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div className="space-y-6">
      {/* Top Sub-Navigation Bar */}
      <div className="bg-white/92 backdrop-blur-xl border border-[#362C68]/15 rounded-3xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9E8F8] text-[#362C68] text-xs font-extrabold mb-1.5">
              <Award className="w-3.5 h-3.5" /> Trung Tâm Ôn Luyện & Thi Thử JLPT {selectedLevel}
            </div>
            <h2 className="text-2xl font-black text-[#231E46] tracking-tight">
              Đầy đủ 5 kỹ năng chuẩn cấu trúc đề thi JLPT ({selectedLevel})
            </h2>
            <p className="text-sm text-[#574F7D] mt-0.5">
              Tất cả cấp độ N5 → N1 đều mở khóa hoàn toàn. Đổi cấp độ trên thanh trên cùng để đồng bộ bộ đề tức thì.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={mode === "hub"}
              onClick={() => setMode("hub")}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                mode === "hub" ? "oasis-on-dark bg-[#362C68] text-white" : "bg-[#E9E8F8] text-[#231E46] hover:bg-[#dcdaf5]"
              }`}
            >
              Tổng quan {selectedLevel}
            </button>
            <button
              type="button"
              aria-pressed={mode === "mock"}
              disabled={loadingQuizId === "real_mock"}
              onClick={() => handleStartRealFullMock()}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition shadow-sm cursor-pointer disabled:opacity-60 ${
                mode === "mock" ? "oasis-on-dark bg-[#231E46] text-white" : "bg-[#F5B69E]/60 hover:bg-[#F5B69E]/85 text-[#4A1C0E]"
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> {loadingQuizId === "real_mock" ? "Đang tạo đề..." : "Thi thử Full"}
            </button>
            <button
              type="button"
              aria-pressed={mode === "history"}
              onClick={() => setMode("history")}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                mode === "history" ? "oasis-on-dark bg-[#362C68] text-white" : "bg-[#F4F5FC] text-[#574F7D] hover:bg-[#E9E8F8]"
              }`}
            >
              <History className="w-3.5 h-3.5" /> Lịch sử ({levelHistory.length})
            </button>
          </div>
        </div>

        {/* Quick Section Switcher Pills */}
        <div className="mt-4 pt-4 border-t border-[#362C68]/10 flex flex-wrap gap-2">
          {SECTION_META.map((sec) => {
            const count =
              sec.id === "kanji" && realKanjiQuestionTotal > 0
                ? realKanjiQuestionTotal
                : levelQuestionsBySection[sec.id].length;
            const isActive = mode === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                aria-pressed={isActive}
                disabled={sec.id === "kanji" && loadingQuizId === "random_kanji"}
                onClick={() => (sec.id === "kanji" && realKanjiQuestionTotal > 0 ? handleStartRealKanjiDrill(20) : startPractice(sec.id))}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 border transition cursor-pointer disabled:opacity-60 ${
                  isActive
                    ? "oasis-on-dark bg-[#362C68] text-white border-[#362C68] shadow-sm"
                    : "bg-white hover:bg-[#E9E8F8]/70 text-[#231E46] border-[#362C68]/15"
                }`}
              >
                {sec.icon}
                <span>{sec.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                    isActive ? "bg-white/20 text-white" : "bg-[#E9E8F8] text-[#362C68]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* HUB OVERVIEW */}
      {mode === "hub" && (
        <div className="space-y-5">
          {/* Featured Full Mock Exam Banner */}
          <div className="bg-gradient-to-r from-[#362C68] via-[#453982] to-[#5B7ED6] text-white rounded-3xl p-6 shadow-md oasis-on-dark flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-extrabold">
                <Trophy className="w-3.5 h-3.5 text-[#F5B69E]" /> ĐỀ THI THỬ TỔNG HỢP JLPT {selectedLevel}
              </span>
              <h3 className="text-2xl font-black">Mô phỏng kỳ thi JLPT {selectedLevel} đầy đủ 5 phần</h3>
              <p className="text-sm text-white/85 max-w-2xl">
                Bao gồm Từ vựng, Kanji, Ngữ pháp (có dạng sắp xếp ★), Đọc hiểu song ngữ và Nghe hiểu có đồng hồ bấm giờ & chấm điểm tự động.
              </p>
            </div>
            <button
              type="button"
              disabled={loadingQuizId === "real_mock"}
              onClick={() => handleStartRealFullMock()}
              className="shrink-0 px-6 py-3.5 rounded-2xl bg-[#F5B69E] hover:bg-[#f2a487] text-[#231E46] font-black text-sm shadow-lg flex items-center gap-2 transition cursor-pointer disabled:opacity-65"
            >
              {loadingQuizId === "real_mock" ? "Đang tải đề thi..." : "Bắt đầu thi thử ngay"} <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 5 Skill Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {SECTION_META.map((sec) => {
              const isRealKanji = sec.id === "kanji" && realKanjiQuestionTotal > 0;
              const count = isRealKanji ? realKanjiQuestionTotal : levelQuestionsBySection[sec.id].length;
              return (
                <div
                  key={sec.id}
                  className="bg-white/94 backdrop-blur-md border border-[#362C68]/12 hover:border-[#362C68]/35 rounded-3xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-2xl bg-[#E9E8F8] text-[#362C68] flex items-center justify-center">
                        {sec.icon}
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-[#F5B69E]/30 text-[#6B2B17] text-xs font-extrabold">
                        {sec.jpLabel}
                      </span>
                    </div>
                    <h4 className="text-lg font-black text-[#231E46]">{sec.label}</h4>
                    <p className="text-xs text-[#574F7D] leading-relaxed">{sec.desc}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#362C68]/10">
                    <span className="text-xs font-bold text-[#362C68]">
                      {isRealKanji ? `${count} câu thật (${dbKanjiQuizzes.length} bộ đề)` : `${count} câu hỏi sẵn sàng`}
                    </span>
                    <button
                      type="button"
                      disabled={isRealKanji && loadingQuizId === "random_kanji"}
                      onClick={() => (isRealKanji ? handleStartRealKanjiDrill(20) : startPractice(sec.id))}
                      className="oasis-on-dark px-4 py-2 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                    >
                      {isRealKanji ? "Luyện 20 câu" : "Luyện tập"} <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* MYSQL-BACKED REAL KANJI PRACTICE BANK (JTEST + KANJI123, DEDUPLICATED & AUDITED) */}
          <div className="bg-white/95 border border-[#362C68]/15 rounded-3xl p-5 md:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#EFEAFE] text-[#4C3B9E] text-xs font-extrabold">
                    KHO ĐỀ LUYỆN KANJI THỰC TẾ {selectedLevel}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                    ✓ Đã chống trùng &amp; kiểm định đáp án
                  </span>
                </div>
                <h4 className="text-lg font-black text-[#231E46] mt-1.5">
                  Bộ {dbKanjiQuizzes.length} Đề Kanji JLPT {selectedLevel} ({realKanjiQuestionTotal} câu hỏi thật)
                </h4>
                <p className="text-xs text-[#574F7D]">
                  Tổng hợp đề thi thật từ JTest &amp; Kanji123 đã lọc sạch câu trùng lặp và chuẩn hóa đáp án đầy đủ.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div role="group" aria-label="Lọc nguồn đề Kanji" className="inline-flex rounded-xl bg-[#F4F5FC] border border-[#362C68]/12 p-1 text-xs font-extrabold">
                  <button
                    type="button"
                    aria-pressed={quizSourceFilter === "all"}
                    onClick={() => setQuizSourceFilter("all")}
                    className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      quizSourceFilter === "all" ? "oasis-on-dark bg-[#362C68] text-white" : "text-[#574F7D] hover:text-[#231E46]"
                    }`}
                  >
                    Tất cả ({dbKanjiQuizzes.length})
                  </button>
                  <button
                    type="button"
                    aria-pressed={quizSourceFilter === "jtest"}
                    onClick={() => setQuizSourceFilter("jtest")}
                    className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      quizSourceFilter === "jtest" ? "oasis-on-dark bg-[#362C68] text-white" : "text-[#574F7D] hover:text-[#231E46]"
                    }`}
                  >
                    JTest ({jtestCount})
                  </button>
                  {kanji123Count > 0 && (
                    <button
                      type="button"
                      aria-pressed={quizSourceFilter === "kanji123"}
                      onClick={() => setQuizSourceFilter("kanji123")}
                      className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                        quizSourceFilter === "kanji123" ? "oasis-on-dark bg-[#362C68] text-white" : "text-[#574F7D] hover:text-[#231E46]"
                      }`}
                    >
                      Kanji123 ({kanji123Count})
                    </button>
                  )}
                </div>

                {realKanjiQuestionTotal > 0 && (
                  <button
                    type="button"
                    disabled={loadingQuizId === "random_kanji"}
                    onClick={() => handleStartRealKanjiDrill(20)}
                    className="oasis-on-dark px-3.5 py-2 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#F5B69E]" /> Đề trộn 20 câu
                  </button>
                )}
              </div>
            </div>

            {loadingDbQuizzes ? (
              <div role="status" className="py-6 text-center text-xs font-bold text-[#574F7D]">
                Đang tải danh sách đề Kanji {selectedLevel}...
              </div>
            ) : filteredDbQuizzes.length === 0 ? (
              <div role="status" className="py-6 text-center text-xs text-[#574F7D]">
                Chưa có bộ đề Kanji {selectedLevel} khớp bộ lọc hiện tại.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
                {filteredDbQuizzes.map((qz) => {
                  const isBusy = loadingQuizId === qz.id;
                  const isK123 = qz.source === "kanji123" || qz.id.startsWith("k123_");
                  return (
                    <button
                      key={qz.id}
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStartDbKanjiQuiz(qz)}
                      className="text-left p-3 rounded-2xl bg-[#F8F9FE] hover:bg-[#EFEAFE] border border-[#362C68]/12 hover:border-[#362C68]/40 transition flex flex-col justify-between gap-1.5 cursor-pointer disabled:opacity-60 min-w-0"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-black text-[#231E46] truncate">
                          {isK123 ? `Đề ${qz.quiz_no}` : `${qz.series_no > 1 ? `B${qz.series_no} • ` : ""}Quiz ${qz.quiz_no}`}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${
                            isK123 ? "bg-sky-100 text-sky-800" : "bg-[#EFEAFE] text-[#4C3B9E]"
                          }`}
                        >
                          {isK123 ? "K123" : "JTest"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#574F7D]">
                        <span>{isBusy ? "Đang mở..." : `${qz.question_count} câu`}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#362C68]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* HISTORY & WRONG ANSWERS REVIEW */}
      {mode === "history" && (
        <div className="bg-white/94 backdrop-blur-md border border-[#362C68]/15 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="text-lg font-black text-[#231E46]">Lịch sử làm bài JLPT {selectedLevel}</h3>
          {levelHistory.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#574F7D]">
              Bạn chưa hoàn thành bài luyện tập nào ở cấp độ {selectedLevel}. Hãy thử một kỹ năng hoặc đề thi thử nhé!
            </div>
          ) : (
            <div className="space-y-3">
              {levelHistory.map((h) => {
                const pct = h.totalQuestions > 0 ? Math.round((h.score / h.totalQuestions) * 100) : 0;
                return (
                  <div
                    key={h.id}
                    className="p-4 rounded-2xl bg-[#F7F8FE] border border-[#362C68]/12 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-extrabold text-[#231E46] text-sm">{h.examTitle}</div>
                      <div className="text-xs text-[#574F7D]">
                        {h.date} • Thời gian: {formatClock(h.timeSpentSeconds)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-black ${
                          pct >= 70
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {h.score}/{h.totalQuestions} ({pct}%)
                      </span>
                      {h.incorrectQuestions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const retryQs: JlptQuestion[] = h.incorrectQuestions.map((iq) => ({
                              id: iq.id,
                              level: h.level,
                              type: iq.type,
                              question: iq.question,
                              options: iq.options,
                              correctIndex: iq.correctIndex,
                              explanation: iq.explanation,
                            }));
                            startPractice("vocab", retryQs, `Ôn lại câu sai • ${h.examTitle}`);
                          }}
                          className="oasis-on-dark px-3.5 py-1.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Ôn lại {h.incorrectQuestions.length} câu sai
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ACTIVE PRACTICE / MOCK EXAM RUNNER */}
      {mode !== "hub" && mode !== "history" && (
        <div ref={runnerTopRef} className="space-y-5">
          {activeQuestions.length === 0 ? (
            <div role="status" className="bg-white/95 border border-[#362C68]/15 rounded-3xl p-10 text-center space-y-3 shadow-sm">
              <p className="text-base font-black text-[#231E46]">Chưa có câu hỏi cho phần luyện tập này ở cấp độ {selectedLevel}.</p>
              <p className="text-xs text-[#574F7D]">Hãy quay lại trang tổng quan để chọn kỹ năng hoặc bộ đề Kanji thực tế khác.</p>
              <button
                type="button"
                onClick={() => setMode("hub")}
                className="oasis-on-dark px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold cursor-pointer transition"
              >
                Về trang chọn kỹ năng
              </button>
            </div>
          ) : (
            <>
          {/* Sticky Runner Status Bar (Title, Progress & Timer) */}
          <div className="bg-white/95 border border-[#362C68]/15 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 sticky top-24 z-10">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <span className="oasis-on-dark px-3 py-1 rounded-xl bg-[#362C68] text-white text-xs font-extrabold uppercase leading-snug max-w-full">
                {activeCustomTitle || (mode === "mock" ? `Full Mock ${selectedLevel}` : `${mode.toUpperCase()} • ${selectedLevel}`)}
              </span>
              <span className="text-xs font-bold text-[#231E46] whitespace-nowrap">
                Đã trả lời: {Object.keys(answers).length} / {activeQuestions.length}
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div
                aria-label="Thời gian còn lại"
                className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                  !submitted && secondsLeft <= 60
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : "bg-[#E9E8F8] text-[#231E46]"
                }`}
              >
                <Clock className={`w-3.5 h-3.5 ${!submitted && secondsLeft <= 60 ? "text-rose-600" : "text-[#362C68]"}`} />{" "}
                {formatClock(secondsLeft)}
              </div>

              {submitted ? (
                <button
                  type="button"
                  onClick={() => startPractice(mode, activeQuestions, activeCustomTitle || undefined)}
                  className="px-4 py-2 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setMode("hub")}
                  className="px-3.5 py-2 rounded-xl bg-[#F4F5FC] hover:bg-[#E9E8F8] text-[#4E4978] text-xs font-bold cursor-pointer transition"
                >
                  Đổi đề
                </button>
              )}
            </div>
          </div>

          {/* Score Summary Banner after Submit */}
          {submitted && (
            <div className="bg-gradient-to-r from-emerald-50 via-white to-[#E9E8F8] border-2 border-emerald-300 rounded-3xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Target className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-[#231E46]">
                    Kết quả: {currentScore} / {activeQuestions.length} câu đúng (
                    {activeQuestions.length > 0 ? Math.round((currentScore / activeQuestions.length) * 100) : 0}%)
                  </h3>
                  <p className="text-xs font-semibold text-[#574F7D] mt-0.5">
                    Đã cộng +{currentScore * 15 + 20} XP & lưu vào lịch sử luyện thi JLPT {selectedLevel}. Xem giải thích chi tiết bên dưới!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMode("hub")}
                className="oasis-on-dark px-4 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold cursor-pointer transition"
              >
                Về trang chọn kỹ năng
              </button>
            </div>
          )}

          {/* Main Runner Grid: Question Cards (Left) + Compact Question Navigator (Right Sticky / Top Mobile) */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_256px] gap-5 items-start">
            {/* LEFT: Question Cards + Bottom Submit Bar */}
            <div className="space-y-4 min-w-0">
              {activeQuestions.map((q, qIdx) => {
                const userChoice = answers[q.id];
                const isAnswered = userChoice !== undefined;
                const isFlagged = !!flaggedQuestions[q.id];
                const isHighlighted = highlightedQId === q.id;
                const isCorrect = submitted && userChoice === q.correctIndex;
                const isWrong = submitted && userChoice !== q.correctIndex;

                return (
                  <div
                    key={q.id}
                    id={`jlpt-q-${q.id}`}
                    className={`scroll-mt-44 bg-white/95 backdrop-blur-md rounded-3xl p-6 border shadow-sm space-y-4 transition-all ${
                      isHighlighted
                        ? "border-[#362C68] ring-4 ring-[#8DB9F0]/45"
                        : isCorrect
                        ? "border-emerald-300"
                        : isWrong
                        ? "border-rose-300"
                        : isAnswered
                        ? "border-[#362C68]/25"
                        : "border-[#362C68]/12"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                            isAnswered && !submitted
                              ? "oasis-on-dark bg-[#362C68] text-white"
                              : "bg-[#E9E8F8] text-[#362C68]"
                          }`}
                        >
                          Câu {qIdx + 1}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-[#F5B69E]/30 text-[#6B2B17] text-[11px] font-extrabold uppercase">
                          {q.subFormat === "star_order" ? "Sắp xếp ★" : q.type}
                        </span>
                        {!submitted && isAnswered && (
                          <span className="text-[11px] font-bold text-[#059669]">✓ Đã chọn</span>
                        )}
                      </div>

                      {submitted ? (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                            isCorrect ? "text-emerald-700" : "text-rose-600"
                          }`}
                        >
                          {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          {isCorrect ? "Chính xác" : "Cần xem lại"}
                        </span>
                      ) : (
                        <button
                          type="button"
                          aria-pressed={isFlagged}
                          onClick={() =>
                            setFlaggedQuestions((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 border transition cursor-pointer ${
                            isFlagged
                              ? "bg-amber-50 border-amber-300 text-amber-800"
                              : "bg-[#F6F7FD] border-[#362C68]/12 text-[#574F7D] hover:text-[#231E46] hover:bg-[#E9E8F8]"
                          }`}
                          title="Đánh dấu câu này để xem lại trước khi nộp"
                        >
                          <Flag className={`w-3 h-3 ${isFlagged ? "fill-amber-500 text-amber-600" : ""}`} />
                          {isFlagged ? "Đã đánh dấu" : "Xem lại"}
                        </button>
                      )}
                    </div>

                  {/* Reading Passage + Bilingual Translation Toggle */}
                  {q.readingText && (
                    <div className="p-4 rounded-2xl bg-[#F6F8FF] border border-[#8DB9F0]/40 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#362C68]">
                          Đoạn văn Đọc hiểu (読解)
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => speakAudio(q.readingText!)}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#E9E8F8] border border-[#362C68]/15 text-[#362C68] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Nghe đoạn văn
                          </button>
                          {q.readingTranslation && (
                            <button
                              type="button"
                              aria-pressed={!!showTranslations[q.id]}
                              onClick={() =>
                                setShowTranslations((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                              }
                              className="px-2.5 py-1 rounded-lg bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
                            >
                              {showTranslations[q.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              {showTranslations[q.id] ? "Ẩn bản dịch" : "Xem dịch song ngữ"}
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-base font-bold text-[#231E46] leading-loose">{q.readingText}</p>
                      {(showTranslations[q.id] || submitted) && q.readingTranslation && (
                        <div className="p-3 rounded-xl bg-white border border-[#362C68]/10 text-xs text-[#362C68] leading-relaxed">
                          <strong>Bản dịch tiếng Việt:</strong> {q.readingTranslation}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Listening Audio Player + Adjustable Speed + Script Toggle */}
                  {q.audioScript && (
                    <div className="p-4 rounded-2xl bg-[#FFF6F2] border border-[#F5B69E]/60 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => speakAudio(q.audioScript!)}
                            className="oasis-on-dark px-4 py-2 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer transition"
                          >
                            <Volume2 className="w-4 h-4" /> Phát âm thanh bài nghe (JLPT)
                          </button>
                          <div role="group" aria-label="Tốc độ đọc âm thanh" className="flex items-center gap-1 bg-white rounded-xl p-1 border border-[#362C68]/15">
                            {[0.75, 1.0, 1.15].map((rate) => (
                              <button
                                key={rate}
                                type="button"
                                aria-pressed={speechRate === rate}
                                onClick={() => setSpeechRate(rate)}
                                className={`px-2 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition ${
                                  speechRate === rate ? "oasis-on-dark bg-[#362C68] text-white" : "text-[#574F7D] hover:text-[#231E46]"
                                }`}
                              >
                                {rate}x
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-pressed={!!showScripts[q.id]}
                          onClick={() => setShowScripts((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#E9E8F8] border border-[#362C68]/15 text-[#231E46] text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                        >
                          {showScripts[q.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {showScripts[q.id] ? "Ẩn Script" : "Xem Script & Dịch"}
                        </button>
                      </div>

                      {(showScripts[q.id] || submitted) && (
                        <div className="p-3 rounded-xl bg-white border border-[#362C68]/10 space-y-1.5 text-xs">
                          <p className="font-bold text-[#231E46]">{q.audioScript}</p>
                          {q.audioTranslation && (
                            <p className="text-[#574F7D] whitespace-pre-line">{q.audioTranslation}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Question Stem */}
                  <h4 className="text-base font-extrabold text-[#231E46] leading-relaxed">{q.question}</h4>

                  {/* 4 Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const picked = userChoice === optIdx;
                      let style = "bg-[#F7F8FE] hover:bg-[#E9E8F8] border-[#362C68]/15 text-[#231E46]";
                      if (submitted) {
                        if (optIdx === q.correctIndex) {
                          style = "bg-emerald-50 border-emerald-500 text-emerald-900 font-extrabold";
                        } else if (picked && optIdx !== q.correctIndex) {
                          style = "bg-rose-50 border-rose-400 text-rose-800 line-through";
                        } else {
                          style = "bg-white border-[#362C68]/10 text-[#574F7D] opacity-75";
                        }
                      } else if (picked) {
                        style = "oasis-on-dark bg-[#362C68] border-[#362C68] text-white font-extrabold shadow-sm";
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          aria-pressed={picked}
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`p-3.5 rounded-2xl border text-left text-sm font-semibold transition flex items-center gap-3 cursor-pointer disabled:cursor-default ${style}`}
                        >
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                              picked && !submitted
                                ? "bg-white/20 text-white"
                                : "bg-white/80 text-[#362C68] border border-[#362C68]/15"
                            }`}
                          >
                            {optIdx + 1}
                          </span>
                          <span className="min-w-0 break-words">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation after submit */}
                  {submitted && (
                    <div className="p-3.5 rounded-2xl bg-[#E9E8F8]/65 border border-[#362C68]/15 text-xs text-[#231E46] leading-relaxed">
                      <strong className="text-[#362C68]">Giải thích chi tiết:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}

          {/* BOTTOM SUBMIT ACTION BAR (Right below the final question) */}
          <div className="bg-white/95 border border-[#362C68]/15 rounded-3xl p-5 md:p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <div className="text-sm font-black text-[#231E46]">
                {submitted
                  ? `Đã hoàn thành bài thi • Điểm số: ${currentScore} / ${activeQuestions.length} câu đúng`
                  : `Bạn đã trả lời ${Object.keys(answers).length} / ${activeQuestions.length} câu hỏi`}
              </div>
              <p className="text-xs text-[#574F7D] mt-0.5">
                {submitted
                  ? "Xem lại giải thích chi tiết từng câu ở phía trên hoặc chọn đề mới."
                  : Object.keys(answers).length < activeQuestions.length
                    ? `Còn ${activeQuestions.length - Object.keys(answers).length} câu chưa chọn — bạn vẫn có thể nộp bài bất cứ lúc nào.`
                    : "Đã điền đủ tất cả câu hỏi! Sẵn sàng nộp bài để xem điểm ngay."}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
              {!submitted ? (
                <button
                  type="button"
                  onClick={() => {
                    handleSubmitSession();
                    runnerTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="oasis-on-dark px-7 py-3.5 rounded-2xl bg-[#362C68] hover:bg-[#231E46] text-white text-sm font-black shadow-lg flex items-center gap-2 cursor-pointer transition active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#86EFAC]" />
                  Nộp bài &amp; Chấm điểm
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => startPractice(mode, activeQuestions, activeCustomTitle || undefined)}
                    className="px-5 py-3 rounded-2xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <RotateCcw className="w-4 h-4" /> Làm lại đề này
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("hub")}
                    className="oasis-on-dark px-5 py-3 rounded-2xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition"
                  >
                    Chọn đề khác <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
            </div>

            {/* RIGHT: COMPACT QUESTION NAVIGATOR PANEL (Sticky on Desktop, Top Card on Mobile) */}
            {(() => {
              const answeredCount = Object.keys(answers).length;
              const unansweredList = activeQuestions.filter((q) => answers[q.id] === undefined);
              const flaggedList = activeQuestions.filter((q) => flaggedQuestions[q.id]);
              const pct = activeQuestions.length > 0 ? Math.round((answeredCount / activeQuestions.length) * 100) : 0;

              return (
                <aside
                  aria-label="Bảng chọn nhanh câu hỏi"
                  className="order-first lg:order-none lg:sticky lg:top-44 bg-white/95 border border-[#362C68]/15 rounded-3xl p-4 shadow-sm space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#231E46]">
                      Bảng câu hỏi
                    </h4>
                    <span className="text-xs font-extrabold text-[#362C68]">
                      {answeredCount}/{activeQuestions.length}
                    </span>
                  </div>

                  {/* Mini Progress Bar */}
                  <div className="h-2 w-full rounded-full bg-[#E9E8F8] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#362C68] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Numbered Question Grid */}
                  <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-1.5 max-h-[260px] overflow-y-auto pr-0.5">
                    {activeQuestions.map((q, idx) => {
                      const isAns = answers[q.id] !== undefined;
                      const isFlg = !!flaggedQuestions[q.id];
                      const isCor = submitted && answers[q.id] === q.correctIndex;
                      const isWrg = submitted && answers[q.id] !== q.correctIndex;

                      let tileStyle =
                        "bg-[#F6F7FD] text-[#574F7D] border-[#362C68]/15 hover:border-[#362C68]/45 hover:text-[#231E46]";
                      if (submitted) {
                        tileStyle = isCor
                          ? "oasis-on-dark bg-[#059669] text-white border-[#059669]"
                          : "oasis-on-dark bg-[#DC2626] text-white border-[#DC2626]";
                      } else if (isAns) {
                        tileStyle = "oasis-on-dark bg-[#362C68] text-white border-[#362C68]";
                      }

                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => scrollToQuestion(q.id)}
                          aria-label={`Chuyển tới câu ${idx + 1} (${
                            submitted
                              ? isCor
                                ? "Đúng"
                                : "Sai"
                              : isAns
                              ? "Đã chọn"
                              : "Chưa làm"
                          })`}
                          className={`relative h-9 rounded-xl border text-xs font-black flex items-center justify-center transition cursor-pointer ${tileStyle} ${
                            highlightedQId === q.id ? "ring-2 ring-[#4D88D6] ring-offset-1" : ""
                          }`}
                        >
                          {idx + 1}
                          {!submitted && isFlg && (
                            <span
                              className="w-2 h-2 rounded-full bg-amber-400 border border-white absolute -top-0.5 -right-0.5"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Compact Legend */}
                  <div className="pt-2.5 border-t border-[#362C68]/10 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-[#574F7D]">
                    {submitted ? (
                      <>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#059669]" /> Đúng ({currentScore})
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#DC2626]" /> Sai ({activeQuestions.length - currentScore})
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#362C68]" /> Đã chọn ({answeredCount})
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#F6F7FD] border border-[#362C68]/25" /> Chưa làm ({unansweredList.length})
                        </span>
                        {flaggedList.length > 0 && (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Xem lại ({flaggedList.length})
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  {/* Quick Jump Helpers */}
                  {!submitted && (unansweredList.length > 0 || flaggedList.length > 0) && (
                    <div className="space-y-1.5 pt-1">
                      {unansweredList.length > 0 && (
                        <button
                          type="button"
                          onClick={() => scrollToQuestion(unansweredList[0].id)}
                          className="w-full py-2 px-3 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-xs font-extrabold transition cursor-pointer text-center"
                        >
                          Tới câu chưa làm ({activeQuestions.findIndex((q) => q.id === unansweredList[0].id) + 1}) →
                        </button>
                      )}
                      {flaggedList.length > 0 && (
                        <button
                          type="button"
                          onClick={() => scrollToQuestion(flaggedList[0].id)}
                          className="w-full py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-extrabold transition cursor-pointer text-center"
                        >
                          Xem câu đánh dấu ({flaggedList.length})
                        </button>
                      )}
                    </div>
                  )}
                </aside>
              );
            })()}
          </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

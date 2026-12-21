import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Brain,
  Headphones,
  Keyboard,
  CheckSquare,
  Sparkles,
  Volume2,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Plus,
  Trophy,
  Flame,
  CalendarClock,
  Layers,
  Gauge,
} from "lucide-react";
import { SRSCard, Vocabulary } from "../types";

export type StudyMode = "mixed" | "quiz" | "listen_type" | "meaning_type";
type ResolvedExerciseType = "quiz_jp_to_vi" | "quiz_vi_to_jp" | "listen_type" | "meaning_type";

// Built-in Hepburn / Nihon-shiki Romaji -> Hiragana converter so users without Japanese IME can type smoothly
const ROMAJI_TABLE: [string, string][] = [
  // 3-char yoon / combos
  ["ltsu", "っ"],
  ["xtsu", "っ"],
  ["kya", "きゃ"], ["kyu", "きゅ"], ["kyo", "きょ"],
  ["sha", "しゃ"], ["shu", "しゅ"], ["sho", "しょ"],
  ["sya", "しゃ"], ["syu", "しゅ"], ["syo", "しょ"],
  ["cha", "ちゃ"], ["chu", "ちゅ"], ["cho", "ちょ"],
  ["tya", "ちゃ"], ["tyu", "ちゅ"], ["tyo", "ちょ"],
  ["nya", "にゃ"], ["nyu", "にゅ"], ["nyo", "にょ"],
  ["hya", "ひゃ"], ["hyu", "ひゅ"], ["hyo", "ひょ"],
  ["mya", "みゃ"], ["myu", "みゅ"], ["myo", "みょ"],
  ["rya", "りゃ"], ["ryu", "りゅ"], ["ryo", "りょ"],
  ["gya", "ぎゃ"], ["gyu", "ぎゅ"], ["gyo", "ぎょ"],
  ["ja", "じゃ"], ["ju", "じゅ"], ["jo", "じょ"],
  ["jya", "じゃ"], ["jyu", "じゅ"], ["jyo", "じょ"],
  ["zya", "じゃ"], ["zyu", "じゅ"], ["zyo", "じょ"],
  ["bya", "びゃ"], ["byu", "びゅ"], ["byo", "びょ"],
  ["pya", "ぴゃ"], ["pyu", "ぴゅ"], ["pyo", "ぴょ"],
  ["shi", "し"], ["chi", "ち"], ["tsu", "つ"], ["dzu", "づ"],
  // 2-char standard
  ["ka", "か"], ["ki", "き"], ["ku", "く"], ["ke", "け"], ["ko", "こ"],
  ["sa", "さ"], ["si", "し"], ["su", "す"], ["se", "せ"], ["so", "そ"],
  ["ta", "た"], ["ti", "ち"], ["tu", "つ"], ["te", "て"], ["to", "と"],
  ["na", "な"], ["ni", "に"], ["nu", "ぬ"], ["ne", "ね"], ["no", "の"],
  ["ha", "は"], ["hi", "ひ"], ["fu", "ふ"], ["hu", "ふ"], ["he", "へ"], ["ho", "ほ"],
  ["ma", "ま"], ["mi", "み"], ["mu", "む"], ["me", "め"], ["mo", "も"],
  ["ya", "や"], ["yu", "ゆ"], ["yo", "よ"],
  ["ra", "ら"], ["ri", "り"], ["ru", "る"], ["re", "れ"], ["ro", "ろ"],
  ["wa", "わ"], ["wo", "を"],
  ["ga", "が"], ["gi", "ぎ"], ["gu", "ぐ"], ["ge", "げ"], ["go", "ご"],
  ["za", "ざ"], ["ji", "じ"], ["zi", "じ"], ["zu", "ず"], ["ze", "ぜ"], ["zo", "ぞ"],
  ["da", "だ"], ["di", "ぢ"], ["du", "づ"], ["de", "で"], ["do", "ど"],
  ["ba", "ば"], ["bi", "び"], ["bu", "ぶ"], ["be", "べ"], ["bo", "ぼ"],
  ["pa", "ぱ"], ["pi", "ぴ"], ["pu", "ぷ"], ["pe", "ぺ"], ["po", "ぽ"],
  ["fa", "ふぁ"], ["fi", "ふぃ"], ["fe", "ふぇ"], ["fo", "ふぉ"],
  ["nn", "ん"], ["n'", "ん"],
  // 1-char vowels
  ["a", "あ"], ["i", "い"], ["u", "う"], ["e", "え"], ["o", "お"],
];

export function romajiToHiragana(input: string): string {
  const s = input.toLowerCase().trim();
  let out = "";
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    // Keep existing Japanese chars untouched
    if (!/[a-z'-]/.test(ch)) {
      out += ch;
      i++;
      continue;
    }
    if (ch === "-") {
      out += "ー";
      i++;
      continue;
    }
    // Double consonant (sokuon) e.g. kk, tt, pp, ss, cc (but not nn)
    if (
      i + 1 < s.length &&
      ch === s[i + 1] &&
      /[bcdfghjklmpqrstvwxyz]/.test(ch) &&
      ch !== "n"
    ) {
      out += "っ";
      i++;
      continue;
    }
    // Try longest match (4 -> 1)
    let matched = false;
    for (const [rom, kana] of ROMAJI_TABLE) {
      if (s.startsWith(rom, i)) {
        out += kana;
        i += rom.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    // Standalone 'n' before consonant (not y/vowel) or at end -> ん
    if (ch === "n") {
      const next = s[i + 1];
      if (!next || !/[aiueoy]/.test(next)) {
        out += "ん";
        i++;
        continue;
      }
    }
    out += ch;
    i++;
  }
  return out;
}

function katakanaToHiragana(str: string): string {
  return str.replace(/[\u30A1-\u30F6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function normalizeJapaneseAnswer(raw: string): string {
  const converted = /[a-zA-Z]/.test(raw) ? romajiToHiragana(raw) : raw;
  return katakanaToHiragana(converted)
    .replace(/[\s　~～〜・()（）「」『』\[\]。、.,!?！？]/g, "")
    .trim();
}

function getMemoryBox(card: SRSCard): 1 | 2 | 3 | 4 | 5 {
  if (card.repetition <= 0) return 1;
  if (card.repetition === 1) return 2;
  if (card.repetition === 2) return 3;
  if (card.repetition === 3) return 4;
  return 5;
}

function speakJapaneseWithRate(text: string, rate = 0.92) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ja-JP";
    utter.rate = rate;
    window.speechSynthesis.speak(utter);
  } catch {}
}

interface ComprehensiveVocabStudioProps {
  srsCards: SRSCard[];
  vocabularyList: Vocabulary[];
  selectedLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  onRecordResult: (cardId: string, grade: "Again" | "Hard" | "Good" | "Easy") => void;
  onAddBatchFromLevel: (count: number) => number;
}

const BOX_META = [
  { box: 1 as const, label: "Hộp 1", sub: "Mới / Ôn ngay", color: "bg-[#FFF3EC] border-[#F5B69E] text-[#9A3F22]", bar: "bg-[#E27B58]" },
  { box: 2 as const, label: "Hộp 2", sub: "Nhớ sơ • 1–3 ngày", color: "bg-amber-50 border-amber-300 text-amber-800", bar: "bg-[#D97706]" },
  { box: 3 as const, label: "Hộp 3", sub: "Nhớ khá • 6 ngày", color: "bg-sky-50 border-sky-300 text-sky-800", bar: "bg-sky-500" },
  { box: 4 as const, label: "Hộp 4", sub: "Nhớ chắc • 14+ ngày", color: "bg-[#E9E8F8] border-[#8DB9F0] text-[#362C68]", bar: "bg-[#5B4DC7]" },
  { box: 5 as const, label: "Hộp 5", sub: "Thành thạo • 30+ ngày", color: "bg-emerald-50 border-emerald-300 text-emerald-800", bar: "bg-[#059669]" },
];

export const ComprehensiveVocabStudio: React.FC<ComprehensiveVocabStudioProps> = ({
  srsCards,
  vocabularyList,
  selectedLevel,
  onRecordResult,
  onAddBatchFromLevel,
}) => {
  const [studyMode, setStudyMode] = useState<StudyMode>("mixed");
  const [queueScope, setQueueScope] = useState<"due" | "all">("due");
  const [sessionQueue, setSessionQueue] = useState<string[]>([]);
  const [currentPos, setCurrentPos] = useState<number>(0);

  // Per-question state
  const [typedInput, setTypedInput] = useState<string>("");
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<"idle" | "correct" | "wrong">("idle");
  const [usedHint, setUsedHint] = useState<boolean>(false);
  const [showMeaningHintInListen, setShowMeaningHintInListen] = useState<boolean>(false);
  const [isSpeakingWave, setIsSpeakingWave] = useState<boolean>(false);

  // Session stats
  const [sessionCorrect, setSessionCorrect] = useState<number>(0);
  const [sessionWrong, setSessionWrong] = useState<number>(0);
  const [sessionXp, setSessionXp] = useState<number>(0);
  const [sessionStreak, setSessionStreak] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const cardById = useMemo(() => {
    const m = new Map<string, SRSCard>();
    for (const c of srsCards) m.set(c.id, c);
    return m;
  }, [srsCards]);

  // Lookup rich vocab metadata (example sentence, Hán Việt tags) from MySQL vocabularyList
  const vocabByWord = useMemo(() => {
    const m = new Map<string, Vocabulary>();
    for (const v of vocabularyList) {
      if (!m.has(v.word)) m.set(v.word, v);
    }
    return m;
  }, [vocabularyList]);

  const dueCards = useMemo(() => {
    const now = Date.now();
    return srsCards.filter((c) => new Date(c.nextReviewDate).getTime() <= now);
  }, [srsCards]);

  const boxCounts = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const c of srsCards) {
      counts[getMemoryBox(c)] += 1;
    }
    return counts;
  }, [srsCards]);

  // Build / refresh session queue when scope changes or when queue is empty and new cards arrive
  const startNewSession = useCallback(
    (scope: "due" | "all", customIds?: string[]) => {
      const source = customIds
        ? customIds
        : (scope === "due" ? dueCards : srsCards).map((c) => c.id);
      setSessionQueue(source);
      setCurrentPos(0);
      setTypedInput("");
      setSelectedQuizOption(null);
      setAnswerState("idle");
      setUsedHint(false);
      setShowMeaningHintInListen(false);
      setSessionCorrect(0);
      setSessionWrong(0);
      setSessionXp(0);
      setSessionStreak(0);
    },
    [dueCards, srsCards]
  );

  // Initialize queue once when component mounts or when scope switches
  useEffect(() => {
    const ids = (queueScope === "due" ? dueCards : srsCards).map((c) => c.id);
    setSessionQueue(ids);
    setCurrentPos(0);
    setTypedInput("");
    setSelectedQuizOption(null);
    setAnswerState("idle");
    setUsedHint(false);
    setShowMeaningHintInListen(false);
  }, [queueScope]);

  // If user adds a batch while queue is finished/empty, auto-start with due cards
  const prevSrsCountRef = useRef(srsCards.length);
  useEffect(() => {
    if (srsCards.length > prevSrsCountRef.current) {
      const addedCards = srsCards.slice(prevSrsCountRef.current);
      setSessionQueue((prev) => {
        if (prev.length === 0 || currentPos >= prev.length) {
          setCurrentPos(0);
          return addedCards.map((c) => c.id);
        }
        return [...prev, ...addedCards.map((c) => c.id)];
      });
    }
    prevSrsCountRef.current = srsCards.length;
  }, [srsCards, currentPos]);

  const currentCardId = sessionQueue[currentPos];
  const currentCard = currentCardId ? cardById.get(currentCardId) || null : null;
  const currentRichVocab = currentCard ? vocabByWord.get(currentCard.front) || null : null;

  const lockedExerciseRef = useRef<{ key: string; exercise: ResolvedExerciseType }>({
    key: "",
    exercise: "quiz_jp_to_vi",
  });

  // Determine exact exercise type for the current card — locked per (cardId, pos, studyMode)
  // so updating SM-2 repetition immediately after answering NEVER swaps the exercise UI mid-card!
  const activeExercise: ResolvedExerciseType = useMemo(() => {
    if (!currentCard) return "quiz_jp_to_vi";
    const lockKey = `${currentCard.id}|${currentPos}|${studyMode}`;
    if (lockedExerciseRef.current.key === lockKey) {
      return lockedExerciseRef.current.exercise;
    }

    let resolved: ResolvedExerciseType;
    if (studyMode === "quiz") {
      resolved = currentPos % 2 === 0 ? "quiz_jp_to_vi" : "quiz_vi_to_jp";
    } else if (studyMode === "listen_type") {
      resolved = "listen_type";
    } else if (studyMode === "meaning_type") {
      resolved = "meaning_type";
    } else {
      // Smart Mixed Cycle: rotates across all 3 skills (Quiz -> Listen & Type -> Meaning & Type)
      // Weighted by SM-2 repetition so new words start gentler and higher boxes require full recall
      const cycle: ResolvedExerciseType[] =
        currentCard.repetition <= 0
          ? ["quiz_jp_to_vi", "listen_type", "quiz_vi_to_jp", "meaning_type"]
          : currentCard.repetition === 1
            ? ["listen_type", "meaning_type", "quiz_vi_to_jp", "listen_type"]
            : ["meaning_type", "listen_type", "meaning_type", "quiz_vi_to_jp"];
      resolved = cycle[currentPos % cycle.length];
    }

    lockedExerciseRef.current = { key: lockKey, exercise: resolved };
    return resolved;
  }, [currentCard, studyMode, currentPos]);

  // Build 4-option Quiz choices from MySQL vocabularyList (same JLPT level preferred)
  const quizOptions = useMemo(() => {
    if (!currentCard) return [];
    const isJpToVi = activeExercise === "quiz_jp_to_vi";
    const correctLabel = isJpToVi
      ? currentCard.back
      : currentCard.reading && currentCard.reading !== currentCard.front
        ? `${currentCard.front} (${currentCard.reading})`
        : currentCard.front;

    // Deterministic pseudo-random distractors per (card.id + pos)
    let seed = 0;
    const seedStr = `${currentCard.id}_${currentPos}_${activeExercise}`;
    for (let i = 0; i < seedStr.length; i++) {
      seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
    }
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    const sameLevelPool = vocabularyList.filter(
      (v) =>
        v.jlpt_level === currentCard.level &&
        v.word !== currentCard.front &&
        v.meaning_vi &&
        v.meaning_vi.toLowerCase() !== currentCard.back.toLowerCase()
    );
    const pool = sameLevelPool.length >= 10 ? sameLevelPool : vocabularyList.filter((v) => v.word !== currentCard.front);

    const distractors: string[] = [];
    const usedLabels = new Set<string>([correctLabel.toLowerCase()]);
    let tries = 0;
    while (distractors.length < 3 && tries < 80 && pool.length > 0) {
      tries++;
      const pick = pool[Math.floor(nextRand() * pool.length)];
      const label = isJpToVi
        ? pick.meaning_vi
        : pick.hiragana && pick.hiragana !== pick.word
          ? `${pick.word} (${pick.hiragana})`
          : pick.word;
      if (!label || usedLabels.has(label.toLowerCase())) continue;
      usedLabels.add(label.toLowerCase());
      distractors.push(label);
    }

    const all = [
      { label: correctLabel, isCorrect: true },
      ...distractors.map((d) => ({ label: d, isCorrect: false })),
    ];
    // Shuffle
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all;
  }, [currentCard, currentPos, activeExercise, vocabularyList]);

  const playCurrentAudio = useCallback(
    (rate = 0.92) => {
      if (!currentCard) return;
      const textToSpeak = currentCard.reading || currentCard.front;
      setIsSpeakingWave(true);
      speakJapaneseWithRate(textToSpeak, rate);
      window.setTimeout(() => setIsSpeakingWave(false), 1100);
    },
    [currentCard]
  );

  // Auto-play audio on Listen & Type questions + focus text input on typing modes
  useEffect(() => {
    if (!currentCard || answerState !== "idle") return;
    if (activeExercise === "listen_type") {
      const t = window.setTimeout(() => playCurrentAudio(0.9), 220);
      return () => window.clearTimeout(t);
    }
  }, [currentCard, activeExercise, answerState, playCurrentAudio]);

  useEffect(() => {
    if (
      currentCard &&
      answerState === "idle" &&
      (activeExercise === "listen_type" || activeExercise === "meaning_type")
    ) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [currentCard, activeExercise, answerState, currentPos]);

  const finalizeAnswer = useCallback(
    (isCorrect: boolean) => {
      if (!currentCard || answerState !== "idle") return;
      setAnswerState(isCorrect ? "correct" : "wrong");

      if (isCorrect) {
        const grade: "Good" | "Easy" = usedHint ? "Good" : "Easy";
        onRecordResult(currentCard.id, grade);
        setSessionCorrect((c) => c + 1);
        setSessionStreak((s) => s + 1);
        setSessionXp((x) => x + (usedHint ? 10 : 15));
        playCurrentAudio(0.95);
      } else {
        onRecordResult(currentCard.id, "Again");
        setSessionWrong((w) => w + 1);
        setSessionStreak(0);
        // Re-queue missed card at the end of this session so learner must master it!
        setSessionQueue((prev) => [...prev, currentCard.id]);
        playCurrentAudio(0.85);
      }
    },
    [currentCard, answerState, usedHint, onRecordResult, playCurrentAudio]
  );

  const handleSelectQuiz = useCallback(
    (idx: number) => {
      if (answerState !== "idle" || !quizOptions[idx]) return;
      setSelectedQuizOption(idx);
      finalizeAnswer(quizOptions[idx].isCorrect);
    },
    [answerState, quizOptions, finalizeAnswer]
  );

  const handleSubmitTyping = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!currentCard) return;
      if (answerState !== "idle") {
        // Advance to next card on Enter after feedback!
        setCurrentPos((p) => p + 1);
        setTypedInput("");
        setSelectedQuizOption(null);
        setAnswerState("idle");
        setUsedHint(false);
        setShowMeaningHintInListen(false);
        return;
      }
      const userNorm = normalizeJapaneseAnswer(typedInput);
      if (!userNorm) return;

      const validTargets = new Set<string>();
      if (currentCard.front) validTargets.add(normalizeJapaneseAnswer(currentCard.front));
      if (currentCard.reading) {
        // Support readings separated by / or ,
        for (const part of currentCard.reading.split(/[\/,、]/)) {
          const n = normalizeJapaneseAnswer(part);
          if (n) validTargets.add(n);
        }
      }
      finalizeAnswer(validTargets.has(userNorm));
    },
    [currentCard, answerState, typedInput, finalizeAnswer]
  );

  const handleNextCard = useCallback(() => {
    setCurrentPos((p) => p + 1);
    setTypedInput("");
    setSelectedQuizOption(null);
    setAnswerState("idle");
    setUsedHint(false);
    setShowMeaningHintInListen(false);
  }, []);

  // Keyboard shortcuts: 1-4 for Quiz, Enter for Next after answer, R to replay audio (when not typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if (e.key === "Enter" && answerState !== "idle") {
        e.preventDefault();
        handleNextCard();
        return;
      }

      if (inInput) return;

      if (
        answerState === "idle" &&
        (activeExercise === "quiz_jp_to_vi" || activeExercise === "quiz_vi_to_jp")
      ) {
        if (e.key === "1" || e.key === "2" || e.key === "3" || e.key === "4") {
          e.preventDefault();
          handleSelectQuiz(parseInt(e.key, 10) - 1);
        }
      } else if ((e.key === "r" || e.key === "R") && currentCard) {
        e.preventDefault();
        playCurrentAudio(0.9);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answerState, activeExercise, handleNextCard, handleSelectQuiz, currentCard, playCurrentAudio]);

  const liveKanaPreview = useMemo(() => {
    if (!typedInput.trim() || !/[a-zA-Z]/.test(typedInput)) return "";
    return romajiToHiragana(typedInput);
  }, [typedInput]);

  const hanVietHint = useMemo(() => {
    const tags = currentRichVocab?.tags || [];
    const hv = tags.find((t) => typeof t === "string" && t.startsWith("HV:"));
    return hv ? hv.slice(3) : "";
  }, [currentRichVocab]);

  const isSessionFinished = sessionQueue.length > 0 && currentPos >= sessionQueue.length;
  const totalAnswered = sessionCorrect + sessionWrong;
  const accuracyPct = totalAnswered > 0 ? Math.round((sessionCorrect / totalAnswered) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* Top Hero Header */}
      <div className="rounded-[1.75rem] bg-white/92 border border-[#362C68]/14 p-6 shadow-[0_14px_34px_-16px_rgba(54,44,104,0.22)] space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9E8F8] text-[#362C68] text-xs font-extrabold">
              <Brain className="w-4 h-4" />
              Active Recall Đa Giác Quan • Chu Kỳ Nhớ SM-2
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-[#231E46] tracking-tight">
              Ôn Từ Vựng Toàn Diện (Nghe • Gõ • Trắc Nghiệm)
            </h3>
            <p className="text-xs sm:text-sm text-[#574F7D] max-w-2xl">
              Khác hoàn toàn với Flashcard lật thẻ: ép não truy xuất chủ động qua{" "}
              <strong className="text-[#231E46]">Trắc nghiệm 4 đáp án</strong>,{" "}
              <strong className="text-[#231E46]">Nghe phát âm gõ lại</strong> và{" "}
              <strong className="text-[#231E46]">Nhìn nghĩa gõ chữ Nhật</strong> (hỗ trợ gõ Romaji tự đổi Hiragana).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const added = onAddBatchFromLevel(10);
                if (added > 0 && queueScope === "due") {
                  // Auto-appended via effect
                }
              }}
              className="oasis-on-dark px-4 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
            >
              <Plus className="w-4 h-4 text-[#F5B69E]" />
              Nạp +10 từ {selectedLevel} vào chu kỳ
            </button>

            <div role="group" aria-label="Phạm vi ôn tập" className="flex bg-[#E9E8F8] p-1 rounded-xl">
              <button
                type="button"
                aria-pressed={queueScope === "due"}
                onClick={() => setQueueScope("due")}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                  queueScope === "due"
                    ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                    : "text-[#574F7D] hover:text-[#231E46]"
                }`}
              >
                Đến hạn ({dueCards.length})
              </button>
              <button
                type="button"
                aria-pressed={queueScope === "all"}
                onClick={() => setQueueScope("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                  queueScope === "all"
                    ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                    : "text-[#574F7D] hover:text-[#231E46]"
                }`}
              >
                Tất cả hộp ({srsCards.length})
              </button>
            </div>
          </div>
        </div>

        {/* 5 Memory Boxes (Thời điểm vàng SM-2) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {BOX_META.map((b) => {
            const count = boxCounts[b.box] || 0;
            const pct = srsCards.length > 0 ? Math.round((count / srsCards.length) * 100) : 0;
            return (
              <div
                key={b.box}
                className={`rounded-2xl border px-3.5 py-2.5 flex flex-col justify-between ${b.color} ${
                  b.box === 5 ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black">{b.label}</span>
                  <span className="text-base font-black tabular-nums">{count}</span>
                </div>
                <div className="text-[11px] font-bold opacity-95 mt-0.5">{b.sub}</div>
                <div className="h-1.5 w-full rounded-full bg-[#362C68]/12 mt-2 overflow-hidden">
                  <div className={`h-full rounded-full ${b.bar}`} style={{ width: `${Math.max(pct, count > 0 ? 8 : 0)}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* 4 Practice Mode Selector Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#362C68]/10">
          <span className="text-xs font-extrabold text-[#574F7D] mr-1">Chế độ luyện:</span>
          {(
            [
              { id: "mixed", label: "Chu trình Hỗn hợp (3 kỹ năng)", icon: Sparkles },
              { id: "quiz", label: "Trắc nghiệm chu kỳ", icon: CheckSquare },
              { id: "listen_type", label: "Nghe từ & Gõ lại", icon: Headphones },
              { id: "meaning_type", label: "Nhìn nghĩa & Gõ chữ", icon: Keyboard },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            const active = studyMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStudyMode(m.id);
                  setAnswerState("idle");
                  setTypedInput("");
                  setSelectedQuizOption(null);
                  setUsedHint(false);
                  setShowMeaningHintInListen(false);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                  active
                    ? "oasis-on-dark bg-[#362C68] text-white shadow-sm"
                    : "bg-[#F4F5FC] hover:bg-[#E9E8F8] text-[#362C68] border border-[#362C68]/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Active Exercise Arena */}
      {isSessionFinished ? (
        <div className="max-w-2xl mx-auto rounded-[2rem] bg-white/95 border-2 border-emerald-200 p-6 sm:p-10 text-center space-y-6 shadow-[0_18px_40px_-16px_rgba(16,185,129,0.25)]">
          <div className="oasis-on-dark w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white mx-auto flex items-center justify-center shadow-lg">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h4 className="text-2xl sm:text-3xl font-black text-[#231E46]">
              Hoàn thành phiên luyện tập toàn diện!
            </h4>
            <p className="text-sm text-[#574F7D]">
              Thuật toán SM-2 đã cập nhật lịch ôn chu kỳ mới cho toàn bộ từ bạn vừa luyện.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-md mx-auto">
            <div className="p-2.5 sm:p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="text-[11px] font-bold text-emerald-700">Chính xác</div>
              <div className="text-lg sm:text-2xl font-black text-emerald-700 tabular-nums">{accuracyPct}%</div>
            </div>
            <div className="p-2.5 sm:p-3.5 rounded-2xl bg-[#E9E8F8] border border-[#8DB9F0]/50">
              <div className="text-[11px] font-bold text-[#362C68]">Trả lời đúng</div>
              <div className="text-lg sm:text-2xl font-black text-[#231E46] tabular-nums">{sessionCorrect}</div>
            </div>
            <div className="p-2.5 sm:p-3.5 rounded-2xl bg-[#FFF3EC] border border-[#F5B69E]/70">
              <div className="text-[11px] font-bold text-[#9A3F22]">Kinh nghiệm</div>
              <div className="text-lg sm:text-2xl font-black text-[#9A3F22] tabular-nums">+{sessionXp} XP</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onAddBatchFromLevel(10)}
              className="oasis-on-dark px-5 py-3 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-sm font-extrabold flex items-center gap-2 shadow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
            >
              <Plus className="w-4 h-4 text-[#F5B69E]" />
              Nạp thêm 10 từ {selectedLevel} luyện tiếp
            </button>
            <button
              type="button"
              onClick={() => {
                setQueueScope("all");
                startNewSession("all");
              }}
              className="px-5 py-3 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-sm font-extrabold flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
            >
              <RotateCcw className="w-4 h-4" />
              Ôn lại toàn bộ hộp ({srsCards.length} từ)
            </button>
          </div>
        </div>
      ) : !currentCard ? (
        <div className="max-w-2xl mx-auto rounded-[2rem] bg-white/95 border border-[#362C68]/15 p-8 sm:p-10 text-center space-y-5 shadow-md">
          <div className="w-16 h-16 rounded-2xl bg-[#E9E8F8] text-[#362C68] mx-auto flex items-center justify-center">
            <CalendarClock className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h4 className="text-2xl font-black text-[#231E46]">Tuyệt vời! Chưa có từ nào đến hạn lúc này</h4>
            <p className="text-sm text-[#574F7D] max-w-md mx-auto">
              Bạn có thể nạp thêm 10 từ mới từ kho <strong>JLPT {selectedLevel}</strong> hoặc chọn{" "}
              <strong>Tất cả hộp ({srsCards.length})</strong> để luyện nghe – gõ – trắc nghiệm ngay.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onAddBatchFromLevel(10)}
              className="oasis-on-dark px-5 py-3 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-sm font-extrabold flex items-center gap-2 shadow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
            >
              <Plus className="w-4 h-4 text-[#F5B69E]" />
              Nạp +10 từ {selectedLevel} học ngay
            </button>
            {srsCards.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQueueScope("all");
                  startNewSession("all");
                }}
                className="px-5 py-3 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-sm font-extrabold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
              >
                Luyện toàn bộ {srsCards.length} từ trong hộp
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Progress Bar & Live Session Metrics */}
          <div className="rounded-2xl bg-white/90 border border-[#362C68]/12 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="oasis-on-dark px-3 py-1 rounded-lg bg-[#362C68] text-white text-xs font-extrabold">
                Câu {currentPos + 1} / {sessionQueue.length}
              </span>
              <span className="text-xs font-bold text-[#574F7D] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#362C68] shrink-0" />
                Hộp nhớ {getMemoryBox(currentCard)} / 5 • Chu kỳ {currentCard.interval} ngày
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold">
              <span className="text-emerald-700">✓ Đúng: {sessionCorrect}</span>
              <span className="text-amber-700">↺ Sai: {sessionWrong}</span>
              {sessionStreak >= 2 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF3EC] text-[#9A3F22] border border-[#F5B69E]">
                  <Flame className="w-3.5 h-3.5" /> Chuỗi {sessionStreak}
                </span>
              )}
            </div>
            <div className="w-full h-2 rounded-full bg-[#E9E8F8] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#362C68] via-[#667EEA] to-[#8DB9F0] transition-all duration-300"
                style={{ width: `${Math.round(((currentPos + (answerState !== "idle" ? 1 : 0)) / sessionQueue.length) * 100)}%` }}
              />
            </div>
          </div>

          {/* Interactive Exercise Card */}
          <div className="flashcard-3d-shell rounded-[2rem]">
            <div className="flashcard-3d-face p-5 sm:p-8 bg-white/96 space-y-6">
              {/* Exercise Type Badge Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 ${
                      activeExercise === "listen_type"
                        ? "bg-sky-50 text-sky-800 border border-sky-200"
                        : activeExercise === "meaning_type"
                          ? "bg-violet-50 text-violet-800 border border-violet-200"
                          : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    }`}
                  >
                    {activeExercise === "listen_type" ? (
                      <>
                        <Headphones className="w-3.5 h-3.5 shrink-0" /> Kỹ năng: Nghe phát âm &amp; Gõ lại từ
                      </>
                    ) : activeExercise === "meaning_type" ? (
                      <>
                        <Keyboard className="w-3.5 h-3.5 shrink-0" /> Kỹ năng: Nhìn nghĩa &amp; Gõ chữ Nhật
                      </>
                    ) : activeExercise === "quiz_jp_to_vi" ? (
                      <>
                        <CheckSquare className="w-3.5 h-3.5 shrink-0" /> Kỹ năng: Trắc nghiệm (Nhật → Việt)
                      </>
                    ) : (
                      <>
                        <CheckSquare className="w-3.5 h-3.5 shrink-0" /> Kỹ năng: Trắc nghiệm (Việt → Nhật)
                      </>
                    )}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#E9E8F8] text-[#362C68] text-xs font-extrabold">
                    JLPT {currentCard.level}
                  </span>
                </div>

                {activeExercise !== "meaning_type" && (
                  <button
                    type="button"
                    onClick={() => playCurrentAudio(0.92)}
                    className="px-3 py-1.5 rounded-xl bg-[#E9E8F8] hover:bg-[#362C68] text-[#362C68] hover:text-[#FFFFFF] text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                    title="Nghe phát âm (Phím R)"
                  >
                    <Volume2 className="w-4 h-4" /> Nghe (R)
                  </button>
                )}
              </div>

              {/* ====== MODE A: TRẮC NGHIỆM CHU KỲ (4 ĐÁP ÁN) ====== */}
              {(activeExercise === "quiz_jp_to_vi" || activeExercise === "quiz_vi_to_jp") && (
                <div className="space-y-6">
                  <div className="text-center py-4 px-4 rounded-2xl bg-[#F6F7FD] border border-[#362C68]/10">
                    <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#574F7D] mb-2">
                      {activeExercise === "quiz_jp_to_vi"
                        ? "Chọn nghĩa tiếng Việt đúng của từ sau"
                        : "Chọn từ tiếng Nhật đúng với nghĩa sau"}
                    </div>
                    {activeExercise === "quiz_jp_to_vi" ? (
                      <>
                        <div className="text-4xl sm:text-6xl font-black text-[#231E46] tracking-tight break-words">
                          {currentCard.front}
                        </div>
                        {currentCard.reading && currentCard.reading !== currentCard.front && (
                          <div className="text-lg font-bold text-[#362C68]/85 mt-2 break-words">{currentCard.reading}</div>
                        )}
                      </>
                    ) : (
                      <div className="text-2xl sm:text-3xl font-black text-[#231E46] py-2 break-words">
                        {currentCard.back}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {quizOptions.map((opt, idx) => {
                      const isPicked = selectedQuizOption === idx;
                      let btnStyle =
                        "bg-white hover:bg-[#F4F5FC] border-[#362C68]/15 text-[#231E46] hover:border-[#362C68]/45";
                      if (answerState !== "idle") {
                        if (opt.isCorrect) {
                          btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-200";
                        } else if (isPicked && !opt.isCorrect) {
                          btnStyle = "bg-rose-50 border-rose-400 text-rose-900";
                        } else {
                          btnStyle = "bg-[#F6F7FD] border-[#362C68]/12 text-[#574F7D] opacity-80";
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answerState !== "idle"}
                          onClick={() => handleSelectQuiz(idx)}
                          className={`p-4 rounded-2xl border-2 text-left transition flex items-center gap-3 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${btnStyle}`}
                        >
                          <span className="w-8 h-8 rounded-xl bg-[#E9E8F8] text-[#362C68] text-xs font-black flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-bold text-sm sm:text-base leading-snug flex-1 break-words">{opt.label}</span>
                          {answerState !== "idle" && opt.isCorrect && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          )}
                          {answerState !== "idle" && isPicked && !opt.isCorrect && (
                            <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ====== MODE B: NGHE TỪ & GÕ LẠI (DICTATION) ====== */}
              {activeExercise === "listen_type" && (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-gradient-to-br from-[#F2F6FF] to-[#F9F6FF] border border-[#8DB9F0]/45 p-5 sm:p-6 text-center space-y-4">
                    <div className="text-xs font-extrabold uppercase tracking-widest text-[#362C68]">
                      Nghe phát âm tiếng Nhật và gõ lại chính xác từ bạn nghe được
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => playCurrentAudio(0.92)}
                        className={`oasis-on-dark px-6 py-3.5 rounded-2xl bg-[#362C68] hover:bg-[#231E46] text-white font-extrabold text-sm flex items-center gap-2.5 shadow-md transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                          isSpeakingWave ? "scale-105 ring-4 ring-[#8DB9F0]/40" : ""
                        }`}
                      >
                        <Volume2 className="w-5 h-5" />
                        Phát âm chuẩn (1.0x)
                      </button>
                      <button
                        type="button"
                        onClick={() => playCurrentAudio(0.68)}
                        className="px-4 py-3.5 rounded-2xl bg-white hover:bg-[#E9E8F8] text-[#362C68] border border-[#362C68]/20 font-extrabold text-sm flex items-center gap-2 shadow-xs transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                      >
                        <Gauge className="w-4 h-4" />
                        Nghe chậm (0.7x)
                      </button>
                    </div>

                    {answerState === "idle" && (
                      <div className="flex items-center justify-center gap-2 pt-1">
                        {!showMeaningHintInListen ? (
                          <button
                            type="button"
                            onClick={() => {
                              setShowMeaningHintInListen(true);
                              setUsedHint(true);
                            }}
                            className="text-xs font-bold text-[#574F7D] hover:text-[#362C68] inline-flex items-center gap-1 cursor-pointer underline decoration-dotted underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 rounded"
                          >
                            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                            Khó nghe quá? Hiện gợi ý nghĩa tiếng Việt
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                            <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            Gợi ý nghĩa: {currentCard.back}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {answerState === "idle" ? (
                    <form onSubmit={handleSubmitTyping} className="space-y-3">
                      <div className="relative">
                        <input
                          ref={inputRef}
                          type="text"
                          aria-label="Nhập từ tiếng Nhật bạn nghe được"
                          value={typedInput}
                          onChange={(e) => setTypedInput(e.target.value)}
                          placeholder="Gõ Hiragana, Kanji hoặc Romaji (vd: taberu → たべる)..."
                          className="w-full rounded-2xl bg-white border-2 border-[#362C68]/20 focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15 px-4 sm:px-5 py-3.5 sm:py-4 text-base sm:text-lg font-bold text-[#231E46] outline-none transition placeholder:text-[#574F7D]/75 placeholder:font-medium"
                        />
                        {liveKanaPreview && (
                          <div className="mt-2 flex items-center gap-2 text-xs font-bold text-[#362C68] bg-[#E9E8F8]/70 px-3.5 py-1.5 rounded-xl w-fit">
                            <span>Chuyển sang Kana:</span>
                            <span className="text-base font-black">{liveKanaPreview}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <button
                          type="submit"
                          disabled={!typedInput.trim()}
                          className="oasis-on-dark flex-1 py-3.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] disabled:opacity-45 text-white font-extrabold text-sm shadow-sm transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                        >
                          Kiểm tra đáp án (Enter)
                        </button>
                        <button
                          type="button"
                          onClick={() => finalizeAnswer(false)}
                          className="px-4 py-3.5 rounded-xl bg-[#F4F5FC] hover:bg-[#E9E8F8] text-[#4E4978] font-bold text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                        >
                          Không nhớ, xem đáp án
                        </button>
                      </div>
                    </form>
                  ) : (
                    typedInput.trim() && (
                      <div className="flex items-center gap-2 text-xs font-bold text-[#574F7D] px-1">
                        <span>Câu trả lời của bạn:</span>
                        <span
                          className={`px-3 py-1 rounded-xl font-black text-sm ${
                            answerState === "correct"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-rose-50 text-rose-800 border border-rose-200 line-through"
                          }`}
                        >
                          {typedInput}
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}

              {/* ====== MODE C: NHÌN NGHĨA & GÕ LẠI CHỮ NHẬT ====== */}
              {activeExercise === "meaning_type" && (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-[#F6F7FD] border border-[#362C68]/12 p-5 sm:p-6 text-center space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-widest text-[#574F7D]">
                      Gõ lại từ tiếng Nhật tương ứng với nghĩa dưới đây
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-[#231E46] leading-snug break-words">
                      {currentCard.back}
                    </div>
                    {answerState === "idle" && (
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        {!usedHint ? (
                          <button
                            type="button"
                            onClick={() => setUsedHint(true)}
                            className="text-xs font-bold text-[#574F7D] hover:text-[#362C68] inline-flex items-center gap-1 cursor-pointer underline decoration-dotted underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 rounded"
                          >
                            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                            Cần gợi ý? (Hiện chữ đầu &amp; số ký tự)
                          </button>
                        ) : (
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                              <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              Bắt đầu bằng “{(currentCard.reading || currentCard.front).slice(0, 1)}…” (
                              {(currentCard.reading || currentCard.front).length} ký tự)
                            </span>
                            {hanVietHint && (
                              <span className="px-3 py-1 rounded-xl bg-[#FFF3EC] border border-[#F5B69E]/70 text-[#8A3B20] text-xs font-bold">
                                Hán Việt: {hanVietHint}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {answerState === "idle" ? (
                    <form onSubmit={handleSubmitTyping} className="space-y-3">
                      <div>
                        <input
                          ref={inputRef}
                          type="text"
                          aria-label="Nhập từ tiếng Nhật tương ứng với nghĩa"
                          value={typedInput}
                          onChange={(e) => setTypedInput(e.target.value)}
                          placeholder="Gõ Kanji, Hiragana hoặc Romaji (tự chuyển Kana)..."
                          className="w-full rounded-2xl bg-white border-2 border-[#362C68]/20 focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15 px-4 sm:px-5 py-3.5 sm:py-4 text-base sm:text-lg font-bold text-[#231E46] outline-none transition placeholder:text-[#574F7D]/75 placeholder:font-medium"
                        />
                        {liveKanaPreview && (
                          <div className="mt-2 flex items-center gap-2 text-xs font-bold text-[#362C68] bg-[#E9E8F8]/70 px-3.5 py-1.5 rounded-xl w-fit">
                            <span>Chuyển sang Kana:</span>
                            <span className="text-base font-black">{liveKanaPreview}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <button
                          type="submit"
                          disabled={!typedInput.trim()}
                          className="oasis-on-dark flex-1 py-3.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] disabled:opacity-45 text-white font-extrabold text-sm shadow-sm transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                        >
                          Kiểm tra đáp án (Enter)
                        </button>
                        <button
                          type="button"
                          onClick={() => finalizeAnswer(false)}
                          className="px-4 py-3.5 rounded-xl bg-[#F4F5FC] hover:bg-[#E9E8F8] text-[#4E4978] font-bold text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                        >
                          Quên rồi, hiện đáp án
                        </button>
                      </div>
                    </form>
                  ) : (
                    typedInput.trim() && (
                      <div className="flex items-center gap-2 text-xs font-bold text-[#574F7D] px-1">
                        <span>Câu trả lời của bạn:</span>
                        <span
                          className={`px-3 py-1 rounded-xl font-black text-sm ${
                            answerState === "correct"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-rose-50 text-rose-800 border border-rose-200 line-through"
                          }`}
                        >
                          {typedInput}
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}

              {/* ====== INSTANT RESULT FEEDBACK + SM-2 SCHEDULE PANEL ====== */}
              {answerState !== "idle" && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-2xl border-2 p-4 sm:p-5 space-y-3 ${
                    answerState === "correct"
                      ? "bg-emerald-50/90 border-emerald-300"
                      : "bg-rose-50/90 border-rose-300"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {answerState === "correct" ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div
                          className={`text-base font-black ${
                            answerState === "correct" ? "text-emerald-800" : "text-rose-800"
                          }`}
                        >
                          {answerState === "correct"
                            ? `Chính xác! +${usedHint ? 10 : 15} XP • Đã đẩy lên chu kỳ nhớ cao hơn`
                            : "Chưa đúng — Đã đưa từ này về cuối phiên để bạn ôn lại ngay!"}
                        </div>
                        <div className="mt-1 flex flex-wrap items-baseline gap-2 text-[#231E46]">
                          <span className="text-2xl font-black break-words">{currentCard.front}</span>
                          {currentCard.reading && currentCard.reading !== currentCard.front && (
                            <span className="text-sm font-bold text-[#362C68]">({currentCard.reading})</span>
                          )}
                          <span className="text-sm font-semibold text-[#574F7D]">— {currentCard.back}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextCard}
                      className="oasis-on-dark shrink-0 px-5 py-3 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-sm font-extrabold flex items-center justify-center gap-1.5 shadow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                    >
                      Từ tiếp theo (Enter)
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {currentRichVocab?.example_sentence && (
                    <div className="pt-2.5 border-t border-[#362C68]/12 text-xs sm:text-sm space-y-0.5">
                      <div className="font-bold text-[#231E46] break-words">{currentRichVocab.example_sentence}</div>
                      {currentRichVocab.example_sentence_vi && (
                        <div className="text-[#574F7D]">→ {currentRichVocab.example_sentence_vi}</div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

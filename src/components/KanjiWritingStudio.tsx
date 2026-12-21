/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  Lightbulb,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Upload,
  Search,
  Trophy,
  AlertTriangle,
  Eye,
  EyeOff,
  BookmarkPlus,
  PenTool,
  HelpCircle,
} from "lucide-react";
import { Kanji } from "../types";

interface KanjiWritingStudioProps {
  kanjis: Kanji[];
  selectedLevel: string;
  selectedKanji: Kanji;
  onSelectKanji: (kanji: Kanji) => void;
  learnedKanjiIds: string[];
  onToggleLearned: (kanji: Kanji, forceLearned?: boolean) => void;
  onAddKanjiToSrs?: (kanji: Kanji) => void;
  onSpeakJapanese: (text: string) => void;
  onOpenImportModal: () => void;
  onAwardXp?: (xp: number, message: string) => void;
}

interface Point2D {
  x: number;
  y: number;
}

interface ParsedStrokeInfo {
  d: string;
  length: number;
  samples: Point2D[];
  start: Point2D;
  end: Point2D;
  dirAngleDeg: number; // angle near start for direction arrow
}

// Module-level cache for official KanjiVG strokes (/data/kanji-strokes.json)
let strokeBankPromise: Promise<Record<string, string[]>> | null = null;
let strokeBankCache: Record<string, string[]> | null = null;
const runtimeExtraCache: Record<string, string[]> = {};

async function loadStrokeBank(): Promise<Record<string, string[]>> {
  if (strokeBankCache) return strokeBankCache;
  if (!strokeBankPromise) {
    strokeBankPromise = fetch("/data/kanji-strokes.json")
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => {
        strokeBankCache = data || {};
        return strokeBankCache!;
      })
      .catch(() => {
        strokeBankCache = {};
        return {};
      });
  }
  return strokeBankPromise;
}

async function fetchSingleKanjiVG(char: string): Promise<string[] | null> {
  if (!char || char.length !== 1) return null;
  if (runtimeExtraCache[char]) return runtimeExtraCache[char];
  try {
    const hex5 = char.codePointAt(0)!.toString(16).toLowerCase().padStart(5, "0");
    const res = await fetch(`https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex5}.svg`);
    if (!res.ok) return null;
    const svg = await res.text();
    const groupMatch = svg.match(/<g[^>]*id="kvg:StrokePaths_[^"]*"[\s\S]*?<\/g>\s*<g[^>]*id="kvg:StrokeNumbers_/);
    const source = groupMatch ? groupMatch[0] : svg;
    const paths = [...source.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
    if (paths.length > 0) {
      runtimeExtraCache[char] = paths;
      return paths;
    }
  } catch {
    // Offline fallback handled gracefully
  }
  return null;
}

function dist(a: Point2D, b: Point2D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function polylineLength(pts: Point2D[]): number {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += dist(pts[i - 1], pts[i]);
  }
  return len;
}

function resamplePolyline(pts: Point2D[], count: number): Point2D[] {
  if (pts.length === 0) return [];
  if (pts.length === 1) return Array.from({ length: count }, () => ({ ...pts[0] }));
  const total = polylineLength(pts);
  if (total < 0.001) return Array.from({ length: count }, () => ({ ...pts[0] }));

  const step = total / (count - 1);
  const out: Point2D[] = [{ ...pts[0] }];
  let accumulated = 0;
  let prev = pts[0];

  for (let i = 1; i < pts.length; i++) {
    let curr = pts[i];
    let segLen = dist(prev, curr);
    while (accumulated + segLen >= step && out.length < count) {
      const ratio = (step - accumulated) / Math.max(segLen, 1e-6);
      const nx = prev.x + ratio * (curr.x - prev.x);
      const ny = prev.y + ratio * (curr.y - prev.y);
      const newPt = { x: nx, y: ny };
      out.push(newPt);
      prev = newPt;
      segLen = dist(prev, curr);
      accumulated = 0;
    }
    accumulated += segLen;
    prev = curr;
  }
  while (out.length < count) {
    out.push({ ...pts[pts.length - 1] });
  }
  return out;
}

function sampleSvgPaths(paths: string[]): ParsedStrokeInfo[] {
  if (typeof document === "undefined" || paths.length === 0) return [];
  const ns = "http://www.w3.org/2000/svg";
  const SAMPLE_N = 24;

  return paths.map((d) => {
    const pathEl = document.createElementNS(ns, "path");
    pathEl.setAttribute("d", d);
    const length = Math.max(1, pathEl.getTotalLength());
    const samples: Point2D[] = [];
    for (let i = 0; i < SAMPLE_N; i++) {
      const p = pathEl.getPointAtLength((length * i) / (SAMPLE_N - 1));
      samples.push({ x: p.x, y: p.y });
    }
    const start = samples[0];
    const end = samples[samples.length - 1];
    // Compute initial direction angle at 25% of stroke length for clean arrow indicator
    const dirPt = pathEl.getPointAtLength(Math.min(length, Math.max(4, length * 0.28)));
    const dirAngleDeg = (Math.atan2(dirPt.y - start.y, dirPt.x - start.x) * 180) / Math.PI;
    return { d, length, samples, start, end, dirAngleDeg };
  });
}

function validateUserStroke(
  rawPoints: Point2D[],
  target: ParsedStrokeInfo,
  strokeNumber: number
): { ok: boolean; reason?: string } {
  const userLen = polylineLength(rawPoints);
  const minRequiredLen = Math.max(3.2, target.length * 0.34);
  if (rawPoints.length < 2 || userLen < minRequiredLen) {
    return {
      ok: false,
      reason: `Nét ${strokeNumber} quá ngắn — hãy kéo dứt khoát dọc theo hướng mũi tên.`,
    };
  }

  const userStart = rawPoints[0];
  const userEnd = rawPoints[rawPoints.length - 1];
  const startDist = dist(userStart, target.start);
  const endDist = dist(userEnd, target.end);

  const reverseStartDist = dist(userStart, target.end);
  const reverseEndDist = dist(userEnd, target.start);

  // Explicit reversed stroke detection (writing backwards!)
  if (
    target.length >= 10 &&
    reverseStartDist < startDist - 5 &&
    reverseStartDist <= 22 &&
    reverseEndDist <= 24
  ) {
    return {
      ok: false,
      reason: `Sai chiều nét ${strokeNumber}! Bạn đang viết ngược — hãy bắt đầu từ chấm số ${strokeNumber}.`,
    };
  }

  // Adaptive tolerance based on stroke length (forgiving for mouse, strict against wrong stroke order)
  const maxStartDist = Math.max(15, Math.min(23, target.length * 0.48 + 7));
  if (startDist > maxStartDist) {
    return {
      ok: false,
      reason: `Sai thứ tự nét! Phải đặt bút bắt đầu tại chấm số ${strokeNumber}.`,
    };
  }

  const maxEndDist = Math.max(17, Math.min(27, target.length * 0.52 + 8));
  if (endDist > maxEndDist) {
    return {
      ok: false,
      reason: `Sai điểm kết thúc nét ${strokeNumber} — hãy kéo sát đến cuối nét mẫu.`,
    };
  }

  // Overall vector direction check for non-loop strokes
  const targetNetDx = target.end.x - target.start.x;
  const targetNetDy = target.end.y - target.start.y;
  const targetNetDist = Math.hypot(targetNetDx, targetNetDy);
  const userNetDx = userEnd.x - userStart.x;
  const userNetDy = userEnd.y - userStart.y;
  const userNetDist = Math.hypot(userNetDx, userNetDy);

  if (targetNetDist >= 10 && userNetDist >= 5) {
    const cosSim = (targetNetDx * userNetDx + targetNetDy * userNetDy) / (targetNetDist * userNetDist);
    if (cosSim < 0.25) {
      return {
        ok: false,
        reason: `Sai hướng nét ${strokeNumber}! Hãy đi theo đúng chiều mũi tên.`,
      };
    }
  }

  // Prevent wildly scribbled or overly long strokes
  if (userLen > Math.max(target.length * 2.1, target.length + 34)) {
    return {
      ok: false,
      reason: `Nét vẽ bị thừa hoặc viết nhiều nét cùng lúc — chỉ vẽ riêng nét ${strokeNumber} nhé.`,
    };
  }

  // Bidirectional mean & max curve adherence (keeps stroke hugging the real KanjiVG shape)
  const userSamples = resamplePolyline(rawPoints, 24);
  let sumUserToTarget = 0;
  let maxDeviation = 0;
  for (const up of userSamples) {
    let minD = Infinity;
    for (const tp of target.samples) {
      const d = dist(up, tp);
      if (d < minD) minD = d;
    }
    sumUserToTarget += minD;
    if (minD > maxDeviation) maxDeviation = minD;
  }
  const meanUserToTarget = sumUserToTarget / userSamples.length;

  let sumTargetToUser = 0;
  for (const tp of target.samples) {
    let minD = Infinity;
    for (const up of userSamples) {
      const d = dist(tp, up);
      if (d < minD) minD = d;
    }
    sumTargetToUser += minD;
  }
  const meanTargetToUser = sumTargetToUser / target.samples.length;

  if (meanUserToTarget > 14 || meanTargetToUser > 14.5 || maxDeviation > 29) {
    return {
      ok: false,
      reason: `Nét ${strokeNumber} bị lệch khỏi dáng chữ — hãy bấm "Gợi ý nét" nếu cần xem hướng đi.`,
    };
  }

  return { ok: true };
}

function extractHanVietAndMeaning(meaningVi: string): { hanViet: string; shortMeaning: string } {
  const clean = (meaningVi || "").trim();
  const parenMatch = clean.match(/^([^(（]+?)\s*[(（](.+)[)）]\s*$/);
  if (parenMatch) {
    return {
      hanViet: parenMatch[1].trim().toUpperCase(),
      shortMeaning: parenMatch[2].trim(),
    };
  }
  const parts = clean.split(/[-–:]/);
  if (parts.length >= 2) {
    return {
      hanViet: parts[0].trim().toUpperCase(),
      shortMeaning: parts.slice(1).join(" - ").trim(),
    };
  }
  return {
    hanViet: clean.toUpperCase(),
    shortMeaning: clean,
  };
}

export const KanjiWritingStudio: React.FC<KanjiWritingStudioProps> = React.memo(({
  kanjis,
  selectedLevel,
  selectedKanji,
  onSelectKanji,
  learnedKanjiIds,
  onToggleLearned,
  onAddKanjiToSrs,
  onSpeakJapanese,
  onOpenImportModal,
  onAwardXp,
}) => {
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "unlearned" | "learned">("all");
  const [visibleChipCount, setVisibleChipCount] = useState(48);

  // Practice mode inside Column 3 ("3. Thực hành ngay"): demo (Viết mẫu) | write (Tập viết) | quiz (Quiz)
  const [practiceMode, setPracticeMode] = useState<"demo" | "write" | "quiz">("write");

  // Official KanjiVG stroke paths for current Kanji
  const [strokePaths, setStrokePaths] = useState<string[]>([]);
  const [loadingStrokes, setLoadingStrokes] = useState(false);

  // Demo animation states ("Viết mẫu")
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [demoStrokeIdx, setDemoStrokeIdx] = useState(-1); // -1 = full finished view
  const [demoStrokeProgress, setDemoStrokeProgress] = useState(1); // 0..1 for current animating stroke
  const [demoSpeed, setDemoSpeed] = useState<0.6 | 1 | 1.6>(1);
  const [showStrokeNumbers, setShowStrokeNumbers] = useState(true);
  const demoRafRef = useRef<number | null>(null);

  // Strict guided writing states ("Tập viết")
  const [completedCount, setCompletedCount] = useState(0);
  const [showGuideOutline, setShowGuideOutline] = useState(true);
  const [activePoints, setActivePoints] = useState<Point2D[]>([]);
  const [errorStrokePoints, setErrorStrokePoints] = useState<Point2D[] | null>(null);
  const [writeFeedback, setWriteFeedback] = useState<{
    type: "idle" | "success" | "error" | "complete";
    text: string;
  }>({ type: "idle", text: "" });
  const [consecutiveMistakes, setConsecutiveMistakes] = useState(0);
  const [hintProgress, setHintProgress] = useState<number | null>(null);
  const [awardedChars, setAwardedChars] = useState<Set<string>>(() => new Set());

  const svgPadRef = useRef<SVGSVGElement | null>(null);
  const isDrawingRef = useRef(false);
  const activePointsRef = useRef<Point2D[]>([]);
  const hintRafRef = useRef<number | null>(null);
  const errorTimerRef = useRef<number | null>(null);

  // Quick Quiz state
  const [quizChoice, setQuizChoice] = useState<string | null>(null);

  const learnedSet = useMemo(() => new Set(learnedKanjiIds), [learnedKanjiIds]);

  // Filter Kanji list for active JLPT level
  const levelKanjis = useMemo(
    () => kanjis.filter((k) => k.jlpt_level === selectedLevel),
    [kanjis, selectedLevel]
  );

  const filteredKanjis = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return levelKanjis.filter((k) => {
      if (statusFilter === "learned" && !learnedSet.has(k.id)) return false;
      if (statusFilter === "unlearned" && learnedSet.has(k.id)) return false;
      if (!q) return true;
      return (
        k.kanji.includes(q) ||
        (k.meaning_vi || "").toLowerCase().includes(q) ||
        (k.meaning_en || "").toLowerCase().includes(q) ||
        (k.radicals || "").toLowerCase().includes(q) ||
        (k.onyomi || []).some((o) => o.toLowerCase().includes(q)) ||
        (k.kunyomi || []).some((o) => o.toLowerCase().includes(q))
      );
    });
  }, [levelKanjis, searchText, statusFilter, learnedSet]);

  // Auto-select first Kanji of level if current selectedKanji is from another level
  useEffect(() => {
    if (levelKanjis.length > 0 && selectedKanji.jlpt_level !== selectedLevel) {
      onSelectKanji(levelKanjis[0]);
    }
  }, [selectedLevel, levelKanjis, selectedKanji.jlpt_level, onSelectKanji]);

  useEffect(() => {
    setVisibleChipCount(48);
  }, [selectedLevel, searchText, statusFilter]);

  // Load official KanjiVG stroke paths for selectedKanji
  useEffect(() => {
    let cancelled = false;
    setLoadingStrokes(true);

    (async () => {
      const bank = await loadStrokeBank();
      let paths = bank[selectedKanji.kanji];
      if (!paths || paths.length === 0) {
        const fetched = await fetchSingleKanjiVG(selectedKanji.kanji);
        if (fetched && fetched.length > 0) {
          paths = fetched;
        }
      }
      if (!cancelled) {
        setStrokePaths(paths && paths.length > 0 ? paths : []);
        setLoadingStrokes(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedKanji.kanji]);

  // Sample exact SVG geometry using native SVGPathElement
  const parsedStrokes = useMemo(() => sampleSvgPaths(strokePaths), [strokePaths]);

  // Reset writing & demo states whenever selectedKanji changes
  const stopDemoAnim = useCallback(() => {
    if (demoRafRef.current !== null) {
      cancelAnimationFrame(demoRafRef.current);
      demoRafRef.current = null;
    }
    setIsPlayingDemo(false);
  }, []);

  const stopHintAnim = useCallback(() => {
    if (hintRafRef.current !== null) {
      cancelAnimationFrame(hintRafRef.current);
      hintRafRef.current = null;
    }
    setHintProgress(null);
  }, []);

  useEffect(() => {
    stopDemoAnim();
    stopHintAnim();
    if (errorTimerRef.current !== null) {
      window.clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
    setCompletedCount(0);
    setActivePoints([]);
    activePointsRef.current = [];
    isDrawingRef.current = false;
    setErrorStrokePoints(null);
    setConsecutiveMistakes(0);
    setWriteFeedback({ type: "idle", text: "" });
    setDemoStrokeIdx(-1);
    setDemoStrokeProgress(1);
    setQuizChoice(null);
  }, [selectedKanji.id, stopDemoAnim, stopHintAnim]);

  useEffect(() => {
    return () => {
      stopDemoAnim();
      stopHintAnim();
      if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current);
    };
  }, [stopDemoAnim, stopHintAnim]);

  // Animate a single hint flash for the current target stroke in Write mode
  const triggerStrokeHint = useCallback(() => {
    if (parsedStrokes.length === 0 || completedCount >= parsedStrokes.length) return;
    stopHintAnim();
    const stroke = parsedStrokes[completedCount];
    const duration = Math.max(420, Math.min(850, stroke.length * 10));
    const startTs = performance.now();

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTs) / duration);
      setHintProgress(p);
      if (p < 1) {
        hintRafRef.current = requestAnimationFrame(tick);
      } else {
        hintRafRef.current = window.setTimeout(() => {
          setHintProgress(null);
          hintRafRef.current = null;
        }, 280) as unknown as number;
      }
    };
    hintRafRef.current = requestAnimationFrame(tick);
  }, [parsedStrokes, completedCount, stopHintAnim]);

  // Full stroke-by-stroke animation engine ("Viết mẫu")
  const playDemoFrom = useCallback(
    (startIdx: number) => {
      if (parsedStrokes.length === 0) return;
      stopDemoAnim();
      setPracticeMode("demo");
      setIsPlayingDemo(true);

      let currentIdx = Math.max(0, Math.min(startIdx, parsedStrokes.length - 1));
      let strokeStartTs = performance.now();
      const pauseBetweenMs = Math.round(160 / demoSpeed);
      let inPause = false;
      let pauseStartTs = 0;

      setDemoStrokeIdx(currentIdx);
      setDemoStrokeProgress(0);

      const tick = (now: number) => {
        const stroke = parsedStrokes[currentIdx];
        if (!stroke) {
          setIsPlayingDemo(false);
          setDemoStrokeIdx(-1);
          setDemoStrokeProgress(1);
          demoRafRef.current = null;
          return;
        }

        if (inPause) {
          if (now - pauseStartTs >= pauseBetweenMs) {
            inPause = false;
            currentIdx += 1;
            if (currentIdx >= parsedStrokes.length) {
              setIsPlayingDemo(false);
              setDemoStrokeIdx(-1);
              setDemoStrokeProgress(1);
              demoRafRef.current = null;
              return;
            }
            strokeStartTs = now;
            setDemoStrokeIdx(currentIdx);
            setDemoStrokeProgress(0);
          }
          demoRafRef.current = requestAnimationFrame(tick);
          return;
        }

        const duration = Math.max(260, Math.min(880, stroke.length * 11)) / demoSpeed;
        const p = Math.min(1, (now - strokeStartTs) / duration);
        setDemoStrokeProgress(p);

        if (p >= 1) {
          inPause = true;
          pauseStartTs = now;
        }
        demoRafRef.current = requestAnimationFrame(tick);
      };

      demoRafRef.current = requestAnimationFrame(tick);
    },
    [parsedStrokes, demoSpeed, stopDemoAnim]
  );

  // Convert PointerEvent client coordinates into SVG 0..109 coordinates
  const getSvgCoords = useCallback((e: React.PointerEvent<SVGSVGElement>): Point2D | null => {
    const svg = svgPadRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * 109,
      y: ((e.clientY - rect.top) / rect.height) * 109,
    };
  }, []);

  const handlePadPointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (practiceMode !== "write") return;
      if (parsedStrokes.length === 0 || completedCount >= parsedStrokes.length) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;

      const pt = getSvgCoords(e);
      if (!pt) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      isDrawingRef.current = true;
      setErrorStrokePoints(null);
      activePointsRef.current = [pt];
      setActivePoints([pt]);
    },
    [practiceMode, parsedStrokes.length, completedCount, getSvgCoords]
  );

  const handlePadPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!isDrawingRef.current) return;
      const pt = getSvgCoords(e);
      if (!pt) return;
      const arr = activePointsRef.current;
      const last = arr[arr.length - 1];
      if (!last || dist(last, pt) >= 1.2) {
        const next = [...arr, pt];
        activePointsRef.current = next;
        setActivePoints(next);
      }
    },
    [getSvgCoords]
  );

  const handlePadPointerUp = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!isDrawingRef.current) return;
      isDrawingRef.current = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      const drawn = activePointsRef.current;
      activePointsRef.current = [];
      setActivePoints([]);

      const target = parsedStrokes[completedCount];
      if (!target) return;

      const strokeNumber = completedCount + 1;
      const verdict = validateUserStroke(drawn, target, strokeNumber);

      if (verdict.ok) {
        const nextDone = completedCount + 1;
        setCompletedCount(nextDone);
        setConsecutiveMistakes(0);
        setErrorStrokePoints(null);

        if (nextDone >= parsedStrokes.length) {
          setWriteFeedback({
            type: "complete",
            text: `Xuất sắc! Đã viết chuẩn ${parsedStrokes.length}/${parsedStrokes.length} nét chữ 「${selectedKanji.kanji}」!`,
          });
          if (!learnedSet.has(selectedKanji.id)) {
            onToggleLearned(selectedKanji, true);
          }
          if (onAwardXp && !awardedChars.has(selectedKanji.kanji)) {
            setAwardedChars((prev) => new Set(prev).add(selectedKanji.kanji));
            onAwardXp(15, `✍️ Hoàn thành viết chuẩn nét chữ 「${selectedKanji.kanji}」 (+15 XP)!`);
          }
        } else {
          setWriteFeedback({
            type: "success",
            text: `Chuẩn nét ${strokeNumber}/${parsedStrokes.length} ✓ Tiếp tục nét ${nextDone + 1}!`,
          });
        }
      } else {
        // REJECT wrong stroke — do NOT allow random/out-of-order writing!
        setErrorStrokePoints(drawn);
        const mistakes = consecutiveMistakes + 1;
        setConsecutiveMistakes(mistakes);
        setWriteFeedback({
          type: "error",
          text: verdict.reason || `Sai nét ${strokeNumber}! Hãy viết đúng thứ tự.`,
        });
        if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current);
        errorTimerRef.current = window.setTimeout(() => {
          setErrorStrokePoints(null);
          errorTimerRef.current = null;
        }, 420);

        // After 2 failed attempts on the same stroke, automatically animate a helpful 1-stroke hint
        if (mistakes >= 2) {
          triggerStrokeHint();
        }
      }
    },
    [
      parsedStrokes,
      completedCount,
      selectedKanji,
      learnedSet,
      onToggleLearned,
      onAwardXp,
      awardedChars,
      consecutiveMistakes,
      triggerStrokeHint,
    ]
  );

  // Build quick 4-option Quiz for the selected Kanji
  const quizOptions = useMemo(() => {
    const correct = extractHanVietAndMeaning(selectedKanji.meaning_vi);
    const correctLabel = `${correct.hanViet} — ${correct.shortMeaning}`;
    const pool = levelKanjis.filter((k) => k.id !== selectedKanji.id);
    // Deterministic seeded shuffle based on kanji codepoint so options stay stable while rendering
    const seed = selectedKanji.kanji.codePointAt(0) || 1;
    const distractors: string[] = [];
    for (let step = 1; step <= pool.length && distractors.length < 3; step++) {
      const pick = pool[(seed * 7 + step * 13) % pool.length];
      const info = extractHanVietAndMeaning(pick.meaning_vi);
      const label = `${info.hanViet} — ${info.shortMeaning}`;
      if (label !== correctLabel && !distractors.includes(label)) {
        distractors.push(label);
      }
    }
    const all = [correctLabel, ...distractors];
    // Deterministic rotation
    const rot = seed % Math.max(1, all.length);
    return {
      correctLabel,
      options: [...all.slice(rot), ...all.slice(0, rot)],
    };
  }, [selectedKanji, levelKanjis]);

  const { hanViet, shortMeaning } = useMemo(
    () => extractHanVietAndMeaning(selectedKanji.meaning_vi),
    [selectedKanji.meaning_vi]
  );

  const isLearned = learnedSet.has(selectedKanji.id);
  const totalStrokes = parsedStrokes.length || selectedKanji.stroke_count;
  const activeTargetStroke =
    practiceMode === "write" && completedCount < parsedStrokes.length
      ? parsedStrokes[completedCount]
      : null;

  const pointsToSvgPolyline = (pts: Point2D[]) =>
    pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  const handleResetWrite = () => {
    stopHintAnim();
    setCompletedCount(0);
    setActivePoints([]);
    activePointsRef.current = [];
    setErrorStrokePoints(null);
    setConsecutiveMistakes(0);
    setWriteFeedback({ type: "idle", text: "" });
  };

  return (
    <div className="space-y-5">
      {/* Top Header & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div>
          <h3 className="text-2xl font-black text-[#231E46] flex items-center gap-2.5">
            <PenTool className="w-6 h-6 text-[#362C68]" />
            Thư Viện & Tập Viết Kanji {selectedLevel} ({levelKanjis.length} chữ)
          </h3>
          <p className="text-xs text-[#574F7D] mt-0.5">
            Viết chuẩn thứ tự từng nét theo chuẩn Nhật Bản (KanjiVG), xem nét mẫu tự động chạy, tra từ ghép & phát âm
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-auto">
            <Search className="w-4 h-4 text-[#5C5682] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Tìm kiếm Kanji, Hán Việt hoặc bộ thủ"
              placeholder="Tìm Kanji, Hán Việt, bộ thủ..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="bg-white border border-[#362C68]/18 rounded-xl pl-9 pr-3.5 py-2 outline-none focus:border-[#362C68] focus-visible:ring-2 focus-visible:ring-[#362C68]/25 text-sm w-full sm:w-64 text-[#231E46] transition"
            />
          </div>

          <div
            role="group"
            aria-label="Lọc trạng thái học Kanji"
            className="inline-flex rounded-xl bg-white border border-[#362C68]/15 p-1 text-xs font-bold"
          >
            {(
              [
                { id: "all", label: "Tất cả" },
                { id: "unlearned", label: "Chưa thuộc" },
                { id: "learned", label: "Đã thuộc" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={statusFilter === f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  statusFilter === f.id
                    ? "oasis-on-dark bg-[#362C68] text-white"
                    : "text-[#574F7D] hover:text-[#231E46]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenImportModal}
            className="oasis-on-dark px-3.5 py-2 bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition"
          >
            <Upload className="w-3.5 h-3.5 text-[#F5B69E]" />
            Nhập Kanji
          </button>
        </div>
      </div>

      {/* Main Unified Studio Card (Matches Reference Screenshot Aesthetic) */}
      <div className="bg-white/95 border border-[#362C68]/12 rounded-[2rem] p-5 md:p-6 shadow-sm space-y-5">
        {/* Top Kanji Chip Strip */}
        <div className="border-b border-[#362C68]/10 pb-4">
          {filteredKanjis.length === 0 ? (
            <p className="text-sm text-[#574F7D] py-2">
              Không tìm thấy chữ Kanji nào khớp bộ lọc hiện tại.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-2 max-h-[124px] overflow-y-auto pr-1">
              {filteredKanjis.slice(0, visibleChipCount).map((k) => {
                const active = selectedKanji.id === k.id;
                const done = learnedSet.has(k.id);
                const chipHv = extractHanVietAndMeaning(k.meaning_vi).hanViet;
                return (
                  <button
                    key={k.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={`Chọn chữ ${k.kanji} (${chipHv})${done ? " - đã thuộc" : ""}`}
                    onClick={() => onSelectKanji(k)}
                    className={`px-3.5 py-2 rounded-xl border text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
                      active
                        ? "oasis-on-dark bg-[#2B225C] border-[#2B225C] text-white shadow-md shadow-[#2B225C]/20"
                        : "bg-white border-[#362C68]/12 text-[#231E46] hover:border-[#362C68]/40 hover:bg-[#F7F8FE]"
                    }`}
                  >
                    <span className="text-lg font-black leading-none">{k.kanji}</span>
                    <span
                      className={`text-[11px] font-extrabold tracking-wide ${
                        active ? "text-white/95" : "text-[#4E4978]"
                      }`}
                    >
                      {chipHv.length > 10 ? chipHv.slice(0, 10) : chipHv}
                    </span>
                    {done && (
                      <span
                        className={`text-xs font-black ${
                          active ? "text-[#86EFAC]" : "text-emerald-600"
                        }`}
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}

              {visibleChipCount < filteredKanjis.length && (
                <button
                  type="button"
                  onClick={() => setVisibleChipCount((c) => c + 60)}
                  className="px-3.5 py-2 rounded-xl border border-dashed border-[#362C68]/30 bg-[#F6F7FC] hover:bg-[#ECECFA] text-[#362C68] text-xs font-extrabold cursor-pointer transition"
                >
                  + Xem thêm ({filteredKanjis.length - visibleChipCount} chữ)
                </button>
              )}
            </div>
          )}
        </div>

        {/* 3-Column Kanji Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* COLUMN 1: 1. Mặt chữ & Nghĩa */}
          <div className="bg-white border border-[#362C68]/12 rounded-[1.5rem] p-5 flex flex-col justify-between shadow-xs space-y-5">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-[#EFEAFE] text-[#4C3B9E] text-xs font-extrabold">
                  1. Mặt chữ &amp; Nghĩa
                </span>
                <span className="px-3 py-1 rounded-full bg-[#F1F3FA] text-[#4E4978] text-xs font-bold">
                  {totalStrokes} nét
                </span>
              </div>

              <div className="flex items-center gap-4">
                {/* Kanji Square Glyph Box */}
                <div className="relative w-24 h-24 shrink-0 rounded-2xl border border-[#362C68]/15 bg-[#FAFBFF] flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-[#362C68]/15 pointer-events-none" />
                  <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#362C68]/15 pointer-events-none" />
                  <span className="relative z-10 text-5xl font-black text-[#231E46] leading-none">
                    {selectedKanji.kanji}
                  </span>
                </div>

                <div className="min-w-0 space-y-1">
                  <h4 className="text-2xl font-black text-[#231E46] tracking-wide truncate">
                    {hanViet}
                  </h4>
                  <p className="text-sm font-semibold text-[#4E4978] leading-snug">
                    {shortMeaning}
                  </p>
                  {selectedKanji.meaning_en && (
                    <p className="text-xs text-[#5C5682]">{selectedKanji.meaning_en}</p>
                  )}
                  <p className="text-xs font-semibold text-[#574F7D] pt-0.5">
                    Bộ thủ:{" "}
                    <span className="font-extrabold text-[#231E46]">
                      {selectedKanji.radicals || "Tự đứng"}
                    </span>
                  </p>
                </div>
              </div>

              {/* ON / KUN Box */}
              <div className="bg-[#F6F7FC] border border-[#362C68]/10 rounded-2xl p-4 space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#574F7D]">
                  ON / KUN
                </p>
                <p className="text-sm font-bold text-[#231E46] leading-relaxed">
                  <span className="text-[#4C3B9E]">On:</span>{" "}
                  {selectedKanji.onyomi && selectedKanji.onyomi.length > 0
                    ? selectedKanji.onyomi.join("・")
                    : "—"}{" "}
                  <span className="text-[#362C68]/30 mx-1">|</span>{" "}
                  <span className="text-emerald-700">Kun:</span>{" "}
                  {selectedKanji.kunyomi && selectedKanji.kunyomi.length > 0
                    ? selectedKanji.kunyomi.join("・")
                    : "—"}
                </p>
              </div>
            </div>

            {/* Bottom Learn & SRS Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#362C68]/10">
              <button
                type="button"
                onClick={() => onToggleLearned(selectedKanji)}
                className={`flex-1 px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  isLearned
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                    : "bg-[#F4F5FC] text-[#362C68] border border-[#362C68]/15 hover:bg-[#E9E8F8]"
                }`}
              >
                {isLearned ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Đã thuộc
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4" /> Đánh dấu thuộc
                  </>
                )}
              </button>

              {onAddKanjiToSrs && (
                <button
                  type="button"
                  onClick={() => onAddKanjiToSrs(selectedKanji)}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-extrabold bg-white hover:bg-[#FFF4EF] text-[#362C68] border border-[#362C68]/15 flex items-center gap-1.5 transition cursor-pointer"
                  title="Đưa chữ Kanji này vào Hộp Nhớ SRS"
                >
                  <BookmarkPlus className="w-4 h-4 text-[#D97757]" /> + SRS
                </button>
              )}
            </div>
          </div>

          {/* COLUMN 2: 2. Từ ghép & Phát âm */}
          <div className="bg-white border border-[#362C68]/12 rounded-[1.5rem] p-5 flex flex-col justify-between shadow-xs space-y-4">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#E6F1FE] text-[#1D5EC4] text-xs font-extrabold">
                  2. Từ ghép &amp; Phát âm
                </span>
                <span className="text-[11px] font-bold text-[#574F7D]">
                  {(selectedKanji.examples || []).length} từ mẫu
                </span>
              </div>

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {selectedKanji.examples && selectedKanji.examples.length > 0 ? (
                  selectedKanji.examples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="bg-[#F9FAFE] hover:bg-[#F2F5FE] border border-[#362C68]/10 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 transition"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="text-base font-extrabold text-[#231E46]">
                            {ex.word}
                          </span>
                          <span className="text-xs font-medium text-[#574F7D]">
                            ({ex.reading})
                          </span>
                        </div>
                        <p className="text-sm text-[#4E4978] mt-0.5">{ex.meaning}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSpeakJapanese(ex.word)}
                        className="w-10 h-10 shrink-0 rounded-full bg-white border border-[#362C68]/15 hover:bg-[#362C68] hover:text-[#FFFFFF] text-[#3D75C4] flex items-center justify-center shadow-xs transition cursor-pointer"
                        title={`Nghe phát âm ${ex.word}`}
                        aria-label={`Nghe phát âm ${ex.word}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="bg-[#F9FAFE] border border-[#362C68]/10 rounded-2xl px-4 py-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-base font-extrabold text-[#231E46]">
                        {selectedKanji.kanji} ({selectedKanji.onyomi[0] || selectedKanji.kunyomi[0] || ""})
                      </p>
                      <p className="text-sm text-[#4E4978] mt-0.5">{shortMeaning}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSpeakJapanese(selectedKanji.kanji)}
                      className="w-10 h-10 shrink-0 rounded-full bg-white border border-[#362C68]/15 hover:bg-[#362C68] hover:text-[#FFFFFF] text-[#3D75C4] flex items-center justify-center shadow-xs transition cursor-pointer"
                      title={`Nghe phát âm ${selectedKanji.kanji}`}
                      aria-label={`Nghe phát âm ${selectedKanji.kanji}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-[#362C68]/10 flex items-center justify-between text-xs text-[#574F7D]">
              <span>Bấm biểu tượng loa để nghe chuẩn giọng Nhật</span>
              <span className="font-bold text-[#362C68]">{selectedKanji.jlpt_level}</span>
            </div>
          </div>

          {/* COLUMN 3: 3. Thực hành ngay (Viết mẫu | Tập viết | Quiz) */}
          <div className="bg-white border border-[#362C68]/12 rounded-[1.5rem] p-5 flex flex-col justify-between shadow-xs space-y-3.5">
            {/* Header with Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-[#FEF2D6] text-[#B4690E] text-xs font-extrabold">
                3. Thực hành ngay
              </span>

              <div
                role="tablist"
                aria-label="Chế độ thực hành Kanji"
                className="inline-flex flex-wrap rounded-xl bg-[#F4F5FC] border border-[#362C68]/12 p-0.5 text-xs font-extrabold"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={practiceMode === "demo"}
                  onClick={() => {
                    setPracticeMode("demo");
                    if (parsedStrokes.length > 0) {
                      playDemoFrom(0);
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                    practiceMode === "demo"
                      ? "oasis-on-dark bg-[#2B225C] text-white shadow-xs"
                      : "text-[#4E4978] hover:text-[#231E46]"
                  }`}
                >
                  <Play className="w-3 h-3" /> Viết mẫu
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={practiceMode === "write"}
                  onClick={() => {
                    stopDemoAnim();
                    setPracticeMode("write");
                  }}
                  className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                    practiceMode === "write"
                      ? "oasis-on-dark bg-[#2B225C] text-white shadow-xs"
                      : "text-[#4E4978] hover:text-[#231E46]"
                  }`}
                >
                  Tập viết
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={practiceMode === "quiz"}
                  onClick={() => {
                    stopDemoAnim();
                    setPracticeMode("quiz");
                  }}
                  className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                    practiceMode === "quiz"
                      ? "oasis-on-dark bg-[#2B225C] text-white shadow-xs"
                      : "text-[#4E4978] hover:text-[#231E46]"
                  }`}
                >
                  Quiz
                </button>
              </div>
            </div>

            {/* MODE A & B: Interactive Stroke Box (Viết mẫu OR Tập viết chuẩn thứ tự) */}
            {practiceMode !== "quiz" ? (
              <div className="flex flex-col items-center space-y-3">
                {/* Stroke Order Progress Pill */}
                <div className="w-full flex items-center justify-between text-xs px-1">
                  {practiceMode === "demo" ? (
                    <span className="font-bold text-[#362C68]">
                      {isPlayingDemo
                        ? `Đang viết mẫu nét ${demoStrokeIdx + 1} / ${parsedStrokes.length}`
                        : demoStrokeIdx >= 0
                          ? `Xem nét ${demoStrokeIdx + 1} / ${parsedStrokes.length}`
                          : `Đủ ${parsedStrokes.length} nét chuẩn Nhật`}
                    </span>
                  ) : (
                    <span className="font-bold text-[#362C68]">
                      {completedCount >= parsedStrokes.length && parsedStrokes.length > 0
                        ? `Hoàn thành ${parsedStrokes.length}/${parsedStrokes.length} nét 🎉`
                        : `Cần viết: Nét ${Math.min(completedCount + 1, Math.max(1, parsedStrokes.length))} / ${parsedStrokes.length}`}
                    </span>
                  )}

                  {practiceMode === "write" ? (
                    <button
                      type="button"
                      onClick={() => setShowGuideOutline((v) => !v)}
                      className="text-[11px] font-bold text-[#574F7D] hover:text-[#231E46] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {showGuideOutline ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {showGuideOutline ? "Khung mờ: Bật" : "Khung mờ: Tắt"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowStrokeNumbers((v) => !v)}
                      className="text-[11px] font-bold text-[#574F7D] hover:text-[#231E46] cursor-pointer"
                    >
                      Số nét: {showStrokeNumbers ? "Bật" : "Tắt"}
                    </button>
                  )}
                </div>

                {/* Genkouyoushi Square Interactive SVG Pad (Responsive for narrow viewports) */}
                <div
                  className={`relative w-full max-w-[240px] aspect-square rounded-2xl border-2 bg-[#FCFDFE] overflow-hidden select-none transition-colors ${
                    writeFeedback.type === "error"
                      ? "border-rose-400 bg-rose-50/30"
                      : writeFeedback.type === "complete"
                        ? "border-emerald-400 bg-emerald-50/20"
                        : "border-[#362C68]/18"
                  }`}
                >
                  {/* Crosshair guidelines */}
                  <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-[#362C68]/18 pointer-events-none" />
                  <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#362C68]/18 pointer-events-none" />

                  {loadingStrokes ? (
                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-[#574F7D]">
                      Đang tải thứ tự nét chuẩn...
                    </div>
                  ) : parsedStrokes.length === 0 ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                      <span className="text-7xl font-black text-[#231E46]/25">{selectedKanji.kanji}</span>
                      <span className="text-[11px] text-[#574F7D] mt-2">
                        Chưa có dữ liệu nét KanjiVG cho chữ này.
                      </span>
                    </div>
                  ) : (
                    <svg
                      ref={svgPadRef}
                      viewBox="0 0 109 109"
                      role="img"
                      aria-label={`Khung tập viết chữ ${selectedKanji.kanji}`}
                      onPointerDown={handlePadPointerDown}
                      onPointerMove={handlePadPointerMove}
                      onPointerUp={handlePadPointerUp}
                      onPointerCancel={handlePadPointerUp}
                      style={{ touchAction: "none" }}
                      className={`w-full h-full relative z-10 ${
                        practiceMode === "write" && completedCount < parsedStrokes.length
                          ? "cursor-crosshair"
                          : "cursor-default"
                      }`}
                    >
                      {/* 1. Faint full Kanji guide outline */}
                      {(practiceMode === "demo" || showGuideOutline) &&
                        parsedStrokes.map((st, idx) => (
                          <path
                            key={`bg-${idx}`}
                            d={st.d}
                            fill="none"
                            stroke="#DDE0EE"
                            strokeWidth="6.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ))}

                      {/* 2A. DEMO MODE ("Viết mẫu") */}
                      {practiceMode === "demo" &&
                        parsedStrokes.map((st, idx) => {
                          const isFinishedAll = demoStrokeIdx === -1;
                          const isCompleted = isFinishedAll || idx < demoStrokeIdx;
                          const isActive = !isFinishedAll && idx === demoStrokeIdx;

                          if (!isCompleted && !isActive) return null;

                          const dashOffset = isActive ? st.length * (1 - demoStrokeProgress) : 0;
                          return (
                            <g key={`demo-${idx}`}>
                              <path
                                d={st.d}
                                fill="none"
                                stroke={isActive ? "#4F46E5" : "#231E46"}
                                strokeWidth={isActive ? "6.8" : "5.8"}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeDasharray={isActive ? st.length : undefined}
                                strokeDashoffset={isActive ? dashOffset : undefined}
                              />
                              {/* Stroke start number badge */}
                              {(showStrokeNumbers || isActive) && (
                                <g>
                                  <circle
                                    cx={st.start.x}
                                    cy={st.start.y}
                                    r={isActive ? 5.2 : 3.6}
                                    fill={isActive ? "#EF4444" : "#362C68"}
                                    opacity={isActive ? 1 : 0.78}
                                  />
                                  <text
                                    x={st.start.x}
                                    y={st.start.y + 0.5}
                                    textAnchor="middle"
                                    dominantBaseline="central"
                                    fill="#FFFFFF"
                                    fontSize={isActive ? "5.2" : "3.8"}
                                    fontWeight="800"
                                  >
                                    {idx + 1}
                                  </text>
                                </g>
                              )}
                            </g>
                          );
                        })}

                      {/* 2B. STRICT WRITE MODE ("Tập viết theo thứ tự nét") */}
                      {practiceMode === "write" && (
                        <>
                          {/* Completed strokes locked cleanly */}
                          {parsedStrokes.slice(0, completedCount).map((st, idx) => (
                            <path
                              key={`done-${idx}`}
                              d={st.d}
                              fill="none"
                              stroke="#231E46"
                              strokeWidth="6.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          ))}

                          {/* Active target stroke guide (dashed path + pulsing start point + direction arrow) */}
                          {activeTargetStroke && (
                            <g className="pointer-events-none">
                              {/* Soft dashed guide for ONLY the next required stroke */}
                              <path
                                d={activeTargetStroke.d}
                                fill="none"
                                stroke="#6366F1"
                                strokeWidth="3.2"
                                strokeDasharray="3.5 3.5"
                                strokeLinecap="round"
                                opacity={showGuideOutline ? 0.55 : 0.25}
                              />

                              {/* Animated 1-stroke Hint when user clicks "Gợi ý nét" or misses 2x */}
                              {hintProgress !== null && (
                                <path
                                  d={activeTargetStroke.d}
                                  fill="none"
                                  stroke="#F59E0B"
                                  strokeWidth="6.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeDasharray={activeTargetStroke.length}
                                  strokeDashoffset={activeTargetStroke.length * (1 - hintProgress)}
                                />
                              )}

                              {/* Direction Arrow near stroke start */}
                              <g
                                transform={`translate(${activeTargetStroke.start.x}, ${activeTargetStroke.start.y}) rotate(${activeTargetStroke.dirAngleDeg})`}
                              >
                                <path
                                  d="M 6,0 L 14,0 M 11,-3 L 15,0 L 11,3"
                                  fill="none"
                                  stroke="#4F46E5"
                                  strokeWidth="2.1"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </g>

                              {/* Numbered Start Target Circle */}
                              <circle
                                cx={activeTargetStroke.start.x}
                                cy={activeTargetStroke.start.y}
                                r="7.2"
                                fill="#4F46E5"
                                opacity="0.2"
                              />
                              <circle
                                cx={activeTargetStroke.start.x}
                                cy={activeTargetStroke.start.y}
                                r="4.8"
                                fill="#4F46E5"
                              />
                              <text
                                x={activeTargetStroke.start.x}
                                y={activeTargetStroke.start.y + 0.4}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fill="#FFFFFF"
                                fontSize="5"
                                fontWeight="900"
                              >
                                {completedCount + 1}
                              </text>
                            </g>
                          )}

                          {/* Error stroke red flash */}
                          {errorStrokePoints && errorStrokePoints.length > 1 && (
                            <polyline
                              points={pointsToSvgPolyline(errorStrokePoints)}
                              fill="none"
                              stroke="#EF4444"
                              strokeWidth="5.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              opacity="0.85"
                            />
                          )}

                          {/* Live user brush stroke */}
                          {activePoints.length > 1 && (
                            <polyline
                              points={pointsToSvgPolyline(activePoints)}
                              fill="none"
                              stroke="#3B82F6"
                              strokeWidth="6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          )}
                        </>
                      )}
                    </svg>
                  )}
                </div>

                {/* Feedback Banner */}
                <div className="min-h-[34px] w-full flex items-center justify-center text-center px-1">
                  {practiceMode === "write" && writeFeedback.text ? (
                    <div
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border ${
                        writeFeedback.type === "error"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : writeFeedback.type === "complete"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-indigo-50 text-[#362C68] border-indigo-200"
                      }`}
                    >
                      {writeFeedback.type === "error" && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                      {writeFeedback.type === "complete" && <Trophy className="w-3.5 h-3.5 shrink-0 text-amber-500" />}
                      {writeFeedback.type === "success" && <Sparkles className="w-3.5 h-3.5 shrink-0 text-indigo-500" />}
                      <span>{writeFeedback.text}</span>
                    </div>
                  ) : practiceMode === "write" ? (
                    <p className="text-[11px] text-[#574F7D]">
                      Đặt bút vào <strong className="text-[#362C68]">chấm số {completedCount + 1}</strong> và kéo theo mũi tên (sai thứ tự sẽ không được tính).
                    </p>
                  ) : (
                    <p className="text-[11px] text-[#574F7D]">
                      Bấm <strong>Viết mẫu</strong> để tự động chạy lần lượt từng nét chuẩn Nhật Bản.
                    </p>
                  )}
                </div>

                {/* Controls Bar below the Square Pad */}
                {practiceMode === "demo" ? (
                  <div className="w-full flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={parsedStrokes.length === 0}
                      onClick={() => {
                        if (isPlayingDemo) {
                          stopDemoAnim();
                        } else {
                          playDemoFrom(0);
                        }
                      }}
                      className="oasis-on-dark px-3.5 py-2 rounded-xl bg-[#2B225C] hover:bg-[#1E1745] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer transition"
                    >
                      {isPlayingDemo ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isPlayingDemo ? "Tạm dừng" : "Chạy viết mẫu"}
                    </button>

                    <button
                      type="button"
                      disabled={parsedStrokes.length === 0}
                      onClick={() => {
                        stopDemoAnim();
                        setDemoStrokeIdx((prev) => {
                          if (prev <= 0) return parsedStrokes.length - 1;
                          return prev - 1;
                        });
                        setDemoStrokeProgress(1);
                      }}
                      className="p-2 rounded-xl bg-[#F4F5FC] hover:bg-[#E7E8F8] disabled:opacity-45 disabled:cursor-not-allowed text-[#362C68] border border-[#362C68]/12 cursor-pointer"
                      title="Nét trước"
                      aria-label="Nét trước"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      disabled={parsedStrokes.length === 0}
                      onClick={() => {
                        stopDemoAnim();
                        setDemoStrokeIdx((prev) => {
                          if (prev === -1 || prev >= parsedStrokes.length - 1) return 0;
                          return prev + 1;
                        });
                        setDemoStrokeProgress(1);
                      }}
                      className="p-2 rounded-xl bg-[#F4F5FC] hover:bg-[#E7E8F8] disabled:opacity-45 disabled:cursor-not-allowed text-[#362C68] border border-[#362C68]/12 cursor-pointer"
                      title="Nét tiếp theo"
                      aria-label="Nét tiếp theo"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setDemoSpeed((s) => (s === 0.6 ? 1 : s === 1 ? 1.6 : 0.6))
                      }
                      className="px-2.5 py-2 rounded-xl bg-white hover:bg-[#F4F5FC] text-[#362C68] border border-[#362C68]/15 text-[11px] font-extrabold cursor-pointer"
                      title="Đổi tốc độ chạy nét"
                      aria-label={`Đổi tốc độ chạy nét, hiện tại ${demoSpeed}x`}
                    >
                      {demoSpeed}x
                    </button>
                  </div>
                ) : (
                  <div className="w-full flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetWrite}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 text-[#4E4978] hover:text-rose-600 border border-[#362C68]/15 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Xóa nét
                    </button>

                    <button
                      type="button"
                      onClick={triggerStrokeHint}
                      disabled={parsedStrokes.length === 0 || completedCount >= parsedStrokes.length}
                      className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 disabled:opacity-40 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Lightbulb className="w-3.5 h-3.5" /> Gợi ý nét
                    </button>

                    <button
                      type="button"
                      onClick={() => playDemoFrom(0)}
                      className="px-3.5 py-2 rounded-xl bg-[#EFEAFE] hover:bg-[#E2D9FD] text-[#362C68] border border-[#362C68]/15 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Xem mẫu
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* MODE C: QUICK KANJI QUIZ */
              <div className="flex flex-col justify-between flex-1 space-y-3.5">
                <div className="bg-[#F6F7FC] border border-[#362C68]/10 rounded-2xl p-4 text-center space-y-1.5">
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#574F7D]">
                    <HelpCircle className="w-3.5 h-3.5 text-[#362C68]" /> Chọn Hán Việt &amp; nghĩa đúng của chữ:
                  </div>
                  <div className="text-5xl font-black text-[#231E46] py-1">{selectedKanji.kanji}</div>
                </div>

                <div className="space-y-2">
                  {quizOptions.options.map((opt) => {
                    const isSelected = quizChoice === opt;
                    const isCorrect = opt === quizOptions.correctLabel;
                    let cls =
                      "bg-white hover:bg-[#F5F6FD] border-[#362C68]/15 text-[#231E46]";
                    if (quizChoice !== null) {
                      if (isCorrect) {
                        cls = "bg-emerald-50 border-emerald-400 text-emerald-800";
                      } else if (isSelected) {
                        cls = "bg-rose-50 border-rose-400 text-rose-700";
                      } else {
                        cls = "bg-white/60 border-[#362C68]/10 text-[#5C5682]";
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={isSelected}
                        disabled={quizChoice !== null}
                        onClick={() => {
                          setQuizChoice(opt);
                          if (opt === quizOptions.correctLabel && onAwardXp) {
                            onAwardXp(5, `✅ Chính xác chữ 「${selectedKanji.kanji}」 (+5 XP)!`);
                          }
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {quizChoice !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      const idx = filteredKanjis.findIndex((k) => k.id === selectedKanji.id);
                      const next = filteredKanjis[(idx + 1) % Math.max(1, filteredKanjis.length)];
                      setQuizChoice(null);
                      if (next) onSelectKanji(next);
                    }}
                    className="oasis-on-dark w-full py-2.5 rounded-xl bg-[#2B225C] hover:bg-[#1E1745] text-white text-xs font-extrabold cursor-pointer transition"
                  >
                    Chữ tiếp theo →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

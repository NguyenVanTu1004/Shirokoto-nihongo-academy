/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Calendar,
  Bell,
  Plus,
  ChevronLeft,
  ChevronRight,
  Check,
  Clock,
  Play,
  Pause,
  Trash2,
  BookOpen,
  FileText,
  Sparkles,
  Search,
  X,
} from "lucide-react";

export type StudySkill = "vocab" | "kanji" | "grammar" | "exam" | "listening";

export interface StudyScheduleEvent {
  id: string;
  date: string; // YYYY-MM-DD
  start: string; // HH:MM
  end: string; // HH:MM
  title: string;
  skill: StudySkill;
  level: string;
  note: string;
  remind: boolean;
  done: boolean;
}

export interface StudyDailyLog {
  id: string;
  date: string; // YYYY-MM-DD
  skill: StudySkill;
  minutes: number;
  desc: string;
}

export interface FreeNotePage {
  id: string;
  title: string;
  body: string;
  updated: string;
}

export interface ExtraKnowledgeItem {
  id: string;
  title: string;
  tag: string;
  source: string;
  body: string;
  date: string;
}

interface StudySpaceHubProps {
  userId: string | null;
  selectedLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  onEarnXp?: (xp: number, reason: string) => void;
  showToast: (msg: string) => void;
  onRequireLogin?: () => void;
}

const START_HOUR = 7; // 7sa
const END_HOUR = 22; // 10ch
const HOUR_PX = 50;

const SKILL_META: Record<
  StudySkill,
  { name: string; blockClass: string; dotClass: string; badgeClass: string }
> = {
  vocab: {
    name: "Từ vựng",
    blockClass: "bg-[#EBF4FF] border-[#4D88D6]/50 border-l-[#3D75C4] text-[#1E2E52]",
    dotClass: "bg-[#4D88D6]",
    badgeClass: "bg-[#EBF4FF] text-[#285699] border-[#4D88D6]/30",
  },
  kanji: {
    name: "Kanji",
    blockClass: "bg-[#FFF6DF] border-[#EAB308]/55 border-l-[#D97706] text-[#45280B]",
    dotClass: "bg-[#D97706]",
    badgeClass: "bg-[#FFF6DF] text-[#92400E] border-[#EAB308]/40",
  },
  grammar: {
    name: "Ngữ pháp",
    blockClass: "bg-[#ECFDF5] border-[#10B981]/50 border-l-[#059669] text-[#064E3B]",
    dotClass: "bg-[#059669]",
    badgeClass: "bg-[#ECFDF5] text-[#065F46] border-[#10B981]/35",
  },
  exam: {
    name: "Luyện đề",
    blockClass: "bg-[#F3E8FF] border-[#8B5CF6]/50 border-l-[#6D28D9] text-[#3B0764]",
    dotClass: "bg-[#7C3AED]",
    badgeClass: "bg-[#F3E8FF] text-[#5B21B6] border-[#8B5CF6]/35",
  },
  listening: {
    name: "Nghe & Kaiwa",
    blockClass: "bg-[#FFF1EB] border-[#F59E84]/55 border-l-[#D96B4B] text-[#5C2414]",
    dotClass: "bg-[#D96B4B]",
    badgeClass: "bg-[#FFF1EB] text-[#9A3412] border-[#F59E84]/40",
  },
};

function toISO(dt: Date): string {
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
}

function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function addDays(iso: string, delta: number): string {
  const dt = parseISO(iso);
  dt.setDate(dt.getDate() + delta);
  return toISO(dt);
}

function getMonday(iso: string): string {
  const dt = parseISO(iso);
  const dow = dt.getDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  dt.setDate(dt.getDate() + diff);
  return toISO(dt);
}

function fmtDDMMYYYY(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function fmtVNFull(iso: string): string {
  const dt = parseISO(iso);
  const dows = ["Chủ Nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  return `${dows[dt.getDay()]}, ${fmtDDMMYYYY(iso)}`;
}

function timeToMins(t: string): number {
  const [h, m] = (t || "08:00").split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function fmtMins(m: number): string {
  if (!m || m <= 0) return "0p";
  if (m < 60) return `${m}p`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}h ${r}p` : `${h}h`;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.07, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.36);
    });
  } catch {
    // Audio playback blocked by browser policy
  }
}

export const StudySpaceHub: React.FC<StudySpaceHubProps> = ({
  userId,
  selectedLevel,
  onEarnXp,
  showToast,
  onRequireLogin,
}) => {
  const todayISO = useMemo(() => toISO(new Date()), []);
  const storageKey = `shirokoto_study_space_${userId || "guest"}`;

  // Main UI Tabs
  const [mainTab, setMainTab] = useState<"calendar" | "daily" | "notes">("calendar");
  const [calView, setCalView] = useState<"day" | "week" | "month">("week");
  const [anchorDate, setAnchorDate] = useState<string>(todayISO);
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);

  // Persisted Domain Data
  const [events, setEvents] = useState<StudyScheduleEvent[]>([]);
  const [logs, setLogs] = useState<StudyDailyLog[]>([]);
  const [notesByDate, setNotesByDate] = useState<Record<string, string>>({});
  const [freePages, setFreePages] = useState<FreeNotePage[]>([
    {
      id: "fp_default",
      title: "Giấy nháp tự do",
      updated: "Hôm nay",
      body: "",
    },
  ]);
  const [extraItems, setExtraItems] = useState<ExtraKnowledgeItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Daily Timer / Manual Entry
  const [logMode, setLogMode] = useState<"timer" | "manual">("timer");
  const [timerPreset, setTimerPreset] = useState<number>(25);
  const [timerSec, setTimerSec] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerSkill, setTimerSkill] = useState<StudySkill>("kanji");
  const [manualSkill, setManualSkill] = useState<StudySkill>("vocab");
  const [manualMins, setManualMins] = useState<number>(30);
  const [manualDesc, setManualDesc] = useState<string>("");

  // Daily Note controlled input & manual save status (NO auto-save)
  const [dailyNoteDraft, setDailyNoteDraft] = useState<string>("");
  const [dayViewNoteDraft, setDayViewNoteDraft] = useState<string>("");
  const [dailySaveState, setDailySaveState] = useState<"idle" | "dirty" | "saving" | "saved" | "local" | "error">("idle");
  const [dailySavedTime, setDailySavedTime] = useState<string>("");
  const [justClickedSave, setJustClickedSave] = useState<boolean>(false);

  // Freeform Note drafts & manual save status (NO auto-save)
  const [freeTitleDraft, setFreeTitleDraft] = useState<string>("Giấy nháp tự do");
  const [freeBodyDraft, setFreeBodyDraft] = useState<string>("");
  const [freeSaveState, setFreeSaveState] = useState<"idle" | "dirty" | "saving" | "saved" | "local" | "error">("idle");
  const [freeSavedTime, setFreeSavedTime] = useState<string>("");
  const [justClickedFreeSave, setJustClickedFreeSave] = useState<boolean>(false);

  // Freeform Notes & Extra Knowledge UI
  const [noteSubTab, setNoteSubTab] = useState<"free" | "extra">("free");
  const [activeFreePageId, setActiveFreePageId] = useState<string>("fp_default");
  const [kbSearch, setKbSearch] = useState<string>("");
  const [kbTagFilter, setKbTagFilter] = useState<string>("Tất cả");
  const [showKbModal, setShowKbModal] = useState<boolean>(false);
  const [kbTitle, setKbTitle] = useState<string>("");
  const [kbTag, setKbTag] = useState<string>("Khẩu ngữ");
  const [kbSource, setKbSource] = useState<string>("");
  const [kbBody, setKbBody] = useState<string>("");

  // Event Add/Edit Modal
  const [showEventModal, setShowEventModal] = useState<boolean>(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [evTitle, setEvTitle] = useState<string>("");
  const [evDate, setEvDate] = useState<string>(todayISO);
  const [evStart, setEvStart] = useState<string>("19:30");
  const [evEnd, setEvEnd] = useState<string>("20:30");
  const [evSkill, setEvSkill] = useState<StudySkill>("kanji");
  const [evNote, setEvNote] = useState<string>("");
  const [evRemind, setEvRemind] = useState<boolean>(true);

  // Reminder Banner State
  const [activeReminder, setActiveReminder] = useState<StudyScheduleEvent | null>(null);
  const firedRemindersRef = useRef<Set<string>>(new Set());

  // 1. Load initial data from MySQL (if logged in) + localStorage fallback
  useEffect(() => {
    let cancelled = false;
    const loadLocal = () => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.events)) setEvents(parsed.events);
          if (Array.isArray(parsed.logs)) setLogs(parsed.logs);
          if (parsed.notesByDate && typeof parsed.notesByDate === "object") {
            setNotesByDate(parsed.notesByDate);
          }
          if (Array.isArray(parsed.freePages) && parsed.freePages.length > 0) {
            setFreePages(parsed.freePages);
            setActiveFreePageId(parsed.freePages[0].id);
          }
          if (Array.isArray(parsed.extraItems)) setExtraItems(parsed.extraItems);
        }
      } catch {
        // Ignore corrupted local cache
      }
    };

    loadLocal();

    if (userId) {
      fetch(`/api/study-space?userId=${encodeURIComponent(userId)}`)
        .then((r) => r.json())
        .then((data) => {
          if (cancelled || !data?.success) return;
          if (Array.isArray(data.events) && data.events.length > 0) {
            setEvents(data.events);
          }
          if (Array.isArray(data.logs) && data.logs.length > 0) {
            setLogs(data.logs);
          }
          if (data.notesByDate && typeof data.notesByDate === "object") {
            setNotesByDate((prev) => ({ ...prev, ...data.notesByDate }));
          }
          if (Array.isArray(data.freePages) && data.freePages.length > 0) {
            setFreePages(data.freePages);
            setActiveFreePageId(data.freePages[0].id);
          }
          if (Array.isArray(data.extraItems) && data.extraItems.length > 0) {
            setExtraItems(data.extraItems);
          }
        })
        .catch(() => {
          // Offline / DB fallback already loaded from localStorage
        })
        .finally(() => {
          if (!cancelled) setIsLoaded(true);
        });
    } else {
      setIsLoaded(true);
    }

    return () => {
      cancelled = true;
    };
  }, [userId, storageKey]);

  // Mirror state to localStorage whenever updated
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ events, logs, notesByDate, freePages, extraItems })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [isLoaded, storageKey, events, logs, notesByDate, freePages, extraItems]);

  // Sync Daily Note textarea when switching date or finishing initial load (without resetting saved badge on manual save)
  useEffect(() => {
    setDailyNoteDraft(notesByDate[selectedDate] || "");
    setDailySaveState("idle");
  }, [selectedDate, isLoaded]);

  useEffect(() => {
    setDayViewNoteDraft(notesByDate[anchorDate] || "");
    setDailySaveState("idle");
  }, [anchorDate, isLoaded]);

  // Timer interval
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          playGentleChime();
          handleCommitLog(selectedDate, timerSkill, timerPreset, "Bấm giờ tập trung");
          return timerPreset * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, selectedDate, timerSkill, timerPreset]);

  // Automatic Reminder Watcher (checks every 30s for upcoming events within 10 mins)
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const nowIso = toISO(now);
      const nowMins = now.getHours() * 60 + now.getMinutes();

      for (const ev of events) {
        if (!ev.remind || ev.done || ev.date !== nowIso) continue;
        const startMins = timeToMins(ev.start);
        const diff = startMins - nowMins;
        const key = `${ev.id}_${ev.date}_${ev.start}`;
        if (diff >= 0 && diff <= 10 && !firedRemindersRef.current.has(key)) {
          firedRemindersRef.current.add(key);
          setActiveReminder(ev);
          playGentleChime();
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Nhắc lịch học ShiroKoto", {
              body: `${ev.start} • ${ev.title}`,
            });
          }
          break;
        }
      }
    };

    checkReminders();
    const interval = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(interval);
  }, [events]);

  // ============================================================
  // BACKEND PERSISTENCE HELPERS
  // ============================================================
  const syncEventToApi = (ev: StudyScheduleEvent) => {
    if (!userId) return;
    fetch("/api/study-space/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...ev }),
    }).catch(() => {});
  };

  const deleteEventFromApi = (id: string) => {
    if (!userId) return;
    fetch(`/api/study-space/events/${encodeURIComponent(id)}?userId=${encodeURIComponent(userId)}`, {
      method: "DELETE",
    }).catch(() => {});
  };

  const handleCommitLog = (date: string, skill: StudySkill, minutes: number, desc: string) => {
    const cleanMins = Math.max(5, Math.min(480, Math.round(minutes)));
    const newLog: StudyDailyLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date,
      skill,
      minutes: cleanMins,
      desc: desc.trim() || `Tự học ${SKILL_META[skill].name}`,
    };
    setLogs((prev) => [newLog, ...prev]);
    if (userId) {
      fetch("/api/study-space/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...newLog }),
      }).catch(() => {});
    }
    onEarnXp?.(15, `Ghi nhận ${cleanMins} phút tự học`);
    showToast(`✓ Đã ghi nhận +${cleanMins} phút vào ngày ${fmtDDMMYYYY(date)}!`);
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter((l) => l.id !== id));
    if (userId) {
      fetch(`/api/study-space/logs/${encodeURIComponent(id)}?userId=${encodeURIComponent(userId)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  };

  const persistStateSnapshot = (
    overrides?: Partial<{
      events: StudyScheduleEvent[];
      logs: StudyDailyLog[];
      notesByDate: Record<string, string>;
      freePages: FreeNotePage[];
      extraItems: ExtraKnowledgeItem[];
    }>
  ) => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          events: overrides?.events ?? events,
          logs: overrides?.logs ?? logs,
          notesByDate: overrides?.notesByDate ?? notesByDate,
          freePages: overrides?.freePages ?? freePages,
          extraItems: overrides?.extraItems ?? extraItems,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const nowTimeShort = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  const saveDailyNoteForDate = async (date: string, content: string) => {
    const nextNotes = { ...notesByDate, [date]: content };
    setNotesByDate(nextNotes);
    persistStateSnapshot({ notesByDate: nextNotes });

    if (!userId) {
      setDailySaveState("local");
      setDailySavedTime(nowTimeShort());
      setJustClickedSave(true);
      window.setTimeout(() => setJustClickedSave(false), 1800);
      showToast(`✓ Đã lưu ghi chép ngày ${fmtDDMMYYYY(date)} trên trình duyệt!`);
      return;
    }

    setDailySaveState("saving");
    try {
      const res = await fetch("/api/study-space/daily-note", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, date, content }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      setDailySaveState("saved");
      setDailySavedTime(nowTimeShort());
      setJustClickedSave(true);
      window.setTimeout(() => setJustClickedSave(false), 1800);
      showToast(`✓ Đã lưu ghi chép ngày ${fmtDDMMYYYY(date)}!`);
    } catch (err) {
      console.error("[StudySpaceHub] Failed to sync daily note:", err);
      setDailySaveState("error");
      showToast("Đã lưu tạm trên máy, sẽ đồng bộ lại khi kết nối ổn định.");
    }
  };

  const handleDailyNoteTyping = (val: string, isDayView = false) => {
    if (isDayView) setDayViewNoteDraft(val);
    else setDailyNoteDraft(val);
    setDailySaveState("dirty");
  };

  const syncPersonalNoteToApi = (payload: {
    id: string;
    kind: "free" | "extra";
    title: string;
    tag?: string;
    source?: string;
    body: string;
  }) => {
    if (!userId) return;
    fetch("/api/study-space/personal-notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...payload }),
    }).catch(() => {});
  };

  const deletePersonalNoteFromApi = (id: string) => {
    if (!userId) return;
    fetch(
      `/api/study-space/personal-notes/${encodeURIComponent(id)}?userId=${encodeURIComponent(userId)}`,
      { method: "DELETE" }
    ).catch(() => {});
  };

  // ============================================================
  // EVENT MODAL HANDLERS
  // ============================================================
  const openCreateEvent = (defaultDate?: string, defaultStart?: string) => {
    setEditingEventId(null);
    setEvTitle("");
    setEvDate(defaultDate || anchorDate);
    const startVal = defaultStart || "19:30";
    const endHour = Math.min(22, Number(startVal.slice(0, 2)) + 1);
    setEvStart(startVal);
    setEvEnd(`${String(endHour).padStart(2, "0")}:${startVal.slice(3) || "00"}`);
    setEvSkill("kanji");
    setEvNote("");
    setEvRemind(true);
    setShowEventModal(true);
  };

  const openEditEvent = (ev: StudyScheduleEvent) => {
    setEditingEventId(ev.id);
    setEvTitle(ev.title);
    setEvDate(ev.date);
    setEvStart(ev.start);
    setEvEnd(ev.end);
    setEvSkill(ev.skill);
    setEvNote(ev.note);
    setEvRemind(ev.remind);
    setShowEventModal(true);
  };

  const handleSaveEvent = () => {
    if (!evTitle.trim()) {
      showToast("Vui lòng nhập tên buổi học.");
      return;
    }
    if (timeToMins(evEnd) <= timeToMins(evStart)) {
      showToast("Giờ kết thúc phải lớn hơn giờ bắt đầu.");
      return;
    }

    if (editingEventId) {
      const existing = events.find((e) => e.id === editingEventId);
      const updated: StudyScheduleEvent = {
        id: editingEventId,
        date: evDate,
        start: evStart,
        end: evEnd,
        title: evTitle.trim(),
        skill: evSkill,
        level: existing?.level || selectedLevel,
        note: evNote.trim(),
        remind: evRemind,
        done: existing?.done || false,
      };
      setEvents((prev) => prev.map((e) => (e.id === editingEventId ? updated : e)));
      syncEventToApi(updated);
      showToast("✓ Đã cập nhật buổi học!");
    } else {
      const created: StudyScheduleEvent = {
        id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        date: evDate,
        start: evStart,
        end: evEnd,
        title: evTitle.trim(),
        skill: evSkill,
        level: selectedLevel,
        note: evNote.trim(),
        remind: evRemind,
        done: false,
      };
      setEvents((prev) => [...prev, created]);
      syncEventToApi(created);
      showToast("✓ Đã thêm buổi học vào thời khóa biểu!");
    }
    setShowEventModal(false);
  };

  const handleToggleEventDone = (ev: StudyScheduleEvent) => {
    const nextDone = !ev.done;
    const updated = { ...ev, done: nextDone };
    setEvents((prev) => prev.map((x) => (x.id === ev.id ? updated : x)));
    syncEventToApi(updated);
    if (nextDone) {
      const mins = Math.max(15, timeToMins(ev.end) - timeToMins(ev.start));
      handleCommitLog(ev.date, ev.skill, mins, `Hoàn thành lịch: ${ev.title}`);
    } else {
      showToast("Đã chuyển buổi học về chưa hoàn thành.");
    }
    setShowEventModal(false);
  };

  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((x) => x.id !== id));
    deleteEventFromApi(id);
    setShowEventModal(false);
    showToast("Đã xóa buổi học khỏi lịch.");
  };

  const handleTestReminder = () => {
    const nextEv =
      events.find((e) => !e.done && e.date >= todayISO) ||
      ({
        id: "demo_rem",
        date: todayISO,
        start: "19:30",
        end: "20:30",
        title: `Ôn Kanji & Từ vựng ${selectedLevel}`,
        skill: "kanji",
        level: selectedLevel,
        note: "Tập trung 25–50 phút theo lộ trình tuần",
        remind: true,
        done: false,
      } as StudyScheduleEvent);
    setActiveReminder(nextEv);
    playGentleChime();
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  };

  // ============================================================
  // FREEFORM NOTE & EXTRA KNOWLEDGE HANDLERS (Manual Save)
  // ============================================================
  const activeFreePage = useMemo(
    () => freePages.find((p) => p.id === activeFreePageId) || freePages[0],
    [freePages, activeFreePageId]
  );

  useEffect(() => {
    if (!activeFreePage) return;
    setFreeTitleDraft(activeFreePage.title || "");
    setFreeBodyDraft(activeFreePage.body || "");
    setFreeSaveState("idle");
  }, [activeFreePage?.id, isLoaded]);

  const handleSaveFreePage = async () => {
    if (!activeFreePage) return;
    const savedTime = nowTimeShort();
    const updatedPage: FreeNotePage = {
      ...activeFreePage,
      title: freeTitleDraft.trim() || "Note tự do",
      body: freeBodyDraft,
      updated: savedTime,
    };
    const nextPages = freePages.map((p) => (p.id === activeFreePage.id ? updatedPage : p));
    setFreePages(nextPages);
    persistStateSnapshot({ freePages: nextPages });

    if (!userId) {
      setFreeSaveState("local");
      setFreeSavedTime(savedTime);
      setJustClickedFreeSave(true);
      window.setTimeout(() => setJustClickedFreeSave(false), 1800);
      showToast("✓ Đã lưu trang Note tự do trên trình duyệt!");
      return;
    }

    setFreeSaveState("saving");
    try {
      const res = await fetch("/api/study-space/personal-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          id: updatedPage.id,
          kind: "free",
          title: updatedPage.title,
          body: updatedPage.body,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) throw new Error(data?.error || `HTTP ${res.status}`);
      setFreeSaveState("saved");
      setFreeSavedTime(savedTime);
      setJustClickedFreeSave(true);
      window.setTimeout(() => setJustClickedFreeSave(false), 1800);
      showToast("✓ Đã lưu trang Note tự do!");
    } catch {
      setFreeSaveState("error");
      showToast("Đã lưu tạm trên máy, sẽ đồng bộ lại khi kết nối ổn định.");
    }
  };

  const handleCreateFreePage = () => {
    const newPage: FreeNotePage = {
      id: `fp_${Date.now()}`,
      title: "Trang nháp mới",
      body: "",
      updated: "Vừa tạo",
    };
    const nextPages = [newPage, ...freePages];
    setFreePages(nextPages);
    setActiveFreePageId(newPage.id);
    persistStateSnapshot({ freePages: nextPages });
    syncPersonalNoteToApi({ id: newPage.id, kind: "free", title: newPage.title, body: "" });
  };

  const handleDeleteFreePage = () => {
    if (!activeFreePage) return;
    if (freePages.length <= 1) {
      setFreeBodyDraft("");
      setFreeSaveState("dirty");
      showToast("Đã xóa nội dung nháp — bấm Lưu note để cập nhật.");
      return;
    }
    const remaining = freePages.filter((p) => p.id !== activeFreePage.id);
    setFreePages(remaining);
    setActiveFreePageId(remaining[0].id);
    persistStateSnapshot({ freePages: remaining });
    deletePersonalNoteFromApi(activeFreePage.id);
    showToast("Đã xóa trang note.");
  };

  const handleSaveExtraItem = () => {
    if (!kbTitle.trim() || !kbBody.trim()) {
      showToast("Vui lòng nhập tiêu đề và nội dung giải thích.");
      return;
    }
    const item: ExtraKnowledgeItem = {
      id: `kb_${Date.now()}`,
      title: kbTitle.trim(),
      tag: kbTag,
      source: kbSource.trim(),
      body: kbBody.trim(),
      date: fmtDDMMYYYY(todayISO),
    };
    setExtraItems((prev) => [item, ...prev]);
    syncPersonalNoteToApi({
      id: item.id,
      kind: "extra",
      title: item.title,
      tag: item.tag,
      source: item.source,
      body: item.body,
    });
    setKbTitle("");
    setKbSource("");
    setKbBody("");
    setShowKbModal(false);
    showToast("✓ Đã lưu vào Sổ kiến thức ngoài giáo trình!");
  };

  const handleDeleteExtraItem = (id: string) => {
    setExtraItems((prev) => prev.filter((x) => x.id !== id));
    deletePersonalNoteFromApi(id);
    showToast("Đã xóa mục kiến thức.");
  };

  // ============================================================
  // DERIVED CALENDAR & STATS DATA
  // ============================================================
  const weekStartISO = useMemo(() => getMonday(anchorDate), [anchorDate]);
  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStartISO, i)),
    [weekStartISO]
  );
  const weekEndISO = weekDates[6];

  const chartDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(todayISO, i - 6)),
    [todayISO]
  );

  const weeklyMinutesTotal = useMemo(() => {
    const start7 = addDays(todayISO, -6);
    return logs
      .filter((l) => l.date >= start7 && l.date <= todayISO)
      .reduce((sum, l) => sum + l.minutes, 0);
  }, [logs, todayISO]);

  const weekEventsStats = useMemo(() => {
    const inWeek = events.filter((e) => e.date >= weekStartISO && e.date <= weekEndISO);
    return {
      total: inWeek.length,
      done: inWeek.filter((e) => e.done).length,
    };
  }, [events, weekStartISO, weekEndISO]);

  const allJournalDates = useMemo(() => {
    const set = new Set<string>([
      todayISO,
      selectedDate,
      ...logs.map((l) => l.date),
      ...Object.keys(notesByDate),
    ]);
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [todayISO, selectedDate, logs, notesByDate]);

  const filteredExtraItems = useMemo(() => {
    const q = kbSearch.trim().toLowerCase();
    return extraItems.filter(
      (it) =>
        (kbTagFilter === "Tất cả" || it.tag === kbTagFilter) &&
        (!q ||
          it.title.toLowerCase().includes(q) ||
          it.body.toLowerCase().includes(q) ||
          it.source.toLowerCase().includes(q))
    );
  }, [extraItems, kbSearch, kbTagFilter]);

  const navigateCal = (dir: number) => {
    if (calView === "week") setAnchorDate((d) => addDays(d, dir * 7));
    else if (calView === "day") setAnchorDate((d) => addDays(d, dir));
    else {
      const dt = parseISO(anchorDate);
      dt.setMonth(dt.getMonth() + dir);
      setAnchorDate(toISO(dt));
    }
  };

  const hoursArray = useMemo(
    () => Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i),
    []
  );

  const formatHourLabel = (h: number) => {
    if (h < 12) return `${h}sa`;
    if (h === 12) return `12ch`;
    return `${h - 12}ch`;
  };

  const editingEventObj = editingEventId
    ? events.find((e) => e.id === editingEventId) || null
    : null;

  const monthCells = useMemo(() => {
    const dt = parseISO(anchorDate);
    const y = dt.getFullYear();
    const m = dt.getMonth();
    const first = new Date(y, m, 1);
    const offset = first.getDay() === 0 ? 6 : first.getDay() - 1;
    const totalDays = new Date(y, m + 1, 0).getDate();
    return { y, m, offset, totalDays };
  }, [anchorDate]);

  // Close open modals or reminder banner with Escape key
  useEffect(() => {
    if (!showEventModal && !showKbModal && !activeReminder) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showEventModal) setShowEventModal(false);
        else if (showKbModal) setShowKbModal(false);
        else if (activeReminder) setActiveReminder(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showEventModal, showKbModal, activeReminder]);

  return (
    <div className="space-y-4">
      {/* Gentle In-App Reminder Banner */}
      {activeReminder && (
        <div
          role="alert"
          aria-live="polite"
          className="fixed top-5 right-5 z-50 w-[min(360px,calc(100vw-2rem))] bg-white/95 backdrop-blur-md border-2 border-[#362C68] rounded-2xl p-4 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#362C68]">
              <Bell className="w-4 h-4 text-[#4D88D6]" />
              Nhắc lịch học ShiroKoto
            </div>
            <button
              type="button"
              onClick={() => setActiveReminder(null)}
              aria-label="Đóng thông báo nhắc lịch"
              className="text-xs text-[#574F7D] hover:text-[#231E46] p-1 rounded-lg hover:bg-[#E9E8F8]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm font-bold text-[#231E46] mt-1.5">
            {activeReminder.start} • {activeReminder.title}
          </p>
          {activeReminder.note && (
            <p className="text-xs text-[#574F7D] mt-0.5">{activeReminder.note}</p>
          )}
          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => {
                setActiveReminder(null);
                setMainTab("daily");
                setLogMode("timer");
                setTimerSkill(activeReminder.skill);
                setTimerRunning(true);
              }}
              className="oasis-on-dark px-3 py-1.5 rounded-xl bg-[#362C68] text-white text-xs font-bold hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
            >
              Bắt đầu bấm giờ ngay
            </button>
            <button
              type="button"
              onClick={() => setActiveReminder(null)}
              className="px-3 py-1.5 rounded-xl border border-[#362C68]/20 text-xs font-semibold text-[#4E4978] hover:bg-[#E9E8F8]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
            >
              Để sau
            </button>
          </div>
        </div>
      )}

      {/* Minimal Header */}
      <div className="bg-white/85 backdrop-blur-md border border-[#362C68]/12 rounded-2xl px-4 sm:px-5 py-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-black text-[#231E46] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#362C68] shrink-0" />
              Góc Học Tập & Lịch Học
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E9E8F8] text-[#362C68] border border-[#362C68]/15">
              JLPT {selectedLevel}
            </span>
            {!userId && (
              <button
                type="button"
                onClick={onRequireLogin}
                className="text-xs font-semibold text-[#2E5FA8] hover:underline cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 rounded"
              >
                (Đang lưu tạm trên máy — Đăng nhập để đồng bộ tài khoản)
              </button>
            )}
          </div>
          <p className="text-xs text-[#574F7D] mt-1">
            7 ngày qua: <strong className="text-[#231E46]">{(weeklyMinutesTotal / 60).toFixed(1)}h</strong> · Tuần này:{" "}
            <strong className="text-[#231E46]">
              {weekEventsStats.done}/{weekEventsStats.total}
            </strong>{" "}
            buổi · <strong className="text-[#231E46]">{freePages.length}</strong> trang Note tự do
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTestReminder}
            className="px-3 py-2 rounded-xl bg-white border border-[#362C68]/18 text-[#362C68] hover:bg-[#E9E8F8]/60 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
          >
            <Bell className="w-3.5 h-3.5 text-[#4D88D6]" />
            Thử nhắc lịch
          </button>
          <button
            type="button"
            onClick={() => openCreateEvent()}
            className="oasis-on-dark px-3.5 py-2 rounded-xl bg-[#362C68] hover:bg-[#282052] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
          >
            <Plus className="w-3.5 h-3.5" />
            Thêm lịch học
          </button>
        </div>
      </div>

      {/* 3 Minimal Sub-Tabs */}
      <div
        role="tablist"
        aria-label="Khu vực Góc Học Tập"
        className="inline-flex p-1 rounded-xl bg-white/85 backdrop-blur-md border border-[#362C68]/12 shadow-sm gap-1 overflow-x-auto max-w-full"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mainTab === "calendar"}
          onClick={() => setMainTab("calendar")}
          className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
            mainTab === "calendar"
              ? "oasis-on-dark bg-[#362C68] text-white shadow-sm"
              : "text-[#4E4978] hover:bg-[#E9E8F8]/70"
          }`}
        >
          Lịch học
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mainTab === "daily"}
          onClick={() => setMainTab("daily")}
          className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
            mainTab === "daily"
              ? "oasis-on-dark bg-[#362C68] text-white shadow-sm"
              : "text-[#4E4978] hover:bg-[#E9E8F8]/70"
          }`}
        >
          Nhật ký & Giờ học theo ngày
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mainTab === "notes"}
          onClick={() => setMainTab("notes")}
          className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
            mainTab === "notes"
              ? "oasis-on-dark bg-[#362C68] text-white shadow-sm"
              : "text-[#4E4978] hover:bg-[#E9E8F8]/70"
          }`}
        >
          Sổ Note tự do & Ngoài giáo trình
        </button>
      </div>

      {/* ============================================================ */}
      {/* TAB 1: TIME-GRID CALENDAR (NGÀY | TUẦN | THÁNG) */}
      {/* ============================================================ */}
      {mainTab === "calendar" && (
        <div className="bg-white/92 backdrop-blur-md border border-[#362C68]/15 rounded-2xl overflow-hidden shadow-md">
          {/* Top Banner */}
          <div className="oasis-on-dark bg-gradient-to-r from-[#362C68] to-[#463B85] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              <Calendar className="w-4 h-4 text-[#F5B69E] shrink-0" />
              {calView === "week" && `Lịch học Tuần: ${fmtDDMMYYYY(weekStartISO)} - ${fmtDDMMYYYY(weekEndISO)}`}
              {calView === "day" && `Lịch học Ngày: ${fmtVNFull(anchorDate)}`}
              {calView === "month" && `Lịch học Tháng ${monthCells.m + 1}/${monthCells.y}`}
            </div>
            <span className="text-xs text-white/90">Bấm vào ô giờ trống để thêm nhanh buổi học</span>
          </div>

          {/* Calendar Navigation Bar */}
          <div className="px-4 py-2.5 border-b border-[#362C68]/12 bg-[#F6F6FC] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigateCal(-1)}
                aria-label="Khoảng thời gian trước"
                className="w-8 h-8 rounded-lg bg-white border border-[#362C68]/15 hover:bg-[#E9E8F8] text-[#231E46] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                title="Trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateCal(1)}
                aria-label="Khoảng thời gian tiếp theo"
                className="w-8 h-8 rounded-lg bg-white border border-[#362C68]/15 hover:bg-[#E9E8F8] text-[#231E46] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                title="Sau"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setAnchorDate(todayISO)}
                className="px-3 h-8 rounded-lg bg-white border border-[#362C68]/15 hover:bg-[#E9E8F8] text-xs font-bold text-[#231E46] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
              >
                Hôm nay
              </button>
            </div>

            <div className="text-xs sm:text-sm font-extrabold text-[#231E46]">
              {calView === "week" && `${fmtDDMMYYYY(weekStartISO)} - ${fmtDDMMYYYY(weekEndISO)}`}
              {calView === "day" && fmtVNFull(anchorDate)}
              {calView === "month" && `Tháng ${monthCells.m + 1} / ${monthCells.y}`}
            </div>

            <div className="inline-flex rounded-lg border border-[#362C68]/18 overflow-hidden bg-white">
              {(["day", "week", "month"] as const).map((v, idx) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={calView === v}
                  onClick={() => setCalView(v)}
                  className={`px-3 h-8 text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#362C68]/45 ${
                    idx === 1 ? "border-x border-[#362C68]/15" : ""
                  } ${
                    calView === v
                      ? "oasis-on-dark bg-[#362C68] text-white"
                      : "text-[#4E4978] hover:bg-[#E9E8F8]/70"
                  }`}
                >
                  {v === "day" ? "Ngày" : v === "week" ? "Tuần" : "Tháng"}
                </button>
              ))}
            </div>
          </div>

          {/* WEEK TIME-GRID */}
          {calView === "week" && (
            <div className="overflow-x-auto">
              <div className="min-w-[760px] max-h-[580px] overflow-y-auto">
                {/* Sticky Day Headers + "Cả ngày" Row inside same vertical scroll container for exact column alignment */}
                <div className="sticky top-0 z-20 shadow-[0_1px_0_rgba(54,44,104,0.12)]">
                  {/* Day Headers */}
                  <div
                    className="grid border-b border-[#362C68]/12 bg-white"
                    style={{ gridTemplateColumns: "62px repeat(7, minmax(0, 1fr))" }}
                  >
                    <div className="border-r border-[#362C68]/12 p-2 text-xs text-[#574F7D] font-semibold flex items-center justify-center">
                      Giờ
                    </div>
                    {weekDates.map((iso, i) => {
                      const labels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
                      const isToday = iso === todayISO;
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => {
                            setAnchorDate(iso);
                            setCalView("day");
                          }}
                          className={`border-r last:border-r-0 border-[#362C68]/12 py-2 px-1 text-center text-xs font-extrabold transition-colors hover:bg-[#E9E8F8]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#362C68]/45 ${
                            isToday ? "bg-[#E9E8F8]/75 text-[#362C68]" : "text-[#231E46]"
                          }`}
                        >
                          {labels[i]}, {Number(iso.slice(8))}
                        </button>
                      );
                    })}
                  </div>

                  {/* "Cả ngày" Row */}
                  <div
                    className="grid border-b border-[#362C68]/15 bg-[#FAFAFE]"
                    style={{ gridTemplateColumns: "62px repeat(7, minmax(0, 1fr))" }}
                  >
                    <div className="border-r border-[#362C68]/12 px-1 py-2 text-[11px] font-bold text-[#574F7D] text-center">
                      Cả ngày
                    </div>
                    {weekDates.map((iso) => {
                      const dayMins = logs
                        .filter((l) => l.date === iso)
                        .reduce((s, l) => s + l.minutes, 0);
                      const hasNote = Boolean((notesByDate[iso] || "").trim());
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => {
                            setSelectedDate(iso);
                            setMainTab("daily");
                          }}
                          title={`Mở nhật ký ngày ${fmtDDMMYYYY(iso)}`}
                          aria-label={`Mở nhật ký ngày ${fmtDDMMYYYY(iso)}`}
                          className="border-r last:border-r-0 border-[#362C68]/12 px-1.5 py-1.5 min-h-[32px] hover:bg-[#E9E8F8]/50 flex flex-wrap items-center gap-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#362C68]/45"
                        >
                          {dayMins > 0 && (
                            <span className="text-[11px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                              {fmtMins(dayMins)}
                            </span>
                          )}
                          {hasNote && <span className="text-xs text-[#362C68]" aria-hidden="true">📝</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Hourly Grid */}
                <div>
                  <div
                    className="grid relative"
                    style={{
                      gridTemplateColumns: "62px repeat(7, minmax(0, 1fr))",
                      height: `${hoursArray.length * HOUR_PX}px`,
                    }}
                  >
                    {/* Time Axis */}
                    <div className="border-r border-[#362C68]/12 bg-[#FAFAFE]">
                      {hoursArray.map((h) => (
                        <div
                          key={h}
                          style={{ height: `${HOUR_PX}px` }}
                          className="border-b border-[#362C68]/10 pr-2 pt-1 text-right text-xs font-bold text-[#574F7D] select-none"
                        >
                          {formatHourLabel(h)}
                        </div>
                      ))}
                    </div>

                    {/* 7 Day Columns */}
                    {weekDates.map((iso) => {
                      const isToday = iso === todayISO;
                      const dayEvents = events.filter((e) => e.date === iso);
                      return (
                        <div
                          key={iso}
                          className={`border-r last:border-r-0 border-[#362C68]/12 relative ${
                            isToday ? "bg-[#E9E8F8]/22" : "bg-white"
                          }`}
                        >
                          {hoursArray.map((h) => {
                            const hh = String(h).padStart(2, "0");
                            return (
                              <div
                                key={h}
                                onClick={() => openCreateEvent(iso, `${hh}:00`)}
                                style={{ height: `${HOUR_PX}px` }}
                                className="border-b border-[#362C68]/10 relative cursor-pointer hover:bg-[#8DB9F0]/12 transition-colors"
                              >
                                <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-[#362C68]/10 pointer-events-none" />
                              </div>
                            );
                          })}

                          {/* Positioned Events */}
                          {dayEvents.map((ev) => {
                            const startM = Math.max(START_HOUR * 60, timeToMins(ev.start));
                            const endM = Math.min(
                              END_HOUR * 60,
                              Math.max(startM + 30, timeToMins(ev.end))
                            );
                            const topPx = ((startM - START_HOUR * 60) / 60) * HOUR_PX + 2;
                            const heightPx = Math.max(26, ((endM - startM) / 60) * HOUR_PX - 4);
                            const meta = SKILL_META[ev.skill] || SKILL_META.vocab;
                            return (
                              <div
                                key={ev.id}
                                role="button"
                                tabIndex={0}
                                aria-label={`Chỉnh sửa buổi học ${ev.title} (${ev.start}–${ev.end})`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditEvent(ev);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    openEditEvent(ev);
                                  }
                                }}
                                style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                                className={`absolute left-1 right-1 z-10 rounded-lg border border-l-[3px] px-2 py-1 cursor-pointer overflow-hidden shadow-sm hover:brightness-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68] ${
                                  meta.blockClass
                                } ${ev.done ? "opacity-65" : ""}`}
                              >
                                <div className="text-xs font-extrabold leading-tight truncate">
                                  {ev.done ? "✓ " : ev.remind ? "📌 " : ""}
                                  {ev.title}
                                </div>
                                {heightPx >= 36 && (
                                  <div className="text-[11px] opacity-85 truncate mt-0.5">
                                    {ev.start}–{ev.end}
                                    {ev.note ? ` | ${ev.note}` : ""}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DAY TIME-GRID VIEW */}
          {calView === "day" && (
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-8 lg:border-r border-[#362C68]/12 max-h-[520px] overflow-y-auto">
                <div
                  className="grid relative"
                  style={{
                    gridTemplateColumns: "64px 1fr",
                    height: `${hoursArray.length * HOUR_PX}px`,
                  }}
                >
                  <div className="border-r border-[#362C68]/12 bg-[#FAFAFE]">
                    {hoursArray.map((h) => (
                      <div
                        key={h}
                        style={{ height: `${HOUR_PX}px` }}
                        className="border-b border-[#362C68]/10 pr-2 pt-1 text-right text-xs font-bold text-[#574F7D] select-none"
                      >
                        {formatHourLabel(h)}
                      </div>
                    ))}
                  </div>
                  <div className="relative bg-white">
                    {hoursArray.map((h) => {
                      const hh = String(h).padStart(2, "0");
                      return (
                        <div
                          key={h}
                          onClick={() => openCreateEvent(anchorDate, `${hh}:00`)}
                          style={{ height: `${HOUR_PX}px` }}
                          className="border-b border-[#362C68]/10 relative cursor-pointer hover:bg-[#8DB9F0]/12"
                        >
                          <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-[#362C68]/10 pointer-events-none" />
                        </div>
                      );
                    })}
                    {events
                      .filter((e) => e.date === anchorDate)
                      .map((ev) => {
                        const startM = Math.max(START_HOUR * 60, timeToMins(ev.start));
                        const endM = Math.min(
                          END_HOUR * 60,
                          Math.max(startM + 30, timeToMins(ev.end))
                        );
                        const topPx = ((startM - START_HOUR * 60) / 60) * HOUR_PX + 2;
                        const heightPx = Math.max(28, ((endM - startM) / 60) * HOUR_PX - 4);
                        const meta = SKILL_META[ev.skill] || SKILL_META.vocab;
                        return (
                          <div
                            key={ev.id}
                            role="button"
                            tabIndex={0}
                            aria-label={`Chỉnh sửa buổi học ${ev.title} (${ev.start}–${ev.end})`}
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditEvent(ev);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                e.stopPropagation();
                                openEditEvent(ev);
                              }
                            }}
                            style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                            className={`absolute left-2 right-2 z-10 rounded-xl border border-l-4 px-3 py-1 cursor-pointer overflow-hidden shadow-sm hover:brightness-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68] ${
                              meta.blockClass
                            } ${ev.done ? "opacity-65" : ""}`}
                          >
                            <div className="text-xs sm:text-sm font-extrabold truncate leading-tight">
                              {ev.done ? "✓ " : "📌 "}
                              {ev.title}
                            </div>
                            {heightPx >= 38 && (
                              <div className="text-xs opacity-85 truncate">
                                {ev.start} – {ev.end} • {meta.name}
                                {ev.note ? ` | ${ev.note}` : ""}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 p-4 flex flex-col gap-3 bg-[#FAFAFE] border-t lg:border-t-0 border-[#362C68]/12">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#231E46]">
                    Ghi chép {fmtDDMMYYYY(anchorDate)}
                  </h3>
                  <div className="flex items-center gap-2">
                    {dailySaveState === "dirty" && (
                      <span className="text-[11px] font-bold text-amber-700">Chưa lưu</span>
                    )}
                    {dailySaveState === "saving" && (
                      <span className="text-[11px] font-semibold text-[#574F7D]">Đang lưu...</span>
                    )}
                    {(dailySaveState === "saved" || dailySaveState === "local") && dailySavedTime && (
                      <span className="text-[11px] font-bold text-emerald-700">✓ {dailySavedTime}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => void saveDailyNoteForDate(anchorDate, dayViewNoteDraft)}
                      className={`oasis-on-dark px-3 py-1 rounded-lg text-white text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                        justClickedSave ? "bg-[#059669]" : "bg-[#362C68] hover:bg-[#282052]"
                      }`}
                    >
                      {justClickedSave ? "✓ Đã lưu" : "Lưu"}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={12}
                  aria-label={`Ghi chép ngày ${fmtDDMMYYYY(anchorDate)}`}
                  value={dayViewNoteDraft}
                  onChange={(e) => handleDailyNoteTyping(e.target.value, true)}
                  placeholder="Ghi chép bài học hoặc mục tiêu riêng cho ngày này..."
                  className="w-full rounded-xl p-3 text-xs sm:text-sm leading-relaxed bg-white border border-[#362C68]/15 text-[#231E46] resize-none outline-none focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15"
                />
              </div>
            </div>
          )}

          {/* MONTH VIEW */}
          {calView === "month" && (
            <div className="p-3 bg-white overflow-x-auto">
              <div className="min-w-[540px]">
                <div className="grid grid-cols-7 gap-1 text-center text-xs font-extrabold text-[#574F7D] pb-2">
                  {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: monthCells.offset }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-24 rounded-xl bg-[#F6F6FC]/60" />
                  ))}
                  {Array.from({ length: monthCells.totalDays }, (_, i) => i + 1).map((day) => {
                    const iso = `${monthCells.y}-${String(monthCells.m + 1).padStart(2, "0")}-${String(
                      day
                    ).padStart(2, "0")}`;
                    const dayEvs = events.filter((e) => e.date === iso);
                    const isToday = iso === todayISO;
                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => {
                          setAnchorDate(iso);
                          setCalView("day");
                        }}
                        aria-label={`Xem lịch ngày ${fmtDDMMYYYY(iso)} (${dayEvs.length} buổi học)`}
                        className={`h-24 p-1.5 rounded-xl border cursor-pointer flex flex-col gap-1 overflow-hidden text-left transition-colors hover:border-[#362C68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/50 ${
                          isToday
                            ? "border-[#362C68] bg-[#E9E8F8]/35"
                            : "border-[#362C68]/12 bg-white"
                        }`}
                      >
                        <div className="w-full flex items-center justify-between text-xs font-extrabold text-[#231E46]">
                          <span>{day}</span>
                          {notesByDate[iso]?.trim() && <span aria-hidden="true">📝</span>}
                        </div>
                        <div className="w-full flex flex-col gap-0.5 overflow-hidden">
                          {dayEvs.slice(0, 2).map((e) => (
                            <div
                              key={e.id}
                              className={`text-[11px] truncate px-1 py-0.5 rounded border-l-2 font-semibold ${
                                (SKILL_META[e.skill] || SKILL_META.vocab).blockClass
                              }`}
                            >
                              {e.start} {e.title}
                            </div>
                          ))}
                          {dayEvs.length > 2 && (
                            <span className="text-[11px] text-[#574F7D] font-semibold">
                              +{dayEvs.length - 2} buổi
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: NHẬT KÝ & GIỜ HỌC THEO NGÀY */}
      {/* ============================================================ */}
      {mainTab === "daily" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* 7-Day Bar Chart */}
            <div className="md:col-span-7 bg-white/90 backdrop-blur-md border border-[#362C68]/12 rounded-2xl p-4 shadow-sm overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-extrabold text-[#231E46]">
                  Giờ học 7 ngày gần đây
                </span>
                <span className="text-xs text-[#574F7D]">Bấm cột để mở ngày đó</span>
              </div>
              <div className="grid grid-cols-7 gap-1 sm:gap-2 items-end min-w-[280px]">
                {(() => {
                  const minsList = chartDates.map((dt) =>
                    logs.filter((l) => l.date === dt).reduce((s, l) => s + l.minutes, 0)
                  );
                  const maxM = Math.max(90, ...minsList);
                  return chartDates.map((dt, i) => {
                    const m = minsList[i];
                    const hPct = m === 0 ? 5 : Math.max(12, Math.round((m / maxM) * 100));
                    const active = selectedDate === dt;
                    const lbl = dt === todayISO ? "Hôm nay" : `${dt.slice(8)}/${dt.slice(5, 7)}`;
                    return (
                      <button
                        key={dt}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedDate(dt)}
                        className={`flex flex-col items-center gap-1 p-1 sm:p-1.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                          active
                            ? "bg-[#E9E8F8]/70 border-[#362C68]"
                            : "border-transparent hover:bg-[#F6F6FC]"
                        }`}
                      >
                        <span
                          className={`text-[11px] sm:text-xs tabular-nums ${
                            active ? "font-extrabold text-[#362C68]" : "text-[#574F7D]"
                          }`}
                        >
                          {fmtMins(m)}
                        </span>
                        <div className="w-5 sm:w-7 h-20 rounded-lg bg-[#E9E8F8]/75 overflow-hidden flex items-end">
                          <div
                            className="w-full rounded-t-md bg-gradient-to-t from-[#362C68] to-[#8DB9F0] transition-all duration-300"
                            style={{ height: `${hPct}%`, opacity: active ? 1 : 0.72 }}
                          />
                        </div>
                        <span
                          className={`text-[10px] sm:text-xs h-4 flex items-center whitespace-nowrap ${
                            active || dt === todayISO
                              ? "font-bold text-[#231E46]"
                              : "text-[#574F7D]"
                          }`}
                        >
                          {lbl}
                        </span>
                      </button>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Slim Focus Timer / Manual Entry */}
            <div className="md:col-span-5 bg-white/90 backdrop-blur-md border border-[#362C68]/12 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex p-0.5 rounded-lg bg-[#F4F3FB] border border-[#362C68]/12">
                  <button
                    type="button"
                    aria-pressed={logMode === "timer"}
                    onClick={() => setLogMode("timer")}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                      logMode === "timer"
                        ? "oasis-on-dark bg-[#362C68] text-white"
                        : "text-[#4E4978] hover:text-[#231E46]"
                    }`}
                  >
                    Bấm giờ
                  </button>
                  <button
                    type="button"
                    aria-pressed={logMode === "manual"}
                    onClick={() => setLogMode("manual")}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                      logMode === "manual"
                        ? "oasis-on-dark bg-[#362C68] text-white"
                        : "text-[#4E4978] hover:text-[#231E46]"
                    }`}
                  >
                    Ghi tay
                  </button>
                </div>
                <span className="text-xs font-semibold text-[#574F7D]">
                  Ghi vào: {selectedDate === todayISO ? "Hôm nay" : fmtDDMMYYYY(selectedDate)}
                </span>
              </div>

              {logMode === "timer" ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 py-1">
                    <span className="text-3xl font-black text-[#231E46] tabular-nums tracking-tight">
                      {String(Math.floor(timerSec / 60)).padStart(2, "0")}:
                      {String(timerSec % 60).padStart(2, "0")}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setTimerRunning((r) => !r)}
                        className="oasis-on-dark px-3.5 py-2 rounded-xl bg-[#362C68] hover:bg-[#282052] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                      >
                        {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {timerRunning ? "Tạm dừng" : "Bắt đầu"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTimerRunning(false);
                          const elapsed = Math.max(
                            5,
                            Math.round((timerPreset * 60 - timerSec) / 60) || timerPreset
                          );
                          handleCommitLog(selectedDate, timerSkill, elapsed, "Bấm giờ tập trung");
                          setTimerSec(timerPreset * 60);
                        }}
                        className="px-2.5 py-2 rounded-xl border border-[#362C68]/18 bg-white text-xs font-bold text-[#362C68] hover:bg-[#E9E8F8]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                        title="Lưu phiên bấm giờ vào ngày đang chọn"
                      >
                        ✓ Lưu
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Kỹ năng bấm giờ"
                      value={timerSkill}
                      onChange={(e) => setTimerSkill(e.target.value as StudySkill)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-[#F8F8FD] border border-[#362C68]/15 text-[#231E46] outline-none focus:border-[#362C68]"
                    >
                      {(Object.keys(SKILL_META) as StudySkill[]).map((k) => (
                        <option key={k} value={k}>
                          {SKILL_META[k].name}
                        </option>
                      ))}
                    </select>
                    {[25, 50].map((p) => (
                      <button
                        key={p}
                        type="button"
                        aria-pressed={timerPreset === p}
                        onClick={() => {
                          setTimerRunning(false);
                          setTimerPreset(p);
                          setTimerSec(p * 60);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                          timerPreset === p
                            ? "border-[#362C68] bg-[#E9E8F8] text-[#362C68]"
                            : "border-[#362C68]/15 text-[#574F7D] hover:bg-[#F6F6FC]"
                        }`}
                      >
                        {p}p
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="Kỹ năng ghi tay"
                      value={manualSkill}
                      onChange={(e) => setManualSkill(e.target.value as StudySkill)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-[#F8F8FD] border border-[#362C68]/15 text-[#231E46] outline-none focus:border-[#362C68]"
                    >
                      {(Object.keys(SKILL_META) as StudySkill[]).map((k) => (
                        <option key={k} value={k}>
                          {SKILL_META[k].name}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        aria-label="Số phút học"
                        min={5}
                        max={360}
                        step={5}
                        value={manualMins}
                        onChange={(e) => setManualMins(Number(e.target.value) || 30)}
                        className="w-full rounded-lg px-2.5 py-1.5 text-xs font-bold bg-[#F8F8FD] border border-[#362C68]/15 text-[#231E46] outline-none focus:border-[#362C68]"
                      />
                      <span className="text-xs text-[#574F7D] font-semibold">phút</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      aria-label="Nội dung phiên học"
                      value={manualDesc}
                      onChange={(e) => setManualDesc(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleCommitLog(selectedDate, manualSkill, manualMins, manualDesc);
                          setManualDesc("");
                        }
                      }}
                      placeholder="Học gì? (vd: 15 chữ Kanji Bài 12)"
                      className="flex-1 min-w-0 rounded-lg px-2.5 py-1.5 text-xs bg-[#F8F8FD] border border-[#362C68]/15 text-[#231E46] outline-none focus:border-[#362C68]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        handleCommitLog(selectedDate, manualSkill, manualMins, manualDesc);
                        setManualDesc("");
                      }}
                      className="oasis-on-dark px-3 py-1.5 rounded-lg bg-[#362C68] hover:bg-[#282052] text-white text-xs font-bold shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                    >
                      + Ghi
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2-Column Daily Notebook */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 bg-white/90 backdrop-blur-md border border-[#362C68]/12 rounded-2xl p-3 shadow-sm space-y-2">
              <div className="flex items-center justify-between gap-2 px-1.5 py-1">
                <span className="text-xs font-extrabold text-[#574F7D]">Chọn ngày</span>
                <input
                  type="date"
                  aria-label="Chọn ngày nhật ký"
                  value={selectedDate}
                  onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                  className="text-xs font-bold text-[#362C68] bg-transparent cursor-pointer outline-none rounded px-1.5 py-0.5 focus-visible:ring-2 focus-visible:ring-[#362C68]/35"
                />
              </div>
              <div className="flex flex-col gap-1 max-h-[340px] overflow-y-auto">
                {allJournalDates.map((dt) => {
                  const m = logs
                    .filter((l) => l.date === dt)
                    .reduce((s, l) => s + l.minutes, 0);
                  const preview = (notesByDate[dt] || "").split("\n")[0];
                  const active = dt === selectedDate;
                  return (
                    <button
                      key={dt}
                      type="button"
                      aria-current={active ? "date" : undefined}
                      onClick={() => setSelectedDate(dt)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                        active
                          ? "bg-[#E9E8F8]/70 border-[#362C68]"
                          : "border-transparent hover:bg-[#F6F6FC]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#231E46]">
                          {dt === todayISO
                            ? `Hôm nay (${dt.slice(8)}/${dt.slice(5, 7)})`
                            : fmtVNFull(dt).replace(`/${dt.slice(0, 4)}`, "")}
                        </span>
                        <span className="text-xs font-bold text-[#362C68]">{fmtMins(m)}</span>
                      </div>
                      <div className="text-xs text-[#574F7D] truncate mt-0.5">
                        {preview || "Chưa có ghi chép"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-8 bg-white/92 backdrop-blur-md border border-[#362C68]/12 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#362C68]/10">
                <div>
                  <h3 className="text-base font-black text-[#231E46]">
                    {fmtVNFull(selectedDate)}
                    {selectedDate === todayISO ? " (Hôm nay)" : ""}
                  </h3>
                  <p className="text-xs text-[#574F7D] mt-0.5">
                    Tổng thời gian học:{" "}
                    <strong>
                      {fmtMins(
                        logs
                          .filter((l) => l.date === selectedDate)
                          .reduce((s, l) => s + l.minutes, 0)
                      )}
                    </strong>{" "}
                    ({logs.filter((l) => l.date === selectedDate).length} phiên)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {dailySaveState === "dirty" && (
                    <span className="text-xs font-bold text-amber-700">Chưa lưu</span>
                  )}
                  {dailySaveState === "saving" && (
                    <span className="text-xs font-semibold text-[#574F7D]">Đang lưu...</span>
                  )}
                  {dailySaveState === "saved" && dailySavedTime && (
                    <span className="text-xs font-bold text-emerald-700">
                      ✓ Đã lưu ({dailySavedTime})
                    </span>
                  )}
                  {dailySaveState === "local" && dailySavedTime && (
                    <span className="text-xs font-bold text-emerald-700">
                      ✓ Đã lưu trên máy ({dailySavedTime})
                    </span>
                  )}
                  {dailySaveState === "error" && (
                    <span className="text-xs font-bold text-amber-700">
                      Lưu tạm trên máy
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => void saveDailyNoteForDate(selectedDate, dailyNoteDraft)}
                    className={`oasis-on-dark px-4 py-1.5 rounded-xl text-white text-xs font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                      justClickedSave ? "bg-[#059669]" : "bg-[#362C68] hover:bg-[#282052]"
                    }`}
                  >
                    {justClickedSave ? "✓ Đã lưu" : "Lưu ghi chép"}
                  </button>
                </div>
              </div>

              {/* Logged Sessions of Selected Day */}
              <div className="flex flex-wrap gap-2">
                {logs.filter((l) => l.date === selectedDate).length === 0 ? (
                  <span className="text-xs text-[#574F7D]">
                    Chưa có phiên học nào được ghi cho ngày này.
                  </span>
                ) : (
                  logs
                    .filter((l) => l.date === selectedDate)
                    .map((l) => {
                      const sk = SKILL_META[l.skill] || SKILL_META.vocab;
                      return (
                        <span
                          key={l.id}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold max-w-full break-words ${sk.badgeClass}`}
                        >
                          <span className={`w-2 h-2 rounded-full shrink-0 ${sk.dotClass}`} />
                          <span>
                            <strong>{sk.name}</strong> · {l.minutes}p
                            {l.desc ? ` — ${l.desc}` : ""}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteLog(l.id)}
                            aria-label={`Xóa phiên học ${sk.name} ${l.minutes} phút`}
                            className="ml-1 p-0.5 rounded hover:bg-[#362C68]/15 opacity-75 hover:opacity-100 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                            title="Xóa phiên này"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      );
                    })
                )}
              </div>

              <textarea
                rows={9}
                aria-label={`Ghi chép bài học ngày ${fmtDDMMYYYY(selectedDate)}`}
                value={dailyNoteDraft}
                onChange={(e) => handleDailyNoteTyping(e.target.value, false)}
                placeholder="Ghi chép bài học ngày hôm nay (từ mới khó nhớ, điểm ngữ pháp, câu sai, mục tiêu ngày mai)..."
                className="w-full rounded-xl p-3.5 text-sm leading-relaxed bg-[#FAFAFE] border border-[#362C68]/15 text-[#231E46] resize-y outline-none focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15"
              />
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: SỔ NOTE TỰ DO & KIẾN THỨC NGOÀI GIÁO TRÌNH */}
      {/* ============================================================ */}
      {mainTab === "notes" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Phân loại sổ ghi chú"
              className="inline-flex flex-wrap p-1 rounded-xl bg-white/85 border border-[#362C68]/12 gap-1 max-w-full"
            >
              <button
                type="button"
                role="tab"
                aria-selected={noteSubTab === "free"}
                onClick={() => setNoteSubTab("free")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                  noteSubTab === "free"
                    ? "oasis-on-dark bg-[#362C68] text-white"
                    : "text-[#4E4978] hover:bg-[#E9E8F8]/60"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Note tự do (Giấy nháp)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={noteSubTab === "extra"}
                onClick={() => setNoteSubTab("extra")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                  noteSubTab === "extra"
                    ? "oasis-on-dark bg-[#362C68] text-white"
                    : "text-[#4E4978] hover:bg-[#E9E8F8]/60"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Kiến thức ngoài giáo trình ({extraItems.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (noteSubTab === "free") handleCreateFreePage();
                else setShowKbModal(true);
              }}
              className="oasis-on-dark px-3.5 py-2 rounded-xl bg-[#362C68] hover:bg-[#282052] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
            >
              <Plus className="w-3.5 h-3.5" />
              {noteSubTab === "free" ? "Tạo trang note mới" : "Lưu kiến thức mới"}
            </button>
          </div>

          {noteSubTab === "free" ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-4 bg-white/90 border border-[#362C68]/12 rounded-2xl p-3 space-y-1.5 shadow-sm max-h-[360px] overflow-y-auto">
                {freePages.map((p) => {
                  const active = p.id === activeFreePage?.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => setActiveFreePageId(p.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                        active
                          ? "bg-[#E9E8F8]/70 border-[#362C68]"
                          : "border-transparent hover:bg-[#F6F6FC]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#231E46] truncate">
                          {p.title || "Không tiêu đề"}
                        </span>
                        <span className="text-[11px] text-[#574F7D] shrink-0">{p.updated}</span>
                      </div>
                      <div className="text-xs text-[#574F7D] truncate mt-0.5">
                        {(p.body || "").split("\n")[0] || "Trang trống — bấm để gõ..."}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-8 bg-white/92 border border-[#362C68]/12 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-[#362C68]/10">
                  <input
                    type="text"
                    aria-label="Tiêu đề trang ghi chú"
                    value={freeTitleDraft}
                    onChange={(e) => {
                      setFreeTitleDraft(e.target.value);
                      setFreeSaveState("dirty");
                    }}
                    placeholder="Tiêu đề trang note..."
                    className="w-full sm:flex-1 min-w-0 text-base font-black text-[#231E46] bg-transparent outline-none rounded px-1 focus-visible:ring-2 focus-visible:ring-[#362C68]/30"
                  />
                  <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
                    {freeSaveState === "dirty" && (
                      <span className="text-xs font-bold text-amber-700">Chưa lưu</span>
                    )}
                    {freeSaveState === "saving" && (
                      <span className="text-xs font-semibold text-[#574F7D]">Đang lưu...</span>
                    )}
                    {freeSaveState === "saved" && freeSavedTime && (
                      <span className="text-xs font-bold text-emerald-700">✓ Đã lưu ({freeSavedTime})</span>
                    )}
                    {freeSaveState === "local" && freeSavedTime && (
                      <span className="text-xs font-bold text-emerald-700">✓ Lưu máy ({freeSavedTime})</span>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleSaveFreePage()}
                      className={`oasis-on-dark px-3.5 py-1.5 rounded-xl text-white text-xs font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                        justClickedFreeSave ? "bg-[#059669]" : "bg-[#362C68] hover:bg-[#282052]"
                      }`}
                    >
                      {justClickedFreeSave ? "✓ Đã lưu" : "Lưu note"}
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteFreePage}
                      aria-label="Xóa trang ghi chú hiện tại"
                      className="p-1.5 rounded-lg text-[#574F7D] hover:text-rose-600 hover:bg-rose-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/45"
                      title="Xóa trang note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={12}
                  aria-label="Nội dung ghi chú tự do"
                  value={freeBodyDraft}
                  onChange={(e) => {
                    setFreeBodyDraft(e.target.value);
                    setFreeSaveState("dirty");
                  }}
                  placeholder="Gõ tự do bất cứ thứ gì bạn muốn: câu hay gặp, từ mới chợt nhớ, dàn ý tự học, ghi chú ôn thi..."
                  className="w-full text-sm leading-relaxed bg-transparent text-[#231E46] resize-y outline-none rounded p-1 focus-visible:ring-2 focus-visible:ring-[#362C68]/20"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-white/90 border border-[#362C68]/12 rounded-2xl p-3 flex flex-wrap items-center gap-2 shadow-sm">
                <div className="relative flex-1 min-w-0 w-full sm:w-auto sm:min-w-[200px] sm:max-w-xs">
                  <Search className="w-3.5 h-3.5 text-[#574F7D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    aria-label="Tìm kiến thức ngoài giáo trình"
                    value={kbSearch}
                    onChange={(e) => setKbSearch(e.target.value)}
                    placeholder="Tìm khẩu ngữ, tiếng lóng, văn hóa..."
                    className="w-full rounded-xl pl-8 pr-3 py-1.5 text-xs bg-[#F8F8FD] border border-[#362C68]/15 text-[#231E46] outline-none focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {["Tất cả", "Khẩu ngữ", "Văn hóa", "Công sở", "Thành ngữ", "Mẹo riêng"].map(
                    (tag) => (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={kbTagFilter === tag}
                        onClick={() => setKbTagFilter(tag)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${
                          kbTagFilter === tag
                            ? "oasis-on-dark bg-[#362C68] text-white border-[#362C68]"
                            : "bg-white text-[#4E4978] border-[#362C68]/15 hover:bg-[#E9E8F8]/50"
                        }`}
                      >
                        {tag}
                      </button>
                    )
                  )}
                </div>
              </div>

              {filteredExtraItems.length === 0 ? (
                <div className="bg-white/90 border border-[#362C68]/12 rounded-2xl p-10 text-center space-y-2 shadow-sm">
                  <BookOpen className="w-8 h-8 text-[#8DB9F0] mx-auto" />
                  <p className="text-sm font-bold text-[#231E46]">
                    Chưa có kiến thức ngoài giáo trình nào
                  </p>
                  <p className="text-xs text-[#574F7D]">
                    Gặp khẩu ngữ đời sống, câu hay trong phim/anime hoặc kính ngữ công ty? Lưu lại tại đây để không quên!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredExtraItems.map((it) => (
                    <article
                      key={it.id}
                      className="bg-white/92 border border-[#362C68]/12 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-[#E9E8F8] text-[#362C68] font-bold">
                            {it.tag}
                          </span>
                          <span className="text-[#574F7D]">{it.date}</span>
                        </div>
                        <h4 className="font-extrabold text-sm text-[#231E46] break-words">{it.title}</h4>
                        <p className="text-xs text-[#4E4978] mt-1.5 whitespace-pre-line leading-relaxed break-words">
                          {it.body}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#362C68]/10 text-xs text-[#574F7D]">
                        <span className="truncate">
                          {it.source ? `Nguồn: ${it.source}` : "Ghi chú cá nhân"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteExtraItem(it.id)}
                          className="text-rose-700 hover:underline font-semibold shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/45 rounded"
                        >
                          Xóa
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODAL: ADD / EDIT SCHEDULE EVENT */}
      {showEventModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="study-event-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowEventModal(false);
          }}
          className="fixed inset-0 z-50 bg-[#231E46]/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#362C68]/20 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 id="study-event-modal-title" className="font-black text-base text-[#231E46]">
                {editingEventId ? "Chi tiết buổi học" : "Thêm buổi học vào lịch"}
              </h3>
              <button
                type="button"
                onClick={() => setShowEventModal(false)}
                aria-label="Đóng hộp thoại buổi học"
                className="text-[#574F7D] hover:text-[#231E46] p-1 rounded-lg hover:bg-[#E9E8F8]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              aria-label="Tên buổi học"
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder={`Tên buổi học (vd: Ôn Kanji ${selectedLevel} Bài 12)`}
              className="w-full rounded-xl px-3.5 py-2 text-sm bg-[#F8F8FD] border border-[#362C68]/18 text-[#231E46] outline-none focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="ev-date-input" className="block text-xs font-bold text-[#574F7D] mb-1">Ngày học</label>
                <input
                  id="ev-date-input"
                  type="date"
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  className="w-full rounded-xl px-2.5 py-2 text-xs font-semibold bg-[#F8F8FD] border border-[#362C68]/18 text-[#231E46] outline-none focus:border-[#362C68]"
                />
              </div>
              <div>
                <label htmlFor="ev-skill-select" className="block text-xs font-bold text-[#574F7D] mb-1">Kỹ năng</label>
                <select
                  id="ev-skill-select"
                  value={evSkill}
                  onChange={(e) => setEvSkill(e.target.value as StudySkill)}
                  className="w-full rounded-xl px-2.5 py-2 text-xs font-semibold bg-[#F8F8FD] border border-[#362C68]/18 text-[#231E46] outline-none focus:border-[#362C68]"
                >
                  {(Object.keys(SKILL_META) as StudySkill[]).map((k) => (
                    <option key={k} value={k}>
                      {SKILL_META[k].name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="ev-start-input" className="block text-xs font-bold text-[#574F7D] mb-1">Bắt đầu</label>
                <input
                  id="ev-start-input"
                  type="time"
                  value={evStart}
                  onChange={(e) => setEvStart(e.target.value)}
                  className="w-full rounded-xl px-2.5 py-2 text-xs font-semibold bg-[#F8F8FD] border border-[#362C68]/18 text-[#231E46] outline-none focus:border-[#362C68]"
                />
              </div>
              <div>
                <label htmlFor="ev-end-input" className="block text-xs font-bold text-[#574F7D] mb-1">Kết thúc</label>
                <input
                  id="ev-end-input"
                  type="time"
                  value={evEnd}
                  onChange={(e) => setEvEnd(e.target.value)}
                  className="w-full rounded-xl px-2.5 py-2 text-xs font-semibold bg-[#F8F8FD] border border-[#362C68]/18 text-[#231E46] outline-none focus:border-[#362C68]"
                />
              </div>
            </div>

            <input
              type="text"
              aria-label="Ghi chú ngắn cho buổi học"
              value={evNote}
              onChange={(e) => setEvNote(e.target.value)}
              placeholder="Ghi chú ngắn (vd: Giáo trình Akira / Tự ôn)"
              className="w-full rounded-xl px-3.5 py-2 text-xs bg-[#F8F8FD] border border-[#362C68]/18 text-[#231E46] outline-none focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15"
            />

            <label className="flex items-center gap-2 text-xs font-semibold text-[#4E4978] cursor-pointer">
              <input
                type="checkbox"
                checked={evRemind}
                onChange={(e) => setEvRemind(e.target.checked)}
                className="accent-[#362C68]"
              />
              Bật nhắc lịch trước giờ học 10 phút
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#362C68]/10">
              {editingEventObj && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleEventDone(editingEventObj)}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/45"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {editingEventObj.done ? "Bỏ xong" : "Đã học"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowEventModal(false);
                      setSelectedDate(editingEventObj.date);
                      setMainTab("daily");
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#362C68]/18 text-xs font-bold text-[#362C68] hover:bg-[#E9E8F8]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                  >
                    📝 Ghi chép
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(editingEventObj.id)}
                    className="px-2 py-1.5 text-xs font-bold text-rose-700 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/45 rounded"
                  >
                    Xóa
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-[#362C68]/18 text-xs font-bold text-[#4E4978] hover:bg-[#E9E8F8]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleSaveEvent}
                  className="oasis-on-dark px-4 py-1.5 rounded-xl bg-[#362C68] hover:bg-[#282052] text-white text-xs font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                >
                  Lưu lịch
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD EXTRA KNOWLEDGE */}
      {showKbModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="study-kb-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowKbModal(false);
          }}
          className="fixed inset-0 z-50 bg-[#231E46]/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#362C68]/20 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 id="study-kb-modal-title" className="font-black text-base text-[#231E46]">
                Lưu kiến thức ngoài giáo trình
              </h3>
              <button
                type="button"
                onClick={() => setShowKbModal(false)}
                aria-label="Đóng hộp thoại lưu kiến thức"
                className="text-[#574F7D] hover:text-[#231E46] p-1 rounded-lg hover:bg-[#E9E8F8]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              aria-label="Tiêu đề cụm từ hoặc kiến thức"
              value={kbTitle}
              onChange={(e) => setKbTitle(e.target.value)}
              placeholder="Cụm từ / Kiến thức mới lạ (vd: 空気を読む — Đọc không khí)"
              className="w-full rounded-xl px-3.5 py-2 text-sm bg-[#F8F8FD] border border-[#362C68]/18 text-[#231E46] outline-none focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Chủ đề kiến thức"
                value={kbTag}
                onChange={(e) => setKbTag(e.target.value)}
                className="rounded-xl px-2.5 py-2 text-xs font-semibold bg-[#F8F8FD] border border-[#362C68]/18 text-[#231E46] outline-none focus:border-[#362C68]"
              >
                <option value="Khẩu ngữ">Khẩu ngữ</option>
                <option value="Văn hóa">Văn hóa</option>
                <option value="Công sở">Công sở</option>
                <option value="Thành ngữ">Thành ngữ</option>
                <option value="Mẹo riêng">Mẹo riêng</option>
              </select>
              <input
                type="text"
                aria-label="Nguồn gặp kiến thức"
                value={kbSource}
                onChange={(e) => setKbSource(e.target.value)}
                placeholder="Gặp ở đâu? (Anime, đời sống...)"
                className="rounded-xl px-2.5 py-2 text-xs bg-[#F8F8FD] border border-[#362C68]/18 text-[#231E46] outline-none focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15"
              />
            </div>
            <textarea
              rows={4}
              aria-label="Nội dung giải thích và ví dụ"
              value={kbBody}
              onChange={(e) => setKbBody(e.target.value)}
              placeholder="Giải thích theo cách hiểu của bạn + ví dụ thực tế..."
              className="w-full rounded-xl p-3 text-sm bg-[#F8F8FD] border border-[#362C68]/18 text-[#231E46] outline-none focus:border-[#362C68] focus:ring-2 focus:ring-[#362C68]/15"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowKbModal(false)}
                className="px-3.5 py-1.5 rounded-xl border border-[#362C68]/18 text-xs font-bold text-[#4E4978] hover:bg-[#E9E8F8]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveExtraItem}
                className="oasis-on-dark px-4 py-1.5 rounded-xl bg-[#362C68] hover:bg-[#282052] text-white text-xs font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
              >
                Lưu vào sổ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useMemo } from "react";
import {
  BookOpen,
  Layers,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  List,
  GraduationCap,
  BookMarked,
  Star,
  Lightbulb,
} from "lucide-react";
import { Vocabulary } from "../types";

export interface TextbookOption {
  id: string; // "ALL" or exact tag like "GT:Minna no Nihongo I"
  name: string;
  subtitle: string;
  badge: string;
  description: string;
  lessonRangeLabel: string;
  recommended?: boolean;
  accent: "indigo" | "emerald" | "amber" | "violet";
}

export const TEXTBOOK_CATALOG: Record<"N5" | "N4" | "N3" | "N2" | "N1", TextbookOption[]> = {
  N5: [
    {
      id: "GT:Minna no Nihongo I",
      name: "Minna no Nihongo I",
      subtitle: "Giáo trình Sơ cấp 1 chuẩn 3A Network",
      badge: "Phổ biến nhất • Bài 1–25",
      description:
        "Trọn bộ 25 bài học kinh điển cho người mới bắt đầu, kèm âm Hán Việt và nghĩa tiếng Việt sát giáo trình lớp học.",
      lessonRangeLabel: "Bài 1 – Bài 25",
      recommended: true,
      accent: "indigo",
    },
    {
      id: "GT:Tango N5",
      name: "Tango N5 (1.000 Từ Vựng JLPT N5)",
      subtitle: "はじめての日本語能力試験 N5 単語1000",
      badge: "Giáo trình Tango • 10 Chương",
      description:
        "Giáo trình Tango N5 nổi tiếng chia theo 10 chương chủ đề thực tế, đầy đủ câu ví dụ song ngữ Nhật – Việt cho từng từ.",
      lessonRangeLabel: "10 Chương chủ đề",
      accent: "violet",
    },
    {
      id: "GT:JLPT N5 Chuẩn",
      name: "JLPT N5 Cốt lõi (Ôn nhanh)",
      subtitle: "Từ vựng trọng tâm thi JLPT N5 + Câu ví dụ",
      badge: "Luyện thi N5",
      description:
        "Hệ thống từ vựng cốt lõi bám sát đề thi JLPT N5 kèm câu ví dụ ngữ cảnh Nhật – Việt giúp ghi nhớ tự nhiên.",
      lessonRangeLabel: "Chia 25 chủ đề",
      accent: "emerald",
    },
    {
      id: "ALL",
      name: "Tất cả kho từ vựng N5",
      subtitle: "Tổng hợp đầy đủ không trùng lặp",
      badge: "Kho toàn diện",
      description:
        "Gộp toàn bộ từ vựng N5 từ Minna no Nihongo I, Tango N5, JLPT N5 Chuẩn và các bộ từ bạn tự nạp thêm.",
      lessonRangeLabel: "Toàn bộ kho N5",
      accent: "amber",
    },
  ],
  N4: [
    {
      id: "GT:Minna no Nihongo II",
      name: "Minna no Nihongo II",
      subtitle: "Giáo trình Sơ cấp 2 chuẩn Bài 26–50",
      badge: "Phổ biến nhất • Bài 26–50",
      description:
        "Tiếp nối trọn vẹn 25 bài Sơ cấp 2 (Bài 26 đến Bài 50) kèm âm Hán Việt chuẩn xác, tạo nền tảng vững cho N4.",
      lessonRangeLabel: "Bài 26 – Bài 50",
      recommended: true,
      accent: "indigo",
    },
    {
      id: "GT:Tango N4",
      name: "Tango N4 (Từ Vựng JLPT N4)",
      subtitle: "はじめての日本語能力試験 N4 単語1500",
      badge: "Giáo trình Tango • 7 Chương",
      description:
        "Bộ giáo trình Tango N4 sắp xếp theo từng chương chủ đề đời sống kèm câu ví dụ song ngữ giúp nhớ ngữ cảnh cực nhanh.",
      lessonRangeLabel: "7 Chương chủ đề",
      accent: "violet",
    },
    {
      id: "GT:JLPT N4 Chuẩn",
      name: "JLPT N4 Cốt lõi (Ôn nhanh)",
      subtitle: "Từ vựng trọng điểm kèm ví dụ song ngữ",
      badge: "Ôn nhanh N4",
      description:
        "Tuyển chọn các từ vựng N4 hay gặp nhất kèm câu ví dụ đầy đủ, phù hợp để ôn nhanh trước kỳ thi.",
      lessonRangeLabel: "Trọng tâm N4",
      accent: "emerald",
    },
    {
      id: "ALL",
      name: "Tất cả kho từ vựng N4",
      subtitle: "Tổng hợp đầy đủ không trùng lặp",
      badge: "Kho toàn diện",
      description:
        "Học toàn bộ kho từ vựng N4 đầy đủ (Minna II + Tango N4 + N4 Cốt lõi) trong thư viện ShiroKoto.",
      lessonRangeLabel: "Toàn bộ kho N4",
      accent: "amber",
    },
  ],
  N3: [
    {
      id: "GT:Mimikara Oboeru N3",
      name: "Mimikara Oboeru N3 (Goi)",
      subtitle: "耳から覚える N3 — Học qua tai nhớ sâu",
      badge: "Kinh điển luyện thi N3",
      description:
        "Giáo trình luyện thi từ vựng N3 nổi tiếng nhất với 870 từ trọng điểm, đầy đủ câu ví dụ thực tế sát đề JLPT.",
      lessonRangeLabel: "12 Unit trọng điểm",
      recommended: true,
      accent: "indigo",
    },
    {
      id: "GT:Tango N3",
      name: "Tango N3 (2.000 Từ Vựng JLPT N3)",
      subtitle: "はじめての日本語能力試験 N3 単語2000",
      badge: "Giáo trình Tango • 12 Chương",
      description:
        "Trọn bộ giáo trình Tango N3 (2.000 từ) chia theo 12 chương chủ đề thực tế kèm câu ví dụ song ngữ Nhật – Việt.",
      lessonRangeLabel: "12 Chương chủ đề",
      accent: "violet",
    },
    {
      id: "GT:Akira N3",
      name: "Akira Education N3 (93 trang)",
      subtitle: "Danh sách từ vựng JLPT N3 tổng hợp đầy đủ",
      badge: "Đầy đủ nhất",
      description:
        "Trọn bộ tài liệu 93 trang từ vựng ôn thi JLPT N3 của Akira Education, đã chuẩn hóa chữ Hán, Hiragana và nghĩa tiếng Việt.",
      lessonRangeLabel: "Tổng hợp theo bảng chữ cái",
      accent: "emerald",
    },
    {
      id: "GT:JLPT N3 Mở rộng",
      name: "JLPT N3 Mở rộng (Soumatome / Tổng hợp)",
      subtitle: "Mở rộng vốn từ Trung cấp & Đọc hiểu",
      badge: "Bổ trợ N3",
      description:
        "Bổ sung kho từ ghép Hán tự và từ vựng trung cấp thường xuất hiện trong phần Đọc hiểu – Từ vựng JLPT N3.",
      lessonRangeLabel: "Chia bài ôn tập",
      accent: "emerald",
    },
    {
      id: "ALL",
      name: "Tất cả kho từ vựng N3",
      subtitle: "Gộp Mimikara + Tango + Akira + N3 Mở rộng",
      badge: "Kho toàn diện",
      description:
        "Bao quát toàn bộ kho từ vựng N3 không trùng lặp giúp bạn không bỏ sót bất kỳ từ nào trước ngày thi.",
      lessonRangeLabel: "Toàn bộ kho N3",
      accent: "amber",
    },
  ],
  N2: [
    {
      id: "GT:Mimikara Oboeru N2",
      name: "Mimikara Oboeru N2 (Goi)",
      subtitle: "耳から覚える N2 — Trung-Cao cấp",
      badge: "Chuẩn luyện thi N2",
      description:
        "Trọn bộ 1.100+ từ vựng trọng điểm chuẩn JLPT N2 kèm chữ Hán, Hiragana và nghĩa tiếng Việt rõ ràng.",
      lessonRangeLabel: "Chia bài N2",
      recommended: true,
      accent: "indigo",
    },
    {
      id: "GT:Tango N2",
      name: "Tango N2 (2.500 Từ Vựng JLPT N2)",
      subtitle: "はじめての日本語能力試験 N2 単語2500",
      badge: "Giáo trình Tango • 12 Chương",
      description:
        "Bộ giáo trình Tango N2 (2.500 từ) bám sát đề thi JLPT N2 kèm ví dụ thực tế và dịch nghĩa tiếng Việt chuẩn.",
      lessonRangeLabel: "12 Chương chủ đề",
      accent: "violet",
    },
    {
      id: "ALL",
      name: "Tất cả kho từ vựng N2",
      subtitle: "Tổng hợp đầy đủ kho N2",
      badge: "Kho toàn diện",
      description:
        "Toàn bộ từ vựng N2 (Mimikara N2 + Tango N2) cùng từ vựng bạn tự nhập từ Excel/CSV.",
      lessonRangeLabel: "Toàn bộ kho N2",
      accent: "amber",
    },
  ],
  N1: [
    {
      id: "GT:Mimikara Oboeru N1",
      name: "Mimikara Oboeru N1 (Goi)",
      subtitle: "耳から覚える N1 — Chinh phục đỉnh cao",
      badge: "Chuẩn cao cấp N1",
      description:
        "Trọn bộ 1.100+ từ vựng học thuật, báo chí và giao tiếp nâng cao chuẩn cấu trúc đề thi JLPT N1.",
      lessonRangeLabel: "Chia bài N1",
      recommended: true,
      accent: "indigo",
    },
    {
      id: "GT:Tango N1",
      name: "Tango N1 (3.000 Từ Vựng JLPT N1)",
      subtitle: "はじめての日本語能力試験 N1 単語3000",
      badge: "Giáo trình Tango • 14 Chương",
      description:
        "Trọn bộ giáo trình Tango N1 (3.000 từ) phân chia theo 14 chương chủ đề học thuật & đời sống kèm câu ví dụ song ngữ.",
      lessonRangeLabel: "14 Chương chủ đề",
      accent: "violet",
    },
    {
      id: "ALL",
      name: "Tất cả kho từ vựng N1",
      subtitle: "Tổng hợp đầy đủ kho N1",
      badge: "Kho toàn diện",
      description:
        "Toàn bộ từ vựng N1 (Mimikara N1 + Tango N1) cùng các bộ từ bạn tự nạp thêm.",
      lessonRangeLabel: "Toàn bộ kho N1",
      accent: "amber",
    },
  ],
};

export function matchesTextbook(v: Vocabulary, textbookId: string | null | undefined): boolean {
  if (!textbookId || textbookId === "ALL") return true;
  const tags = Array.isArray(v.tags) ? v.tags : [];
  return tags.includes(textbookId);
}

export function getVocabExplicitLesson(v: Vocabulary): number | undefined {
  if (typeof v.lesson === "number" && Number.isFinite(v.lesson) && v.lesson > 0) {
    return v.lesson;
  }
  const tags = Array.isArray(v.tags) ? v.tags : [];
  for (const t of tags) {
    const m = typeof t === "string" && t.match(/^Bài\s*(\d+)$/i);
    if (m) return parseInt(m[1], 10);
  }
  return undefined;
}

export function getVocabDisplayTags(tags?: string[]): { label: string; kind: "hanviet" | "normal" }[] {
  if (!Array.isArray(tags)) return [];
  const out: { label: string; kind: "hanviet" | "normal" }[] = [];
  for (const raw of tags) {
    if (typeof raw !== "string") continue;
    const t = raw.trim();
    if (!t) continue;
    if (t.startsWith("GT:")) continue;
    if (/^Bài\s*\d+$/i.test(t)) continue;
    if (t.startsWith("HV:")) {
      const hv = t.slice(3).trim();
      if (hv) out.push({ label: `Hán Việt: ${hv}`, kind: "hanviet" });
      continue;
    }
    out.push({ label: `#${t}`, kind: "normal" });
  }
  return out;
}

export function getTextbookLabel(level: "N5" | "N4" | "N3" | "N2" | "N1", textbookId: string | null): string {
  if (!textbookId || textbookId === "ALL") return `Tất cả kho từ vựng ${level}`;
  const found = (TEXTBOOK_CATALOG[level] || []).find((tb) => tb.id === textbookId);
  if (found) return found.name;
  return textbookId.startsWith("GT:") ? textbookId.slice(3) : textbookId;
}

interface TextbookSelectorProps {
  level: "N5" | "N4" | "N3" | "N2" | "N1";
  levelVocabs: Vocabulary[];
  learnedVocabIds: string[];
  selectedTextbook: string | null;
  onSelectTextbook: (textbookId: string, initialViewMode?: "swipe" | "list") => void;
  onOpenImport?: () => void;
}

const ACCENT_STYLES: Record<
  TextbookOption["accent"],
  {
    ring: string;
    badgeBg: string;
    iconBg: string;
    btnBg: string;
    barBg: string;
  }
> = {
  indigo: {
    ring: "hover:border-[#362C68]/45",
    badgeBg: "bg-[#E9E8F8] text-[#362C68]",
    iconBg: "bg-gradient-to-br from-[#362C68] to-[#584AA8] text-white",
    btnBg: "bg-[#362C68] hover:bg-[#231E46] text-white",
    barBg: "from-[#362C68] to-[#8DB9F0]",
  },
  emerald: {
    ring: "hover:border-[#3D75C4]/50",
    badgeBg: "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
    iconBg: "bg-gradient-to-br from-[#356CBE] to-[#5E93DE] text-white",
    btnBg: "bg-[#3D75C4] hover:bg-[#2D5FA8] text-white",
    barBg: "from-[#356CBE] to-[#659BE6]",
  },
  amber: {
    ring: "hover:border-[#D97757]/50",
    badgeBg: "bg-[#FFF3EC] text-[#9A4225] border border-[#F5B69E]/60",
    iconBg: "bg-gradient-to-br from-[#B85A3A] to-[#D97757] text-white",
    btnBg: "bg-[#231E46] hover:bg-[#362C68] text-white",
    barBg: "from-[#D97757] to-[#F5B69E]",
  },
  violet: {
    ring: "hover:border-violet-500/45",
    badgeBg: "bg-violet-50 text-violet-700 border border-violet-200/80",
    iconBg: "bg-gradient-to-br from-violet-600 to-indigo-600 text-white",
    btnBg: "bg-violet-700 hover:bg-violet-800 text-white",
    barBg: "from-violet-600 to-indigo-400",
  },
};

export const TextbookSelector: React.FC<TextbookSelectorProps> = ({
  level,
  levelVocabs,
  learnedVocabIds,
  selectedTextbook,
  onSelectTextbook,
  onOpenImport,
}) => {
  const learnedSet = useMemo(() => new Set(learnedVocabIds), [learnedVocabIds]);

  const options = useMemo(() => {
    const base = TEXTBOOK_CATALOG[level] || [];
    const knownIds = new Set(base.map((b) => b.id));
    const customTags = new Set<string>();
    for (const v of levelVocabs) {
      for (const t of v.tags || []) {
        if (typeof t === "string" && t.startsWith("GT:") && !knownIds.has(t)) {
          customTags.add(t);
        }
      }
    }
    const dynamicOptions: TextbookOption[] = Array.from(customTags).map((tag) => ({
      id: tag,
      name: tag.slice(3),
      subtitle: `Giáo trình bổ sung cấp độ ${level}`,
      badge: "Giáo trình tùy chỉnh",
      description: `Bộ từ vựng ${level} theo giáo trình ${tag.slice(3)}.`,
      lessonRangeLabel: "Theo bài học",
      accent: "violet",
    }));

    // Insert custom textbooks before "ALL"
    const allIdx = base.findIndex((b) => b.id === "ALL");
    const combined =
      allIdx >= 0
        ? [...base.slice(0, allIdx), ...dynamicOptions, ...base.slice(allIdx)]
        : [...base, ...dynamicOptions];

    return combined.map((opt) => {
      const items = levelVocabs.filter((v) => matchesTextbook(v, opt.id));
      let learned = 0;
      const lessons = new Set<number>();
      for (const item of items) {
        if (learnedSet.has(item.id)) learned++;
        const l = getVocabExplicitLesson(item);
        if (l) lessons.add(l);
      }
      const sortedLessons = Array.from(lessons).sort((a, b) => a - b);
      const dynamicRange =
        sortedLessons.length > 1
          ? `Bài ${sortedLessons[0]} – Bài ${sortedLessons[sortedLessons.length - 1]} (${sortedLessons.length} bài)`
          : opt.lessonRangeLabel;

      return {
        ...opt,
        count: items.length,
        learned,
        progressPct: items.length > 0 ? Math.round((learned / items.length) * 100) : 0,
        computedLessonRange: dynamicRange,
      };
    });
  }, [level, levelVocabs, learnedSet]);

  const totalLearnedInLevel = useMemo(
    () => levelVocabs.filter((v) => learnedSet.has(v.id)).length,
    [levelVocabs, learnedSet]
  );

  return (
    <div className="space-y-6">
      {/* Header Hero Banner */}
      <div className="rounded-[1.75rem] bg-white/90 border border-[#362C68]/14 p-6 sm:p-7 shadow-[0_14px_34px_-16px_rgba(54,44,104,0.22)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9E8F8] text-[#362C68] text-xs font-extrabold">
              <GraduationCap className="w-4 h-4" />
              Chọn Giáo Trình Trước Khi Học • JLPT {level}
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-[#231E46] tracking-tight">
              Chọn bộ giáo trình từ vựng {level} của bạn
            </h3>
            <p className="text-sm text-[#574F7D] max-w-2xl leading-relaxed">
              Mỗi giáo trình có lộ trình bài học và phong cách giải nghĩa riêng (như{" "}
              <strong className="text-[#231E46]">Minna no Nihongo</strong>,{" "}
              <strong className="text-[#231E46]">Mimikara Oboeru</strong>, hoặc bộ{" "}
              <strong className="text-[#231E46]">JLPT Chuẩn</strong>). Hãy chọn giáo trình bạn đang theo học để mở
              Flashcard Quẹt 3D đúng từng bài.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex-1 sm:flex-none px-4 py-3 rounded-2xl bg-[#F4F5FC] border border-[#362C68]/10 text-center min-w-[125px]">
              <div className="text-[11px] font-bold text-[#574F7D] uppercase tracking-wider">Tổng kho {level}</div>
              <div className="text-2xl font-black text-[#231E46] mt-0.5 tabular-nums">
                {levelVocabs.length.toLocaleString("vi-VN")} <span className="text-xs font-bold text-[#574F7D]">từ</span>
              </div>
            </div>
            <div className="flex-1 sm:flex-none px-4 py-3 rounded-2xl bg-emerald-50/90 border border-emerald-200/80 text-center min-w-[125px]">
              <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Đã thuộc</div>
              <div className="text-2xl font-black text-emerald-700 mt-0.5 tabular-nums">
                {totalLearnedInLevel.toLocaleString("vi-VN")}{" "}
                <span className="text-xs font-bold text-emerald-700">từ</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Textbook Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {options.map((tb) => {
          const style = ACCENT_STYLES[tb.accent];
          const isCurrent = selectedTextbook === tb.id;
          return (
            <div
              key={tb.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectTextbook(tb.id, "swipe")}
              onKeyDown={(e) => {
                if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onSelectTextbook(tb.id, "swipe");
                }
              }}
              className={`group relative rounded-[1.75rem] bg-white/95 border-2 transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between cursor-pointer shadow-[0_12px_28px_-16px_rgba(54,44,104,0.22)] hover:-translate-y-1 hover:shadow-[0_20px_38px_-16px_rgba(54,44,104,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68] ${
                isCurrent ? "border-[#362C68] ring-4 ring-[#8DB9F0]/25" : `border-[#362C68]/12 ${style.ring}`
              }`}
            >
              {/* Top Glossy Accent Line */}
              <div className="pointer-events-none absolute top-0 inset-x-6 h-[3px] rounded-b-full bg-gradient-to-r from-transparent via-[#8DB9F0]/70 to-transparent" />

              <div className="space-y-4">
                {/* Icon & Badges Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className={`oasis-on-dark w-12 h-12 rounded-2xl flex items-center justify-center shadow-md shrink-0 ${style.iconBg}`}>
                    {tb.id === "ALL" ? <Layers className="w-6 h-6" /> : <BookMarked className="w-6 h-6" />}
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {tb.recommended && (
                      <span className="oasis-on-dark inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#362C68] text-white text-[11px] font-extrabold shadow-xs">
                        <Star className="w-3 h-3 fill-[#F5B69E] text-[#F5B69E]" /> Khuyên dùng
                      </span>
                    )}
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${style.badgeBg}`}>
                      {tb.badge}
                    </span>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h4 className="text-xl font-black text-[#231E46] group-hover:text-[#362C68] transition-colors">
                    {tb.name}
                  </h4>
                  <p className="text-xs font-bold text-[#574F7D] mt-0.5">{tb.subtitle}</p>
                  <p className="text-xs text-[#574F7D] leading-relaxed mt-2.5">{tb.description}</p>
                </div>

                {/* Stats Box */}
                <div className="rounded-2xl bg-[#F6F7FD] border border-[#362C68]/10 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#574F7D] flex items-center gap-1.5 min-w-0 truncate">
                      <BookOpen className="w-3.5 h-3.5 text-[#362C68] shrink-0" />
                      <span className="truncate">{tb.computedLessonRange}</span>
                    </span>
                    <span className="font-black text-[#231E46] text-sm shrink-0 tabular-nums">
                      {tb.count.toLocaleString("vi-VN")} từ
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#574F7D]">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Tiến độ ghi nhớ: {tb.learned}/{tb.count}
                      </span>
                      <span className="text-[#362C68] tabular-nums">{tb.progressPct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#E5E7F5] overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${style.barBg} transition-all duration-300`}
                        style={{ width: `${Math.max(tb.progressPct, tb.learned > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-4 border-t border-[#362C68]/10 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTextbook(tb.id, "swipe");
                  }}
                  className={`oasis-on-dark flex-1 py-2.5 px-3 sm:px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 ${style.btnBg}`}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Bắt đầu học Flashcard</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTextbook(tb.id, "list");
                  }}
                  title="Mở dạng danh sách chi tiết"
                  aria-label={`Mở ${tb.name} dạng danh sách chi tiết`}
                  className="py-2.5 px-3 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-xs font-extrabold flex items-center justify-center gap-1 transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Note + Quick Import */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl bg-white/75 border border-[#362C68]/10 px-5 py-3.5 text-xs text-[#574F7D]">
        <span className="flex items-start gap-2">
          <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            Mẹo: Toàn bộ tiến độ học và từ vựng của bạn luôn được lưu trữ đồng bộ trên <strong className="text-[#231E46]">ShiroKoto</strong>. Bạn có thể bấm{" "}
            <strong className="text-[#231E46]">“Đổi giáo trình”</strong> bất cứ lúc nào ngay trong lúc học.
          </span>
        </span>
        {onOpenImport && (
          <button
            type="button"
            onClick={onOpenImport}
            className="shrink-0 font-extrabold text-[#362C68] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68]/45 rounded"
          >
            + Nạp thêm từ vựng từ Excel / CSV →
          </button>
        )}
      </div>
    </div>
  );
};

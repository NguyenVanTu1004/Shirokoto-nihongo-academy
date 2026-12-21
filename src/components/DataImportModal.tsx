/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import {
  X,
  Upload,
  FileSpreadsheet,
  ClipboardList,
  Download,
  CheckCircle2,
  AlertCircle,
  Zap,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Vocabulary, Kanji } from "../types";

interface DataImportModalProps {
  isOpen: boolean;
  initialType?: "vocab" | "kanji";
  defaultLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  existingVocabs: Vocabulary[];
  existingKanjis: Kanji[];
  onClose: () => void;
  onImportVocabs: (items: Vocabulary[], addToSrs: boolean) => void;
  onImportKanjis: (items: Kanji[], addToSrs: boolean) => void;
}

export const DataImportModal: React.FC<DataImportModalProps> = ({
  isOpen,
  initialType = "vocab",
  defaultLevel,
  existingVocabs,
  existingKanjis,
  onClose,
  onImportVocabs,
  onImportKanjis,
}) => {
  const [dataType, setDataType] = useState<"vocab" | "kanji">(initialType);
  const [inputMode, setInputMode] = useState<"file" | "paste">("file");
  const [jlptLevel, setJlptLevel] = useState<"N5" | "N4" | "N3" | "N2" | "N1">(defaultLevel);
  const [pasteText, setPasteText] = useState("");
  const [selectedFileName, setSelectedFileName] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [previewItems, setPreviewItems] = useState<any[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [warnings, setWarnings] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [addToSrs, setAddToSrs] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const isDuplicate = (item: any): boolean => {
    if (dataType === "kanji") {
      return existingKanjis.some((k) => k.kanji === item.kanji);
    }
    return existingVocabs.some((v) => v.word === item.word && v.hiragana === item.hiragana);
  };

  const runServerParse = async (payload: {
    dataType: "vocab" | "kanji";
    jlptLevel: string;
    text?: string;
    fileBase64?: string;
    fileName?: string;
  }) => {
    setIsParsing(true);
    setErrorMsg("");
    setWarnings([]);
    try {
      const res = await fetch("/api/import/structured", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Không thể phân tích dữ liệu.");
      }
      const items = Array.isArray(json.items) ? json.items : [];
      setPreviewItems(items);
      setWarnings(Array.isArray(json.warnings) ? json.warnings : []);
      const nonDupSet = new Set<number>();
      items.forEach((it: any, idx: number) => {
        if (!isDuplicate(it)) nonDupSet.add(idx);
      });
      setSelectedIndices(nonDupSet);
      if (items.length === 0) {
        setErrorMsg("Không tìm thấy dòng hợp lệ nào. Hãy kiểm tra lại định dạng cột hoặc tải file mẫu CSV.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Lỗi kết nối máy chủ phân tích.");
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = typeof reader.result === "string" ? reader.result : "";
      runServerParse({
        dataType,
        jlptLevel,
        fileBase64: base64,
        fileName: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleParsePaste = () => {
    if (!pasteText.trim()) {
      setErrorMsg("Vui lòng dán danh sách từ vựng hoặc Kanji trước khi phân tích.");
      return;
    }
    runServerParse({
      dataType,
      jlptLevel,
      text: pasteText,
    });
  };

  const handleDownloadTemplate = () => {
    const csv =
      dataType === "vocab"
        ? "\uFEFFword,hiragana,meaning_vi,meaning_en,jlpt_level,example_sentence,example_sentence_vi\n食べる,たべる,Ăn,To eat,N5,毎日朝ごはんを食べます。,Mỗi ngày tôi ăn sáng.\n図書館,としょかん,Thư viện,Library,N5,図書館で本を読みます。,Tôi đọc sách ở thư viện."
        : "\uFEFFkanji,meaning_vi,meaning_en,onyomi,kunyomi,jlpt_level,stroke_count,radicals\n桜,Anh (hoa anh đào),cherry blossom,オウ,さくら,N3,10,木 (Mộc)\n夢,Mộng (giấc mơ),dream,ム,ゆめ,N3,13,夕 (Tịch)";

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = dataType === "vocab" ? "ShiroKoto_Mau_TuVung.csv" : "ShiroKoto_Mau_Kanji.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleConfirmImport = () => {
    const chosen = previewItems.filter((_, idx) => selectedIndices.has(idx));
    if (chosen.length === 0) {
      setErrorMsg("Hãy chọn ít nhất 1 mục hợp lệ để nạp vào hệ thống.");
      return;
    }
    if (dataType === "kanji") {
      onImportKanjis(chosen as Kanji[], addToSrs);
    } else {
      onImportVocabs(chosen as Vocabulary[], addToSrs);
    }
    setPreviewItems([]);
    setPasteText("");
    setSelectedFileName("");
    onClose();
  };

  const toggleIndex = (idx: number) => {
    setSelectedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#231E46]/45 backdrop-blur-sm">
      <div className="bg-white rounded-3xl border border-[#362C68]/15 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#E9E8F8] via-white to-[#FFF3ED] border-b border-[#362C68]/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#362C68] text-white flex items-center justify-center shadow-sm">
              <Zap className="w-5 h-5 text-[#F5B69E]" />
            </div>
            <div>
              <h3 className="text-lg font-black text-[#231E46]">Nạp dữ liệu siêu tốc (100% không tốn AI)</h3>
              <p className="text-xs text-[#574F7D]">
                Hỗ trợ Excel (.xlsx/.xls), CSV, JSON hoặc dán danh sách nhiều dòng • Xử lý tức thì dưới 1 giây
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[#E9E8F8] text-[#574F7D] hover:text-[#231E46] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Type & Level Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex bg-[#E9E8F8] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setDataType("vocab");
                  setPreviewItems([]);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-extrabold transition ${
                  dataType === "vocab" ? "bg-[#362C68] text-white shadow-xs" : "text-[#574F7D] hover:text-[#231E46]"
                }`}
              >
                Từ vựng (Flashcard)
              </button>
              <button
                type="button"
                onClick={() => {
                  setDataType("kanji");
                  setPreviewItems([]);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-extrabold transition ${
                  dataType === "kanji" ? "bg-[#362C68] text-white shadow-xs" : "text-[#574F7D] hover:text-[#231E46]"
                }`}
              >
                Thư viện Kanji
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#574F7D]">Cấp độ mặc định:</span>
              <select
                value={jlptLevel}
                onChange={(e) => setJlptLevel(e.target.value as any)}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#362C68]/20 text-xs font-extrabold text-[#231E46]"
              >
                {(["N5", "N4", "N3", "N2", "N1"] as const).map((lv) => (
                  <option key={lv} value={lv}>
                    JLPT {lv}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="px-3 py-1.5 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#362C68] text-xs font-bold flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" /> Tải mẫu CSV
              </button>
            </div>
          </div>

          {/* Input Mode Tabs */}
          <div className="flex gap-2 border-b border-[#362C68]/10 pb-2">
            <button
              type="button"
              onClick={() => setInputMode("file")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                inputMode === "file" ? "bg-[#362C68] text-white" : "bg-[#F4F5FC] text-[#574F7D]"
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" /> Tải file Excel / CSV / JSON
            </button>
            <button
              type="button"
              onClick={() => setInputMode("paste")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                inputMode === "paste" ? "bg-[#362C68] text-white" : "bg-[#F4F5FC] text-[#574F7D]"
              }`}
            >
              <ClipboardList className="w-4 h-4" /> Dán nhanh nhiều dòng
            </button>
          </div>

          {inputMode === "file" ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#8DB9F0] hover:border-[#362C68] bg-[#F7F9FF] hover:bg-[#EEF3FF] rounded-2xl p-8 text-center cursor-pointer transition"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.json,.txt"
                className="hidden"
                onChange={handleFileChange}
              />
              <Upload className="w-10 h-10 text-[#362C68] mx-auto mb-2.5" />
              <p className="font-extrabold text-[#231E46] text-sm">
                {selectedFileName ? `Đã chọn: ${selectedFileName}` : "Bấm chọn file Excel (.xlsx, .xls), CSV hoặc JSON"}
              </p>
              <p className="text-xs text-[#574F7D] mt-1">
                {dataType === "vocab"
                  ? "Tên cột gợi ý: word, hiragana, meaning_vi, jlpt_level, example_sentence"
                  : "Tên cột gợi ý: kanji, meaning_vi, onyomi, kunyomi, jlpt_level, stroke_count"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                rows={6}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={
                  dataType === "vocab"
                    ? "Mỗi dòng 1 từ (phân tách bằng | hoặc Tab):\n食べる | たべる | Ăn | N5 | 朝ご飯を食べます。\n図書館 | としょかん | Thư viện | N5"
                    : "Mỗi dòng 1 Kanji (Kanji | Nghĩa | Onyomi | Kunyomi | Cấp độ | Số nét):\n桜 | Anh (hoa anh đào) | オウ | さくら | N3 | 10\n夢 | Mộng (giấc mơ) | ム | ゆめ | N3 | 13"
                }
                className="w-full rounded-2xl border border-[#362C68]/20 bg-[#F9FAFF] p-3.5 text-sm text-[#231E46] font-mono focus:outline-none focus:ring-2 focus:ring-[#362C68]/30"
              />
              <button
                type="button"
                onClick={handleParsePaste}
                disabled={isParsing}
                className="px-5 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold flex items-center gap-2 transition disabled:opacity-50"
              >
                {isParsing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Phân tích & Xem trước ngay
              </button>
            </div>
          )}

          {isParsing && (
            <div className="flex items-center justify-center gap-2 py-4 text-sm font-bold text-[#362C68]">
              <Loader2 className="w-5 h-5 animate-spin" /> Đang đọc cấu trúc dữ liệu...
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
            </div>
          )}

          {warnings.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs space-y-1">
              <div className="font-bold">Lưu ý bỏ qua ({warnings.length} dòng):</div>
              <div className="max-h-16 overflow-y-auto text-[11px]">{warnings.slice(0, 5).join(" • ")}</div>
            </div>
          )}

          {/* Preview Table */}
          {previewItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#231E46] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Xem trước {previewItems.length} mục (Đã chọn nạp: {selectedIndices.size})
                </span>
                <label className="flex items-center gap-2 text-xs font-bold text-[#362C68] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addToSrs}
                    onChange={(e) => setAddToSrs(e.target.checked)}
                    className="rounded accent-[#362C68]"
                  />
                  Tự động tạo thẻ ôn SRS (SM-2)
                </label>
              </div>

              <div className="max-h-60 overflow-y-auto border border-[#362C68]/15 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#E9E8F8] text-[#231E46] sticky top-0">
                    <tr>
                      <th className="p-2.5 w-10 text-center">Chọn</th>
                      <th className="p-2.5">{dataType === "vocab" ? "Từ vựng" : "Kanji"}</th>
                      <th className="p-2.5">{dataType === "vocab" ? "Hiragana" : "On / Kun"}</th>
                      <th className="p-2.5">Nghĩa tiếng Việt</th>
                      <th className="p-2.5">Cấp</th>
                      <th className="p-2.5">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#362C68]/10 bg-white">
                    {previewItems.map((it, idx) => {
                      const dup = isDuplicate(it);
                      return (
                        <tr key={idx} className={dup ? "bg-amber-50/50" : "hover:bg-[#F7F8FE]"}>
                          <td className="p-2.5 text-center">
                            <input
                              type="checkbox"
                              checked={selectedIndices.has(idx)}
                              onChange={() => toggleIndex(idx)}
                              className="accent-[#362C68]"
                            />
                          </td>
                          <td className="p-2.5 font-black text-[#231E46]">
                            {dataType === "vocab" ? it.word : it.kanji}
                          </td>
                          <td className="p-2.5 text-[#574F7D]">
                            {dataType === "vocab"
                              ? it.hiragana
                              : `${(it.onyomi || []).join(", ")} / ${(it.kunyomi || []).join(", ")}`}
                          </td>
                          <td className="p-2.5 font-medium text-[#231E46]">{it.meaning_vi}</td>
                          <td className="p-2.5">
                            <span className="px-2 py-0.5 rounded bg-[#E9E8F8] text-[#362C68] font-bold">
                              {it.jlpt_level}
                            </span>
                          </td>
                          <td className="p-2.5">
                            {dup ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                                Trùng sẵn có
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                                Hợp lệ (Mới)
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F7F8FE] border-t border-[#362C68]/10 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#574F7D] hover:bg-[#E9E8F8] transition"
          >
            Đóng lại
          </button>
          <button
            type="button"
            onClick={handleConfirmImport}
            disabled={selectedIndices.size === 0}
            className="px-6 py-2.5 rounded-xl bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-extrabold shadow-md disabled:opacity-40 transition"
          >
            Nạp ngay {selectedIndices.size} mục vào ShiroKoto
          </button>
        </div>
      </div>
    </div>
  );
};

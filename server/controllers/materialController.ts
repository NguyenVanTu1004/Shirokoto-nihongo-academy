/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const rawMammoth = require("mammoth");
const mammoth = rawMammoth.default || rawMammoth;

const UPLOAD_DIR = path.resolve(process.cwd(), "uploads", "materials");
const META_FILE = path.join(UPLOAD_DIR, "metadata.json");
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25MB

export interface StoredMaterialRecord {
  id: string;
  title: string;
  type: "pdf" | "excel" | "word" | "audio" | "image" | "other";
  fileSize: string;
  fileName: string;
  storedFileName?: string;
  externalUrl?: string;
  description: string;
  jlptLevel: "ALL" | "N1" | "N2" | "N3" | "N4" | "N5";
  category: string;
  uploadedBy: string;
  uploadedAt: string;
  downloadCount: number;
  source?: "local" | "external";
}

function ensureStorageDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function detectTypeFromExt(ext: string): StoredMaterialRecord["type"] {
  const lower = ext.toLowerCase();
  if (lower === ".pdf") return "pdf";
  if ([".xlsx", ".xls", ".csv"].includes(lower)) return "excel";
  if ([".doc", ".docx"].includes(lower)) return "word";
  if ([".mp3", ".wav", ".ogg", ".m4a"].includes(lower)) return "audio";
  if ([".png", ".jpg", ".jpeg", ".webp"].includes(lower)) return "image";
  return "other";
}

function getMimeType(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  const map: Record<string, string> = {
    ".pdf": "application/pdf",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".xls": "application/vnd.ms-excel",
    ".csv": "text/csv; charset=utf-8",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".doc": "application/msword",
    ".txt": "text/plain; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
  };
  return map[ext] || "application/octet-stream";
}

function seedDefaultMaterialsIfNeeded(): StoredMaterialRecord[] {
  ensureStorageDir();
  if (fs.existsSync(META_FILE)) {
    try {
      const raw = fs.readFileSync(META_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch {
      // regenerate below
    }
  }

  // Only real authentic PDF textbooks & curated external links (zero synthetic mock files)
  const seeded: StoredMaterialRecord[] = [
    {
      id: "mat_gh_80_bo_thu",
      title: "80 Bộ Thủ Kanji Cơ Bản Nhất Trong Tiếng Nhật (PDF Gốc)",
      type: "pdf",
      fileSize: "136.9 KB",
      fileName: "80_bo_thu_kanji_co_ban.pdf",
      storedFileName: "gh_80_bo_thu_kanji.pdf",
      description: "Tài liệu PDF kéo trực tiếp từ kho github.com/hainvit/tieng-nhat — tổng hợp 80 bộ thủ Kanji cốt lõi giúp nhớ nhanh chữ Hán N5–N1.",
      jlptLevel: "ALL",
      category: "Từ vựng & Kanji",
      uploadedBy: "hainvit/tieng-nhat (GitHub)",
      uploadedAt: "2026-03-11",
      downloadCount: 318,
      source: "local",
    },
    {
      id: "mat_gh_tong_hop_n5",
      title: "Tổng Hợp Từ Vựng JLPT N5 Đầy Đủ (PDF Gốc)",
      type: "pdf",
      fileSize: "5.12 MB",
      fileName: "Tong-hop-tu-vung-N5.pdf",
      storedFileName: "gh_tong_hop_tuvung_n5.pdf",
      description: "Giáo trình PDF tổng hợp từ vựng N5 đầy đủ kéo từ github.com/hainvit/tieng-nhat — đọc trực tiếp trong trình duyệt.",
      jlptLevel: "N5",
      category: "Từ vựng & Kanji",
      uploadedBy: "hainvit/tieng-nhat (GitHub)",
      uploadedAt: "2026-03-11",
      downloadCount: 412,
      source: "local",
    },
    {
      id: "mat_gh_nguphap_n5",
      title: "Tổng Hợp Ngữ Pháp JLPT N5 Chi Tiết (PDF Gốc)",
      type: "pdf",
      fileSize: "945.9 KB",
      fileName: "NguphapN5.pdf",
      storedFileName: "gh_nguphap_n5.pdf",
      description: "Sổ tay ngữ pháp N5 đầy đủ chia động từ, trợ từ và mẫu câu từ github.com/hainvit/tieng-nhat.",
      jlptLevel: "N5",
      category: "Tài liệu ngữ pháp",
      uploadedBy: "hainvit/tieng-nhat (GitHub)",
      uploadedAt: "2026-03-11",
      downloadCount: 289,
      source: "local",
    },
    {
      id: "mat_gh_lo_trinh_n5",
      title: "Lộ Trình Tự Học JLPT N5 Bài Bản (PDF Gốc)",
      type: "pdf",
      fileSize: "519.5 KB",
      fileName: "Lo_trinh_N5.pdf",
      storedFileName: "gh_lo_trinh_n5.pdf",
      description: "Lộ trình tự học N5 theo từng giai đoạn từ github.com/hainvit/tieng-nhat.",
      jlptLevel: "N5",
      category: "Giáo trình chuẩn",
      uploadedBy: "hainvit/tieng-nhat (GitHub)",
      uploadedAt: "2026-03-11",
      downloadCount: 256,
      source: "local",
    },
    {
      id: "mat_gh_exam_n5_ext",
      title: "Bộ 8 Đề Thi Thử JLPT N5 Có Đáp Án (GitHub hainvit)",
      type: "pdf",
      fileSize: "19.6 MB (GitHub)",
      fileName: "8_jlpt_exam_n5.pdf",
      externalUrl: "https://github.com/hainvit/tieng-nhat/blob/master/n5/8%20jlpt%20exam%20n5.pdf",
      description: "Bộ 8 đề thi mẫu JLPT N5 dung lượng lớn từ kho github.com/hainvit/tieng-nhat.",
      jlptLevel: "N5",
      category: "Đề thi mẫu JLPT",
      uploadedBy: "hainvit/tieng-nhat (GitHub)",
      uploadedAt: "2026-03-11",
      downloadCount: 194,
      source: "external",
    },
    {
      id: "mat_gh_sotay_n4_ext",
      title: "Sổ Tay Từ Vựng JLPT N4 Toàn Tập (GitHub hainvit)",
      type: "pdf",
      fileSize: "15.4 MB (GitHub)",
      fileName: "So_tay_tu_vung_N4.pdf",
      externalUrl: "https://github.com/hainvit/tieng-nhat/blob/master/n5/So%20tay%20tu%20vung%20N4.pdf",
      description: "Sổ tay từ vựng N4 đầy đủ bản in rõ nét từ kho github.com/hainvit/tieng-nhat.",
      jlptLevel: "N4",
      category: "Từ vựng & Kanji",
      uploadedBy: "hainvit/tieng-nhat (GitHub)",
      uploadedAt: "2026-03-11",
      downloadCount: 175,
      source: "external",
    },
    {
      id: "mat_ext_gdrive_1",
      title: "Kho Tài Liệu Tiếng Nhật Tổng Hợp (Google Drive #1)",
      type: "other",
      fileSize: "Thư mục Drive",
      fileName: "GoogleDrive_TaiLieu_TiengNhat_1",
      externalUrl: "https://drive.google.com/drive/folders/0B3_yF4oLRLiifnB0azQwSGFTejZNam80SHV1NWU1Sk8yNkpUeVJTMHZySG5vTTFaZXpDM2s?sort=13&direction=a&resourcekey=0-pnRZC_nyq4P-VRBwVGvNIw",
      description: "Bộ thư mục giáo trình & tài liệu tự học tiếng Nhật N5-N1 do người dùng cung cấp (mở trực tiếp Google Drive).",
      jlptLevel: "ALL",
      category: "Kho Drive Cộng Đồng",
      uploadedBy: "Nguồn cộng đồng",
      uploadedAt: "2026-03-10",
      downloadCount: 84,
      source: "external",
    },
    {
      id: "mat_ext_gdrive_2",
      title: "Kho Giáo Trình & Đề Thi JLPT (Google Drive #2)",
      type: "other",
      fileSize: "Thư mục Drive",
      fileName: "GoogleDrive_TaiLieu_JLPT_2",
      externalUrl: "https://drive.google.com/drive/folders/1R5AiiU92WZgvOzOEHZ5YkhDwW9gmAVsn",
      description: "Thư mục tài liệu luyện thi JLPT tổng hợp nhiều cấp độ từ nguồn Drive chia sẻ.",
      jlptLevel: "ALL",
      category: "Kho Drive Cộng Đồng",
      uploadedBy: "Nguồn cộng đồng",
      uploadedAt: "2026-03-10",
      downloadCount: 73,
      source: "external",
    },
    {
      id: "mat_ext_gdrive_3",
      title: "Kho Luyện Đọc, Nghe & Kanji (Google Drive #3)",
      type: "other",
      fileSize: "Thư mục Drive",
      fileName: "GoogleDrive_TaiLieu_Kanji_3",
      externalUrl: "https://drive.google.com/drive/folders/19oxnfC6FkLEzHgbX0XyOzJ-rl1mQ6kOW",
      description: "Thư mục tài liệu Kanji, nghe hiểu và đề luyện tập bổ trợ các cấp N5-N1.",
      jlptLevel: "ALL",
      category: "Kho Drive Cộng Đồng",
      uploadedBy: "Nguồn cộng đồng",
      uploadedAt: "2026-03-10",
      downloadCount: 61,
      source: "external",
    },
    {
      id: "mat_ext_jtest",
      title: "Ngân Hàng Trắc Nghiệm Từ Vựng JTest.net",
      type: "other",
      fileSize: "Liên kết trực tuyến",
      fileName: "jtest.net/trac-nghiem",
      externalUrl: "https://jtest.net/trac-nghiem",
      description: "Nguồn tham khảo trắc nghiệm từ vựng & luyện thi tiếng Nhật trực tuyến JTest.net.",
      jlptLevel: "ALL",
      category: "Đề thi mẫu JLPT",
      uploadedBy: "Nguồn cộng đồng",
      uploadedAt: "2026-03-10",
      downloadCount: 112,
      source: "external",
    },
  ];

  fs.writeFileSync(META_FILE, JSON.stringify(seeded, null, 2), "utf8");
  return seeded;
}

function readMaterials(): StoredMaterialRecord[] {
  return seedDefaultMaterialsIfNeeded();
}

function writeMaterials(list: StoredMaterialRecord[]) {
  ensureStorageDir();
  fs.writeFileSync(META_FILE, JSON.stringify(list, null, 2), "utf8");
}

function normalizeLevel(raw: any, fallback: "N5" | "N4" | "N3" | "N2" | "N1" = "N5"): "N5" | "N4" | "N3" | "N2" | "N1" {
  const s = String(raw || "").trim().toUpperCase();
  if (s === "N5" || s === "N4" || s === "N3" || s === "N2" || s === "N1") return s;
  return fallback;
}

/**
 * 100% Non-AI Structured Parser for Vocab & Kanji (Excel, CSV, JSON, Multi-line Text)
 */
export function parseStructuredItems(params: {
  dataType: "vocab" | "kanji";
  defaultLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  text?: string;
  fileBase64?: string;
  fileName?: string;
}): { items: any[]; warnings: string[] } {
  const { dataType, defaultLevel, text, fileBase64, fileName } = params;
  const warnings: string[] = [];
  let rows: Record<string, any>[] = [];
  let rawLines: string[] = [];

  if (fileBase64 && fileName) {
    const cleanB64 = fileBase64.includes(";base64,") ? fileBase64.split(";base64,").pop() || "" : fileBase64;
    const buffer = Buffer.from(cleanB64, "base64");
    const ext = path.extname(fileName).toLowerCase();

    if (ext === ".json") {
      try {
        const parsed = JSON.parse(buffer.toString("utf8"));
        const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed.items) ? parsed.items : [];
        rows = arr;
      } catch (e: any) {
        warnings.push(`Lỗi cú pháp JSON: ${e.message}`);
      }
    } else if ([".xlsx", ".xls", ".csv"].includes(ext)) {
      const wb = XLSX.read(buffer, { type: "buffer" });
      const firstSheet = wb.SheetNames[0];
      if (firstSheet) {
        const sheet = wb.Sheets[firstSheet];
        const jsonRows = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: "" });
        if (jsonRows.length > 0) {
          rows = jsonRows;
        } else {
          rawLines = XLSX.utils.sheet_to_csv(sheet).split(/\r?\n/);
        }
      }
    } else {
      rawLines = buffer.toString("utf8").split(/\r?\n/);
    }
  } else if (text) {
    const trimmed = text.trim();
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed.items) ? parsed.items : [parsed];
      } catch {
        rawLines = trimmed.split(/\r?\n/);
      }
    } else {
      rawLines = trimmed.split(/\r?\n/);
    }
  }

  const pick = (obj: Record<string, any>, keys: string[]): string => {
    const lowerMap = new Map<string, any>();
    for (const [k, v] of Object.entries(obj)) {
      lowerMap.set(k.trim().toLowerCase(), v);
    }
    for (const key of keys) {
      const val = lowerMap.get(key.toLowerCase());
      if (val !== undefined && val !== null && String(val).trim() !== "") {
        return String(val).trim();
      }
    }
    return "";
  };

  const results: any[] = [];

  // Process object rows (Excel/CSV with header or JSON)
  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];
    if (!row || typeof row !== "object") continue;

    if (dataType === "kanji") {
      const ch = pick(row, ["kanji", "char", "character", "chữ hán", "han_tu", "word"]);
      const meaningVi = pick(row, ["meaning_vi", "meaning", "nghĩa", "nghĩa việt", "han_viet"]);
      if (!ch) {
        warnings.push(`Dòng ${idx + 2}: Thiếu cột Kanji.`);
        continue;
      }
      const onRaw = pick(row, ["onyomi", "on", "âm on"]);
      const kunRaw = pick(row, ["kunyomi", "kun", "âm kun"]);
      results.push({
        id: `k_imp_${Date.now()}_${idx}`,
        kanji: ch.slice(0, 2),
        onyomi: onRaw ? onRaw.split(/[、,;\/\s]+/).filter(Boolean) : [],
        kunyomi: kunRaw ? kunRaw.split(/[、,;\/\s]+/).filter(Boolean) : [],
        meaning_vi: meaningVi || "Chưa cập nhật nghĩa",
        meaning_en: pick(row, ["meaning_en", "english"]) || "",
        stroke_count: parseInt(pick(row, ["stroke_count", "strokes", "số nét"]), 10) || 4,
        jlpt_level: normalizeLevel(pick(row, ["jlpt_level", "level", "cấp độ"]), defaultLevel),
        radicals: pick(row, ["radicals", "radical", "bộ thủ"]) || "",
        examples: [],
      });
    } else {
      const word = pick(row, ["word", "vocab", "japanese", "kanji", "từ vựng", "tu_vung", "tiếng nhật"]);
      const hiragana = pick(row, ["hiragana", "reading", "kana", "furigana", "phiên âm", "cach_doc"]);
      const meaningVi = pick(row, ["meaning_vi", "meaning", "nghĩa", "nghĩa việt", "vietnamese"]);
      if (!word && !hiragana) {
        warnings.push(`Dòng ${idx + 2}: Thiếu cột Từ vựng.`);
        continue;
      }
      const finalWord = word || hiragana;
      const finalKana = hiragana || word;
      results.push({
        id: `v_imp_${Date.now()}_${idx}`,
        word: finalWord,
        hiragana: finalKana,
        meaning_vi: meaningVi || "Đang cập nhật nghĩa",
        meaning_en: pick(row, ["meaning_en", "english"]) || "",
        example_sentence: pick(row, ["example_sentence", "example", "ví dụ", "vi_du"]) || `「${finalWord}」を使います。`,
        example_sentence_reading: pick(row, ["example_sentence_reading", "example_reading"]) || "",
        example_sentence_vi: pick(row, ["example_sentence_vi", "example_meaning", "dịch ví dụ"]) || (meaningVi ? `Ví dụ dùng từ "${meaningVi}".` : ""),
        example_sentence_en: pick(row, ["example_sentence_en"]) || "",
        jlpt_level: normalizeLevel(pick(row, ["jlpt_level", "level", "cấp độ", "jlpt"]), defaultLevel),
        tags: pick(row, ["tags", "tag", "chủ đề"])
          ? pick(row, ["tags", "tag", "chủ đề"]).split(/[,;]+/).map((t) => t.trim()).filter(Boolean)
          : ["Nạp nhanh", normalizeLevel(pick(row, ["jlpt_level", "level"]), defaultLevel)],
        notes: pick(row, ["notes", "note", "ghi chú"]) || "",
      });
    }
  }

  // Process plain text lines: e.g. "食べる | たべる | Ăn | N5" or "食べる\tたべる\tĂn" or "食べる (たべる): Ăn"
  const cleanedLines = rawLines.map((l) => l.trim()).filter(Boolean);
  for (let idx = 0; idx < cleanedLines.length; idx++) {
    const line = cleanedLines[idx];
    // Skip obvious CSV header row
    if (idx === 0 && /^(word|kanji|từ vựng|stt)[,|\t;]/i.test(line)) continue;

    let parts: string[] = [];
    if (line.includes("|")) {
      parts = line.split("|").map((p) => p.trim());
    } else if (line.includes("\t")) {
      parts = line.split("\t").map((p) => p.trim());
    } else if (line.includes(";")) {
      parts = line.split(";").map((p) => p.trim());
    } else if (line.includes(",") && line.split(",").length >= 3) {
      parts = line.split(",").map((p) => p.trim());
    } else {
      // Support "食べる (たべる) - Ăn" or "食べる: Ăn"
      const m = line.match(/^([^\(\)：:\-–—]+)(?:[\(（]([^\)）]+)[\)）])?\s*[:：\-–—]\s*(.+)$/);
      if (m) {
        parts = [m[1].trim(), (m[2] || m[1]).trim(), m[3].trim()];
      }
    }

    if (parts.length < 2) {
      warnings.push(`Dòng ${idx + 1}: Không tách được cột ("${line.slice(0, 40)}").`);
      continue;
    }

    if (dataType === "kanji") {
      // Format: Kanji | Meaning_VI | Onyomi | Kunyomi | Level | Strokes
      results.push({
        id: `k_imp_${Date.now()}_${idx}`,
        kanji: parts[0].replace(/^\d+[\.\)]\s*/, "").slice(0, 2),
        meaning_vi: parts[1] || "Chưa có nghĩa",
        meaning_en: "",
        onyomi: parts[2] ? parts[2].split(/[、,\s\/]+/).filter(Boolean) : [],
        kunyomi: parts[3] ? parts[3].split(/[、,\s\/]+/).filter(Boolean) : [],
        jlpt_level: normalizeLevel(parts[4], defaultLevel),
        stroke_count: parseInt(parts[5] || "4", 10) || 4,
        radicals: parts[6] || "",
        examples: [],
      });
    } else {
      // Format: Word | Hiragana | Meaning_VI | Level | Example | Example_VI
      const word = parts[0].replace(/^\d+[\.\)]\s*/, "");
      const hasKana = parts.length >= 3;
      const hiragana = hasKana ? parts[1] : word;
      const meaningVi = hasKana ? parts[2] : parts[1];
      const level = normalizeLevel(parts[3], defaultLevel);
      const example = parts[4] || `「${word}」を使ってみましょう。`;
      const exampleVi = parts[5] || `Hãy thử sử dụng từ "${meaningVi}".`;

      results.push({
        id: `v_imp_${Date.now()}_${idx}`,
        word,
        hiragana,
        meaning_vi: meaningVi,
        meaning_en: "",
        example_sentence: example,
        example_sentence_reading: "",
        example_sentence_vi: exampleVi,
        example_sentence_en: "",
        jlpt_level: level,
        tags: ["Nạp nhanh", level],
        notes: "",
      });
    }
  }

  return { items: results, warnings };
}

export class MaterialController {
  /**
   * GET /api/materials
   */
  public static list(req: Request, res: Response): void {
    try {
      const { level, type } = req.query;
      let list = readMaterials();
      if (level && level !== "ALL") {
        const lv = String(level).toUpperCase();
        list = list.filter((m) => m.jlptLevel === lv || m.jlptLevel === "ALL");
      }
      if (type && type !== "ALL") {
        const tp = String(type).toLowerCase();
        list = list.filter((m) => m.type === tp);
      }

      const enriched = list.map((m) => ({
        ...m,
        inlineUrl: m.storedFileName ? `/api/materials/${m.id}/access?mode=inline` : m.externalUrl || null,
        downloadUrl: m.storedFileName ? `/api/materials/${m.id}/access?mode=download` : m.externalUrl || null,
        previewUrl: m.storedFileName ? `/api/materials/${m.id}/preview` : null,
      }));

      res.json({ success: true, count: enriched.length, materials: enriched });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Không thể đọc danh sách tài liệu." });
    }
  }

  /**
   * POST /api/materials/upload
   */
  public static upload(req: Request, res: Response): void {
    try {
      ensureStorageDir();
      const { title, description, jlptLevel, category, uploadedBy, fileName, fileBase64, externalUrl } = req.body || {};

      if (!title || !String(title).trim()) {
        res.status(400).json({ success: false, error: "Vui lòng nhập tiêu đề tài liệu." });
        return;
      }

      const id = `mat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      let storedFileName: string | undefined;
      let fileSize = "Liên kết ngoài";
      let resolvedFileName = fileName || `${title}.pdf`;
      let matType: StoredMaterialRecord["type"] = "other";

      if (fileBase64 && fileName) {
        const cleanB64 = String(fileBase64).includes(";base64,")
          ? String(fileBase64).split(";base64,").pop() || ""
          : String(fileBase64);
        const buffer = Buffer.from(cleanB64, "base64");
        if (buffer.length > MAX_UPLOAD_BYTES) {
          res.status(413).json({ success: false, error: "Tệp tin vượt quá dung lượng tối đa 25MB." });
          return;
        }
        const ext = path.extname(fileName).toLowerCase() || ".bin";
        storedFileName = `${id}${ext}`;
        fs.writeFileSync(path.join(UPLOAD_DIR, storedFileName), buffer);
        fileSize = formatFileSize(buffer.length);
        matType = detectTypeFromExt(ext);
        resolvedFileName = fileName;
      } else if (!externalUrl) {
        res.status(400).json({ success: false, error: "Cần tệp tin tải lên hoặc đường dẫn liên kết tài liệu." });
        return;
      }

      const record: StoredMaterialRecord = {
        id,
        title: String(title).trim(),
        type: matType,
        fileSize,
        fileName: resolvedFileName,
        storedFileName,
        externalUrl: externalUrl ? String(externalUrl).trim() : undefined,
        description: String(description || "Tài liệu học tập tải lên bởi học viên.").trim(),
        jlptLevel: (["ALL", "N5", "N4", "N3", "N2", "N1"].includes(String(jlptLevel).toUpperCase())
          ? String(jlptLevel).toUpperCase()
          : "ALL") as StoredMaterialRecord["jlptLevel"],
        category: String(category || "Tài liệu học tập"),
        uploadedBy: String(uploadedBy || "Học viên"),
        uploadedAt: new Date().toISOString().slice(0, 10),
        downloadCount: 0,
        source: storedFileName ? "local" : "external",
      };

      const all = readMaterials();
      all.unshift(record);
      writeMaterials(all);

      res.json({
        success: true,
        material: {
          ...record,
          inlineUrl: record.storedFileName ? `/api/materials/${record.id}/access?mode=inline` : record.externalUrl || null,
          downloadUrl: record.storedFileName ? `/api/materials/${record.id}/access?mode=download` : record.externalUrl || null,
          previewUrl: record.storedFileName ? `/api/materials/${record.id}/preview` : null,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Lỗi khi lưu tệp tài liệu." });
    }
  }

  /**
   * GET /api/materials/:id/access?mode=inline|download
   */
  public static access(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const mode = String(req.query.mode || "inline").toLowerCase();
      const all = readMaterials();
      const mat = all.find((m) => m.id === id);

      if (!mat || !mat.storedFileName) {
        res.status(404).json({ success: false, error: "Không tìm thấy tệp tài liệu trên máy chủ." });
        return;
      }

      const filePath = path.join(UPLOAD_DIR, path.basename(mat.storedFileName));
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ success: false, error: "Tệp vật lý không còn tồn tại." });
        return;
      }

      if (mode === "download") {
        mat.downloadCount = (mat.downloadCount || 0) + 1;
        writeMaterials(all);
      }

      const mime = getMimeType(mat.fileName);
      const safeName = encodeURIComponent(mat.fileName);
      res.setHeader("Content-Type", mime);
      res.setHeader(
        "Content-Disposition",
        `${mode === "download" ? "attachment" : "inline"}; filename*=UTF-8''${safeName}`
      );
      fs.createReadStream(filePath).pipe(res);
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Lỗi truy xuất tệp." });
    }
  }

  /**
   * GET /api/materials/:id/preview
   * Returns structured preview (rows for Excel/CSV, raw text for DOCX/TXT)
   */
  public static async preview(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const mat = readMaterials().find((m) => m.id === id);
      if (!mat || !mat.storedFileName) {
        res.status(404).json({ success: false, error: "Không tìm thấy tệp để xem trước." });
        return;
      }
      const filePath = path.join(UPLOAD_DIR, path.basename(mat.storedFileName));
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ success: false, error: "Tệp không tồn tại trên đĩa." });
        return;
      }

      const ext = path.extname(mat.fileName).toLowerCase();
      if ([".xlsx", ".xls", ".csv"].includes(ext)) {
        const buffer = fs.readFileSync(filePath);
        const wb = XLSX.read(buffer, { type: "buffer" });
        const sheetName = wb.SheetNames[0];
        const rows = sheetName ? XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets[sheetName], { defval: "" }) : [];
        const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
        res.json({ success: true, previewType: "table", sheetName, columns, rows: rows.slice(0, 300), totalRows: rows.length });
        return;
      }

      if (ext === ".docx") {
        const buffer = fs.readFileSync(filePath);
        const result = await mammoth.extractRawText({ buffer });
        res.json({ success: true, previewType: "text", text: (result.value || "").slice(0, 30000) });
        return;
      }

      if (ext === ".txt" || ext === ".json") {
        const text = fs.readFileSync(filePath, "utf8");
        res.json({ success: true, previewType: "text", text: text.slice(0, 30000) });
        return;
      }

      res.json({
        success: true,
        previewType: mat.type,
        inlineUrl: `/api/materials/${mat.id}/access?mode=inline`,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Không thể tạo bản xem trước." });
    }
  }

  /**
   * POST /api/materials/:id/extract-vocab
   * 100% Non-AI fast vocab extraction from a stored material
   */
  public static async extractVocab(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const mat = readMaterials().find((m) => m.id === id);
      if (!mat || !mat.storedFileName) {
        res.status(404).json({ success: false, error: "Tài liệu này là liên kết ngoài hoặc không có tệp trên máy chủ." });
        return;
      }
      const filePath = path.join(UPLOAD_DIR, path.basename(mat.storedFileName));
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ success: false, error: "Tệp không tồn tại trên đĩa." });
        return;
      }

      const defaultLevel = normalizeLevel(mat.jlptLevel === "ALL" ? "N5" : mat.jlptLevel, "N5");
      const ext = path.extname(mat.fileName).toLowerCase();
      const buffer = fs.readFileSync(filePath);

      if ([".xlsx", ".xls", ".csv", ".json", ".txt"].includes(ext)) {
        const { items, warnings } = parseStructuredItems({
          dataType: "vocab",
          defaultLevel,
          fileBase64: buffer.toString("base64"),
          fileName: mat.fileName,
        });
        res.json({ success: true, count: items.length, vocabularies: items, warnings, method: "non_ai_structured" });
        return;
      }

      // Extract raw text for DOCX / PDF and run fast line parser
      let rawText = "";
      if (ext === ".docx") {
        const result = await mammoth.extractRawText({ buffer });
        rawText = result.value || "";
      } else {
        rawText = buffer.toString("utf8");
        const tjMatches = Array.from(buffer.toString("binary").matchAll(/\(([^)]+)\)\s*Tj/g)).map((m) => m[1]);
        if (tjMatches.length > 0) {
          rawText = tjMatches.join("\n");
        }
      }

      const { items, warnings } = parseStructuredItems({
        dataType: "vocab",
        defaultLevel,
        text: rawText,
      });

      res.json({ success: true, count: items.length, vocabularies: items, warnings, method: "non_ai_text_parser" });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Lỗi trích xuất từ vựng." });
    }
  }

  /**
   * DELETE /api/materials/:id
   */
  public static remove(req: Request, res: Response): void {
    try {
      const { id } = req.params;
      const all = readMaterials();
      const idx = all.findIndex((m) => m.id === id);
      if (idx === -1) {
        res.status(404).json({ success: false, error: "Không tìm thấy tài liệu." });
        return;
      }
      const [removed] = all.splice(idx, 1);
      writeMaterials(all);

      if (removed.storedFileName) {
        const filePath = path.join(UPLOAD_DIR, path.basename(removed.storedFileName));
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      res.json({ success: true, deletedId: id });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Không thể xóa tài liệu." });
    }
  }

  /**
   * POST /api/import/structured
   * Fast 100% Non-AI Importer for Vocab & Kanji (Excel/CSV/JSON/Multi-line paste)
   */
  public static importStructured(req: Request, res: Response): void {
    try {
      const { dataType = "vocab", jlptLevel = "N5", text, fileBase64, fileName } = req.body || {};
      const type: "vocab" | "kanji" = dataType === "kanji" ? "kanji" : "vocab";
      const defLevel = normalizeLevel(jlptLevel, "N5");

      const { items, warnings } = parseStructuredItems({
        dataType: type,
        defaultLevel: defLevel,
        text,
        fileBase64,
        fileName,
      });

      res.json({
        success: true,
        dataType: type,
        count: items.length,
        items,
        warnings,
        method: "non_ai_instant",
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || "Lỗi phân tích tệp nhập nhanh." });
    }
  }
}

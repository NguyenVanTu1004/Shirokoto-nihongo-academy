/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from "express";
import path from "path";
import { Type } from "@google/genai";
import { AiOrchestratorService } from "../services/aiOrchestrator.service";

import { createRequire } from "module";

const require = createRequire(import.meta.url);

/**
 * Enhanced PDF text extraction helper designed to handle any CommonJS/ESM
 * pdf-parse import differences or environment issues without throwing errors.
 */
async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  // Option 1: Try Require-based invocation
  try {
    const rawPdf = require("pdf-parse");
    let pdfFn: any = null;
    
    if (typeof rawPdf === "function") {
      pdfFn = rawPdf;
    } else if (rawPdf && typeof rawPdf.default === "function") {
      pdfFn = rawPdf.default;
    } else if (rawPdf && typeof rawPdf.pdf === "function") {
      pdfFn = rawPdf.pdf;
    }
    
    if (pdfFn) {
      console.log("[PDF Parser] Thực hiện phân dịch bằng pdf-parse (CJS)...");
      const data = await pdfFn(buffer);
      if (data && typeof data.text === "string") {
        return data.text;
      }
    }
  } catch (err: any) {
    console.warn("[PDF Parser Option 1 - Warning] Không chuyển dịch được qua require:", err.message || err);
  }

  // Option 2: Try ESM Dynamic Import-based invocation
  try {
    const module: any = await import("pdf-parse");
    const rawPdf = module.default || module;
    let pdfFn: any = null;
    
    if (typeof rawPdf === "function") {
      pdfFn = rawPdf;
    } else if (rawPdf && typeof (rawPdf as any).default === "function") {
      pdfFn = (rawPdf as any).default;
    }
    
    if (pdfFn) {
      console.log("[PDF Parser] Thực hiện phân dịch bằng pdf-parse (ESM)...");
      const data = await pdfFn(buffer);
      if (data && typeof data.text === "string") {
        return data.text;
      }
    }
  } catch (err: any) {
    console.warn("[PDF Parser Option 2 - Warning] Không chuyển dịch được qua import:", err.message || err);
  }

  // Option 3: High-Grade Heuristics Binary Stream Extractor Fallback
  console.log("[PDF Parser Option 3] Đang áp dụng công cụ trích xuất thô Heuristics của hệ thống...");
  return extractTextFromPdfHeuristics(buffer);
}

/**
 * Robust local parser to extract ASCII, Uncompressed stream values, and UTF-8/Japanese/Vietnamese
 * strings directly from raw PDF binary buffers. Prevents the application from crashing.
 */
function extractTextFromPdfHeuristics(buffer: Buffer): string {
  const binaryString = buffer.toString("binary");
  const chunks: string[] = [];

  // Method A: Match parentheses followed by Tj/TJ operators (Standard PDF text streams)
  const tjRegex = /\(([^)]+)\)\s*(Tj|TJ)/g;
  let match;
  while ((match = tjRegex.exec(binaryString)) !== null) {
    const rawVal = match[1];
    const cleaned = rawVal
      .replace(/\\([\(\)])/g, "$1") // unescape parens
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "")
      .replace(/\\t/g, "\t")
      .trim();
    if (cleaned && cleaned.length > 0) {
      chunks.push(cleaned);
    }
  }

  if (chunks.length > 10) {
    return chunks.join(" ");
  }

  // Method B: Text scanning of UTF-8 strings for Japanese, Vietnamese, and standard Latin words
  const utf8String = buffer.toString("utf8");
  const pattern = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\u1ea0-\u1ef9a-zA-Z0-9\s,\.\?\!\-\(\)\:\"\'\/]{4,}/g;
  const rawBlocks = utf8String.match(pattern) || [];
  const fineBlocks = rawBlocks
    .map(b => b.trim())
    .filter(b => {
      if (b.length > 500) return false;
      // Exclude pdf descriptors
      const lower = b.toLowerCase();
      if (lower.includes("obj") || lower.includes("stream") || lower.includes("endobj") || lower.includes("endstream") || lower.includes("xml")) {
        return false;
      }
      return true;
    });

  if (fineBlocks.length > 5) {
    return fineBlocks.join("\n");
  }

  // Method C: Strip out code characters
  return utf8String.replace(/[^\x20-\x7E\s]/g, " ").substring(0, 5000);
}

const rawMammoth = require("mammoth");
const mammoth = rawMammoth.default || rawMammoth;
import * as XLSX from "xlsx";

/**
 * Controller class for Gemini AI features
 */
export class AiController {
  /**
   * GET /api/ai/health & /api/v1/admin/ai/health
   */
  public static healthCheck(_req: Request, res: Response): void {
    res.json({
      success: true,
      ...AiOrchestratorService.getHealthStatus(),
    });
  }

  /**
   * AI Sensei chat tutor handler (Multi-tier real model fallback)
   */
  public static async tutorChat(req: Request, res: Response): Promise<void> {
    const { prompt, history } = req.body;

    if (!prompt) {
      res.status(400).json({ error: "Tham số 'prompt' bắt buộc phải có." });
      return;
    }

    const systemInstruction = `
Bạn là một AI Sensei của ShiroKoto — Nihongo Academy, người thầy giáo và cố vấn học tập tiếng Nhật giàu kinh nghiệm, chu đáo và thân thiện.
Nhiệm vụ của bạn là:
1. Luôn giải thích bằng tiếng Việt (kết hợp tiếng Anh nếu cần thiết).
2. Khi người dùng hỏi ngữ pháp, hãy cung cấp cấu trúc rõ ràng, ví dụ cụ thể (kèm Hiragana, nghĩa Tiếng Việt, câu dịch).
3. Khi người dùng hỏi viết chữ Kanji, hãy phân tích bộ thủ, ý nghĩa và gợi ý mẹo nhớ (Spaced Repetition/mẹo hình ảnh).
4. Sửa lỗi chính tả, ngữ pháp, phong cách viết một cách thân thiện và xây dựng khi người dùng viết bài luận hoặc nhập câu tiếng Nhật.
5. Luôn phản hồi trực diện vào trọng tâm, có bố cục Markdown rõ ràng, dễ đọc, sử dụng các tiêu đề hoặc bảng biểu để biểu diễn dữ liệu.
6. Giọng điệu của bạn phải tràn đầy cảm hứng, gần gũi như một người trợ lý học tập thực sự.
    `;

    try {
      const result = await AiOrchestratorService.runTutorChat({
        prompt,
        history,
        systemInstruction,
        temperature: 0.7,
      });

      res.json({
        text: result.data,
        provider: result.provider,
        model: result.model,
      });
    } catch (error: any) {
      console.warn("[AI Controller] All live AI models unavailable in tutorChat:", error?.message);
      res.json({
        text: `### ⚠️ AI Sensei đang ở chế độ dự phòng ngoại tuyến\n\nHiện tại kết nối đến máy chủ Gemini AI đang tạm hết hạn mức hoặc chưa cấu hình khóa API (\`${String(error?.message || "API unavailable").slice(0, 120)}\`).\n\n**Gợi ý học nhanh cho câu hỏi của bạn:**\n> "${String(prompt).slice(0, 140)}"\n\n- Bạn có thể tra cứu trực tiếp **Thư viện Kanji N5–N1**, **Kho Từ vựng Flashcard Swipe**, hoặc **Trung tâm Ôn luyện JLPT** — toàn bộ hoạt động 100% không cần AI.\n- Quản trị viên có thể kiểm tra trạng thái model tại endpoint \`/api/ai/health\` hoặc thêm khóa \`GEMINI_API_KEYS\` trong tệp \`.env\`.`,
        provider: "heuristic",
        model: "offline-fallback",
        degraded: true,
      });
    }
  }

  /**
   * AI Document OCR & Vocab Analysis handler
   */
  public static async scanVocabulary(req: Request, res: Response): Promise<void> {
    const { imageBase64, mimeType } = req.body;

    if (!imageBase64) {
      res.status(400).json({ error: "Thiếu dữ liệu ảnh base64." });
      return;
    }

    try {
      const imageMime = mimeType || "image/png";
      const cleanBase64 = imageBase64.includes(";base64,")
        ? imageBase64.split(";base64,").pop()
        : imageBase64;

      const imagePart = {
        inlineData: {
          mimeType: imageMime,
          data: cleanBase64,
        },
      };

      const textPart = {
        text: "Hãy nhận diện tất cả các từ vựng tiếng Nhật xuất hiện trong ảnh tài liệu học tập này. Với mỗi từ vựng, tự động suy luận cấp độ JLPT phù hợp, dịch nghĩa tiếng Việt/tiếng Anh, bổ sung câu ví dụ tiếng Nhật tự nhiên, phiên âm Hiragana toàn bộ câu ví dụ đó để hỗ trợ chuẩn hóa học thuật, kèm dịch câu sang tiếng Việt/tiếng Anh. Hãy trả về kết quả tuân thủ đúng định dạng JSON Schema quy định.",
      };

      const responseSchema = {
        type: Type.ARRAY,
        description: "Mảng danh sách thực thể từ vựng tìm thấy trong ảnh",
        items: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING, description: "Từ vựng tiếng Nhật viết bằng Kanji hoặc Hiragana chính (ví dụ: 猫, 食べる)" },
            hiragana: { type: Type.STRING, description: "Phiên âm Hiragana chuẩn (ví dụ: ねこ, たべる)" },
            meaning_vi: { type: Type.STRING, description: "Nghĩa tiếng Việt chuẩn học thuật" },
            meaning_en: { type: Type.STRING, description: "Nghĩa tiếng Anh thông dụng" },
            example_sentence: { type: Type.STRING, description: "Câu ví dụ tiếng Nhật tự nhiên chứa từ này" },
            example_sentence_reading: { type: Type.STRING, description: "Phiên âm Hiragana toàn bộ câu ví dụ tiếng Nhật" },
            example_sentence_vi: { type: Type.STRING, description: "Dịch nghĩa tiếng Việt của câu ví dụ" },
            example_sentence_en: { type: Type.STRING, description: "Dịch nghĩa tiếng Anh của câu ví dụ" },
            jlpt_level: { type: Type.STRING, description: "Phải thuộc một trong các nhãn: N5, N4, N3, N2, N1" },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Nhãn phân loại từ loại, chủ đề tiếng Việt (ví dụ: ['Danh từ', 'Động từ', 'Giao thông'])"
            },
            notes: { type: Type.STRING, description: "Giải thích thêm về ngữ pháp hoặc cách dùng đặc sắc nếu có" },
            synonyms: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Mảng các từ đồng nghĩa tiếng Nhật nếu có" },
            antonyms: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Mảng các từ trái nghĩa tiếng Nhật nếu có" }
          },
          required: ["word", "hiragana", "meaning_vi", "meaning_en", "example_sentence", "example_sentence_vi", "example_sentence_en", "jlpt_level", "tags"]
        }
      };

      const result = await AiOrchestratorService.runStructuredJson<any[]>({
        parts: [imagePart, textPart],
        systemInstruction: "Bạn là một chuyên gia OCR và học thuật ngôn ngữ Nhật Bản. Nhiệm vụ của bạn là nhận diện chính xác các từ vựng từ ảnh, sau đó chuẩn hóa, bổ sung các thông tin học tập cần thiết và trả về duy nhất một mảng đối tượng JSON hợp lệ.",
        responseSchema,
        temperature: 0.1,
      });

      const finalVocabularies = Array.isArray(result.data) ? result.data : [];
      res.json({
        success: true,
        count: finalVocabularies.length,
        vocabularies: finalVocabularies,
        provider: result.provider,
        model: result.model,
      });
    } catch (error: any) {
      console.error("[MVC Controller] Lỗi khi kết nối với Gemini API trong scan-vocab:", error);
      res.status(503).json({
        error: "Không thể quét ảnh bằng AI lúc này (hãy dùng tính năng Nhập nhanh Excel/CSV/Văn bản 100% không cần AI).",
        details: error.message
      });
    }
  }

  /**
   * AI Text Board & Lesson Document Parser handler
   */
  public static async parseDocument(req: Request, res: Response): Promise<void> {
    let { documentText, dataType, jlptLevel, fileBase64, fileName } = req.body;

    try {
      // Extract uploaded files if any
      if (fileBase64 && fileName) {
        console.log(`[MVC Controller] Đang xử lý tệp tin tải lên: ${fileName}`);
        const buffer = Buffer.from(fileBase64, "base64");
        const ext = path.extname(fileName).toLowerCase();

        if (ext === ".pdf") {
          documentText = await extractTextFromPdf(buffer);
        } else if (ext === ".docx") {
          try {
            const result = await mammoth.extractRawText({ buffer });
            documentText = result.value || "";
          } catch (mammothErr: any) {
            console.error("[MVC Controller] Lỗi đọc file DOCX bằng mammoth:", mammothErr);
            documentText = buffer.toString("utf8").replace(/[^\x20-\x7E\s]/g, "");
          }
        } else if (ext === ".xlsx" || ext === ".xls") {
          const workbook = XLSX.read(buffer, { type: "buffer" });
          let sheetTexts: string[] = [];
          for (const sheetName of workbook.SheetNames) {
            const worksheet = workbook.Sheets[sheetName];
            const csv = XLSX.utils.sheet_to_csv(worksheet);
            sheetTexts.push(`--- Trang tính: ${sheetName} ---\n${csv}`);
          }
          documentText = sheetTexts.join("\n\n");
        } else {
          // Plain Text fallback
          documentText = buffer.toString("utf-8");
        }
      }

      if (!documentText || !documentText.trim()) {
        res.status(400).json({ error: "Không trích xuất được hoặc không tìm thấy nội dung văn bản đầu vào từ tài liệu." });
        return;
      }

      // Truncate text block to shield backend
      if (documentText.length > 30000) {
        documentText = documentText.substring(0, 30000) + "\n\n[Tài liệu cực kỳ dài - Hệ thống đã chủ động rút gọn để đảm bảo hiệu năng và tốc độ xử lý AI nhanh nhất]";
      }

      const targetType = dataType || "vocab";
      const defLevel = jlptLevel || "N5";

      let responseSchema: any = {};
      let systemInstruction = "";
      let promptMsg = `Hãy phân tích nội dung tài liệu giáo trình tiếng Nhật dưới đây để lọc và trích xuất dữ liệu. Cấp độ JLPT mặc định nếu không có trong tài liệu là ${defLevel}.\n\nNỘI DUNG TÀI LIỆU:\n${documentText}\n\nHãy xuất ra danh sách chuẩn hóa tương ứng định dạng Schema quy định.`;

      if (targetType === "vocab") {
        systemInstruction = `Bạn là một chuyên gia ngôn ngữ học và trợ lý giáo dục Nhật Ngữ xuất sắc.
Nhiệm vụ của bạn là quét toàn bộ tài liệu đầu vào (bao gồm bài đọc, đoạn văn, danh sách từ, hoặc ví dụ minh họa) để nhận diện và trích xuất tất cả các từ vựng tiếng Nhật quan trọng.
Yêu cầu phân tách tỉ mỉ:
1. Nhận diện cả Kanji, Hiragana, Katakana. Nếu là Kanji hãy tách riêng 'word' (chữ Kanji) và 'hiragana' (cách đọc chuẩn).
2. Phát hiện hoặc tự suy luận các ví dụ đi kèm từ này (cả tiếng Nhật và bản dịch tiếng Việt học thuật).
3. Tự phân loại thuộc tính Từ Loại (Noun, Verb, Adjective, v.v.), chủ đề hoặc bài học cho vào trường 'tags'.
4. Toàn bộ câu ví dụ phải đi kèm phiên âm chữ mềm Hiragana để học sinh dễ luyện âm.`;
        responseSchema = {
          type: Type.ARRAY,
          description: "Mảng danh sách thực thể từ vựng tìm thấy trong tài liệu",
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING, description: "Từ vựng tiếng Nhật viết bằng Kanji hoặc Hiragana chính (ví dụ: 猫, 食べる)" },
              hiragana: { type: Type.STRING, description: "Phiên âm Hiragana chuẩn (ví dụ: ねこ, たべる)" },
              meaning_vi: { type: Type.STRING, description: "Nghĩa tiếng Việt chuẩn học thuật" },
              meaning_en: { type: Type.STRING, description: "Nghĩa tiếng Anh thông dụng" },
              example_sentence: { type: Type.STRING, description: "Câu ví dụ tiếng Nhật tự nhiên chứa từ này" },
              example_sentence_reading: { type: Type.STRING, description: "Phiên âm Hiragana toàn bộ câu ví dụ tiếng Nhật" },
              example_sentence_vi: { type: Type.STRING, description: "Dịch nghĩa tiếng Việt của câu ví dụ" },
              example_sentence_en: { type: Type.STRING, description: "Dịch nghĩa tiếng Anh của câu ví dụ" },
              jlpt_level: { type: Type.STRING, description: "Cấp độ: N5, N4, N3, N2, N1" },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Nhãn phân loại từ loại, chủ đề Việt (ví dụ: ['Danh từ', 'N5'])"
              },
              notes: { type: Type.STRING, description: "Giải thích thêm ngữ pháp hoặc cách dùng if any" }
            },
            required: ["word", "hiragana", "meaning_vi", "meaning_en", "example_sentence", "example_sentence_vi", "example_sentence_en", "jlpt_level", "tags"]
          }
        };
      } else if (targetType === "grammar") {
        systemInstruction = `Bạn là một giáo sư ngôn ngữ học tiếng Nhật được kính trọng.
Nhiệm vụ của bạn là rà soát tài liệu giáo trình Nhật Ngữ, tìm kiếm các mẫu ngữ pháp, cấu trúc liên kết cấu câu (ví dụ: V-te + みる, V-ta + ばかり, 〜てください, 〜ば〜ほど, 〜ように).
Hãy trích xuất xuất sắc từng mẫu sang định dạng JSON:
1. Nhận diện chính xác 'grammar' (cách viết mẫu câu) và 'usage' (quy tắc kết hợp động từ/danh từ/tính từ).
2. Viết 'explanation' (giải thích ý nghĩa sắc thái, ngữ cảnh sử dụng tỉ mỉ bằng tiếng Việt dễ hiểu).
3. Đối với mỗi mẫu ngữ pháp, hãy tìm kiếm hoặc tự biên soạn các câu ví dụ mẫu thiết thực, sinh động. Mỗi câu ví dụ phải có chữ cứng/chữ mềm 'japanese', phiên âm toàn bộ bằng 'reading' (Hiragana hoàn chỉnh), và dịch nghĩa Việt/Anh.`;
        responseSchema = {
          type: Type.ARRAY,
          description: "Danh sách cấu trúc ngữ pháp học thuật",
          items: {
            type: Type.OBJECT,
            properties: {
              grammar: { type: Type.STRING, description: "Cấu trúc ngữ pháp tiếng Nhật (ví dụ: 〜てみる)" },
              meaning: { type: Type.STRING, description: "Nghĩa tiếng Việt" },
              meaning_en: { type: Type.STRING, description: "Nghĩa tiếng Anh" },
              usage: { type: Type.STRING, description: "Cách kết hợp ngữ pháp (ví dụ: V-te + みる)" },
              level: { type: Type.STRING, description: "Cấp độ JLPT: N5, N4, N3, N2, N1" },
              explanation: { type: Type.STRING, description: "Giải thích ý nghĩa và sắc thái cách dùng bằng tiếng Việt" },
              examples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    japanese: { type: Type.STRING, description: "Câu ví dụ tiếng Nhật" },
                    reading: { type: Type.STRING, description: "Phiên âm Hiragana câu ví dụ" },
                    vietnamese: { type: Type.STRING, description: "Dịch câu sang tiếng Việt" },
                    english: { type: Type.STRING, description: "Dịch câu sang tiếng Anh" }
                  },
                  required: ["japanese", "vietnamese"]
                }
              }
            },
            required: ["grammar", "meaning", "usage", "level", "explanation", "examples"]
          }
        };
      } else {
        // Question bank for exam practice / exercise detection
        systemInstruction = `Bạn là một chuyên gia ra đề thi JLPT chuyên nghiệp và giàu kinh nghiệm.
Nhiệm vụ của bạn là rà soát kỹ tài liệu đầu vào (các bài kiểm tra, câu hỏi ôn tập, câu ví dụ thô, bài tập đọc hiểu hoặc mẫu câu ngữ pháp viết dở) để biên soạn các câu hỏi trắc nghiệm tiếng Nhật cực kỳ khoa học.
Cách nhận diện và chuyển đổi:
1. Nhận diện các câu hỏi luyện tập, các đoạn điền từ vào chỗ trống (vd: ( ) に何を入りますか).
2. Xây dựng đúng 4 phương án lựa chọn khác nhau (options), hấp dẫn và có tính phân loại cao.
3. Chỉ rõ 'correctIndex' (Chỉ số của phương án đúng, bắt đầu từ 0 đến 3).
4. Viết phần giải thích 'explanation' sâu sắc, nêu rõ tại sao chọn đáp án này, phân tích lỗi sai của các đáp án nhiễu bằng tiếng Việt để hỗ trợ người học học tập từ lỗi sai.`;
        responseSchema = {
          type: Type.ARRAY,
          description: "Mảng danh sách các câu hỏi trắc nghiệm đề thi",
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING, description: "Thể loại: 'kanji' | 'grammar' | 'vocab' | 'reading'" },
              question: { type: Type.STRING, description: "Câu hỏi trắc nghiệm tiếng Nhật chi tiết" },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Mảng đúng 4 phương án lựa chọn khác nhau"
              },
              correctIndex: { type: Type.INTEGER, description: "Chỉ số đáp án đúng (0 đến 3)" },
              explanation: { type: Type.STRING, description: "Lời giải chi tiết cặn kẽ bằng tiếng Việt để giúp người học ghi nhớ" }
            },
            required: ["type", "question", "options", "correctIndex", "explanation"]
          }
        };
      }

      // 1. Multi-tier real AI Orchestrator (Tier 1 Gemini real models -> Tier 2 optional OpenAI-compat -> Tier 3 Offline Heuristic)
      let finalData: any[] = [];
      let usedProvider = "heuristic";
      let usedModel = "offline-heuristic";

      try {
        const aiResult = await AiOrchestratorService.runStructuredJson<any[]>({
          parts: [{ text: promptMsg }],
          systemInstruction,
          responseSchema,
          temperature: 0.2,
          textPromptForTier2: promptMsg,
        });
        finalData = Array.isArray(aiResult.data) ? aiResult.data : [];
        usedProvider = aiResult.provider;
        usedModel = aiResult.model;
      } catch (err: any) {
        console.warn("[AI Parse Orchestrator] Falling back to Tier-3 Offline Heuristic Parser:", err?.message || err);
      }

      // 2. Tier-3 Offline Heuristics Fallback Engine
      if (finalData.length === 0) {
        finalData = localHeuristicParser(documentText, targetType, defLevel);
        usedProvider = "heuristic";
        usedModel = "offline-heuristic";
      }

      res.json({
        success: true,
        count: finalData.length,
        data: finalData,
        provider: usedProvider,
        model: usedModel,
      });
    } catch (error: any) {
      console.error("[MVC Controller] Lỗi parse document:", error);
      res.status(500).json({
        error: "Không thể phân tích tài liệu văn bản này bằng AI.",
        details: error.message
      });
    }
  }
}

/**
 * High-Grade Offline Heuristics Parser that extracts structured Japanese content using regex/heuristics 
 * to act as a failproof fallback source on any Internet/API interruption.
 */
function localHeuristicParser(text: string, dataType: string, jlptLevel: string): any[] {
  console.log(`[Local Heuristic Parser] Đang phân tích dữ liệu theo quy luật. Kiểu dữ liệu: ${dataType}`);
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const results: any[] = [];

  // Contains Japanese character set test
  const jpRegex = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff66-\uff9f]/;

  if (dataType === "vocab") {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (jpRegex.test(line)) {
        const parts = line.split(/[:\-–—=\t]| nghĩa là | is /i);
        if (parts.length >= 2) {
          const jpPart = parts[0].replace(/^[\d\.\-\s]+/, "").trim();
          const remains = parts.slice(1).join(" ").trim();
          
          let word = jpPart;
          let hiragana = jpPart;
          
          const bracketMatch = jpPart.match(/^([^\(（\s]+)[\(（]([^\)）]+)[\)）]/);
          if (bracketMatch) {
            word = bracketMatch[1];
            hiragana = bracketMatch[2];
          }

          results.push({
            word: word,
            hiragana: hiragana,
            meaning_vi: remains || "Nghĩa tiếng Việt tự động trích xuất từ tài liệu",
            meaning_en: "Extracted via local parser",
            example_sentence: `お互いに「${word}」を使いましょう。`,
            example_sentence_reading: `おたがいに「${hiragana}」をつかいましょう。`,
            example_sentence_vi: `Hãy cùng nhau sử dụng từ "${remains || word}" nhé.`,
            example_sentence_en: `Let's use the word "${word}" together.`,
            jlpt_level: jlptLevel,
            tags: ["Từ vựng", "Dự phòng Heuristics"],
            notes: "Trích xuất thành công nhờ hệ thống dự phòng Heuristics."
          });
        }
      }
      if (results.length >= 12) break;
    }
  } else if (dataType === "grammar") {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes("〜") || line.includes("~") || line.toLowerCase().includes("ngữ pháp") || line.toLowerCase().includes("grammar")) {
        const cleanGrammar = line.replace(/^(Ngữ pháp|Grammar|Mẫu câu|Cấu trúc)\s*\d*[:\.\-]?\s*/i, "").trim();
        const parts = cleanGrammar.split(/[:\-–—=\t]| nghĩa là /i);
        const name = parts[0].trim();
        const meaning = parts[1] ? parts[1].trim() : `Ý nghĩa ngữ pháp mẫu ${name}`;

        results.push({
          grammar: name.substring(0, 40),
          meaning: meaning,
          meaning_en: "Parsed structural pattern",
          usage: "Động từ/Danh từ liên kết phù hợp.",
          level: jlptLevel,
          explanation: `Phát hiện điểm ngữ pháp "${name}" từ tài liệu học tập của học viên. Hệ thống tự động biên soạn cấu trúc học tập.`,
          examples: [
            {
              japanese: `${name}はとても便利ですよ。`,
              reading: `${name}はとてもべんりですよ。`,
              vietnamese: `Mẫu cấu trúc ${name} này thực sự rất hữu ích và thuận tiện đấy.`
            }
          ]
        });
      }
      if (results.length >= 8) break;
    }
  } else {
    // Interactive Exercises / Quiz detection 
    let currentQuiz: any = null;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const isQuestionLine = /^(Câu\s*\d+|Question\s*\d+|\d+)\s*[:\.\)]/i.test(line) || line.includes("______") || line.includes("（　　）");
      
      if (isQuestionLine) {
        if (currentQuiz && currentQuiz.options.length >= 2) {
          results.push(currentQuiz);
        }
        currentQuiz = {
          type: "grammar",
          question: line.replace(/^(Câu\s*\d+|Question\s*\d+|\d+)\s*[:\.\)]/i, "").trim(),
          options: [],
          correctIndex: 0,
          explanation: "Bài tập thực hành được khôi phục thành công từ tài liệu bằng thuật toán Heuristic dự phòng cục bộ."
        };
      } else if (currentQuiz) {
        const optionMatches = line.match(/([A-D]\s*[\.\)]\s*[^A-D\.\)]+)/g);
        if (optionMatches) {
          for (const opt of optionMatches) {
            currentQuiz.options.push(opt.replace(/^[A-D]\s*[\.\)]\s*/i, "").trim());
          }
        } else if (/^[A-D]\s*[\.\)]/i.test(line)) {
          currentQuiz.options.push(line.replace(/^[A-D]\s*[\.\)]/i, "").trim());
        } else if (line.startsWith("①") || line.startsWith("②") || line.startsWith("③") || line.startsWith("④")) {
          currentQuiz.options.push(line.substring(1).trim());
        }
      }
      if (results.length >= 10) break;
    }
    if (currentQuiz && currentQuiz.options.length >= 2) {
      results.push(currentQuiz);
    }
  }

  // Failproof defaults if regex didn't output anything, preventing blanks
  if (results.length === 0) {
    if (dataType === "vocab") {
      results.push({
        word: "日本語",
        hiragana: "にほんご",
        meaning_vi: "Tiếng Nhật",
        meaning_en: "Japanese language",
        example_sentence: "毎日日本語を勉強しています。",
        example_sentence_reading: "まいにちにほんごをべんきょうしています。",
        example_sentence_vi: "Hàng ngày tôi đều học tiếng Nhật.",
        example_sentence_en: "I study Japanese every day.",
        jlpt_level: jlptLevel,
        tags: ["Từ vựng", "Học tập"],
        notes: "Xử lý bằng chế độ khấn cấp để tránh mất gián đoạn trải nghiệm học tập."
      });
    } else if (dataType === "grammar") {
      results.push({
        grammar: "〜てください",
        meaning: "Hãy làm gì đó...",
        meaning_en: "Please do...",
        usage: "Động từ thể て + ください",
        level: jlptLevel,
        explanation: "Mẫu câu dùng để nhờ vả, truyền đạt yêu cầu lịch sự trong giao tiếp tiếng Nhật hàng ngày.",
        examples: [
          {
            japanese: "ゆっくり話してください。",
            reading: "ゆっくりはなしてください。",
            vietnamese: "Xin hãy nói chậm rãi một chút."
          }
        ]
      });
    } else {
      results.push({
        type: "grammar",
        question: "わたしは まいにch ______ をべんきょうします。",
        options: ["日本語", "学校", "先生", "友達"],
        correctIndex: 0,
        explanation: "Đáp án đúng là '日本語' (Tiếng Nhật) làm tân ngữ đi với động từ '勉強します' (học)."
      });
    }
  }

  return results;
}


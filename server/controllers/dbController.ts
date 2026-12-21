/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from "express";
import { pool } from "../../database-mysql/db-connection";

function safeBind<T>(val: T | undefined, fallback: any = null): any {
  return val === undefined ? fallback : val;
}

export class DbController {
  /**
   * Check connection status of MySQL and return table row counts
   */
  public static async getStatus(req: Request, res: Response) {
    try {
      const dbHost = process.env.DB_HOST || "127.0.0.1";
      const dbPort = process.env.DB_PORT || "3307";
      const dbDatabase = process.env.DB_DATABASE || "nihongo_master_db";
      
      // Attempt to ping the database
      const connection = await pool.getConnection();
      connection.release();

      // Count records in tables
      const [usersCount]: any = await pool.execute("SELECT COUNT(*) as count FROM users").catch(() => [[{ count: -1 }]]);
      const [vocabCount]: any = await pool.execute("SELECT COUNT(*) as count FROM vocabulary").catch(() => [[{ count: -1 }]]);
      const [kanjiCount]: any = await pool.execute("SELECT COUNT(*) as count FROM kanji").catch(() => [[{ count: -1 }]]);
      const [grammarCount]: any = await pool.execute("SELECT COUNT(*) as count FROM grammar").catch(() => [[{ count: -1 }]]);
      const [srsCount]: any = await pool.execute("SELECT COUNT(*) as count FROM srs_reviews").catch(() => [[{ count: -1 }]]);
      const [materialsCount]: any = await pool.execute("SELECT COUNT(*) as count FROM study_materials").catch(() => [[{ count: -1 }]]);

      res.json({
        status: "connected",
        config: {
          host: dbHost,
          port: dbPort,
          database: dbDatabase
        },
        counts: {
          users: usersCount[0]?.count ?? 0,
          vocabulary: vocabCount[0]?.count ?? 0,
          kanji: kanjiCount[0]?.count ?? 0,
          grammar: grammarCount[0]?.count ?? 0,
          srs_reviews: srsCount[0]?.count ?? 0,
          study_materials: materialsCount[0]?.count ?? 0
        }
      });
    } catch (err: any) {
      console.warn(`[MySQL Status] Database is likely offline or unreachable from this sandbox container environment: ${err?.message}`);
      res.json({
        status: "disconnected",
        error: err?.message || "Không thể kết nối đến cơ sở dữ liệu MySQL từ môi trường Cloud Run.",
        config: {
          host: process.env.DB_HOST || "127.0.0.1",
          port: process.env.DB_PORT || "3307",
          database: process.env.DB_DATABASE || "nihongo_master_db"
        }
      });
    }
  }

  /**
   * Bulk Sync data from React Frontend local state into MySQL connection pool
   */
  public static async syncAll(req: Request, res: Response) {
    let connection;
    try {
      const { kanjis, vocabs, grammars, materials, users, srs } = req.body;
      
      connection = await pool.getConnection();
      await connection.beginTransaction();

      let syncedKanjisCount = 0;
      let syncedVocabsCount = 0;
      let syncedGrammarsCount = 0;
      let syncedMaterialsCount = 0;
      let syncedUsersCount = 0;
      let syncedSRSCount = 0;

      // 1. Sync Users first
      if (Array.isArray(users)) {
        const query = `
          INSERT INTO users (id, email, password_hash, display_name, avatar_url, xp, level, streak)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            display_name = VALUES(display_name),
            avatar_url = COALESCE(VALUES(avatar_url), avatar_url),
            xp = VALUES(xp),
            level = VALUES(level),
            streak = VALUES(streak);
        `;
        const defaultAdminEmail = process.env.ADMIN_EMAIL || "admin@shirokoto.local";
        for (const user of users) {
          await connection.execute(query, [
            user.id || "u_admin",
            user.email || defaultAdminEmail,
            user.passwordHash || "!DISABLED_RESET_REQUIRED!",
            user.displayName || user.username || "Học viên",
            user.avatarUrl || null,
            user.xp || 0,
            user.level || 1,
            user.streak || 0
          ]);
          syncedUsersCount++;
        }
      } else {
        // Fallback default admin to avoid FK violations
        const query = `
          INSERT IGNORE INTO users (id, email, password_hash, display_name, avatar_url)
          VALUES (?, ?, ?, ?, ?);
        `;
        await connection.execute(query, [
          "u_admin",
          process.env.ADMIN_EMAIL || "admin@shirokoto.local",
          "!DISABLED_RESET_REQUIRED!",
          "Quản trị viên",
          null
        ]);
        syncedUsersCount++;
      }

      // 2. Sync Kanjis
      if (Array.isArray(kanjis)) {
        const query = `
          INSERT INTO kanji (id, kanji, onyomi, kunyomi, meaning_vi, meaning_en, stroke_count, jlpt_level, radicals)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            onyomi = VALUES(onyomi),
            kunyomi = VALUES(kunyomi),
            meaning_vi = VALUES(meaning_vi),
            meaning_en = VALUES(meaning_en),
            stroke_count = VALUES(stroke_count),
            jlpt_level = VALUES(jlpt_level),
            radicals = VALUES(radicals);
        `;
        for (const k of kanjis) {
          await connection.execute(query, [
            safeBind(k.id, `k_${k.kanji || Date.now()}`),
            safeBind(k.kanji, ""),
            JSON.stringify(k.onyomi || []),
            JSON.stringify(k.kunyomi || []),
            safeBind(k.meaning_vi || k.meaning, ""),
            safeBind(k.meaning_en || k.englishMeaning, ""),
            safeBind(k.stroke_count ?? k.strokes, 1),
            safeBind(k.jlpt_level || k.level, "N5"),
            safeBind(k.radicals || k.radical, null)
          ]);
          syncedKanjisCount++;
        }
      }

      // 3. Sync Vocabulary
      if (Array.isArray(vocabs)) {
        const query = `
          INSERT INTO vocabulary (id, word, hiragana, meaning_vi, meaning_en, jlpt_level, example_sentence, example_sentence_vi, tags, synonyms, antonyms)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            word = VALUES(word),
            hiragana = VALUES(hiragana),
            meaning_vi = VALUES(meaning_vi),
            meaning_en = VALUES(meaning_en),
            jlpt_level = VALUES(jlpt_level),
            example_sentence = VALUES(example_sentence),
            example_sentence_vi = VALUES(example_sentence_vi),
            tags = VALUES(tags);
        `;
        for (const v of vocabs) {
          await connection.execute(query, [
            safeBind(v.id, `v_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`),
            safeBind(v.word, ""),
            safeBind(v.hiragana || v.reading, ""),
            safeBind(v.meaning_vi || v.meaning, ""),
            safeBind(v.meaning_en, ""),
            safeBind(v.jlpt_level || v.level, "N5"),
            safeBind(v.example_sentence || v.example, ""),
            safeBind(v.example_sentence_vi || v.exampleMeaning, ""),
            JSON.stringify(v.tags || []),
            JSON.stringify(v.synonyms || []),
            JSON.stringify(v.antonyms || [])
          ]);
          syncedVocabsCount++;
        }
      }

      // 4. Sync Grammar
      if (Array.isArray(grammars)) {
        const query = `
          INSERT INTO grammar (id, grammar_pattern, \`usage\`, explanation, jlpt_level, examples)
          VALUES (?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            grammar_pattern = VALUES(grammar_pattern),
            \`usage\` = VALUES(\`usage\`),
            explanation = VALUES(explanation),
            jlpt_level = VALUES(jlpt_level),
            examples = VALUES(examples);
        `;
        for (const g of grammars) {
          await connection.execute(query, [
            safeBind(g.id, `g_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`),
            safeBind(g.grammar || g.grammar_pattern || g.pattern, ""),
            safeBind(g.usage, ""),
            safeBind(g.explanation || g.meaning, ""),
            safeBind(g.jlpt_level || g.level, "N5"),
            JSON.stringify(g.examples || [])
          ]);
          syncedGrammarsCount++;
        }
      }

      // 5. Sync Study Materials
      if (Array.isArray(materials)) {
        const query = `
          INSERT INTO study_materials (id, user_id, filename, file_type, extracted_text)
          VALUES (?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            filename = VALUES(filename),
            file_type = VALUES(file_type),
            extracted_text = VALUES(extracted_text);
        `;
        for (const m of materials) {
          await connection.execute(query, [
            m.id || `mat_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            "u_admin", // bind to admin
            m.title || m.fileName || "Tài liệu không tên",
            m.type || "pdf",
            m.description || m.extracted_text || null
          ]);
          syncedMaterialsCount++;
        }
      }

      // 6. Sync SRS reviews
      if (Array.isArray(srs)) {
        const query = `
          INSERT INTO srs_reviews (id, user_id, item_type, item_id, \`interval\`, repetition, efactor, next_review_date)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            \`interval\` = VALUES(\`interval\`),
            repetition = VALUES(repetition),
            efactor = VALUES(efactor),
            next_review_date = VALUES(next_review_date);
        `;
        for (const r of srs) {
          const nextDate = r.nextReviewDate ? new Date(r.nextReviewDate) : new Date();
          await connection.execute(query, [
            r.id || `srs_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            r.userId || "u_admin",
            r.type || "vocab",
            r.itemId || r.front || "eating",
            r.interval !== undefined ? r.interval : 1,
            r.repetition !== undefined ? r.repetition : 0,
            r.efactor !== undefined ? parseFloat(r.efactor) : 2.5,
            nextDate
          ]);
          syncedSRSCount++;
        }
      }

      await connection.commit();
      res.json({
        success: true,
        message: "Lưu dữ liệu đồng bộ vào cơ sở dữ liệu MySQL thành công!",
        counts: {
          users: syncedUsersCount,
          kanji: syncedKanjisCount,
          vocabulary: syncedVocabsCount,
          grammar: syncedGrammarsCount,
          study_materials: syncedMaterialsCount,
          srs_reviews: syncedSRSCount
        }
      });
    } catch (err: any) {
      if (connection) {
        await connection.rollback();
      }
      console.error("[MySQL Sync Failure]", err);
      res.status(500).json({
        success: false,
        error: err?.message || "Lỗi ngoài ý muốn khi lưu dữ liệu đồng bộ."
      });
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Load all records from MySQL to populate frontend state
   */
  public static async loadAll(req: Request, res: Response) {
    let connection;
    try {
      connection = await pool.getConnection();
      
      // 1. Fetch Users
      const [usersRows]: any = await connection.query("SELECT * FROM users");
      const users = usersRows.map((u: any) => ({
        id: u.id,
        username: String(u.display_name || "user").toLowerCase().replace(/\s+/g, "_"),
        displayName: u.display_name || "Học viên",
        email: u.email,
        role: u.id === "u_admin" ? "admin" : "user",
        joinedDate: u.created_at ? new Date(u.created_at).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        provider: "credentials",
        membership: u.id === "u_admin" ? "pro" : "standard",
        status: "active",
        xp: u.xp || 0
      }));

      // 2. Fetch Vocabulary
      const [vocabRows]: any = await connection.query("SELECT * FROM vocabulary");
      const vocabulary = vocabRows.map((v: any) => {
        const parsedTags: string[] = Array.isArray(v.tags)
          ? v.tags
          : typeof v.tags === "string"
            ? JSON.parse(v.tags)
            : [];
        let extractedLesson: number | undefined;
        for (const t of parsedTags) {
          const m = typeof t === "string" && t.match(/^Bài\s*(\d+)$/i);
          if (m) {
            extractedLesson = parseInt(m[1], 10);
            break;
          }
        }
        return {
          id: v.id,
          word: v.word,
          hiragana: v.hiragana,
          meaning_vi: v.meaning_vi,
          meaning_en: v.meaning_en,
          example_sentence: v.example_sentence,
          example_sentence_vi: v.example_sentence_vi,
          example_sentence_reading: "",
          example_sentence_en: "",
          jlpt_level: v.jlpt_level || "N5",
          tags: parsedTags,
          lesson: extractedLesson,
          notes: "",
          synonyms: Array.isArray(v.synonyms) ? v.synonyms : (typeof v.synonyms === "string" ? JSON.parse(v.synonyms) : []),
          antonyms: Array.isArray(v.antonyms) ? v.antonyms : (typeof v.antonyms === "string" ? JSON.parse(v.antonyms) : [])
        };
      });

      // 3. Fetch Kanji
      const [kanjiRows]: any = await connection.query("SELECT * FROM kanji");
      const kanji = kanjiRows.map((k: any) => ({
        id: k.id,
        kanji: k.kanji,
        onyomi: Array.isArray(k.onyomi) ? k.onyomi : (typeof k.onyomi === "string" ? JSON.parse(k.onyomi) : []),
        kunyomi: Array.isArray(k.kunyomi) ? k.kunyomi : (typeof k.kunyomi === "string" ? JSON.parse(k.kunyomi) : []),
        meaning_vi: k.meaning_vi,
        meaning_en: k.meaning_en,
        stroke_count: k.stroke_count,
        jlpt_level: k.jlpt_level,
        radicals: k.radicals || ""
      }));

      // 4. Fetch Grammar
      const [grammarRows]: any = await connection.query("SELECT * FROM grammar");
      const grammar = grammarRows.map((g: any) => {
        let examplesArray = [];
        try {
          examplesArray = Array.isArray(g.examples) ? g.examples : (typeof g.examples === "string" ? JSON.parse(g.examples) : []);
        } catch (e) {}
        const rawExp = String(g.explanation || "");
        const splitIdx = rawExp.indexOf(" || ");
        const shortMeaning = splitIdx > 0 ? rawExp.slice(0, splitIdx).trim() : rawExp;
        const fullExplanation = splitIdx > 0 ? rawExp.slice(splitIdx + 4).trim() : rawExp;
        return {
          id: g.id,
          grammar: g.grammar_pattern,
          meaning: shortMeaning,
          meaning_en: "",
          usage: g.usage,
          level: g.jlpt_level,
          explanation: fullExplanation,
          examples: examplesArray
        };
      });

      // 5. Fetch Study Materials
      const [materialsRows]: any = await connection.query("SELECT * FROM study_materials");
      const materials = materialsRows.map((m: any) => ({
        id: m.id,
        title: m.filename,
        type: m.file_type || "pdf",
        fileName: m.filename,
        description: m.extracted_text || "",
        jlptLevel: "ALL",
        category: "Tài liệu hệ thống",
        uploadedBy: "Nguyễn Văn Tứ",
        uploadedAt: m.created_at ? new Date(m.created_at).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        downloadCount: 0
      }));

      // 6. Fetch SRS Reviews
      const [srsRows]: any = await connection.query("SELECT * FROM srs_reviews");
      const srs = srsRows.map((r: any) => ({
        id: r.id,
        userId: r.user_id,
        type: r.item_type,
        itemId: r.item_id,
        interval: r.interval,
        repetition: r.repetition,
        efactor: parseFloat(r.efactor || 2.50),
        nextReviewDate: r.next_review_date ? new Date(r.next_review_date).toISOString() : new Date().toISOString()
      }));

      res.json({
        success: true,
        vocabulary,
        kanji,
        grammar,
        materials,
        users,
        srs
      });
    } catch (err: any) {
      console.error("[MySQL Load All Failure]", err);
      res.status(500).json({
        success: false,
        error: err?.message || "Lỗi ngoài ý muốn khi tải dữ liệu từ MySQL."
      });
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }
}

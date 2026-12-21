/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from "express";
import { pool } from "../../database-mysql/db-connection";

export class JlptKanjiController {
  /**
   * GET /api/jlpt/kanji-quizzes?level=N3
   * Lists Kanji practice tests stored in MySQL (`jlpt_kanji_quizzes`) + counts by JLPT level.
   */
  public static async listQuizzes(req: Request, res: Response) {
    try {
      const levelParam = String(req.query.level || "").trim().toUpperCase();
      const validLevels = ["N5", "N4", "N3", "N2", "N1"];

      const [summaryRows]: any = await pool.query(
        `SELECT jlpt_level, COUNT(*) AS quiz_count, COALESCE(SUM(question_count), 0) AS question_count, COALESCE(SUM(audited_fixes_count), 0) AS fixes_count
         FROM jlpt_kanji_quizzes
         GROUP BY jlpt_level
         ORDER BY FIELD(jlpt_level, 'N5', 'N4', 'N3', 'N2', 'N1')`
      );

      let rows: any[];
      if (validLevels.includes(levelParam)) {
        const [filtered]: any = await pool.execute(
          `SELECT id, jlpt_level, series_no, quiz_no, title, question_count, source_url, audited_fixes_count
           FROM jlpt_kanji_quizzes
           WHERE jlpt_level = ?
           ORDER BY series_no ASC, quiz_no ASC`,
          [levelParam]
        );
        rows = filtered;
      } else {
        const [all]: any = await pool.query(
          `SELECT id, jlpt_level, series_no, quiz_no, title, question_count, source_url, audited_fixes_count
           FROM jlpt_kanji_quizzes
           ORDER BY FIELD(jlpt_level, 'N5', 'N4', 'N3', 'N2', 'N1'), series_no ASC, quiz_no ASC`
        );
        rows = all;
      }

      const mappedQuizzes = (rows || []).map((r: any) => ({
        ...r,
        source: String(r.id || "").startsWith("k123_") ? "kanji123" : "jtest",
      }));

      res.json({
        success: true,
        level: validLevels.includes(levelParam) ? levelParam : "ALL",
        summary: summaryRows,
        quizzes: mappedQuizzes,
      });
    } catch (err: any) {
      console.error("[JlptKanjiController.listQuizzes]", err);
      res.status(500).json({
        success: false,
        error: err?.message || "Không thể tải danh sách đề Kanji từ MySQL.",
      });
    }
  }

  /**
   * GET /api/jlpt/kanji-questions/random?level=N3&limit=20
   * Returns real randomized audited Kanji questions straight from MySQL (replaces static mock Kanji drills).
   */
  public static async getRandomQuestions(req: Request, res: Response) {
    try {
      const levelParam = String(req.query.level || "N3").trim().toUpperCase();
      const validLevels = ["N5", "N4", "N3", "N2", "N1"];
      const level = validLevels.includes(levelParam) ? levelParam : "N3";
      const limit = Math.max(1, Math.min(50, Number(req.query.limit || 20) || 20));

      const [rows]: any = await pool.query(
        `SELECT q.id, q.quiz_id, q.jlpt_level, q.question_order, q.question_no, q.sub_no,
                q.sentence, q.target_word, q.options, q.correct_index, q.audit_status, q.audit_note,
                z.title AS quiz_title
         FROM jlpt_kanji_questions q
         JOIN jlpt_kanji_quizzes z ON z.id = q.quiz_id
         WHERE q.jlpt_level = ?
         ORDER BY RAND()
         LIMIT ?`,
        [level, limit]
      );

      const questions = (rows || []).map((q: any) => ({
        id: q.id,
        quiz_id: q.quiz_id,
        quiz_title: q.quiz_title,
        jlpt_level: q.jlpt_level,
        question_order: q.question_order,
        question_no: q.question_no,
        sub_no: q.sub_no,
        sentence: q.sentence,
        target_word: q.target_word,
        options: Array.isArray(q.options)
          ? q.options
          : typeof q.options === "string"
            ? JSON.parse(q.options)
            : [],
        correct_index: Number(q.correct_index),
        audit_status: q.audit_status,
        audit_note: q.audit_note || null,
      }));

      res.json({
        success: true,
        level,
        count: questions.length,
        questions,
      });
    } catch (err: any) {
      console.error("[JlptKanjiController.getRandomQuestions]", err);
      res.status(500).json({
        success: false,
        error: err?.message || "Không thể lấy bộ câu hỏi Kanji từ MySQL.",
      });
    }
  }

  /**
   * GET /api/jlpt/kanji-quizzes/:id
   * Returns a single quiz and all its ordered audited questions from MySQL.
   */
  public static async getQuizDetail(req: Request, res: Response) {
    try {
      const quizId = String(req.params.id || "").trim();
      if (!quizId) {
        return res.status(400).json({ success: false, error: "Thiếu mã đề thi." });
      }

      const [quizRows]: any = await pool.execute(
        `SELECT id, jlpt_level, series_no, quiz_no, title, question_count, source_url, audited_fixes_count
         FROM jlpt_kanji_quizzes
         WHERE id = ?`,
        [quizId]
      );
      if (!quizRows || quizRows.length === 0) {
        return res.status(404).json({ success: false, error: "Không tìm thấy đề Kanji này." });
      }

      const [questionRows]: any = await pool.execute(
        `SELECT id, quiz_id, jlpt_level, question_order, question_no, sub_no, sentence, target_word, options, correct_index, audit_status, audit_note
         FROM jlpt_kanji_questions
         WHERE quiz_id = ?
         ORDER BY question_order ASC`,
        [quizId]
      );

      const questions = (questionRows || []).map((q: any) => ({
        id: q.id,
        quiz_id: q.quiz_id,
        jlpt_level: q.jlpt_level,
        question_order: q.question_order,
        question_no: q.question_no,
        sub_no: q.sub_no,
        sentence: q.sentence,
        target_word: q.target_word,
        options: Array.isArray(q.options)
          ? q.options
          : typeof q.options === "string"
            ? JSON.parse(q.options)
            : [],
        correct_index: Number(q.correct_index),
        audit_status: q.audit_status,
        audit_note: q.audit_note || null,
      }));

      res.json({
        success: true,
        quiz: quizRows[0],
        questions,
      });
    } catch (err: any) {
      console.error("[JlptKanjiController.getQuizDetail]", err);
      res.status(500).json({
        success: false,
        error: err?.message || "Không thể tải chi tiết đề Kanji từ MySQL.",
      });
    }
  }
}

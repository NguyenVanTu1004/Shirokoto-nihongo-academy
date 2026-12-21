/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from "express";
import { pool } from "../../database-mysql/db-connection";

let tablesInitialized = false;

async function ensureStudySpaceTables() {
  if (tablesInitialized) return;
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS study_schedule_events (
      id VARCHAR(64) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL,
      event_date VARCHAR(16) NOT NULL,
      start_time VARCHAR(8) NOT NULL,
      end_time VARCHAR(8) NOT NULL,
      title VARCHAR(255) NOT NULL,
      skill VARCHAR(32) NOT NULL DEFAULT 'vocab',
      jlpt_level VARCHAR(8) NOT NULL DEFAULT 'N3',
      note TEXT,
      remind TINYINT(1) NOT NULL DEFAULT 1,
      done TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_sched_user_date (user_id, event_date)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS study_daily_logs (
      id VARCHAR(64) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL,
      log_date VARCHAR(16) NOT NULL,
      skill VARCHAR(32) NOT NULL DEFAULT 'vocab',
      minutes INT NOT NULL DEFAULT 25,
      description VARCHAR(500),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_log_user_date (user_id, log_date)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS study_daily_notes (
      user_id VARCHAR(64) NOT NULL,
      note_date VARCHAR(16) NOT NULL,
      content LONGTEXT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, note_date)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS study_personal_notes (
      id VARCHAR(64) PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL,
      kind VARCHAR(16) NOT NULL DEFAULT 'free',
      title VARCHAR(255) NOT NULL,
      tag VARCHAR(64),
      source VARCHAR(255),
      body LONGTEXT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_pnote_user_kind (user_id, kind)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  tablesInitialized = true;
}

function getUserId(req: Request): string {
  const raw = (req.query.userId || req.body?.userId || "").toString().trim();
  return raw || "u_admin";
}

export class StudySpaceController {
  /**
   * GET /api/study-space?userId=...
   * Load full personal study space (schedule events, daily logs, daily notes, freeform notes & extra knowledge)
   */
  public static async loadAll(req: Request, res: Response) {
    try {
      await ensureStudySpaceTables();
      const userId = getUserId(req);

      const [eventRows]: any = await pool.execute(
        `SELECT id, event_date, start_time, end_time, title, skill, jlpt_level, note, remind, done
         FROM study_schedule_events
         WHERE user_id = ?
         ORDER BY event_date ASC, start_time ASC`,
        [userId]
      );

      const [logRows]: any = await pool.execute(
        `SELECT id, log_date, skill, minutes, description, created_at
         FROM study_daily_logs
         WHERE user_id = ?
         ORDER BY log_date DESC, created_at DESC`,
        [userId]
      );

      const [dailyNoteRows]: any = await pool.execute(
        `SELECT note_date, content FROM study_daily_notes WHERE user_id = ?`,
        [userId]
      );

      const [personalRows]: any = await pool.execute(
        `SELECT id, kind, title, tag, source, body, updated_at
         FROM study_personal_notes
         WHERE user_id = ?
         ORDER BY updated_at DESC`,
        [userId]
      );

      const events = (eventRows || []).map((r: any) => ({
        id: r.id,
        date: r.event_date,
        start: r.start_time,
        end: r.end_time,
        title: r.title,
        skill: r.skill || "vocab",
        level: r.jlpt_level || "N3",
        note: r.note || "",
        remind: Boolean(r.remind),
        done: Boolean(r.done),
      }));

      const logs = (logRows || []).map((r: any) => ({
        id: r.id,
        date: r.log_date,
        skill: r.skill || "vocab",
        minutes: Number(r.minutes) || 0,
        desc: r.description || "",
      }));

      const notesByDate: Record<string, string> = {};
      for (const r of dailyNoteRows || []) {
        notesByDate[r.note_date] = r.content || "";
      }

      const freePages: any[] = [];
      const extraItems: any[] = [];
      let quickNote = "";

      for (const r of personalRows || []) {
        const updated = r.updated_at
          ? new Date(r.updated_at).toLocaleDateString("vi-VN")
          : "Hôm nay";
        if (r.kind === "quick") {
          quickNote = r.body || "";
        } else if (r.kind === "extra") {
          extraItems.push({
            id: r.id,
            title: r.title,
            tag: r.tag || "Khẩu ngữ",
            source: r.source || "",
            body: r.body || "",
            date: updated,
          });
        } else {
          freePages.push({
            id: r.id,
            title: r.title,
            body: r.body || "",
            updated,
          });
        }
      }

      res.json({
        success: true,
        source: "mysql",
        events,
        logs,
        notesByDate,
        freePages,
        extraItems,
        quickNote,
      });
    } catch (err: any) {
      console.error("[StudySpaceController.loadAll]", err);
      res.status(500).json({ success: false, error: err?.message || "Lỗi tải dữ liệu Góc Học Tập" });
    }
  }

  /**
   * POST /api/study-space/events
   */
  public static async upsertEvent(req: Request, res: Response) {
    try {
      await ensureStudySpaceTables();
      const userId = getUserId(req);
      const { id, date, start, end, title, skill, level, note, remind, done } = req.body || {};
      if (!id || !date || !title) {
        return res.status(400).json({ success: false, error: "Thiếu thông tin buổi học" });
      }
      await pool.execute(
        `INSERT INTO study_schedule_events (id, user_id, event_date, start_time, end_time, title, skill, jlpt_level, note, remind, done)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           event_date = VALUES(event_date),
           start_time = VALUES(start_time),
           end_time = VALUES(end_time),
           title = VALUES(title),
           skill = VALUES(skill),
           jlpt_level = VALUES(jlpt_level),
           note = VALUES(note),
           remind = VALUES(remind),
           done = VALUES(done)`,
        [
          String(id),
          userId,
          String(date),
          String(start || "19:30"),
          String(end || "20:30"),
          String(title).trim(),
          String(skill || "vocab"),
          String(level || "N3"),
          String(note || ""),
          remind ? 1 : 0,
          done ? 1 : 0,
        ]
      );
      res.json({ success: true });
    } catch (err: any) {
      console.error("[StudySpaceController.upsertEvent]", err);
      res.status(500).json({ success: false, error: err?.message || "Lỗi lưu lịch học" });
    }
  }

  /**
   * DELETE /api/study-space/events/:id
   */
  public static async deleteEvent(req: Request, res: Response) {
    try {
      await ensureStudySpaceTables();
      const userId = getUserId(req);
      const { id } = req.params;
      await pool.execute(`DELETE FROM study_schedule_events WHERE id = ? AND user_id = ?`, [id, userId]);
      res.json({ success: true });
    } catch (err: any) {
      console.error("[StudySpaceController.deleteEvent]", err);
      res.status(500).json({ success: false, error: err?.message || "Lỗi xóa lịch học" });
    }
  }

  /**
   * POST /api/study-space/logs
   */
  public static async addLog(req: Request, res: Response) {
    try {
      await ensureStudySpaceTables();
      const userId = getUserId(req);
      const { id, date, skill, minutes, desc } = req.body || {};
      if (!id || !date) {
        return res.status(400).json({ success: false, error: "Thiếu dữ liệu phiên học" });
      }
      await pool.execute(
        `INSERT INTO study_daily_logs (id, user_id, log_date, skill, minutes, description)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           log_date = VALUES(log_date),
           skill = VALUES(skill),
           minutes = VALUES(minutes),
           description = VALUES(description)`,
        [String(id), userId, String(date), String(skill || "vocab"), Math.max(1, Number(minutes) || 25), String(desc || "")]
      );
      res.json({ success: true });
    } catch (err: any) {
      console.error("[StudySpaceController.addLog]", err);
      res.status(500).json({ success: false, error: err?.message || "Lỗi lưu giờ học" });
    }
  }

  /**
   * DELETE /api/study-space/logs/:id
   */
  public static async deleteLog(req: Request, res: Response) {
    try {
      await ensureStudySpaceTables();
      const userId = getUserId(req);
      const { id } = req.params;
      await pool.execute(`DELETE FROM study_daily_logs WHERE id = ? AND user_id = ?`, [id, userId]);
      res.json({ success: true });
    } catch (err: any) {
      console.error("[StudySpaceController.deleteLog]", err);
      res.status(500).json({ success: false, error: err?.message || "Lỗi xóa phiên học" });
    }
  }

  /**
   * PUT /api/study-space/daily-note
   */
  public static async upsertDailyNote(req: Request, res: Response) {
    try {
      await ensureStudySpaceTables();
      const userId = getUserId(req);
      const { date, content } = req.body || {};
      if (!date) {
        return res.status(400).json({ success: false, error: "Thiếu ngày ghi chép" });
      }
      await pool.execute(
        `INSERT INTO study_daily_notes (user_id, note_date, content)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE content = VALUES(content)`,
        [userId, String(date), String(content || "")]
      );
      res.json({ success: true });
    } catch (err: any) {
      console.error("[StudySpaceController.upsertDailyNote]", err);
      res.status(500).json({ success: false, error: err?.message || "Lỗi lưu nhật ký ngày" });
    }
  }

  /**
   * POST /api/study-space/personal-notes
   */
  public static async upsertPersonalNote(req: Request, res: Response) {
    try {
      await ensureStudySpaceTables();
      const userId = getUserId(req);
      const { id, kind, title, tag, source, body } = req.body || {};
      if (!id) {
        return res.status(400).json({ success: false, error: "Thiếu mã ghi chú" });
      }
      await pool.execute(
        `INSERT INTO study_personal_notes (id, user_id, kind, title, tag, source, body)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           kind = VALUES(kind),
           title = VALUES(title),
           tag = VALUES(tag),
           source = VALUES(source),
           body = VALUES(body)`,
        [
          String(id),
          userId,
          String(kind || "free"),
          String(title || "Note tự do"),
          tag ? String(tag) : null,
          source ? String(source) : null,
          String(body || ""),
        ]
      );
      res.json({ success: true });
    } catch (err: any) {
      console.error("[StudySpaceController.upsertPersonalNote]", err);
      res.status(500).json({ success: false, error: err?.message || "Lỗi lưu ghi chú cá nhân" });
    }
  }

  /**
   * DELETE /api/study-space/personal-notes/:id
   */
  public static async deletePersonalNote(req: Request, res: Response) {
    try {
      await ensureStudySpaceTables();
      const userId = getUserId(req);
      const { id } = req.params;
      await pool.execute(`DELETE FROM study_personal_notes WHERE id = ? AND user_id = ?`, [id, userId]);
      res.json({ success: true });
    } catch (err: any) {
      console.error("[StudySpaceController.deletePersonalNote]", err);
      res.status(500).json({ success: false, error: err?.message || "Lỗi xóa ghi chú cá nhân" });
    }
  }
}

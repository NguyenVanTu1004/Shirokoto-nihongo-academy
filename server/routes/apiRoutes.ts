/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Request, Response } from "express";
import { AiController } from "../controllers/aiController";
import { DbController } from "../controllers/dbController";
import { AuthController } from "../controllers/authController";
import { MaterialController } from "../controllers/materialController";
import { NotificationController } from "../controllers/notificationController";
import { JlptKanjiController } from "../controllers/jlptKanjiController";
import { StudySpaceController } from "../controllers/studySpaceController";

const router = Router();

// System & AI Health endpoints
router.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", app: "ShiroKoto — Nihongo Academy", time: new Date().toISOString() });
});
router.get("/ai/health", AiController.healthCheck);
router.get("/v1/admin/ai/health", AiController.healthCheck);

// Database Synchronization & Connection status (existing schema preserved)
router.get("/db/status", DbController.getStatus);
router.get("/db/load-all", DbController.loadAll);
router.post("/db/sync-all", DbController.syncAll);

// Authentication & Notifications
router.post("/auth/login", AuthController.login);
router.post("/auth/send-otp", AuthController.sendOtp);
router.post("/notifications/notify-comment", NotificationController.notifyComment);
router.post("/notifications/notify-streak", NotificationController.notifyStreak);

// Study Materials (Real Server File Storage + Inline Viewer + Non-AI Extraction)
router.get("/materials", MaterialController.list);
router.post("/materials/upload", MaterialController.upload);
router.get("/materials/:id/access", MaterialController.access);
router.get("/materials/:id/preview", MaterialController.preview);
router.post("/materials/:id/extract-vocab", MaterialController.extractVocab);
router.delete("/materials/:id", MaterialController.remove);

// Fast 100% Non-AI Structured Import (Vocab & Kanji)
router.post("/import/structured", MaterialController.importStructured);

// JLPT Kanji Practice Tests (229 audited JTest + Kanji123 quizzes across N5-N1 in MySQL)
router.get("/jlpt/kanji-quizzes", JlptKanjiController.listQuizzes);
router.get("/jlpt/kanji-quizzes/:id", JlptKanjiController.getQuizDetail);
router.get("/jlpt/kanji-questions/random", JlptKanjiController.getRandomQuestions);

// Personal Study Space (Time-Grid Schedule, Daily Study Logs, Daily Journal, Freeform Notes & Out-of-Curriculum Knowledge)
router.get("/study-space", StudySpaceController.loadAll);
router.post("/study-space/events", StudySpaceController.upsertEvent);
router.delete("/study-space/events/:id", StudySpaceController.deleteEvent);
router.post("/study-space/logs", StudySpaceController.addLog);
router.delete("/study-space/logs/:id", StudySpaceController.deleteLog);
router.put("/study-space/daily-note", StudySpaceController.upsertDailyNote);
router.post("/study-space/personal-notes", StudySpaceController.upsertPersonalNote);
router.delete("/study-space/personal-notes/:id", StudySpaceController.deletePersonalNote);

// AI Sensei & Document Parser (Multi-Tier Orchestrator)
router.post("/gemini/tutor", AiController.tutorChat);
router.post("/gemini/scan-vocab", AiController.scanVocabulary);
router.post("/gemini/parse-document", AiController.parseDocument);

export { router as apiRouter };

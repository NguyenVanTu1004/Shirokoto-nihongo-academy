/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from "express";
import nodemailer from "nodemailer";

export class NotificationController {
  private static createTransporter() {
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = parseInt(process.env.SMTP_PORT || "587", 10);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpSecure = process.env.SMTP_SECURE === "true";

    if (!smtpHost || !smtpUser || !smtpPass) {
      return null;
    }

    return nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: { user: smtpUser, pass: smtpPass },
      tls: { rejectUnauthorized: false },
    });
  }

  /**
   * POST /api/notifications/notify-comment
   */
  public static async notifyComment(req: Request, res: Response): Promise<void> {
    try {
      const { postTitle, commenterName, commentContent, recipientEmail } = req.body || {};
      const transporter = NotificationController.createTransporter();

      if (transporter && recipientEmail) {
        const from = process.env.SMTP_FROM || process.env.SMTP_USER || "no-reply@shirokoto.academy";
        await transporter.sendMail({
          from: `"ShiroKoto Academy" <${from}>`,
          to: recipientEmail,
          subject: `[ShiroKoto] ${commenterName || "Học viên"} vừa bình luận bài viết của bạn`,
          html: `
            <div style="font-family: 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #d9e2f2; border-radius: 16px;">
              <h2 style="color: #231E46; margin-top: 0;">ShiroKoto — Thông báo cộng đồng</h2>
              <p><strong>${commenterName || "Một học viên"}</strong> vừa trả lời bài viết <em>"${postTitle || "Thảo luận tiếng Nhật"}"</em>:</p>
              <blockquote style="background: #f5f7fc; border-left: 4px solid #362C68; padding: 12px 16px; border-radius: 8px; color: #334155;">
                ${String(commentContent || "").slice(0, 500)}
              </blockquote>
            </div>
          `,
        });
        res.json({ success: true, delivered: true, mode: "smtp" });
        return;
      }

      console.log(`[Notification] Comment recorded for "${postTitle || "post"}" by ${commenterName || "user"} (SMTP not configured, logged locally).`);
      res.json({ success: true, delivered: false, mode: "local_log" });
    } catch (err: any) {
      console.warn("[Notification] notify-comment warning:", err?.message || err);
      res.json({ success: true, delivered: false, mode: "fallback", warning: err?.message });
    }
  }

  /**
   * POST /api/notifications/notify-streak
   */
  public static async notifyStreak(req: Request, res: Response): Promise<void> {
    try {
      const { displayName, streak, email, xp } = req.body || {};
      const transporter = NotificationController.createTransporter();

      if (transporter && email) {
        const from = process.env.SMTP_FROM || process.env.SMTP_USER || "no-reply@shirokoto.academy";
        await transporter.sendMail({
          from: `"ShiroKoto Academy" <${from}>`,
          to: email,
          subject: `[ShiroKoto] Chúc mừng chuỗi học tập ${streak || 1} ngày liên tiếp!`,
          html: `
            <div style="font-family: 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #d9e2f2; border-radius: 16px;">
              <h2 style="color: #231E46; margin-top: 0;">🔥 Tuyệt vời, ${displayName || "học viên"}!</h2>
              <p>Bạn vừa duy trì chuỗi học tiếng Nhật <strong>${streak || 1} ngày</strong> với tổng <strong>${xp || 0} XP</strong> trên <strong>ShiroKoto — Nihongo Academy</strong>.</p>
              <p style="color: #64748b; font-size: 13px;">Hãy tiếp tục ôn tập SRS mỗi ngày để chinh phục kỳ thi JLPT nhé!</p>
            </div>
          `,
        });
        res.json({ success: true, delivered: true, mode: "smtp" });
        return;
      }

      console.log(`[Notification] Streak ${streak || 1} days logged for ${displayName || "learner"}.`);
      res.json({ success: true, delivered: false, mode: "local_log" });
    } catch (err: any) {
      console.warn("[Notification] notify-streak warning:", err?.message || err);
      res.json({ success: true, delivered: false, mode: "fallback", warning: err?.message });
    }
  }
}

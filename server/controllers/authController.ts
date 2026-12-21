/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from "express";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { pool } from "../../database-mysql/db-connection";

function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export class AuthController {
  /**
   * POST /api/auth/login
   * Verifies email or username + password directly against MySQL `users.password_hash`.
   */
  public static async login(req: Request, res: Response) {
    try {
      const identifier = String(req.body?.identifier || req.body?.username || req.body?.email || "").trim();
      const password = String(req.body?.password || "");

      if (!identifier) {
        return res.status(400).json({ success: false, error: "Vui lòng nhập email hoặc tên đăng nhập." });
      }
      if (!password) {
        return res.status(400).json({ success: false, error: "Vui lòng nhập mật khẩu." });
      }

      const [rows]: any = await pool.query(
        "SELECT id, email, password_hash, display_name, avatar_url, xp, level, streak, created_at FROM users"
      );

      const needle = identifier.toLowerCase();
      const matched = (rows || []).find((u: any) => {
        const emailLower = String(u.email || "").toLowerCase();
        const displaySlug = String(u.display_name || "").toLowerCase().replace(/\s+/g, "_");
        const displayLower = String(u.display_name || "").toLowerCase();
        const adminAlias = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
        const aliasUsername = u.id === "u_admin" ? adminAlias : displaySlug;
        return (
          emailLower === needle ||
          displaySlug === needle ||
          displayLower === needle ||
          aliasUsername === needle
        );
      });

      if (!matched) {
        return res.status(401).json({
          success: false,
          error: "Email/tên đăng nhập hoặc mật khẩu không chính xác.",
        });
      }

      const storedHash = String(matched.password_hash || "");
      const sha256Input = crypto.createHash("sha256").update(password, "utf8").digest("hex");

      let passwordValid = false;
      if (/^[a-f0-9]{64}$/i.test(storedHash)) {
        passwordValid = safeEqualText(sha256Input.toLowerCase(), storedHash.toLowerCase());
      } else if (
        storedHash.length > 0 &&
        storedHash !== "$2a$10$abcdefghijklmnopqrstuv" &&
        storedHash !== "!DISABLED_RESET_REQUIRED!"
      ) {
        passwordValid = safeEqualText(password, storedHash);
      }

      if (!passwordValid) {
        return res.status(401).json({
          success: false,
          error: "Email/tên đăng nhập hoặc mật khẩu không chính xác.",
        });
      }

      const isAdmin = matched.id === "u_admin";
      const safeUser = {
        id: matched.id,
        username: isAdmin
          ? (process.env.ADMIN_USERNAME || "admin").trim()
          : String(matched.display_name || "user").toLowerCase().replace(/\s+/g, "_"),
        displayName: matched.display_name,
        email: matched.email,
        avatarUrl: matched.avatar_url || undefined,
        role: isAdmin ? "admin" : "user",
        membership: isAdmin ? "pro" : "standard",
        status: "active",
        xp: Number(matched.xp || 0),
        joinedDate: matched.created_at
          ? new Date(matched.created_at).toISOString().split("T")[0]
          : "2026-05-01",
        provider: "credentials",
      };

      return res.json({ success: true, user: safeUser });
    } catch (err: any) {
      console.error("[AuthController.login]", err);
      return res.status(500).json({
        success: false,
        error: "Không thể kết nối máy chủ xác thực lúc này. Vui lòng thử lại sau.",
      });
    }
  }
  /**
   * Sends a real OTP verification email using SMTP credentials if provided,
   * or a smart testing SMTP backup (Ethereal) so it actually runs fully.
   */
  public static async sendOtp(req: Request, res: Response) {
    try {
      const { email, otp, username, displayName } = req.body;
      if (!email) {
        return res.status(400).json({ success: false, error: "Vui lòng cung cấp email người nhận." });
      }
      if (!otp) {
        return res.status(400).json({ success: false, error: "Vui lòng cung cấp mã OTP." });
      }

      const smtpHost = process.env.SMTP_HOST;
      const smtpPort = parseInt(process.env.SMTP_PORT || "587");
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;
      const smtpSecure = process.env.SMTP_SECURE === "true";
      const smtpFrom = process.env.SMTP_FROM || smtpUser || "no-reply@mail.tunihongo.edu.vn";

      let transporter;
      let realSent = false;
      let etherealUrl = "";

      // If SMTP credentials are fully provided in the backend .env
      if (smtpUser && smtpPass && smtpHost) {
        console.log(`[SMTP] Detected active SMTP configs. Dispatching real email to: ${email}...`);
        transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpSecure,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
          tls: {
            rejectUnauthorized: process.env.NODE_ENV === "production"
          }
        });
        realSent = true;
      } else {
        // FALLBACK: When user has not setup SMTP yet, dynamically generate an Ethereal SMTP server account on-the-fly!
        // This validates the SMTP pipeline with zero environment setup and retrieves a real link to view.
        console.warn("[SMTP] SMTP credentials not set in Secrets. Booting temporary Ethereal SMTP workspace...");
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: testAccount.smtp.host,
          port: testAccount.smtp.port,
          secure: testAccount.smtp.secure,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
        realSent = false;
      }

      // Precise HTML Template, responsive layout with Nihongo Master style 
      const mailOptions = {
        from: `"Nihongo Master Support" <${smtpFrom}>`,
        to: email,
        subject: `[Nihongo Master] Yêu cầu thiết lập lại mật khẩu tài khoản học viên`,
        html: `
          <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 580px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 24px; background-color: #fdfdfd; color: #334155;">
            <div style="text-align: center; margin-bottom: 25px; padding-bottom: 20px; border-bottom: 1px solid #f1f5f9;">
              <span style="background-color: #1e3a8a; color: #ffffff; padding: 12px 28px; border-radius: 16px; font-weight: 900; font-size: 20px; display: inline-block; letter-spacing: 0.5px;">
                Nihongo Master
              </span>
            </div>
            
            <h2 style="color: #1e293b; font-size: 16px; font-weight: bold; margin-top: 0; margin-bottom: 15px;">
              Xin chào bạn,
            </h2>
            
            <p style="font-size: 13px; line-height: 1.6; color: #475569; margin: 0 0 20px 0;">
              Hệ thống nhận được một yêu cầu cài đặt lại mật khẩu học viên cho tài khoản cá nhân của bạn trên cổng đào tạo trực tuyến <strong>Nihongo Master</strong>. Vui lòng nhập mã OTP dưới đây để hoàn tất việc xác thực thay đổi:
            </p>
            
            <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 16px; padding: 22px; text-align: center; margin: 25px 0;">
              <div style="font-size: 38px; font-weight: 900; letter-spacing: 8px; color: #1e3a8a; font-family: 'Courier New', Courier, monospace; line-height: 1.2;">
                ${otp}
              </div>
              <p style="font-size: 11px; color: #64748b; margin-top: 10px; margin-bottom: 0;">
                Mã xác thực OTP chỉ có hiệu lực sử dụng duy nhất trong vòng 5 phút.
              </p>
            </div>
            
            <div style="border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 12px; line-height: 1.6; color: #64748b;">
              <p style="color: #dc2626; font-weight: bold; margin: 0 0 8px 0; font-size: 12px;">🚨 Cảnh báo bảo mật quan trọng:</p>
              <p style="margin: 0 0 15px 0;">Tuyệt đối <strong>KHÔNG CHIA SẺ</strong> mã xác thực OTP này cho bất kỳ ai, kể cả nhân viên quản trị viên của Nihongo Master. Nếu bạn không gửi yêu cầu khôi phục mật khẩu này, hãy an tâm bỏ qua email này.</p>
            </div>
            
            <div style="text-align: center; margin-top: 35px; border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 10px; line-height: 1.5; color: #94a3b8;">
              <p style="margin: 2px 0;">Đây là thư gửi tự động từ máy chủ Nihongo Master. Vui lòng không phản hồi lại hòm thư này.</p>
              <p style="margin: 2px 0; font-weight: bold; color: #475569;">Hệ Thống Đào Tạo Nhật Ngữ Nihongo Master — Nguyễn Văn Tứ Team</p>
              <p style="margin: 2px 0;">Copyright © 2026 Nihongo Master. Bảo lưu mọi quyền.</p>
            </div>
          </div>
        `
      };

      const info = await transporter.sendMail(mailOptions);

      if (!realSent) {
        etherealUrl = nodemailer.getTestMessageUrl(info) || "";
        console.log(`[SMTP Callback] Mail sent successfully via ethereal test server! Open dashboard: ${etherealUrl}`);
      } else {
        console.log(`[SMTP Callback] Delivered successfully to ${email}. MessageId: ${info.messageId}`);
      }

      return res.json({
        success: true,
        message: realSent 
          ? "Đã gửi mã xác minh OTP thật về hòm thư điện tử của bạn!"
          : "Gửi OTP qua máy chủ thử nghiệm thành công!",
        realSent,
        previewUrl: etherealUrl || null,
        info: {
          messageId: info.messageId,
          response: info.response
        }
      });

    } catch (err: any) {
      console.error("[SMTP Controller Error]", err);
      return res.status(500).json({
        success: false,
        error: err?.message || "Lỗi ngoài ý muốn khi xử lý gửi thư qua SMTP."
      });
    }
  }
}

import React, { useState, useEffect, useRef } from "react";
import { Eye, EyeOff, RefreshCw, ArrowLeft, Mail, User, Check, X } from "lucide-react";
import { ShiroKotoLogo } from "./ShiroKotoLogo";
import { SystemUser } from "../../types";

export type AuthTabType = "login" | "register" | "forgot" | "verify" | "reset";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  surfaceTheme?: "dark" | "light";
  authTab: AuthTabType;
  setAuthTab: (tab: AuthTabType) => void;
  // Login state
  loginUsername: string;
  setLoginUsername: (v: string) => void;
  loginPassword: string;
  setLoginPassword: (v: string) => void;
  showLoginPassword: boolean;
  setShowLoginPassword: (v: boolean) => void;
  onLogin: () => void;
  // Register state
  regUsername: string;
  setRegUsername: (v: string) => void;
  regDisplayName: string;
  setRegDisplayName: (v: string) => void;
  regEmail: string;
  setRegEmail: (v: string) => void;
  regPassword: string;
  setRegPassword: (v: string) => void;
  showRegPassword: boolean;
  setShowRegPassword: (v: boolean) => void;
  regConfirmPassword: string;
  setRegConfirmPassword: (v: string) => void;
  showRegConfirmPassword: boolean;
  setShowRegConfirmPassword: (v: boolean) => void;
  regTargetLevel: "N5" | "N4" | "N3" | "N2" | "N1";
  setRegTargetLevel: (v: "N5" | "N4" | "N3" | "N2" | "N1") => void;
  captchaInput: string;
  setCaptchaInput: (v: string) => void;
  captchaCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  onRefreshCaptcha: () => void;
  onRegister: () => void;
  // Forgot / OTP / Reset state
  forgotEmail: string;
  setForgotEmail: (v: string) => void;
  onSendForgotOtp: () => void;
  enteredOtp: string;
  otpInputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  onOtpChange: (idx: number, val: string) => void;
  onOtpKeyDown: (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  onOtpPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  onVerifyOtp: () => void;
  onResendOtp: () => void;
  recoveryUser: SystemUser | null;
  newPassword: string;
  setNewPassword: (v: string) => void;
  showNewPassword: boolean;
  setShowNewPassword: (v: boolean) => void;
  confirmNewPassword: string;
  setConfirmNewPassword: (v: string) => void;
  showConfirmNewPassword: boolean;
  setShowConfirmNewPassword: (v: boolean) => void;
  onResetPassword: () => void;
  renderPasswordStrength: (password: string) => React.ReactNode;
}

/**
 * True Translucent Frosted Glass Auth Modal for ShiroKoto.
 * Adopts the real live colors of whichever background page is behind it
 * (Guest Landing Page OR Main Workspace) via transparent backdrop-filter glass,
 * with fixed 435px x 545px dimensions so switching tabs never jumps or resizes.
 */
export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  surfaceTheme = "dark",
  authTab,
  setAuthTab,
  loginUsername,
  setLoginUsername,
  loginPassword,
  setLoginPassword,
  showLoginPassword,
  setShowLoginPassword,
  onLogin,
  regUsername,
  setRegUsername,
  regDisplayName,
  setRegDisplayName,
  regEmail,
  setRegEmail,
  regPassword,
  setRegPassword,
  showRegPassword,
  setShowRegPassword,
  regConfirmPassword,
  setRegConfirmPassword,
  showRegConfirmPassword,
  setShowRegConfirmPassword,
  regTargetLevel,
  setRegTargetLevel,
  captchaInput,
  setCaptchaInput,
  captchaCanvasRef,
  onRefreshCaptcha,
  onRegister,
  forgotEmail,
  setForgotEmail,
  onSendForgotOtp,
  enteredOtp,
  otpInputRefs,
  onOtpChange,
  onOtpKeyDown,
  onOtpPaste,
  onVerifyOtp,
  onResendOtp,
  recoveryUser,
  newPassword,
  setNewPassword,
  showNewPassword,
  setShowNewPassword,
  confirmNewPassword,
  setConfirmNewPassword,
  showConfirmNewPassword,
  setShowConfirmNewPassword,
  onResetPassword,
  renderPasswordStrength,
}) => {
  const [rememberMe, setRememberMe] = useState(true);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => {
      const firstInput = dialogRef.current?.querySelector<HTMLInputElement>("input:not([disabled])");
      if (firstInput) {
        firstInput.focus();
      } else {
        dialogRef.current?.focus();
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [isOpen, authTab]);

  if (!isOpen) return null;

  const isDarkBg = surfaceTheme === "dark";

  const headingMap: Record<AuthTabType, string> = {
    login: "ĐĂNG NHẬP",
    register: "ĐĂNG KÝ",
    forgot: "QUÊN MẬT KHẨU",
    verify: "XÁC THỰC OTP",
    reset: "MẬT KHẨU MỚI",
  };

  const underlineInputCls =
    "auth-glass-input w-full h-10 bg-transparent px-0.5 text-[14px] font-medium outline-none transition-colors shadow-none";

  const registerInputCls =
    "auth-glass-input w-full h-9 bg-transparent px-0.5 text-[13px] font-medium outline-none transition-colors shadow-none";

  const cardGlassStyle: React.CSSProperties = isDarkBg
    ? {
        background:
          "linear-gradient(155deg, rgba(10,36,64,0.74) 0%, rgba(12,42,74,0.66) 52%, rgba(8,28,50,0.80) 100%)",
        backdropFilter: "blur(24px) saturate(160%)",
        WebkitBackdropFilter: "blur(24px) saturate(160%)",
        border: "1px solid rgba(255, 255, 255, 0.34)",
        boxShadow:
          "0 24px 64px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.32)",
      }
    : {
        background:
          "linear-gradient(155deg, rgba(255,255,255,0.72) 0%, rgba(233,232,248,0.58) 54%, rgba(214,228,250,0.54) 100%)",
        backdropFilter: "blur(24px) saturate(155%)",
        WebkitBackdropFilter: "blur(24px) saturate(155%)",
        border: "1px solid rgba(255, 255, 255, 0.80)",
        boxShadow:
          "0 24px 64px rgba(35, 30, 70, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.88)",
      };

  const primaryBtnStyle: React.CSSProperties = isDarkBg
    ? {
        background:
          "linear-gradient(180deg, rgba(24,72,122,0.90) 0%, rgba(16,54,94,0.94) 55%, rgba(10,41,72,0.98) 100%)",
        border: "1px solid rgba(180,227,61,0.55)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.28), 0 8px 24px rgba(0, 0, 0, 0.32)",
      }
    : {
        background:
          "linear-gradient(180deg, rgba(54,44,104,0.94) 0%, rgba(64,86,164,0.94) 55%, rgba(77,118,196,0.96) 100%)",
        border: "1px solid rgba(255,255,255,0.55)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.45), 0 8px 22px rgba(54, 44, 104, 0.28)",
      };

  const iconCls = isDarkBg ? "text-white/85" : "text-[#231E46]/75";
  const mutedTextCls = isDarkBg ? "text-white/85" : "text-[#231E46]/80";
  const strongTextCls = isDarkBg ? "text-white" : "text-[#231E46]";

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
        isDarkBg ? "bg-black/25" : "bg-[#231E46]/15"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* TRUE TRANSLUCENT FROSTED GLASS CARD — ADOPTS BACKGROUND COLOR */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-heading"
        tabIndex={-1}
        className={`relative z-10 w-[435px] max-w-[92vw] min-h-[480px] sm:h-[545px] max-h-[92vh] rounded-[24px] flex flex-col overflow-hidden outline-none ${
          isDarkBg ? "auth-glass-dark" : "text-[#231E46]"
        }`}
        style={cardGlassStyle}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng cửa sổ đăng nhập"
          title="Đóng (Esc)"
          className={`absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer z-20 ${
            isDarkBg
              ? "bg-white/15 hover:bg-white/30 text-white"
              : "bg-white/65 hover:bg-white/95 text-[#231E46]"
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Compact Top Brand & Title */}
        <div className="px-6 sm:px-9 pt-7 pb-3 shrink-0 text-center space-y-1.5">
          <div className="flex justify-center">
            <ShiroKotoLogo
              variant={isDarkBg ? "dark" : "light"}
              size="sm"
              showWordmark
              showSubtitle={false}
            />
          </div>
          <h4 id="auth-modal-heading" className={`text-[22px] font-black tracking-[0.06em] ${strongTextCls}`}>
            {headingMap[authTab]}
          </h4>
          {(authTab === "forgot" || authTab === "verify" || authTab === "reset") && (
            <button
              type="button"
              onClick={() => setAuthTab("login")}
              className={`inline-flex items-center gap-1 text-xs font-bold hover:underline cursor-pointer ${mutedTextCls}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại đăng nhập</span>
            </button>
          )}
        </div>

        {/* Internally Scrollable Fixed-Height Body */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-9 pb-7 pt-2 flex flex-col">
          {/* TAB: LOGIN */}
          {authTab === "login" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onLogin();
              }}
              className="flex-1 flex flex-col justify-between py-2"
            >
              <div className="space-y-6 mt-2">
                {/* Username Underline Field */}
                <div className="relative">
                  <input
                    type="text"
                    aria-label="Tên đăng nhập"
                    autoComplete="username"
                    placeholder="Tên đăng nhập"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    className={`${underlineInputCls} pr-8`}
                  />
                  <Mail className={`w-4 h-4 ${iconCls} absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none`} />
                </div>

                {/* Password Underline Field + Right-aligned Forgot Password */}
                <div className="space-y-1.5">
                  <div className="relative">
                    <input
                      type={showLoginPassword ? "text" : "password"}
                      aria-label="Mật khẩu"
                      autoComplete="current-password"
                      placeholder="Mật khẩu"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className={`${underlineInputCls} pr-8`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className={`absolute right-0.5 top-1/2 -translate-y-1/2 ${iconCls} hover:opacity-100 cursor-pointer p-1`}
                      aria-label={showLoginPassword ? "Ẩn mật khẩu" : "Hiển thị mật khẩu"}
                    >
                      {showLoginPassword ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail("");
                        setAuthTab("forgot");
                      }}
                      className={`text-[11px] font-semibold hover:underline cursor-pointer ${mutedTextCls}`}
                    >
                      Quên <strong className="font-extrabold">mật khẩu?</strong>
                    </button>
                  </div>
                </div>

                {/* Remember Me Row */}
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={rememberMe}
                  onClick={() => setRememberMe((prev) => !prev)}
                  className="inline-flex items-center gap-2.5 cursor-pointer select-none pt-1 text-left"
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                      rememberMe
                        ? isDarkBg
                          ? "bg-white/95 border-white !text-[#0A2948] shadow-xs"
                          : "bg-[#362C68] border-[#362C68] !text-white shadow-xs"
                        : isDarkBg
                        ? "bg-white/20 border-white/60 !text-transparent"
                        : "bg-white/60 border-[#362C68]/40 !text-transparent"
                    }`}
                  >
                    <Check className={`w-3.5 h-3.5 stroke-[3] ${rememberMe ? (isDarkBg ? "!text-[#0A2948]" : "!text-white") : "opacity-0"}`} />
                  </span>
                  <span className={`text-[13px] font-semibold ${strongTextCls}`}>
                    Ghi nhớ đăng nhập
                  </span>
                </button>
              </div>

              {/* Translucent Glass CTA Button & Bottom Register Switch */}
              <div className="space-y-5 pt-4">
                <button
                  type="submit"
                  style={primaryBtnStyle}
                  className="oasis-on-dark auth-glass-white w-full h-11 rounded-xl text-white font-bold text-[15px] tracking-wide hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer backdrop-blur-md"
                >
                  Đăng nhập
                </button>

                <div className={`flex items-center justify-between text-[13px] px-0.5 ${isDarkBg ? "auth-glass-white" : "text-[#231E46]"}`}>
                  <span className="opacity-85 font-medium">Chưa có tài khoản?</span>
                  <button
                    type="button"
                    onClick={() => setAuthTab("register")}
                    className="font-extrabold hover:underline cursor-pointer tracking-wide"
                  >
                    Đăng ký
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB: REGISTER */}
          {authTab === "register" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onRegister();
              }}
              className="flex-1 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="relative">
                    <input
                      type="text"
                      aria-label="Tên đăng nhập"
                      autoComplete="username"
                      placeholder="Tên đăng nhập"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      className={`${registerInputCls} pr-6`}
                    />
                    <User className={`w-3.5 h-3.5 ${iconCls} absolute right-0.5 top-1/2 -translate-y-1/2 pointer-events-none`} />
                  </div>
                  <div>
                    <input
                      type="text"
                      aria-label="Họ và tên"
                      autoComplete="name"
                      placeholder="Họ và tên"
                      value={regDisplayName}
                      onChange={(e) => setRegDisplayName(e.target.value)}
                      className={registerInputCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="relative">
                    <input
                      type="email"
                      aria-label="Địa chỉ email"
                      autoComplete="email"
                      placeholder="Email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className={`${registerInputCls} pr-6`}
                    />
                    <Mail className={`w-3.5 h-3.5 ${iconCls} absolute right-0.5 top-1/2 -translate-y-1/2 pointer-events-none`} />
                  </div>
                  <div>
                    <select
                      aria-label="Mục tiêu cấp độ JLPT"
                      value={regTargetLevel}
                      onChange={(e) =>
                        setRegTargetLevel(e.target.value as "N5" | "N4" | "N3" | "N2" | "N1")
                      }
                      className={`${registerInputCls} cursor-pointer bg-transparent`}
                    >
                      <option value="N5" className="text-[#081A2E] bg-white">Mục tiêu: JLPT N5</option>
                      <option value="N4" className="text-[#081A2E] bg-white">Mục tiêu: JLPT N4</option>
                      <option value="N3" className="text-[#081A2E] bg-white">Mục tiêu: JLPT N3</option>
                      <option value="N2" className="text-[#081A2E] bg-white">Mục tiêu: JLPT N2</option>
                      <option value="N1" className="text-[#081A2E] bg-white">Mục tiêu: JLPT N1</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="relative">
                    <input
                      type={showRegPassword ? "text" : "password"}
                      aria-label="Mật khẩu đăng ký"
                      autoComplete="new-password"
                      placeholder="Mật khẩu"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className={`${registerInputCls} pr-7`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      aria-label={showRegPassword ? "Ẩn mật khẩu đăng ký" : "Hiển thị mật khẩu đăng ký"}
                      className={`absolute right-0 top-1/2 -translate-y-1/2 ${iconCls} cursor-pointer p-1`}
                    >
                      {showRegPassword ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showRegConfirmPassword ? "text" : "password"}
                      aria-label="Nhập lại mật khẩu đăng ký"
                      autoComplete="new-password"
                      placeholder="Nhập lại mật khẩu"
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      className={`${registerInputCls} pr-7`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                      aria-label={showRegConfirmPassword ? "Ẩn xác nhận mật khẩu" : "Hiển thị xác nhận mật khẩu"}
                      className={`absolute right-0 top-1/2 -translate-y-1/2 ${iconCls} cursor-pointer p-1`}
                    >
                      {showRegConfirmPassword ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {regPassword && (
                  <div
                    className={`rounded-xl px-2.5 py-1.5 ${
                      isDarkBg
                        ? "bg-[#071A2E]/85 border border-white/15"
                        : "bg-white/90 border border-[#362C68]/12"
                    }`}
                  >
                    {renderPasswordStrength(regPassword)}
                  </div>
                )}

                {/* Verification Code Row */}
                <div className="pt-1 space-y-1">
                  <label htmlFor="auth-captcha-input" className={`text-[11px] font-bold block ${mutedTextCls}`}>
                    Mã xác thực
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="auth-captcha-input"
                      type="text"
                      placeholder="Nhập mã"
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      className={`h-9 flex-1 min-w-0 rounded-xl px-3 text-xs uppercase tracking-widest font-mono outline-none border ${
                        isDarkBg
                          ? "bg-white/15 border-white/40 text-white placeholder:text-white/70"
                          : "bg-white/80 border-[#362C68]/25 text-[#231E46] placeholder:text-[#231E46]/55"
                      }`}
                      maxLength={6}
                    />
                    <div className="bg-[#0B1726] border border-white/40 rounded-xl overflow-hidden flex items-center h-9 w-[104px] sm:w-[112px] shrink-0">
                      <canvas
                        ref={captchaCanvasRef}
                        width={120}
                        height={40}
                        className="w-full h-full block cursor-pointer"
                        onClick={onRefreshCaptcha}
                        title="Đổi mã xác thực"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={onRefreshCaptcha}
                      aria-label="Đổi mã xác thực"
                      className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                        isDarkBg
                          ? "bg-white/20 hover:bg-white/35 text-white"
                          : "bg-white/75 hover:bg-white text-[#231E46]"
                      }`}
                      title="Đổi mã xác thực"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="submit"
                  style={primaryBtnStyle}
                  className="oasis-on-dark auth-glass-white w-full h-11 rounded-xl text-white font-bold text-sm tracking-wide hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer backdrop-blur-md"
                >
                  Đăng ký tài khoản
                </button>
                <div className={`flex items-center justify-between text-[13px] px-0.5 ${isDarkBg ? "auth-glass-white" : "text-[#231E46]"}`}>
                  <span className="opacity-85 font-medium">Đã có tài khoản?</span>
                  <button
                    type="button"
                    onClick={() => setAuthTab("login")}
                    className="font-extrabold hover:underline cursor-pointer"
                  >
                    Đăng nhập
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB: FORGOT PASSWORD */}
          {authTab === "forgot" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSendForgotOtp();
              }}
              className="flex-1 flex flex-col justify-between py-3"
            >
              <div className="space-y-6 mt-2">
                <p className={`text-xs leading-relaxed font-medium ${mutedTextCls}`}>
                  Nhập địa chỉ email đã đăng ký trên ShiroKoto. Hệ thống sẽ gửi mã OTP gồm 6 chữ số để bạn đặt lại mật khẩu.
                </p>
                <div className="relative">
                  <input
                    type="email"
                    aria-label="Địa chỉ email khôi phục"
                    autoComplete="email"
                    placeholder="Địa chỉ email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className={`${underlineInputCls} pr-8`}
                  />
                  <Mail className={`w-4 h-4 ${iconCls} absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none`} />
                </div>
              </div>

              <button
                type="submit"
                style={primaryBtnStyle}
                className="oasis-on-dark auth-glass-white w-full h-11 rounded-xl text-white font-bold text-sm tracking-wide hover:brightness-110 transition-all cursor-pointer"
              >
                Gửi mã xác thực
              </button>
            </form>
          )}

          {/* TAB: VERIFY OTP */}
          {authTab === "verify" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onVerifyOtp();
              }}
              className="flex-1 flex flex-col justify-between py-3"
            >
              <div className="space-y-5 mt-2">
                <p className={`text-xs leading-relaxed font-medium text-center ${mutedTextCls}`}>
                  Nhập mã xác thực gồm 6 chữ số vừa được gửi tới email của bạn.
                </p>

                <div className="flex justify-between gap-1.5 sm:gap-2 max-w-[290px] mx-auto py-3">
                  {[0, 1, 2, 3, 4, 5].map((idx) => {
                    const isFilled = !!enteredOtp[idx];
                    return (
                      <input
                        key={idx}
                        ref={(el) => {
                          if (otpInputRefs.current) {
                            otpInputRefs.current[idx] = el;
                          }
                        }}
                        type="text"
                        aria-label={`Chữ số OTP thứ ${idx + 1}`}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={enteredOtp[idx] || ""}
                        onChange={(e) => onOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => onOtpKeyDown(idx, e)}
                        onPaste={onOtpPaste}
                        className={`w-10 h-12 border text-center text-lg font-extrabold font-mono rounded-xl outline-none transition-all ${
                          isDarkBg
                            ? isFilled
                              ? "bg-white/25 border-white text-white ring-2 ring-white/40"
                              : "bg-white/15 border-white/45 text-white focus:border-white"
                            : isFilled
                            ? "bg-white/90 border-[#362C68] text-[#231E46] ring-2 ring-[#8DB9F0]/50"
                            : "bg-white/75 border-[#362C68]/30 text-[#231E46] focus:border-[#362C68]"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="submit"
                  style={primaryBtnStyle}
                  className="oasis-on-dark auth-glass-white flex-1 h-11 rounded-xl text-white font-bold text-sm cursor-pointer hover:brightness-110 transition"
                >
                  Xác thực
                </button>
                <button
                  type="button"
                  onClick={onResendOtp}
                  className={`h-11 px-4 rounded-xl border text-xs font-bold cursor-pointer transition ${
                    isDarkBg
                      ? "bg-white/15 hover:bg-white/30 border-white/40 text-white"
                      : "bg-white/75 hover:bg-white border-[#362C68]/25 text-[#231E46]"
                  }`}
                >
                  Gửi lại
                </button>
              </div>
            </form>
          )}

          {/* TAB: RESET PASSWORD */}
          {authTab === "reset" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onResetPassword();
              }}
              className="flex-1 flex flex-col justify-between py-3"
            >
              <div className="space-y-5 mt-1">
                {recoveryUser && (
                  <p className={`text-xs ${mutedTextCls}`}>
                    Tài khoản: <strong className={strongTextCls}>{recoveryUser.displayName}</strong>
                  </p>
                )}

                <div className="space-y-1.5">
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      aria-label="Mật khẩu mới"
                      autoComplete="new-password"
                      placeholder="Mật khẩu mới"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={`${underlineInputCls} pr-8`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      aria-label={showNewPassword ? "Ẩn mật khẩu mới" : "Hiển thị mật khẩu mới"}
                      className={`absolute right-0.5 top-1/2 -translate-y-1/2 ${iconCls} cursor-pointer p-1`}
                    >
                      {showNewPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>
                  {newPassword && (
                    <div
                      className={`rounded-xl px-2.5 py-1.5 ${
                        isDarkBg
                          ? "bg-[#071A2E]/85 border border-white/15"
                          : "bg-white/90 border border-[#362C68]/12"
                      }`}
                    >
                      {renderPasswordStrength(newPassword)}
                    </div>
                  )}
                </div>

                <div className="relative">
                  <input
                    type={showConfirmNewPassword ? "text" : "password"}
                    aria-label="Xác nhận mật khẩu mới"
                    autoComplete="new-password"
                    placeholder="Xác nhận mật khẩu mới"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className={`${underlineInputCls} pr-8`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                    aria-label={showConfirmNewPassword ? "Ẩn xác nhận mật khẩu mới" : "Hiển thị xác nhận mật khẩu mới"}
                    className={`absolute right-0.5 top-1/2 -translate-y-1/2 ${iconCls} cursor-pointer p-1`}
                  >
                    {showConfirmNewPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                style={primaryBtnStyle}
                className="oasis-on-dark auth-glass-white w-full h-11 rounded-xl text-white font-bold text-sm tracking-wide hover:brightness-110 transition-all cursor-pointer"
              >
                Cập nhật mật khẩu
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

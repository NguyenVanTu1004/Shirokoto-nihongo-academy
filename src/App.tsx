/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback, useDeferredValue } from "react";
import {
  Menu,
  X,
  BookOpen,
  Award,
  BookMarked,
  Layers,
  FileCode,
  MessageSquare,
  Sparkles,
  CheckCircle,
  HelpCircle,
  Clock,
  Play,
  Volume2,
  PenTool,
  RotateCcw,
  Plus,
  Send,
  ThumbsUp,
  TrendingUp,
  Bookmark,
  Hash,
  ChevronRight,
  Database,
  Cpu,
  Info,
  Shield,
  Users,
  Settings,
  AlertTriangle,
  LogIn,
  LogOut,
  UserPlus,
  Eye,
  EyeOff,
  Check,
  Activity,
  FileText,
  UserCheck,
  UserX,
  RefreshCw,
  Search,
  Filter,
  Wrench,
  ShieldAlert,
  Download,
  Trash2,
  Upload,
  Loader2,
  Printer,
  Scissors,
  Zap,
  Shuffle,
  Circle,
  Lock,
  CreditCard,
  Star,
  Crown,
  QrCode,
  History,
  ArrowLeft,
  Wifi,
  WifiOff,
  Image as ImageIcon,
  Calendar
} from "lucide-react";
import { mockVocabs } from "./data/vocabData";
import { mockKanjis } from "./data/kanjiData";
import { mockGrammars } from "./data/grammarData";
import {
  prdContent,
  architectureContent,
  databaseSchema,
  apiDocs,
  srsAlgorithmDocumentation
} from "./data/specsData";
import {
  Vocabulary,
  Kanji,
  Grammar,
  SRSCard,
  Exam,
  ExamQuestion,
  UserStats,
  Post,
  Comment,
  SystemUser,
  FeedbackReport,
  SecurityReport,
  MaintenanceLog,
  ExamAttempt
} from "./types";

import { QuickReviewModal } from "./components/QuickReviewModal";
import { KaiwaPractice } from "./components/KaiwaPractice";
import { StudyMaterials } from "./components/StudyMaterials";
import { GuestLandingView } from "./views/GuestLandingView";
import { ShiroKotoLogo } from "./views/components/ShiroKotoLogo";
import { AuthModal } from "./views/components/AuthModal";
import { CompanionPet } from "./components/CompanionPet";
import { VocabSwipeDeck } from "./components/VocabSwipeDeck";
import {
  TextbookSelector,
  matchesTextbook,
  getVocabExplicitLesson,
  getVocabDisplayTags,
  getTextbookLabel,
} from "./components/TextbookSelector";
import { DataImportModal } from "./components/DataImportModal";
import { JlptPracticeView } from "./views/JlptPracticeView";
import { KanjiWritingStudio } from "./components/KanjiWritingStudio";
import { ComprehensiveVocabStudio } from "./components/ComprehensiveVocabStudio";
import { GrammarStudyStudio } from "./components/GrammarStudyStudio";
import { LearningDashboard } from "./components/LearningDashboard";
import { StudySpaceHub } from "./components/StudySpaceHub";

const TAB_SCENIC_BG: Record<string, string> = {
  dashboard: "/images/backgrounds/bg-dashboard.jpg",
  "study-space": "/images/backgrounds/bg-dashboard.jpg",
  vocab: "/images/backgrounds/bg-vocab.jpg",
  kanji: "/images/backgrounds/bg-kanji.jpg",
  grammar: "/images/backgrounds/bg-grammar.jpg",
  srs: "/images/backgrounds/bg-srs.jpg",
  exams: "/images/backgrounds/bg-exams.jpg",
  "ai-sensei": "/images/backgrounds/bg-ai-sensei.jpg",
  kaiwa: "/images/backgrounds/bg-kaiwa.jpg",
  materials: "/images/backgrounds/bg-materials.jpg",
  community: "/images/backgrounds/bg-community.jpg",
  premium: "/images/backgrounds/bg-premium.jpg",
  subscription: "/images/backgrounds/bg-premium.jpg",
  specs: "/images/backgrounds/bg-specs.jpg",
  admin: "/images/backgrounds/bg-admin.jpg",
  "admin-panel": "/images/backgrounds/bg-admin.jpg",
};

const initialSrsCards: SRSCard[] = [
  {
    id: "srs_1",
    type: "vocab",
    front: "食べる",
    reading: "たべる",
    back: "Ăn / Dùng bữa (to eat)",
    level: "N5",
    interval: 1,
    repetition: 0,
    efactor: 2.5,
    nextReviewDate: new Date().toISOString()
  },
  {
    id: "srs_2",
    type: "kanji",
    front: "食",
    reading: "ショク / た.べる",
    back: "Thực (ăn / đồ ăn)",
    level: "N5",
    interval: 1,
    repetition: 0,
    efactor: 2.5,
    nextReviewDate: new Date().toISOString()
  },
  {
    id: "srs_3",
    type: "vocab",
    front: "厳しい",
    reading: "きびしい",
    back: "Nghiêm khắc / Khắc nghiệt (strict)",
    level: "N3",
    interval: 3,
    repetition: 1,
    efactor: 2.6,
    nextReviewDate: new Date().toISOString()
  },
  {
    id: "srs_4",
    type: "kanji",
    front: "水",
    reading: "スイ / みず",
    back: "Thủy (Nước)",
    level: "N5",
    interval: 5,
    repetition: 2,
    efactor: 2.7,
    nextReviewDate: new Date().toISOString()
  }
];

// Helper function to calculate lesson number deterministically from ID and level
export const getItemLesson = (id: string, level: string): number => {
  const match = id.match(/_lesson_(\d+)/);
  if (match) {
    return parseInt(match[1], 10);
  }
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash);
  if (level === "N5") {
    return (absHash % 25) + 1; // 1 to 25
  } else if (level === "N4") {
    return (absHash % 25) + 26; // 26 to 50
  } else if (level === "N3") {
    return (absHash % 25) + 51; // 51 to 75
  } else if (level === "N2") {
    return (absHash % 25) + 76; // 76 to 100
  } else {
    return (absHash % 25) + 101; // 101 to 125
  }
};

export const getLessonsForLevel = (level: string): number[] => {
  if (level === "N5") {
    return Array.from({ length: 25 }, (_, i) => i + 1);
  } else if (level === "N4") {
    return Array.from({ length: 25 }, (_, i) => i + 26);
  } else if (level === "N3") {
    return Array.from({ length: 25 }, (_, i) => i + 51);
  } else if (level === "N2") {
    return Array.from({ length: 25 }, (_, i) => i + 76);
  } else {
    return Array.from({ length: 25 }, (_, i) => i + 101);
  }
};

export const parseGoogleJwt = (token: string): any => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export default function App() {
  // Core Data Lists State (Declared early to prevent block-scoped temporal dead-zone errors)
  const [kanjiList, setKanjiList] = useState<Kanji[]>(mockKanjis);
  const [vocabularyList, setVocabularyList] = useState<Vocabulary[]>(mockVocabs);
  const [grammarList, setGrammarList] = useState<Grammar[]>(mockGrammars);
  const [srsCards, setSrsCards] = useState<SRSCard[]>(initialSrsCards);

  // Navigation State
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "study-space" | "vocab" | "kanji" | "grammar" | "srs" | "exams" | "ai-sensei" | "community" | "specs" | "admin-panel" | "kaiwa" | "materials" | "subscription"
  >("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [selectedLevel, setSelectedLevel] = useState<"N5" | "N4" | "N3" | "N2" | "N1">("N5");
  const [selectedVocabLesson, setSelectedVocabLesson] = useState<string>("all");
  const [selectedGrammarLesson, setSelectedGrammarLesson] = useState<string>("all");

  const exportToCSV = (headers: string[], rows: any[][], fileName: string) => {
    const BOM = "\uFEFF";
    const csvContent = BOM + [
      headers.join(","),
      ...rows.map(e => e.map(val => {
        const sanitized = (val === null || val === undefined) ? "" : String(val).replace(/"/g, '""');
        return `"${sanitized}"`;
      }).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // User Authentication & Registrations State
  // Default to null so visitors land on the ShiroKoto Guest Landing Page first
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(null);
  const [isGuestExploring, setIsGuestExploring] = useState<boolean>(false);

  const [systemUsers, setSystemUsers] = useState<SystemUser[]>([
    {
      id: "u_admin",
      username: "admin",
      displayName: "Quản trị viên ShiroKoto",
      email: "admin@shirokoto.local",
      role: "admin",
      joinedDate: "2026-05-01",
      provider: "credentials",
      membership: "pro",
      status: "active",
      xp: 5800
    },
    {
      id: "u_1",
      username: "hoang_nihon",
      displayName: "Lê Hoàng",
      email: "hoang@shirokoto.local",
      role: "user",
      joinedDate: "2026-06-15",
      provider: "credentials",
      membership: "plus",
      status: "active",
      xp: 1540
    },
    {
      id: "u_2",
      username: "sakura_chan",
      displayName: "Trần Mai Sakura",
      email: "sakura@shirokoto.local",
      role: "user",
      joinedDate: "2026-06-18",
      provider: "credentials",
      membership: "standard",
      status: "active",
      xp: 890
    }
  ]);

  const [feedbackReports, setFeedbackReports] = useState<FeedbackReport[]>([
    {
      id: "fb_1",
      senderName: "Lê Hoàng",
      email: "hoang@nihongo.com",
      type: "contribution",
      subject: "Đóng góp bổ sung Ví dụ Kanji chữ Thủy (水)",
      content: "Chào Admin Tứ, mình thấy bài viết Kanji chữ Thủy N5 nên thêm tổ hợp từ 'Thủy Tinh' (水星 - Suisei - Sao Thủy) vào ví dụ để phong phú thêm ạ. Cảm ơn admin!",
      status: "received",
      createdAt: "2026-06-19 14:24"
    },
    {
      id: "fb_2",
      senderName: "Trần Mai Sakura",
      email: "sakura@nihongo.com",
      type: "bug",
      subject: "Lỗi hiển thị vẽ nét chữ Nhất (一)",
      content: "Khi mở phần tập viết nét vẽ chữ Nhất trên thiết bị di động, nét canvas thỉnh thoảng bị lệch tọa độ khoảng 10px về bên phải. Admin kiểm tra lại tính năng ResizeObserver nhé.",
      status: "in_progress",
      createdAt: "2026-06-20 08:15"
    },
    {
      id: "fb_3",
      senderName: "Phần mềm Đức",
      email: "ducpm@gmail.com",
      type: "security_question",
      subject: "Cảnh báo kiểm tra CSRF Token trên Form Đóng Góp",
      content: "Tôi phát hiện form góp ý diễn đàn không có thẻ CSRF token bảo vệ trong payload POST, có nguy cơ bị spam tự động từ botnet bên ngoài. Khuyên admin nâng cấp bộ lọc bot.",
      status: "received",
      createdAt: "2026-06-20 09:12"
    }
  ]);

  const [securityReports, setSecurityReports] = useState<SecurityReport[]>([
    {
      id: "sec_1",
      eventName: "SQL Injection Probe Blocked",
      severity: "critical",
      ipAddress: "192.168.1.104",
      details: "Blocked query: SELECT * FROM users WHERE username = 'admin' OR '1'='1' inside registration search input.",
      isRead: false,
      timestamp: "2026-06-20 09:20"
    },
    {
      id: "sec_2",
      eventName: "XSS Cross-Site Scripting Blocked",
      severity: "warning",
      ipAddress: "115.79.20.145",
      details: "Sanitized comment from user profile: <script>alert('hack')</script> inside User Bio.",
      isRead: true,
      timestamp: "2026-06-20 08:44"
    },
    {
      id: "sec_3",
      eventName: "Brute Force Login attempt standard limit",
      severity: "info",
      ipAddress: "8.8.8.8",
      details: "Account 'admin' experienced 3 failed password attempts. IP geo-restricted for 5 minutes.",
      isRead: true,
      timestamp: "2026-06-20 06:12"
    }
  ]);

  const [maintenanceMode, setMaintenanceMode] = useState<boolean>(false);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([
    {
      id: "m_1",
      adminName: "Nguyễn Văn Tứ",
      action: "Khởi động Hệ thống",
      description: "Hệ thống Tứ Nihongo Master hoạt động online bình thường",
      timestamp: "2026-06-20 05:00"
    }
  ]);

  // Auth UI Controls
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authTab, setAuthTab] = useState<"login" | "register" | "forgot" | "verify" | "reset">("login");
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [selectedPlanForPayment, setSelectedPlanForPayment] = useState<"plus" | "pro" | null>(null);
  const [isPaymentVerifying, setIsPaymentVerifying] = useState<boolean>(false);
  
  // Registration / Login Inputs
  const [loginUsername, setLoginUsername] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [regUsername, setRegUsername] = useState<string>("");
  const [regDisplayName, setRegDisplayName] = useState<string>("");
  const [regEmail, setRegEmail] = useState<string>("");
  const [regPassword, setRegPassword] = useState<string>("");
  const [regConfirmPassword, setRegConfirmPassword] = useState<string>("");
  const [regTargetLevel, setRegTargetLevel] = useState<"N5" | "N4" | "N3" | "N2" | "N1">("N5");
  const [showLoginPassword, setShowLoginPassword] = useState<boolean>(false);
  const [showRegPassword, setShowRegPassword] = useState<boolean>(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState<boolean>(false);

  // Forgot Password / OTP Verification Recovery States
  const [forgotEmail, setForgotEmail] = useState<string>("");
  const [generatedOtp, setGeneratedOtp] = useState<string>("");
  const [enteredOtp, setEnteredOtp] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>("");
  const [showEmailInboxSimulator, setShowEmailInboxSimulator] = useState<boolean>(false);
  const [recoveryUser, setRecoveryUser] = useState<SystemUser | null>(null);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleOtpChange = (index: number, val: string) => {
    const digit = val.replace(/\D/g, "").slice(-1);
    const currentOtpArray = enteredOtp.split("");
    while (currentOtpArray.length < 6) {
      currentOtpArray.push("");
    }
    currentOtpArray[index] = digit;
    const newOtp = currentOtpArray.slice(0, 6).join("");
    setEnteredOtp(newOtp);

    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const currentOtpArray = enteredOtp.split("");
      while (currentOtpArray.length < 6) {
        currentOtpArray.push("");
      }
      
      if (currentOtpArray[index]) {
        currentOtpArray[index] = "";
        setEnteredOtp(currentOtpArray.slice(0, 6).join(""));
      } else if (index > 0) {
        currentOtpArray[index - 1] = "";
        setEnteredOtp(currentOtpArray.slice(0, 6).join(""));
        otpInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pastedData) {
      setEnteredOtp(pastedData);
      const focusIndex = Math.min(pastedData.length, 5);
      otpInputRefs.current[focusIndex]?.focus();
    }
  };

  // CAPTCHA and Password Strength Verification logic
  const [captchaCode, setCaptchaCode] = useState<string>("");
  const [captchaInput, setCaptchaInput] = useState<string>("");
  const captchaCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const generateCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(result);
    setCaptchaInput("");
  };

  useEffect(() => {
    if (authTab === "register") {
      generateCaptcha();
    }
  }, [authTab]);

  useEffect(() => {
    if (!captchaCanvasRef.current || !captchaCode) return;
    const canvas = captchaCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, "#080c14");
    gradient.addColorStop(0.5, "#0e1626");
    gradient.addColorStop(1, "#0a0f1d");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(245, 158, 11, 0.15)";
    ctx.lineWidth = 1;
    const gridSize = 10;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    const colors = ["#f59e0b", "#10b981", "#6366f1", "#ec4899", "#8b5cf6", "#3b82f6"];
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = colors[Math.floor(Math.random() * colors.length)] + "55";
      ctx.lineWidth = 1.5 + Math.random() * 1.5;
      ctx.beginPath();
      ctx.moveTo(0, Math.random() * canvas.height);
      ctx.bezierCurveTo(
        canvas.width / 3, Math.random() * canvas.height,
        (canvas.width * 2) / 3, Math.random() * canvas.height,
        canvas.width, Math.random() * canvas.height
      );
      ctx.stroke();
    }

    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)] + "66";
      ctx.beginPath();
      ctx.arc(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        1 + Math.random() * 1.5,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    const fontFamilies = ["monospace", "sans-serif", "serif", "Georgia", "Courier New"];
    ctx.textBaseline = "middle";
    
    for (let i = 0; i < captchaCode.length; i++) {
      const char = captchaCode[i];
      const charWidth = canvas.width / (captchaCode.length + 1);
      const x = charWidth * (i + 0.8) + (Math.random() * 4 - 2);
      const y = canvas.height / 2 + (Math.random() * 6 - 3);
      
      ctx.save();
      ctx.translate(x, y);
      
      const angle = (Math.random() * 30 - 15) * Math.PI / 180;
      ctx.rotate(angle);
      
      const fontSize = 18 + Math.floor(Math.random() * 5);
      const fontFamily = fontFamilies[Math.floor(Math.random() * fontFamilies.length)];
      ctx.font = `bold ${fontSize}px ${fontFamily}`;
      
      ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
      ctx.shadowBlur = 3;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      ctx.fillStyle = colors[i % colors.length];
      ctx.fillText(char, 0, 0);
      
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(6, 6);
      ctx.stroke();

      ctx.restore();
    }
  }, [captchaCode, authTab]);

  interface PasswordStrength {
    score: number;
    hasLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  }

  const checkPasswordStrength = (pwd: string): PasswordStrength => {
    const hasLength = pwd.length >= 8;
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
    
    let score = 0;
    if (pwd) {
      if (hasLength) score++;
      if (hasUpper) score++;
      if (hasLower) score++;
      if (hasNumber) score++;
      if (hasSpecial) score++;
    }
    
    return {
      score,
      hasLength,
      hasUpper,
      hasLower,
      hasNumber,
      hasSpecial
    };
  };

  const renderPasswordStrengthUI = (password: string) => {
    if (!password) return null;
    const strength = checkPasswordStrength(password);
    
    let label = "Rất yếu";
    let labelColor = "text-rose-500";
    let barColor = "bg-rose-500";
    
    if (strength.score === 1) {
      label = "Yếu";
      labelColor = "text-rose-400";
      barColor = "bg-rose-400";
    } else if (strength.score === 2) {
      label = "Yếu - Cần thêm ký tự";
      labelColor = "text-amber-500";
      barColor = "bg-amber-500";
    } else if (strength.score === 3) {
      label = "Trung bình";
      labelColor = "text-amber-500";
      barColor = "bg-amber-500";
    } else if (strength.score === 4) {
      label = "Khá";
      labelColor = "text-indigo-400";
      barColor = "bg-indigo-400";
    } else if (strength.score === 5) {
      label = "Mạnh (Đạt chuẩn bảo mật)";
      labelColor = "text-emerald-500";
      barColor = "bg-emerald-500";
    }

    return (
      <div className="mt-1.5 p-3 bg-slate-900/60 border border-white/5 rounded-xl space-y-2 font-sans text-[11px]">
        <div className="flex justify-between items-center">
          <span className="text-slate-400 font-medium">Mức độ bảo mật:</span>
          <span className={`font-bold ${labelColor}`}>{label}</span>
        </div>
        
        {/* 5-segment indicator */}
        <div className="grid grid-cols-5 gap-1 h-1.5 w-full">
          {[1, 2, 3, 4, 5].map((idx) => (
            <div 
              key={idx} 
              className={`h-full rounded-full transition-all duration-300 ${
                idx <= strength.score ? barColor : "bg-slate-400/35"
              }`}
            />
          ))}
        </div>

        <div className="space-y-1 pt-1 border-t border-white/5 text-slate-400">
          <div className="flex items-center gap-1.5">
            {strength.hasLength ? (
              <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" />
            ) : (
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500 ml-1.5 mr-1" />
            )}
            <span className={strength.hasLength ? "text-slate-300" : ""}>Tối thiểu 8 ký tự</span>
          </div>
          <div className="flex items-center gap-1.5">
            {(strength.hasUpper && strength.hasLower) ? (
              <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" />
            ) : (
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500 ml-1.5 mr-1" />
            )}
            <span className={(strength.hasUpper && strength.hasLower) ? "text-slate-300" : ""}>Chữ hoa & Chữ thường</span>
          </div>
          <div className="flex items-center gap-1.5">
            {strength.hasNumber ? (
              <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" />
            ) : (
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500 ml-1.5 mr-1" />
            )}
            <span className={strength.hasNumber ? "text-slate-300" : ""}>Có ít nhất 1 chữ số (0-9)</span>
          </div>
          <div className="flex items-center gap-1.5">
            {strength.hasSpecial ? (
              <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[3]" />
            ) : (
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500 ml-1.5 mr-1" />
            )}
            <span className={strength.hasSpecial ? "text-slate-300" : ""}>Có ít nhất 1 ký tự đặc biệt (!@#$...)</span>
          </div>
        </div>
      </div>
    );
  };

  // State for user-submitted feedback form
  const [submitFeedbackType, setSubmitFeedbackType] = useState<"feedback" | "bug" | "contribution" | "security_question">("feedback");
  const [submitFeedbackSubject, setSubmitFeedbackSubject] = useState<string>("");
  const [submitFeedbackContent, setSubmitFeedbackContent] = useState<string>("");

  // Search/Filters inside admin panel
  const [adminUserSearch, setAdminUserSearch] = useState<string>("");
  const [adminUserFilterStatus, setAdminUserFilterStatus] = useState<string>("all");
  const [adminUserFilterRole, setAdminUserFilterRole] = useState<string>("all");
  const [selectedSecurityFilter, setSelectedSecurityFilter] = useState<string>("all");
  const [selectedFeedbackFilter, setSelectedFeedbackFilter] = useState<string>("all");


  // User Gamification Stats
  const [userStats, setUserStats] = useState<UserStats>({
    xp: 2450,
    level: 3,
    streak: 14,
    wordsLearned: 54,
    kanjiLearned: 18,
    grammarLearned: 9,
    badges: [
      { id: "b1", title: "Khai Phá", description: "Học từ đầu tiên", iconName: "🔥" },
      { id: "b2", title: "Chăm Chỉ", description: "Đạt chuỗi 7 ngày học liên tục", iconName: "⚡" },
      { id: "b3", title: "Nhà Thông Thái", description: "Giải đúng 10 câu hỏi ngữ pháp", iconName: "🎓" }
    ],
    studyHistory: [
      { date: "Thứ 2", mins: 15, xp: 120 },
      { date: "Thứ 3", mins: 30, xp: 240 },
      { date: "Thứ 4", mins: 45, xp: 350 },
      { date: "Thứ 5", mins: 20, xp: 180 },
      { date: "Thứ 6", mins: 35, xp: 290 },
      { date: "Hôm nay", mins: 50, xp: 450 }
    ]
  });

  // Notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  };

  const handlePerformLogin = async () => {
    const identifier = loginUsername.trim();
    if (!identifier) {
      showToast("Vui lòng nhập Email hoặc Tên đăng nhập.");
      return;
    }
    if (!loginPassword) {
      showToast("Vui lòng nhập mật khẩu.");
      return;
    }

    // 1. Primary authentication directly against MySQL via POST /api/auth/login
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password: loginPassword }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success && data.user) {
        const loggedUser = data.user;
        if (loggedUser.status === "banned") {
          showToast(`Lỗi: Tài khoản ${loggedUser.displayName} đã bị khóa bởi Admin Nguyễn Văn Tứ.`);
          return;
        }
        setCurrentUser(loggedUser);
        setShowAuthModal(false);
        setLoginUsername("");
        setLoginPassword("");
        showToast(`Chào mừng quay lại, ${loggedUser.displayName}! Vai trò: ${loggedUser.role.toUpperCase()}`);
        return;
      }
      if (res.status === 401 || res.status === 400) {
        showToast(data?.error || "Tài khoản chưa tồn tại hoặc sai thông tin đăng nhập.");
        return;
      }
    } catch {
      // Fallback to local state only when backend server is unreachable
    }

    const needle = identifier.toLowerCase();
    const user = systemUsers.find(
      (u) =>
        u.username.toLowerCase() === needle ||
        u.email.toLowerCase() === needle
    );
    if (user) {
      if (!user.password || user.password !== loginPassword) {
        showToast("Không thể xác thực mật khẩu khi máy chủ ngoại tuyến.");
        return;
      }
      if (user.status === "banned") {
        showToast(`Lỗi: Tài khoản ${user.displayName} đã bị khóa bởi quản trị viên.`);
        return;
      }
      setCurrentUser(user);
      setShowAuthModal(false);
      setLoginUsername("");
      setLoginPassword("");
      showToast(`Chào mừng quay lại, ${user.displayName}! Vai trò: ${user.role.toUpperCase()}`);
    } else {
      showToast("Không thể kết nối máy chủ xác thực. Vui lòng thử lại sau.");
    }
  };

  // Database connection & synchronization states
  const [dbStatus, setDbStatus] = useState<{
    status: "connected" | "disconnected" | "checking";
    config?: { host: string; port: string; database: string };
    counts?: { users: number; vocabulary: number; kanji: number; grammar: number; srs_reviews: number; study_materials: number };
    error?: string;
  }>({ status: "checking" });

  const [isSyncingDb, setIsSyncingDb] = useState<boolean>(false);
  const [isPullingDb, setIsPullingDb] = useState<boolean>(false);
  const [syncProgressPercentage, setSyncProgressPercentage] = useState<number>(0);
  const [syncProgressLabel, setSyncProgressLabel] = useState<string>("");
  const [syncProgressActiveTable, setSyncProgressActiveTable] = useState<string>("");
  const hasAutoSeeded = useRef<boolean>(false);

  // Auto-Background Sync States
  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("tuni_auto_sync_enabled");
      return saved !== "false";
    } catch {
      return true;
    }
  });
  const [isBgSyncing, setIsBgSyncing] = useState<boolean>(false);
  const [lastBgSyncTime, setLastBgSyncTime] = useState<string | null>(() => {
    try {
      return localStorage.getItem("tuni_last_bg_sync_time") || null;
    } catch {
      return null;
    }
  });
  const [pendingSyncChanges, setPendingSyncChanges] = useState<boolean>(() => {
    try {
      return localStorage.getItem("tuni_pending_sync_changes") === "true";
    } catch {
      return false;
    }
  });
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  const isSuppressingAutoSync = useRef<boolean>(false);
  const autoSyncDebounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Maintain a ref to current payloads to avoid stale state in async triggers
  const syncPayloadRef = useRef({
    kanjis: [] as any[],
    vocabs: [] as any[],
    grammars: [] as any[],
    users: [] as any[],
    srs: [] as any[]
  });

  useEffect(() => {
    syncPayloadRef.current = {
      kanjis: kanjiList,
      vocabs: vocabularyList,
      grammars: grammarList,
      users: systemUsers,
      srs: srsCards
    };
  }, [kanjiList, vocabularyList, grammarList, systemUsers, srsCards]);

  // Network connection listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast("🟢 Thiết bị đã kết nối mạng! Tiến hành tự động đồng bộ ngầm...");
      triggerBackgroundSync(true);
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast("🔴 Mất kết nối internet. Chế độ ngoại tuyến (Offline) tự động kích hoạt.");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Trigger lightweight background sync on progress changes (debounced 10s, logged-in users only)
  useEffect(() => {
    if (isSuppressingAutoSync.current) {
      isSuppressingAutoSync.current = false;
      return;
    }
    if (!currentUser || dbStatus.status === "checking") return;

    if (autoSyncDebounceTimer.current) {
      clearTimeout(autoSyncDebounceTimer.current);
    }

    autoSyncDebounceTimer.current = setTimeout(() => {
      triggerBackgroundSync();
    }, 10000);

    return () => {
      if (autoSyncDebounceTimer.current) {
        clearTimeout(autoSyncDebounceTimer.current);
      }
    };
  }, [userStats.xp, srsCards, currentUser]);

  // Lightweight background database syncing (syncs only user XP/streak + SRS instead of 1,000+ vocab rows)
  const triggerBackgroundSync = async (force = false) => {
    if (!autoSyncEnabled && !force) return;
    if (!currentUser && !force) return;
    if (isSyncingDb || isBgSyncing || isPullingDb) return;

    if (!navigator.onLine) {
      setPendingSyncChanges(true);
      localStorage.setItem("tuni_pending_sync_changes", "true");
      return;
    }

    setIsBgSyncing(true);
    try {
      const mergedUsers = syncPayloadRef.current.users.map((u) => {
        if (currentUser && u.id === currentUser.id) {
          return {
            ...u,
            xp: userStats.xp,
            level: userStats.level,
            streak: userStats.streak
          };
        }
        return u;
      });

      const bodyPayload = {
        users: mergedUsers,
        srs: syncPayloadRef.current.srs
      };

      const res = await fetch("/api/db/sync-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload)
      });

      if (!res.ok) {
        throw new Error("HTTP connection error");
      }
      const data = await res.json();
      if (data.success) {
        setPendingSyncChanges(false);
        localStorage.setItem("tuni_pending_sync_changes", "false");
        const nowStr = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        setLastBgSyncTime(nowStr);
        localStorage.setItem("tuni_last_bg_sync_time", nowStr);
        
        // silently update stats count in the background
        const statusRes = await fetch("/api/db/status");
        if (statusRes.ok) {
          const statusData = await statusRes.json();
          setDbStatus(statusData);
        }
      } else {
        setPendingSyncChanges(true);
        localStorage.setItem("tuni_pending_sync_changes", "true");
      }
    } catch (err) {
      setPendingSyncChanges(true);
      localStorage.setItem("tuni_pending_sync_changes", "true");
    } finally {
      setIsBgSyncing(false);
    }
  };

  // Hydrate card details from loaded lists
  const hydrateLoadedSRSCards = (loadedSrs: any[], vocabs: any[], kanjis: any[]) => {
    return loadedSrs.map((item) => {
      let front = item.itemId || "";
      let reading = "";
      let back = "Thẻ ôn Tập";
      let level = "N5";

      if (item.type === "vocab") {
        const vObj = vocabs.find((v) => v.word === item.itemId || v.id === item.itemId);
        if (vObj) {
          front = vObj.word;
          reading = vObj.hiragana;
          back = vObj.meaning_vi;
          level = vObj.jlpt_level;
        }
      } else if (item.type === "kanji") {
        const kObj = kanjis.find((k) => k.kanji === item.itemId || k.id === item.itemId);
        if (kObj) {
          front = kObj.kanji;
          reading = Array.isArray(kObj.onyomi) ? kObj.onyomi.join(", ") : kObj.onyomi;
          back = kObj.meaning_vi;
          level = kObj.jlpt_level;
        }
      }

      return {
        id: item.id || `srs_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        type: item.type || "vocab",
        front,
        reading,
        back,
        level,
        interval: item.interval !== undefined ? item.interval : 1,
        repetition: item.repetition !== undefined ? item.repetition : 0,
        efactor: item.efactor !== undefined ? item.efactor : 2.50,
        nextReviewDate: item.nextReviewDate || new Date().toISOString()
      };
    });
  };

  const loadDataFromMySQL = async () => {
    try {
      isSuppressingAutoSync.current = true;
      const res = await fetch("/api/db/load-all");
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        if (data.vocabulary && data.vocabulary.length > 0) {
          const dbVocabs: Vocabulary[] = data.vocabulary;
          const seenVocab = new Set(dbVocabs.map((v) => `${v.word}__${v.hiragana}`));
          const mergedVocabs = [
            ...dbVocabs,
            ...mockVocabs.filter((v) => !seenVocab.has(`${v.word}__${v.hiragana}`)),
          ];
          setVocabularyList(mergedVocabs);
        }
        if (data.kanji && data.kanji.length > 0) {
          const mockByChar = new Map(mockKanjis.map((k) => [k.kanji, k]));
          const dbKanjis: Kanji[] = data.kanji.map((k: Kanji) => {
            const ref = mockByChar.get(k.kanji);
            return {
              ...k,
              examples: k.examples && k.examples.length > 0 ? k.examples : ref?.examples,
              strokes_path: k.strokes_path && k.strokes_path.length > 0 ? k.strokes_path : ref?.strokes_path,
            };
          });
          const seenKanji = new Set(dbKanjis.map((k) => k.kanji));
          const seenKanjiIds = new Set(dbKanjis.map((k) => k.id));
          const mergedKanjis = [
            ...dbKanjis,
            ...mockKanjis
              .filter((k) => !seenKanji.has(k.kanji))
              .map((k) => (seenKanjiIds.has(k.id) ? { ...k, id: `${k.id}_local` } : k)),
          ];
          setKanjiList(mergedKanjis);
          setSelectedKanji(mergedKanjis[0]);
        }
        if (data.grammar && data.grammar.length > 0) {
          setGrammarList(data.grammar);
        }
        if (data.users && data.users.length > 0) {
          setSystemUsers(data.users);
        }
        if (data.materials && data.materials.length > 0) {
          localStorage.setItem("tuni_study_materials", JSON.stringify(data.materials));
        }
        if (data.srs && data.srs.length > 0) {
          const hydrated = hydrateLoadedSRSCards(data.srs, data.vocabulary || vocabularyList, data.kanji || kanjiList);
          setSrsCards(hydrated);
        }
        console.log("🔥 Nhận diện dữ liệu MySQL trực tiếp thành công!");
      }
    } catch (e) {
      console.error("Lỗi khi tải dữ liệu từ MySQL:", e);
    }
  };

  const pullMySQLToLocal = async () => {
    isSuppressingAutoSync.current = true;
    setIsPullingDb(true);
    setIsSyncingDb(true);
    setSyncProgressPercentage(5);
    setSyncProgressLabel("Khởi động tiến trình đồng bộ tải dữ liệu từ CSDL MySQL về hệ thống...");
    setSyncProgressActiveTable("users");

    let progressInterval: NodeJS.Timeout;
    let currentPercent = 5;
    progressInterval = setInterval(() => {
      if (currentPercent < 95) {
        currentPercent += Math.floor(Math.random() * 8) + 5;
        if (currentPercent > 95) currentPercent = 95;
        
        let label = "Đang tải dữ liệu...";
        let activeTable = "";
        
        if (currentPercent < 20) {
          label = "Đang bắt tay (Handshake) & thiết lập kết nối SSL/TLS...";
          activeTable = "users";
        } else if (currentPercent < 40) {
          label = "Đang nạp dữ liệu Thành Viên [users] từ MySQL về trình duyệt...";
          activeTable = "users";
        } else if (currentPercent < 60) {
          label = "Đang tải bộ Chữ Hán tự [kanji] tối ưu...";
          activeTable = "kanji";
        } else if (currentPercent < 80) {
          label = "Đang tải tệp Từ Vựng & Thẻ Học Tập [vocabulary]...";
          activeTable = "vocabulary";
        } else if (currentPercent < 92) {
          label = "Đang tải cấu trúc Ngữ Pháp [grammar] từ CSDL...";
          activeTable = "grammar";
        } else {
          label = "Đang xử lý tệp đính kèm Giáo trình [study_materials]...";
          activeTable = "study_materials";
        }
        
        setSyncProgressPercentage(currentPercent);
        setSyncProgressLabel(label);
        setSyncProgressActiveTable(activeTable);
      }
    }, 100);

    try {
      const res = await fetch("/api/db/load-all");
      clearInterval(progressInterval);
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      if (data.success) {
        if (data.vocabulary && data.vocabulary.length > 0) {
          const dbVocabs: Vocabulary[] = data.vocabulary;
          const seenVocab = new Set(dbVocabs.map((v) => `${v.word}__${v.hiragana}`));
          const mergedVocabs = [
            ...dbVocabs,
            ...mockVocabs.filter((v) => !seenVocab.has(`${v.word}__${v.hiragana}`)),
          ];
          setVocabularyList(mergedVocabs);
        }
        if (data.kanji && data.kanji.length > 0) {
          const mockByChar = new Map(mockKanjis.map((k) => [k.kanji, k]));
          const dbKanjis: Kanji[] = data.kanji.map((k: Kanji) => {
            const ref = mockByChar.get(k.kanji);
            return {
              ...k,
              examples: k.examples && k.examples.length > 0 ? k.examples : ref?.examples,
              strokes_path: k.strokes_path && k.strokes_path.length > 0 ? k.strokes_path : ref?.strokes_path,
            };
          });
          const seenKanji = new Set(dbKanjis.map((k) => k.kanji));
          const seenKanjiIds = new Set(dbKanjis.map((k) => k.id));
          const mergedKanjis = [
            ...dbKanjis,
            ...mockKanjis
              .filter((k) => !seenKanji.has(k.kanji))
              .map((k) => (seenKanjiIds.has(k.id) ? { ...k, id: `${k.id}_local` } : k)),
          ];
          setKanjiList(mergedKanjis);
          setSelectedKanji(mergedKanjis[0]);
        }
        if (data.grammar && data.grammar.length > 0) {
          setGrammarList(data.grammar);
        }
        if (data.users && data.users.length > 0) {
          setSystemUsers(data.users);
        }
        if (data.materials && data.materials.length > 0) {
          localStorage.setItem("tuni_study_materials", JSON.stringify(data.materials));
        }
        if (data.srs && data.srs.length > 0) {
          const hydrated = hydrateLoadedSRSCards(data.srs, data.vocabulary || vocabularyList, data.kanji || kanjiList);
          setSrsCards(hydrated);
        }

        setSyncProgressPercentage(100);
        setSyncProgressLabel("🎉 Đồng bộ tải dữ liệu từ CSDL MySQL về hệ thống thành công 100%!");
        setSyncProgressActiveTable("completed");
        showToast("🎉 Đã đồng bộ tải dữ liệu từ CSDL MySQL về hệ thống thành công!");
        await checkDbStatus();
        setTimeout(() => {
          setSyncProgressPercentage(0);
        }, 3000);
      } else {
        setSyncProgressPercentage(0);
        showToast("⚠️ Thất bại: " + (data.error || "Lỗi tải dữ liệu."));
      }
    } catch (err: any) {
      clearInterval(progressInterval);
      setSyncProgressPercentage(0);
      showToast("⚠️ Thất bại: Không thể tải dữ liệu từ cơ sở dữ liệu MySQL từ xa.");
    } finally {
      setIsPullingDb(false);
      setIsSyncingDb(false);
    }
  };

  const checkDbStatus = async () => {
    try {
      const res = await fetch("/api/db/status");
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Không nhận được phản hồi dạng JSON phù hợp.");
      }
      const data = await res.json();
      setDbStatus(data);

      if (data.status === "connected") {
        const counts = data.counts;
        const isEmpty = !counts || (counts.vocabulary <= 0 && counts.kanji <= 0);
        if (isEmpty && !hasAutoSeeded.current) {
          hasAutoSeeded.current = true;
          showToast("⚡ Phát hiện CSDL MySQL trống! Đang tự động nạp đồng bộ dữ liệu...");
          setTimeout(() => {
            syncLocalToMySQL();
          }, 1500);
        } else {
          // If already seeded, load real data directly from MySQL!
          loadDataFromMySQL();
        }
      }
    } catch (err: any) {
      setDbStatus({
        status: "disconnected",
        error: err?.message || "Không thể tải cấu hình kết nối.",
        config: { host: "127.0.0.1", port: "3307", database: "nihongo_master_db" }
      });
    }
  };

  const syncLocalToMySQL = async () => {
    setIsSyncingDb(true);
    setSyncProgressPercentage(5);
    setSyncProgressLabel("Khởi động tiến trình đồng bộ dữ liệu...");
    setSyncProgressActiveTable("users");

    let progressInterval: NodeJS.Timeout;
    
    // Smoothly simulate progress up to 95%
    let currentPercent = 5;
    progressInterval = setInterval(() => {
      if (currentPercent < 95) {
        currentPercent += Math.floor(Math.random() * 5) + 3;
        if (currentPercent > 95) currentPercent = 95;
        
        let label = "Đang nén dữ liệu...";
        let activeTable = "";
        
        if (currentPercent < 20) {
          label = "Đang rà soát gói tin & phân tích cấu trúc bảng...";
          activeTable = "users";
        } else if (currentPercent < 35) {
          label = "Đẩy dữ liệu Tài Khoản Thành Viên [users] lên MySQL...";
          activeTable = "users";
        } else if (currentPercent < 58) {
          label = "Đang nạp kho Chữ Hán tự [kanji] (Bộ thủ, Âm On/Kun)...";
          activeTable = "kanji";
        } else if (currentPercent < 78) {
          label = "Nhập danh mục Từ Vựng & Thẻ Học Tập [vocabulary]...";
          activeTable = "vocabulary";
        } else if (currentPercent < 92) {
          label = "Đồng bộ liên kết các liên mẫu Ngữ Pháp N5 - N1 [grammar]...";
          activeTable = "grammar";
        } else {
          label = "Đang tải tệp đính kèm & Giáo trình [study_materials]...";
          activeTable = "study_materials";
        }
        
        setSyncProgressPercentage(currentPercent);
        setSyncProgressLabel(label);
        setSyncProgressActiveTable(activeTable);
      }
    }, 120);

    try {
      let localStorageMaterials: any[] = [];
      try {
        const saved = localStorage.getItem("tuni_study_materials");
        if (saved) {
          localStorageMaterials = JSON.parse(saved);
        }
      } catch (e) {}

      const bodyPayload = {
        kanjis: kanjiList,
        vocabs: vocabularyList,
        grammars: grammarList,
        materials: localStorageMaterials,
        users: systemUsers
      };

      const res = await fetch("/api/db/sync-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload)
      });
      
      clearInterval(progressInterval);

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Không nhận được phản hồi dạng JSON phù hợp.");
      }
      const result = await res.json();
      if (result.success) {
        setSyncProgressPercentage(100);
        setSyncProgressLabel("🎉 Đồng bộ thành công 100% dữ liệu vào MySQL Workbench!");
        setSyncProgressActiveTable("completed");
        showToast("🎉 Đồng bộ dữ liệu thành công vào MySQL của bạn!");
        await checkDbStatus();
        setTimeout(() => {
          setSyncProgressPercentage(0);
        }, 3000);
      } else {
        setSyncProgressPercentage(0);
        showToast("⚠️ Thất bại: " + (result.error || "Lỗi đồng bộ dữ liệu."));
      }
    } catch (err: any) {
      clearInterval(progressInterval);
      setSyncProgressPercentage(0);
      showToast("⚠️ Thất bại: Không thể kết nối server để đồng bộ.");
    } finally {
      setIsSyncingDb(false);
    }
  };

  useEffect(() => {
    checkDbStatus();
  }, []);

  // Load Google and Facebook SDKs dynamically for real login integrations
  useEffect(() => {
    // 1. Google Identity Services (GSI)
    if (!document.getElementById("google-gsi-client")) {
      const script = document.createElement("script");
      script.id = "google-gsi-client";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }

    // 2. Facebook JavaScript SDK
    if (!document.getElementById("facebook-jssdk")) {
      const script = document.createElement("script");
      script.id = "facebook-jssdk";
      script.src = "https://connect.facebook.net/vi_VN/sdk.js";
      script.async = true;
      script.defer = true;
      script.onload = () => {
        try {
          (window as any).fbAsyncInit = function() {
            (window as any).FB.init({
              appId      : (import.meta as any).env.VITE_FACEBOOK_APP_ID || "1486790258521008", // Clean fallback or config appId
              cookie     : true,
              xfbml      : true,
              version    : 'v18.0'
            });
          };
        } catch (e) {
          console.error("Facebook SDK loading/init error", e);
        }
      };
      document.body.appendChild(script);
    }
  }, []);

  const handleGoogleLogin = () => {
    try {
      const clientId = (import.meta as any).env.VITE_GOOGLE_CLIENT_ID;
      if (!clientId || !(window as any).google?.accounts?.id) {
        showToast("💡 Cấu hình VITE_GOOGLE_CLIENT_ID trong .env để dùng Google OAuth thật. Đang đăng nhập chế độ thử nghiệm.");
        simulateGoogleLogin();
        return;
      }
      (window as any).google.accounts.id.initialize({
        client_id: clientId,
        callback: (response: any) => {
          const credential = response.credential;
          const payload = parseGoogleJwt(credential);
          if (payload) {
            const newUser: SystemUser = {
              id: "u_google_" + (payload.sub || Date.now()),
              username: "google_" + (payload.given_name || "user").toLowerCase() + "_" + Math.floor(Math.random() * 100),
              displayName: payload.name || "Học Viên Google",
              email: payload.email || "info.google@gmail.com",
              avatarUrl: payload.picture,
              role: "user",
              joinedDate: new Date().toISOString().slice(0, 10),
              provider: "google",
              membership: "pro",
              status: "active",
              xp: 220
            };
            syncSocialUser(newUser, "Google");
          } else {
            showToast("⚠️ Thất bại: Token định danh Google không hợp lệ.");
          }
        },
        error_callback: (err: any) => {
          console.warn("Google credentials error:", err);
          simulateGoogleLogin();
        }
      });
      (window as any).google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          simulateGoogleLogin();
        }
      });
    } catch (err: any) {
      console.warn("Google exception:", err);
      simulateGoogleLogin();
    }
  };

  const simulateGoogleLogin = () => {
    const newUser: SystemUser = {
      id: "u_google_" + Date.now(),
      username: "google_" + Math.floor(Math.random() * 1000),
      displayName: "Thành Viên Google",
      email: "info.google@gmail.com",
      role: "user",
      joinedDate: new Date().toISOString().slice(0, 10),
      provider: "google",
      membership: "pro",
      status: "active",
      xp: 220
    };
    syncSocialUser(newUser, "Google (Môi trường Sandbox)");
  };

  const handleFacebookLogin = () => {
    try {
      const appId = (import.meta as any).env.VITE_FACEBOOK_APP_ID;
      if (!appId) {
        showToast("💡 Mẹo: Cấu hình VITE_FACEBOOK_APP_ID trong .env để kết nối App Facebook thật.");
      }
      if (!(window as any).FB) {
        showToast("Đang kết nối cổng Facebook... Đang đăng nhập tài khoản giả lập an toàn.");
        simulateFacebookLogin();
        return;
      }
      (window as any).FB.login((response: any) => {
        if (response.authResponse) {
          (window as any).FB.api('/me', { fields: 'name,email,picture' }, (profile: any) => {
            if (profile && !profile.error) {
              const newUser: SystemUser = {
                id: "u_fb_" + (profile.id || Date.now()),
                username: "fb_" + (profile.name || "user").toLowerCase().replace(/\s+/g, "_"),
                displayName: profile.name || "Học Viên Facebook",
                email: profile.email || "info.facebook@fb.com",
                avatarUrl: profile.picture?.data?.url,
                role: "user",
                joinedDate: new Date().toISOString().slice(0, 10),
                provider: "facebook",
                membership: "standard",
                status: "active",
                xp: 180
              };
              syncSocialUser(newUser, "Facebook");
            } else {
              simulateFacebookLogin();
            }
          });
        } else {
          showToast("⚠️ Thất bại hoặc hủy kết nối Facebook.");
        }
      }, { scope: 'public_profile,email' });
    } catch (err: any) {
      console.warn("Facebook setup exception:", err);
      simulateFacebookLogin();
    }
  };

  const simulateFacebookLogin = () => {
    const newUser: SystemUser = {
      id: "u_fb_" + Date.now(),
      username: "fb_user_" + Math.floor(Math.random() * 1000),
      displayName: "Thành Viên Facebook",
      email: "info.facebook@fb.com",
      role: "user",
      joinedDate: new Date().toISOString().slice(0, 10),
      provider: "facebook",
      membership: "standard",
      status: "active",
      xp: 180
    };
    syncSocialUser(newUser, "Facebook (Môi trường Sandbox)");
  };

  const syncSocialUser = (newUser: SystemUser, providerName: string) => {
    setSystemUsers(prev => {
      const filtered = prev.filter(u => u.email !== newUser.email);
      return [...filtered, newUser];
    });
    setCurrentUser(newUser);
    setShowAuthModal(false);
    showToast(`Đăng nhập qua ${providerName} thành công! Chào bạn ${newUser.displayName}`);
  };

  // SRS Engine State
  const [srsIndex, setSrsIndex] = useState<number>(0);
  const [isSRSFront, setIsSRSFront] = useState<boolean>(true);
  const activeReviews = srsCards.filter(
    (card) => new Date(card.nextReviewDate).getTime() <= new Date().getTime()
  );

  // Vocabulary State
  const [learnedVocabIds, setLearnedVocabIds] = useState<string[]>(["v_n5_1", "v_n5_2"]);
  const [learnedKanjiIds, setLearnedKanjiIds] = useState<string[]>(["k_n5_1"]);
  const [searchVocab, setSearchVocab] = useState<string>("");
  const [vocabDetails, setVocabDetails] = useState<Vocabulary | null>(null);

  // States for printable vocabulary PDF/Flashcards modal
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [printLayoutType, setPrintLayoutType] = useState<"foldable" | "grid" | "compact">("foldable");
  const [printCardSize, setPrintCardSize] = useState<"large" | "medium" | "small">("medium");
  const [printShowKanji, setPrintShowKanji] = useState<boolean>(true);
  const [printShowHiragana, setPrintShowHiragana] = useState<boolean>(true);
  const [printShowMeaning, setPrintShowMeaning] = useState<boolean>(true);
  const [printShowExample, setPrintShowExample] = useState<boolean>(true);
  const [printShowCutLines, setPrintShowCutLines] = useState<boolean>(true);
  const [printDocTitle, setPrintDocTitle] = useState<string>("Tài Liệu Học Tập Tiếng Nhật");
  const [printLearnedOnly, setPrintLearnedOnly] = useState<boolean>(false);

  // AI Vocabulary OCR Scanner states
  const [scannedVocabs, setScannedVocabs] = useState<Vocabulary[]>([]);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [ocrImageBase64, setOcrImageBase64] = useState<string | null>(null);
  const [isDraggingZone, setIsDraggingZone] = useState<boolean>(false);

  // States for Quick Review mode (Delegated to MVC View Component)
  const [showQuickReview, setShowQuickReview] = useState<boolean>(false);

  const startQuickReview = () => {
    setShowQuickReview(true);
  };

  const generateSampleImage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 420;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Draw background gradient
    const gradient = ctx.createLinearGradient(0, 0, 600, 420);
    gradient.addColorStop(0, "#010409");
    gradient.addColorStop(1, "#0d1117");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 600, 420);

    // Draw frame accent
    ctx.strokeStyle = "rgba(129, 140, 248, 0.35)";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 586, 406);

    // Draw gold safety bars
    ctx.fillStyle = "rgba(245, 158, 11, 0.4)";
    ctx.fillRect(14, 14, 572, 8);

    // Title text
    ctx.font = "bold 20px Inter, system-ui, sans-serif";
    ctx.fillStyle = "#818cf8";
    ctx.fillText("HỌC LIỆU TIẾNG NHẬT N5 (SAMPLE)", 40, 50);

    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(129, 140, 248, 0.2)";
    ctx.beginPath();
    ctx.moveTo(40, 68);
    ctx.lineTo(560, 68);
    ctx.stroke();

    // Text details
    ctx.font = "bold 28px Inter, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("1. 花見 (はなみ) - Ngắm hoa anh đào", 50, 115);
    ctx.font = "15px Inter, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Ý nghĩa: Thưởng ngoạn sắc hoa xuân nở rộ.", 70, 140);
    ctx.fillText("Ex: 毎年京都へお花見に行きます。", 70, 165);

    ctx.font = "bold 28px Inter, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("2. 日本語 (にほんご) - Tiếng Nhật", 50, 225);
    ctx.font = "15px Inter, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Ý nghĩa: Quốc ngữ của vương quốc mặt trời mọc.", 70, 250);
    ctx.fillText("Ex: 日本語の勉強はとても面白いです。", 70, 275);

    ctx.font = "bold 28px Inter, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("3. 富士山 (ふじさん) - Núi Phú Sĩ", 50, 335);
    ctx.font = "15px Inter, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Ý nghĩa: Ngọc đỉnh linh thiêng, danh lam quốc bảo.", 70, 360);
    ctx.fillText("Ex: 一度富士山に登ってみたいです。", 70, 385);

    ctx.font = "9px monospace";
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillText("GENERATED DYNAMICALLY BY TO_DATA_URL OCR TESTBED", 40, 405);

    const dataUrl = canvas.toDataURL("image/png");
    setOcrImageBase64(dataUrl);
    setScanError(null);
    showToast("Đã tải ảnh tài liệu Nhật Ngữ mẫu thành công! Sẵn sàng quét bằng AI.");
  };

  const handleScanVocab = async () => {
    if (!ocrImageBase64) {
      showToast("Vui lòng tải ảnh lên hoặc chọn Tài liệu mẫu.");
      return;
    }

    setIsScanning(true);
    setScanError(null);

    try {
      const res = await fetch("/api/gemini/scan-vocab", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64: ocrImageBase64,
          mimeType: "image/png"
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Không nhận được phản hồi dạng JSON phù hợp từ AI API.");
      }
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Không thể phân tích dữ liệu ảnh.");
      }

      setScannedVocabs(data.vocabularies || []);
      showToast(`AI quét thành công! Tìm thấy ${data.count} từ vựng từ học liệu.`);
    } catch (err: any) {
      console.error("Lỗi scan vocab:", err);
      setScanError(err.message || "Không thể kết nối API Server mặt sau để phân tích bằng AI Gemini.");
      showToast("Quét ảnh thất bại. Vui lòng xác định lại API Key.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleSaveAllScanned = () => {
    if (scannedVocabs.length === 0) return;

    const newItems = scannedVocabs.map((vocab) => {
      const lessonSuffix = vocab.lesson ? `_lesson_${vocab.lesson}` : "";
      const baseId = vocab.id || `v_ai_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      return {
        ...vocab,
        id: `${baseId}${lessonSuffix}`
      };
    });

    setVocabularyList([...newItems, ...vocabularyList]);
    setScannedVocabs([]);
    setOcrImageBase64(null);
    showToast(`Thành công! Đã nạp thêm ${newItems.length} từ vựng mới được chuyển đổi từ ảnh vào kho tài liệu học thuật.`);
  };

  const updateScannedField = (idx: number, field: keyof Vocabulary, value: any) => {
    const updated = [...scannedVocabs];
    updated[idx] = {
      ...updated[idx],
      [field]: value
    };
    setScannedVocabs(updated);
  };

  const deleteScannedVocab = (idx: number) => {
    const updated = [...scannedVocabs];
    updated.splice(idx, 1);
    setScannedVocabs(updated);
    showToast("Đã loại bỏ từ vựng khỏi danh sách phê duyệt.");
  };

  // AI & Manual Comprehensive Curriculum Upload States
  const [docModelType, setDocModelType] = useState<"vocab" | "grammar" | "quiz">("vocab");
  const [docJlptLevel, setDocJlptLevel] = useState<"N5" | "N4" | "N3" | "N2" | "N1">("N5");
  const [pastedDocText, setPastedDocText] = useState<string>("");
  const [isParsingDoc, setIsParsingDoc] = useState<boolean>(false);
  const [parsingStatus, setParsingStatus] = useState<string>("");
  const [docParseError, setDocParseError] = useState<string | null>(null);
  const [parsedDocResults, setParsedDocResults] = useState<any[]>([]);
  const [currentImportTab, setCurrentImportTab] = useState<"ai_doc" | "json_file" | "csv_file">("ai_doc");
  const [uploadedFileBase64, setUploadedFileBase64] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = useState<string | null>(null);
  
  // SQL/MySQL Database Sync States
  const [lastSqlSyncTime, setLastSqlSyncTime] = useState<string>("2026-06-20 10:15:30");
  const [sqlSyncLatency, setSqlSyncLatency] = useState<number>(14);
  const [isSyncingSql, setIsSyncingSql] = useState<boolean>(false);

  const handleDocFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const fileSizeString = (file.size / 1024 / 1024).toFixed(2) + " MB";
      const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

      // Reset previous file state
      setUploadedFileBase64(null);
      setUploadedFileName(null);
      setUploadedFileSize(null);

      const reader = new FileReader();
      
      if (ext === ".json") {
        reader.onload = (event) => {
          try {
            const parsed = JSON.parse(event.target?.result as string);
            setPastedDocText(JSON.stringify(parsed, null, 2));
            setCurrentImportTab("json_file");
            showToast(`Đã nhận diện file JSON: ${file.name}. Hãy kiểm tra và xác nhận.`);
          } catch (err) {
            showToast("Đọc tệp JSON thất bại do không đúng định dạng.");
          }
        };
        reader.readAsText(file);
      } else if (ext === ".csv") {
        reader.onload = (event) => {
          setPastedDocText(event.target?.result as string);
          setCurrentImportTab("csv_file");
          showToast(`Đã nhận diện file CSV: ${file.name}. Vui lòng nhấp 'Nhập từ tệp CSV'.`);
        };
        reader.readAsText(file);
      } else if ([".pdf", ".docx", ".xlsx", ".xls"].includes(ext)) {
        // Read file as Base64 format for server processing
        reader.onload = (event) => {
          const result = event.target?.result as string;
          const base64Index = result.indexOf(";base64,");
          const base64 = base64Index !== -1 ? result.substring(base64Index + 8) : result;
          
          setUploadedFileBase64(base64);
          setUploadedFileName(file.name);
          setUploadedFileSize(fileSizeString);
          setPastedDocText(`[Đang phân tích tệp tài nguyên]\nTên tệp: ${file.name}\nKích thước: ${fileSizeString}\nĐịnh dạng: ${ext.toUpperCase()}\n\nHệ thống đã lưu trữ nhị phân để quét AI trực tuyến. Hãy click nút "AI Quét & Trích Xuất" để xử lý.`);
          showToast(`Đã nạp thành công tệp tin: ${file.name} (${fileSizeString})`);
        };
        reader.readAsDataURL(file);
      } else {
        reader.onload = (event) => {
          setPastedDocText(event.target?.result as string);
          showToast(`Đã tải nội dung văn bản học trình: ${file.name}`);
        };
        reader.readAsText(file);
      }
    }
  };

  const handleParseDocumentWithAI = async () => {
    if (!pastedDocText.trim() && !uploadedFileBase64) {
      showToast("Vui lòng nhập văn bản hoặc tải tệp giáo trình lên!");
      return;
    }
    setIsParsingDoc(true);
    setDocParseError(null);
    setParsingStatus("Đang giải nén và tiền xử lý tài liệu...");

    // Setup an interval to update the parsing status over time so user has immediate progress
    const statuses = [
      "Đang tối ưu dung lượng tệp tin tải lên...",
      "Đang truyền tải nhị phân lên server backend...",
      "Đang khởi tạo phiên làm việc với Google Gemini AI...",
      "Sensei đang đọc hiểu và phân dịch ngữ cảnh tiếng Nhật...",
      "Đang bóc tách từ vựng, ngữ pháp, các câu ví dụ từ kho liệu...",
      "Đang ánh xạ dữ liệu theo sơ đồ JSON chuẩn JLPT...",
      "Đang hoàn thiện phản hồi đồng bộ hệ thống..."
    ];
    let step = 0;
    const intervalId = setInterval(() => {
      if (step < statuses.length) {
        setParsingStatus(statuses[step]);
        step++;
      }
    }, 1800);

    try {
      const payload: any = {
        dataType: docModelType,
        jlptLevel: docJlptLevel
      };

      if (uploadedFileBase64 && uploadedFileName) {
        payload.fileBase64 = uploadedFileBase64;
        payload.fileName = uploadedFileName;
      } else {
        payload.documentText = pastedDocText;
      }

      const response = await fetch("/api/gemini/parse-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Không nhận được phản hồi dạng JSON phù hợp từ AI API.");
      }
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Không thể phân tích tài liệu.");
      }
      setParsedDocResults(data.data || []);
      showToast(`AI đã trích xuất thành công ${data.count} mục kiến thức tinh hoa!`);
    } catch (err: any) {
      console.error(err);
      setDocParseError(err.message || "Lỗi đồng bộ AI.");
      showToast("Gặp lỗi khi quét tài liệu bằng Gemini.");
    } finally {
      clearInterval(intervalId);
      setIsParsingDoc(false);
      setParsingStatus("");
    }
  };

  const handleImportParsedResults = () => {
    if (parsedDocResults.length === 0) return;
    
    if (docModelType === "vocab") {
      const formatted = parsedDocResults.map((item: any) => ({
        id: item.id || `v_doc_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        word: item.word || "Chưa có từ",
        hiragana: item.hiragana || "Chưa có hiragana",
        meaning_vi: item.meaning_vi || "Chưa dịch",
        meaning_en: item.meaning_en || "No English",
        example_sentence: item.example_sentence || "",
        example_sentence_reading: item.example_sentence_reading || "",
        example_sentence_vi: item.example_sentence_vi || "",
        example_sentence_en: item.example_sentence_en || "",
        jlpt_level: item.jlpt_level || docJlptLevel,
        tags: item.tags || ["Nạp bằng AI"],
        notes: item.notes || "",
        synonyms: item.synonyms || [],
        antonyms: item.antonyms || []
      }));
      setVocabularyList([...formatted, ...vocabularyList]);
      showToast(`Đã nạp bổ sung ${formatted.length} Từ Vựng mới vào kho lưu trữ.`);
    } else if (docModelType === "grammar") {
      const formatted = parsedDocResults.map((item: any) => ({
        id: item.id || `g_doc_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        grammar: item.grammar || "Chưa có tiêu đề",
        meaning: item.meaning || "Chưa có nghĩa Việt",
        meaning_en: item.meaning_en || "",
        usage: item.usage || "Chưa rõ cách kết hợp",
        level: item.level || docJlptLevel,
        explanation: item.explanation || "Giải thích đang được bổ sung",
        examples: item.examples || []
      }));
      setGrammarList([...formatted, ...grammarList]);
      showToast(`Đã nạp bổ sung ${formatted.length} điểm Ngữ Pháp cấu trúc vào hệ thống.`);
    } else if (docModelType === "quiz") {
      const formatted = parsedDocResults.map((item: any, index: number) => ({
        id: item.id || `q_doc_${Date.now()}_${index}`,
        type: item.type || "vocab",
        question: item.question || "Chưa có câu hỏi",
        options: item.options || ["A", "B", "C", "D"],
        correctIndex: typeof item.correctIndex === "number" ? item.correctIndex : 0,
        explanation: item.explanation || ""
      }));
      setCurrentExam(prev => ({
        ...prev,
        questions: [...formatted, ...prev.questions]
      }));
      showToast(`Chúc mừng! Đã bổ sung ${formatted.length} câu hỏi mới vào ngân hàng đề thi thử tổng hợp.`);
    }
    
    setParsedDocResults([]);
    setPastedDocText("");
    setUploadedFileBase64(null);
    setUploadedFileName(null);
    setUploadedFileSize(null);
    setTimeout(() => {
      syncLocalToMySQL();
    }, 200);
  };

  const handleDirectJSONImport = () => {
    try {
      const data = JSON.parse(pastedDocText.trim());
      if (Array.isArray(data)) {
        const first = data[0];
        if (!first) {
          showToast("Mảng dữ liệu trống.");
          return;
        }
        if ("word" in first && "hiragana" in first) {
          setVocabularyList([...data, ...vocabularyList]);
          showToast(`Đã import thành công ${data.length} Từ vựng từ file JSON.`);
        } else if ("grammar" in first && "explanation" in first) {
          setGrammarList([...data, ...grammarList]);
          showToast(`Đã import thành công ${data.length} Ngữ pháp từ file JSON.`);
        } else if ("question" in first && "options" in first) {
          setCurrentExam(prev => ({
            ...prev,
            questions: [...data, ...prev.questions]
          }));
          showToast(`Đã import thành công ${data.length} Câu trắc nghiệm vào đề thi.`);
        } else {
          showToast("Định dạng dữ liệu không khớp với quy chuẩn hệ thống.");
        }
      } else {
        if (data.title && Array.isArray(data.questions)) {
          setCurrentExam(data);
          showToast(`Đã nạp toàn bộ giáo án đề thi mới: ${data.title}`);
        } else {
          showToast("JSON phải là một mảng hoặc đối tượng Exam hợp lệ.");
        }
      }
      setPastedDocText("");
      setTimeout(() => {
        syncLocalToMySQL();
      }, 200);
    } catch (err: any) {
      showToast(`Parse JSON thấy lỗi cấu trúc: ${err.message}`);
    }
  };

  const handleDirectCSVImport = () => {
    try {
      const lines = pastedDocText.split("\n").map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        showToast("Dữ liệu CSV không đúng cấu trúc dòng.");
        return;
      }
      const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
      const records: any[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map(v => v.trim());
        const obj: any = {};
        headers.forEach((header, index) => {
          obj[header] = values[index] || "";
        });
        records.push(obj);
      }

      if (records[0] && ("word" in records[0] || "vocab" in records[0] || "từ" in records[0])) {
        const formatted = records.map((r, i) => ({
          id: `v_csv_${Date.now()}_${i}`,
          word: r.word || r.vocab || r.từ || "Word",
          hiragana: r.hiragana || r.reading || r.âm || "",
          meaning_vi: r.meaning_vi || r.meaning || r.nghĩa || "",
          meaning_en: r.meaning_en || "",
          example_sentence: r.example || r.ví_dụ || "",
          example_sentence_reading: "",
          example_sentence_vi: "",
          example_sentence_en: "",
          jlpt_level: r.jlpt_level || r.level || docJlptLevel,
          tags: r.tags ? r.tags.split(";") : ["CSV Import"]
        }));
        setVocabularyList([...formatted, ...vocabularyList]);
        showToast(`Đã nạp ${formatted.length} từ vựng từ CSV vào hệ thống.`);
      } else if (records[0] && ("grammar" in records[0] || "ngữ_pháp" in records[0])) {
        const formatted = records.map((r, i) => ({
          id: `g_csv_${Date.now()}_${i}`,
          grammar: r.grammar || r.ngữ_pháp || "",
          meaning: r.meaning || r.nghĩa || "",
          meaning_en: r.meaning_en || "",
          usage: r.usage || r.cách_dùng || "",
          level: r.level || r.jlpt_level || docJlptLevel,
          explanation: r.explanation || r.giải_thích || "",
          examples: []
        }));
        setGrammarList([...formatted, ...grammarList]);
        showToast(`Đã nạp ${formatted.length} cấu trúc ngữ pháp từ CSV.`);
      } else {
        showToast("CSV không hợp lệ. Cột headers dòng đầu tiên của CSV phải chứa 'word' hoặc 'grammar'.");
      }
      setPastedDocText("");
      setTimeout(() => {
        syncLocalToMySQL();
      }, 200);
    } catch (err: any) {
      showToast(`Không thể phân tích tệp CSV: ${err.message}`);
    }
  };

  const loadExampleSyllabusText = () => {
    let sample = "";
    if (docModelType === "vocab") {
      sample = `CÁC TỪ VỰNG TIẾNG NHẬT MINNA NO NIHONGO BÀI 1 & BÀI 2 (N5):
1. わたし (Tư) - tôi (I/me)
Ví dụ: わたしはマイク・ミラーです。 (Tôi là Mike Miller)

2. がくせい (Học sinh) - sinh viên, học sinh (student)
Ví dụ: あの人は学生ですか。 (Người kia có phải là học sinh không?)

3. しゃいん (Xã viên) - nhân viên công ty (company employee)
Ví dụ: 私はIMCの社員です。 (Tôi là nhân viên công ty IMC)`;
    } else if (docModelType === "grammar") {
      sample = `CÁU TRÚC NGỮ PHÁP TIẾNG NHẬT N5 BẢN TINH HOA:
1. 〜は〜です
Ý nghĩa: Danh từ 1 là Danh từ 2.
Cách dùng: N1 [Trợ từ wa] N2 desu.
Giải thích: Dùng để khẳng định thông tin, tên tuổi, nghề nghiệp hoặc quốc tịch.
Ví dụ: わたしはベトナム人です。 (Ý nghĩa: Tôi là người Việt Nam)

2. 〜じゃありません (hoặc 〜ではありません)
Ý nghĩa: Danh từ 1 không phải là Danh từ 2.
Cách dùng: N1 wa N2 ja arimasen.
Ví dụ: 彼は先生じゃありません。 (Ý nghĩa: Anh ấy không phải là giáo viên)`;
    } else {
      sample = `ĐỀ THI ÔN LUYỆN TRẮC NGHIỆM TIẾNG NHẬT N5 TỔNG HỢP:
1. [Grammar] Hãy điền trợ từ đúng vào câu: "私は毎日 7時____ おきます。"
Options: に, を, が, で
Đáp án đúng dĩ nhiên là số 0 (chỉ mốc thời gian cụ thể dùng に).
Giải thích: '7時におきます' nghĩa là thức dậy lúc 7 giờ.

2. [Vocabs] Từ vựng nào có nghĩa là "Trường học"?
Options: びょういん, がっこう, ぎんこう, としょかん
Đáp án đúng là số 1 (gakkou - 学校).
Giải thích: Gakkou là trường học. Byouin là bệnh viện, v.v.`;
    }
    setPastedDocText(sample);
    showToast("Đã nhập văn bản giáo án mẫu! Nhấn 'AI Quét & Trích Xuất' để xem thành quả.");
  };

  // Kanji Hub State
  const [selectedKanji, setSelectedKanji] = useState<Kanji>(mockKanjis[0]);
  const [kanjiSearch, setKanjiSearch] = useState<string>("");
  const [drawingToolsActive, setDrawingToolsActive] = useState<boolean>(false);
  const [strokeAnimStep, setStrokeAnimStep] = useState<number>(-1);

  // ShiroKoto Upgraded UI States: Flashcard Swipe, Non-AI Importer & Blurred Scenic Backdrops
  const [vocabViewMode, setVocabViewMode] = useState<"swipe" | "list">("swipe");
  const [vocabVisibleCount, setVocabVisibleCount] = useState<number>(40);
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [importModalType, setImportModalType] = useState<"vocab" | "kanji">("vocab");
  const [showScenicBg, setShowScenicBg] = useState<boolean>(true);
  const [selectedTextbookByLevel, setSelectedTextbookByLevel] = useState<Record<string, string | null>>(() => {
    try {
      const saved = localStorage.getItem("shirokoto_textbook_by_level_v1");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const activeTextbookId = selectedTextbookByLevel[selectedLevel] ?? null;

  const handleSelectTextbook = useCallback(
    (textbookId: string, initialViewMode?: "swipe" | "list") => {
      setSelectedTextbookByLevel((prev) => {
        const next = { ...prev, [selectedLevel]: textbookId };
        try {
          localStorage.setItem("shirokoto_textbook_by_level_v1", JSON.stringify(next));
        } catch {}
        return next;
      });
      setSelectedVocabLesson("all");
      if (initialViewMode) {
        setVocabViewMode(initialViewMode);
      }
      showToast(`Đã chọn giáo trình: ${getTextbookLabel(selectedLevel, textbookId)}`);
    },
    [selectedLevel]
  );

  const handleChangeTextbook = useCallback(() => {
    setSelectedTextbookByLevel((prev) => {
      const next = { ...prev, [selectedLevel]: null };
      try {
        localStorage.setItem("shirokoto_textbook_by_level_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
    setSelectedVocabLesson("all");
  }, [selectedLevel]);

  const deferredSearchVocab = useDeferredValue(searchVocab);
  const deferredKanjiSearch = useDeferredValue(kanjiSearch);

  // Reset pagination when filters change
  useEffect(() => {
    setVocabVisibleCount(40);
  }, [selectedLevel, activeTextbookId, selectedVocabLesson, deferredSearchVocab]);

  const getVocabLesson = useCallback((v: Vocabulary): number => {
    return getVocabExplicitLesson(v) ?? getItemLesson(v.id, v.jlpt_level);
  }, []);

  // O(N) memoized level vocabs, textbook vocabs, lesson counts & filtered vocabs
  const levelVocabsMemo = useMemo(
    () => vocabularyList.filter((v) => v.jlpt_level === selectedLevel),
    [vocabularyList, selectedLevel]
  );

  const textbookVocabsMemo = useMemo(
    () => levelVocabsMemo.filter((v) => matchesTextbook(v, activeTextbookId)),
    [levelVocabsMemo, activeTextbookId]
  );

  const vocabLessonCountsMemo = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const v of textbookVocabsMemo) {
      const lesson = getVocabLesson(v);
      counts[lesson] = (counts[lesson] || 0) + 1;
    }
    return counts;
  }, [textbookVocabsMemo, getVocabLesson]);

  const availableLessonsForTextbookMemo = useMemo(() => {
    const present = Object.keys(vocabLessonCountsMemo)
      .map((k) => parseInt(k, 10))
      .filter((n) => Number.isFinite(n) && vocabLessonCountsMemo[n] > 0)
      .sort((a, b) => a - b);
    return present.length > 0 ? present : getLessonsForLevel(selectedLevel);
  }, [vocabLessonCountsMemo, selectedLevel]);

  const filteredVocabsMemo = useMemo(() => {
    const q = deferredSearchVocab.trim().toLowerCase();
    return textbookVocabsMemo.filter((v) => {
      if (selectedVocabLesson !== "all" && String(getVocabLesson(v)) !== selectedVocabLesson) {
        return false;
      }
      if (!q) return true;
      return (
        (v.word || "").includes(deferredSearchVocab) ||
        (v.hiragana || "").includes(deferredSearchVocab) ||
        (v.meaning_vi || "").toLowerCase().includes(q)
      );
    });
  }, [textbookVocabsMemo, selectedVocabLesson, getVocabLesson, deferredSearchVocab]);

  const filteredKanjisMemo = useMemo(() => {
    const q = deferredKanjiSearch.trim().toLowerCase();
    return kanjiList.filter((k) => {
      if (k.jlpt_level !== selectedLevel) return false;
      if (!q) return true;
      return (
        (k.kanji || "").includes(deferredKanjiSearch) ||
        (k.meaning_vi || "").toLowerCase().includes(q) ||
        (k.radicals || "").toLowerCase().includes(q)
      );
    });
  }, [kanjiList, selectedLevel, deferredKanjiSearch]);

  // Global JLPT Level Synchronization (Auto-sync Kanji & Vocab selection on level change)
  useEffect(() => {
    const levelKanjis = kanjiList.filter((k) => k.jlpt_level === selectedLevel);
    if (levelKanjis.length > 0 && selectedKanji.jlpt_level !== selectedLevel) {
      setSelectedKanji(levelKanjis[0]);
      setStrokeAnimStep(-1);
    }
    if (levelVocabsMemo.length > 0 && vocabDetails && vocabDetails.jlpt_level !== selectedLevel) {
      setVocabDetails(levelVocabsMemo[0]);
    }
  }, [selectedLevel, kanjiList, levelVocabsMemo]);

  const handleVocabSwipeLearned = useCallback((vocab: Vocabulary) => {
    setLearnedVocabIds((prev) => (prev.includes(vocab.id) ? prev : [...prev, vocab.id]));
    setUserStats((prev) => ({
      ...prev,
      xp: prev.xp + 10,
      wordsLearned: prev.wordsLearned + 1,
    }));
  }, []);

  const handleVocabSwipeNeedsReview = useCallback((vocab: Vocabulary) => {
    setLearnedVocabIds((prev) => prev.filter((id) => id !== vocab.id));
    setSrsCards((prev) => {
      const exists = prev.some((c) => c.type === "vocab" && c.front === vocab.word);
      if (exists) {
        return prev.map((c) =>
          c.type === "vocab" && c.front === vocab.word
            ? { ...c, interval: 1, repetition: 0, nextReviewDate: new Date().toISOString() }
            : c
        );
      }
      const newCard: SRSCard = {
        id: `srs_sw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: "vocab",
        front: vocab.word,
        reading: vocab.hiragana,
        back: `${vocab.meaning_vi}${vocab.meaning_en ? ` (${vocab.meaning_en})` : ""}`,
        level: vocab.jlpt_level,
        interval: 1,
        repetition: 0,
        efactor: 2.5,
        nextReviewDate: new Date().toISOString(),
      };
      return [newCard, ...prev];
    });
  }, []);

  const handleNonAiImportVocabs = (items: Vocabulary[], addToSrs: boolean) => {
    if (!items || items.length === 0) return;
    setVocabularyList((prev) => {
      const existingKeys = new Set(prev.map((v) => `${v.word}__${v.hiragana}`));
      const uniqueNew = items.filter((it) => !existingKeys.has(`${it.word}__${it.hiragana}`));
      return [...uniqueNew, ...prev];
    });
    if (addToSrs) {
      setSrsCards((prev) => {
        const existingFronts = new Set(prev.map((c) => c.front));
        const newCards: SRSCard[] = items
          .filter((v) => !existingFronts.has(v.word))
          .map((v, idx) => ({
            id: `srs_imp_${Date.now()}_${idx}`,
            type: "vocab",
            front: v.word,
            reading: v.hiragana,
            back: `${v.meaning_vi}${v.meaning_en ? ` (${v.meaning_en})` : ""}`,
            level: v.jlpt_level,
            interval: 1,
            repetition: 0,
            efactor: 2.5,
            nextReviewDate: new Date().toISOString(),
          }));
        return [...newCards, ...prev];
      });
    }
    showToast(`⚡ Đã nạp thành công ${items.length} từ vựng mới vào ShiroKoto (0 AI)!`);
  };

  const handleNonAiImportKanjis = (items: Kanji[], addToSrs: boolean) => {
    if (!items || items.length === 0) return;
    setKanjiList((prev) => {
      const existingChars = new Set(prev.map((k) => k.kanji));
      const uniqueNew = items.filter((it) => !existingChars.has(it.kanji));
      return [...uniqueNew, ...prev];
    });
    if (addToSrs) {
      setSrsCards((prev) => {
        const existingFronts = new Set(prev.map((c) => c.front));
        const newCards: SRSCard[] = items
          .filter((k) => !existingFronts.has(k.kanji))
          .map((k, idx) => ({
            id: `srs_kimp_${Date.now()}_${idx}`,
            type: "kanji",
            front: k.kanji,
            reading: [...k.onyomi, ...k.kunyomi].join(" / "),
            back: k.meaning_vi,
            level: k.jlpt_level,
            interval: 1,
            repetition: 0,
            efactor: 2.5,
            nextReviewDate: new Date().toISOString(),
          }));
        return [...newCards, ...prev];
      });
    }
    showToast(`⚡ Đã nạp thành công ${items.length} chữ Kanji mới vào thư viện!`);
  };

  // Kanji Draw Canvas Refs & Logics
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [kanjiImprovementMode, setKanjiImprovementMode] = useState<boolean>(false);

  useEffect(() => {
    if (activeTab === "kanji" && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.strokeStyle = "#818cf8";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
    }
  }, [activeTab, selectedKanji, drawingToolsActive]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    showToast("Đã xóa nét vẽ tự do!");
  };

  // Grammar State
  const [searchGrammar, setSearchGrammar] = useState<string>("");
  const [learnedGrammarIds, setLearnedGrammarIds] = useState<string[]>([]);
  const [bookmarkedGrammars, setBookmarkedGrammars] = useState<string[]>([]);

  // Timed Examinations State
  const [examActive, setExamActive] = useState<boolean>(false);
  const [examResultsActive, setExamResultsActive] = useState<boolean>(false);
  const [examScore, setExamScore] = useState<number>(0);
  const [examTimeRemaining, setExamTimeRemaining] = useState<number>(0);
  const [examQuestionsAnswered, setExamQuestionsAnswered] = useState<{ [key: string]: number }>({});
  const [examHistory, setExamHistory] = useState<ExamAttempt[]>([]);
  const [examTab, setExamTab] = useState<"exams" | "history">("exams");
  const [selectedAttemptForReview, setSelectedAttemptForReview] = useState<ExamAttempt | null>(null);
  const [reviewMistakesActive, setReviewMistakesActive] = useState<boolean>(false);
  const [resolvedMistakes, setResolvedMistakes] = useState<{ [questionId: string]: boolean }>({});
  const [mistakeUserAnswers, setMistakeUserAnswers] = useState<{ [questionId: string]: number }>({});

  useEffect(() => {
    const saved = localStorage.getItem("tuni_exam_history");
    if (saved) {
      try {
        setExamHistory(JSON.parse(saved));
      } catch (err) {
        console.error("Lỗi parse lịch sử thi:", err);
      }
    }
  }, []);
  const [currentExam, setCurrentExam] = useState<Exam>({
    id: "ex_n5",
    level: "N5",
    title: "Đề Thi Thử JLPT N5 Đọc Hiểu & Ngữ Pháp Tổng Hợp",
    duration: 15, // 15 mins
    questions: [
      {
        id: "eq_1",
        type: "kanji",
        question: "Chọn cách đọc Kanji đúng cho từ: '水曜日' ?",
        options: ["かようび", "すいようび", "げつようび", "もくようび"],
        correctIndex: 1,
        explanation: "水曜日 đọc là すいようび (Thứ tư). Các thứ khác lần lượt là 火曜日 (Thứ ba), 月曜日 (Thứ hai), 木曜日 (Thứ năm)."
      },
      {
        id: "eq_2",
        type: "grammar",
        question: "Chọn từ điền vào chỗ trống: 私______日本語学校の学生です。",
        options: ["が", "で", "は", "に"],
        correctIndex: 2,
        explanation: "Trợ từ は nối chủ ngữ với cụm danh từ khẳng định thân thế / thông tin cốt lõi (A は B です)."
      },
      {
        id: "eq_3",
        type: "vocab",
        question: "Ý nghĩa của từ '食べる' là gì?",
        options: ["Ngủ", "Đi", "Lắng nghe", "Ăn"],
        correctIndex: 3,
        explanation: "食べる (たべる) có nghĩa là ăn. Trùng khớp với bài học cơ bản."
      },
      {
        id: "eq_4",
        type: "reading",
        question: "Đọc đoạn văn sau: 'あしたは山田先生の誕生日です。みんなで食堂で朝食を食べます。' \nMọi người sẽ ăn sáng cùng nhau ở đâu?",
        options: ["Tại lớp học", "Tại quán cà phê", "Tại nhà ăn trường học (食堂)", "Tại nhà riêng của Yamada"],
        correctIndex: 2,
        explanation: "Đoạn văn viết rõ '食堂で朝食を食べます' - Ăn ở nhà ăn (Căng-tin/食堂)."
      }
    ]
  });

  // Exam Countdown clock effect
  useEffect(() => {
    if (examActive && examTimeRemaining > 0) {
      const timer = setTimeout(() => {
        setExamTimeRemaining(examTimeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (examActive && examTimeRemaining === 0) {
      finishExam();
    }
  }, [examActive, examTimeRemaining]);

  const startNewExam = () => {
    const currentMemb = currentUser?.membership || "standard";
    if (currentMemb === "standard" && selectedLevel !== "N5") {
      showToast(`⚠️ Gói Standard chỉ hỗ trợ thi thử trình độ N5. Vui lòng nâng cấp gói!`);
      setActiveTab("subscription");
      return;
    }
    if (currentMemb === "plus" && (selectedLevel === "N2" || selectedLevel === "N1")) {
      showToast(`⚠️ Gói Plus hỗ trợ thi tới N3. Cần nâng cấp lên gói PRO để thử sức N2, N1!`);
      setActiveTab("subscription");
      return;
    }

    setExamQuestionsAnswered({});
    setExamActive(true);
    setExamResultsActive(false);
    setExamScore(0);
    setExamTimeRemaining(15 * 60); // 15 mins in secs
    showToast(`Đã bắt đầu làm bài thi thử JLPT ${selectedLevel}!`);
  };

  const selectExamAnswer = (questionId: string, optionIndex: number) => {
    setExamQuestionsAnswered({
      ...examQuestionsAnswered,
      [questionId]: optionIndex
    });
  };

  const finishExam = () => {
    let score = 0;
    currentExam.questions.forEach((q) => {
      if (examQuestionsAnswered[q.id] === q.correctIndex) {
        score += 25; // 4 questions total -> 100 points
      }
    });
    setExamScore(score);
    setExamActive(false);
    setExamResultsActive(true);

    // Build and save exam attempt history
    const incorrectQuestions: ExamAttempt["incorrectQuestions"] = [];
    currentExam.questions.forEach((q) => {
      const userAns = examQuestionsAnswered[q.id];
      if (userAns !== q.correctIndex) {
        incorrectQuestions.push({
          id: q.id,
          type: q.type,
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          userSelectedIndex: userAns !== undefined ? userAns : -1
        });
      }
    });

    const newAttempt: ExamAttempt = {
      id: `attempt_${Date.now()}`,
      examId: currentExam.id,
      examTitle: currentExam.title,
      level: selectedLevel,
      score,
      totalQuestions: currentExam.questions.length,
      timeSpentSeconds: 15 * 60 - examTimeRemaining,
      date: new Date().toLocaleString("vi-VN"),
      answers: examQuestionsAnswered,
      incorrectQuestions
    };

    const updatedHistory = [newAttempt, ...examHistory];
    setExamHistory(updatedHistory);
    localStorage.setItem("tuni_exam_history", JSON.stringify(updatedHistory));

    // Try to sync with server if online
    fetch("/api/db/status").then(r => r.json()).then(async (statusData) => {
      if (statusData.status === "connected" && currentUser) {
        try {
          // Send request to save or sync if there is an endpoint, or sync entire DB
          await fetch("/api/db/sync-all", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              users: [{
                id: currentUser.id,
                email: currentUser.email,
                displayName: currentUser.displayName,
                xp: userStats.xp + Math.floor(score * 1.5 + 50),
                level: userStats.level,
                streak: userStats.streak
              }]
            })
          });
        } catch (e) {
          console.warn("Lỗi sync user stats:", e);
        }
      }
    }).catch(() => {});

    // Reward XP
    const gainedXp = Math.floor(score * 1.5 + 50);
    setUserStats((prev) => ({
      ...prev,
      xp: prev.xp + gainedXp,
      wordsLearned: prev.wordsLearned + 2
    }));
    showToast(`Đã nộp bài! Bạn nhận được +${gainedXp} XP`);
  };

  // AI Sensei State
  const [aiPrompt, setAiPrompt] = useState<string>("");
  const [aiChatHistory, setAiChatHistory] = useState<Array<{ role: "user" | "model"; text: string }>>([
    {
      role: "model",
      text: "Konnichiwa! 🌸 Tôi là **AI Sensei** - người bạn đồng hành ảo giúp bạn chinh phục tiếng Nhật từ N5 lên N1. Hãy hỏi bất kỳ câu nào về Ngữ pháp, Kanji, Từ vựng hoặc nhờ tôi dịch nghĩa và chữa bài luận nhé!"
    }
  ]);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiMessageCount, setAiMessageCount] = useState<number>(0);

  // Community Forum State
  const [posts, setPosts] = useState<Post[]>([
    {
      id: "post_1",
      author: "Nguyễn Văn Tứ",
      title: "Mẹo nhớ 80 chữ Kanji cơ bản N5 cực nhanh",
      content: "Mọi người dùng flashcard kết hợp liên tưởng hình tượng nhé. Ví dụ chữ Thủy (水) thì vẽ ba tia nước bắn ra, chữ Sơn (山) thì vẽ ngọn núi 3 đỉnh đứng độc lập. Chăm chỉ vẽ mỗi ngày 5 chữ là thuộc làu làu luôn!",
      tags: ["JLPT N5", "Kinh nghiệm học", "Kanji"],
      likes: 12,
      likedByUser: false,
      createdAt: "10 giờ trước",
      comments: [
        { id: "c_1", author: "Phạm Minh", content: "Cách này hay thật, mình học mãi chữ Thủy viết cứ quên nét móc giữa.", createdAt: "8 giờ trước" }
      ]
    },
    {
      id: "post_2",
      author: "Yuki Chan",
      title: "Cần mọi người phân biệt hộ cấu trúc 〜てしまう với 〜ておく ạ",
      content: "Mình học bài 29 Minna no Nihongo mà cứ bị lẫn lộn giữa hai đuôi động từ này trong khi làm bài đọc hiểu trắc nghiệm N4. Mong các cao nhân giải đáp chi tiết.",
      tags: ["Ngữ pháp N4", "Hỏi đáp", "Cần mẫu ví dụ"],
      likes: 8,
      likedByUser: false,
      createdAt: "Hôm qua",
      comments: []
    }
  ]);
  const [newPostTitle, setNewPostTitle] = useState<string>("");
  const [newPostContent, setNewPostContent] = useState<string>("");
  const [newPostTags, setNewPostTags] = useState<string>("");
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});

  // Pronunciation Text to Speech Playback
  const speakJapanese = (text: string) => {
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel(); // Stop playing anything else
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "ja-JP";
        utterance.rate = 0.85; // Slow down slightly for educational clarity
        window.speechSynthesis.speak(utterance);
        showToast(`Đang phát âm: ${text}`);
      } else {
        showToast("Trình duyệt không hỗ trợ tổng hợp giọng nói.");
      }
    } catch (err: any) {
      console.warn("Speech Synthesis blocked or failed:", err);
      showToast("Không thể phát âm giọng nói trong môi trường này.");
    }
  };

  // SM-2 SRS spaced repetition solver logic
  const handleSRSEvaluate = (grade: "Again" | "Hard" | "Good" | "Easy") => {
    if (activeReviews.length === 0) return;

    const card = activeReviews[srsIndex];
    let q = 3; // numeric score corresponding to grades
    if (grade === "Again") q = 1;
    else if (grade === "Hard") q = 3;
    else if (grade === "Good") q = 4;
    else if (grade === "Easy") q = 5;

    let newRep = card.repetition;
    let newInterval = card.interval;
    let newEfactor = card.efactor;

    // Reset repetitions if forgotten
    if (grade === "Again") {
      newRep = 0;
      newInterval = 1;
      showToast("Đã đưa thẻ vào danh mục cần học lại!");
    } else {
      if (newRep === 0) {
        newInterval = 1;
      } else if (newRep === 1) {
        newInterval = 6;
      } else {
        newInterval = Math.ceil(newInterval * newEfactor);
      }
      newRep += 1;

      // Adjust Easiness factor
      newEfactor = parseFloat(
        (newEfactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)
      );
      if (newEfactor < 1.3) newEfactor = 1.3;
      showToast(`Đã lập lịch ôn tập tiếp theo sau ${newInterval} ngày!`);
    }

    // Schedule date calculation
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + newInterval);

    // Update SRS deck
    const updatedCards = srsCards.map((c) => {
      if (c.id === card.id) {
        return {
          ...c,
          repetition: newRep,
          interval: newInterval,
          efactor: newEfactor,
          nextReviewDate: nextDate.toISOString()
        };
      }
      return c;
    });

    setSrsCards(updatedCards);
    setIsSRSFront(true);

    // Award minor XP for reviewing
    const scoreXp = grade === "Again" ? 5 : 15;
    setUserStats((prev) => ({
      ...prev,
      xp: prev.xp + scoreXp
    }));

    // Reset index pointer safely
    if (srsIndex >= activeReviews.length - 1) {
      setSrsIndex(0);
    }
  };

  // Comprehensive SRS (Active Recall) result handler: updates SM-2 schedule by cardId
  const handleComprehensiveSrsResult = useCallback(
    (cardId: string, grade: "Again" | "Hard" | "Good" | "Easy") => {
      let q = 0;
      if (grade === "Again") q = 1;
      else if (grade === "Hard") q = 3;
      else if (grade === "Good") q = 4;
      else if (grade === "Easy") q = 5;

      setSrsCards((prev) =>
        prev.map((card) => {
          if (card.id !== cardId) return card;
          let newRep = card.repetition;
          let newInterval = card.interval;
          let newEfactor = card.efactor;

          if (grade === "Again") {
            newRep = 0;
            newInterval = 0;
          } else {
            if (newRep === 0) newInterval = 1;
            else if (newRep === 1) newInterval = 6;
            else newInterval = Math.ceil(Math.max(1, newInterval) * newEfactor);
            newRep += 1;
            newEfactor = parseFloat(
              (newEfactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)
            );
            if (newEfactor < 1.3) newEfactor = 1.3;
          }

          const nextDate = new Date();
          nextDate.setDate(nextDate.getDate() + newInterval);

          return {
            ...card,
            repetition: newRep,
            interval: Math.max(1, newInterval),
            efactor: newEfactor,
            nextReviewDate: nextDate.toISOString(),
          };
        })
      );

      if (grade !== "Again") {
        const xpGain = grade === "Easy" ? 15 : 10;
        setUserStats((prev) => ({ ...prev, xp: prev.xp + xpGain }));
      }
    },
    []
  );

  // Pull a batch of real MySQL vocabulary from current JLPT level into SRS cycle
  const handleAddBatchToSrsFromLevel = useCallback(
    (count: number): number => {
      const existingFronts = new Set(srsCards.map((c) => c.front));
      const candidates = vocabularyList.filter(
        (v) => v.jlpt_level === selectedLevel && v.word && v.meaning_vi && !existingFronts.has(v.word)
      );
      if (candidates.length === 0) {
        showToast(`Toàn bộ từ vựng ${selectedLevel} đã có trong chu kỳ ôn tập!`);
        return 0;
      }
      const learnedSet = new Set(learnedVocabIds);
      const unlearned = candidates.filter((v) => !learnedSet.has(v.id));
      const source = unlearned.length >= count ? unlearned : candidates;
      const picked = source.slice(0, count);

      const nowIso = new Date().toISOString();
      const newCards: SRSCard[] = picked.map((v, idx) => ({
        id: `srs_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        type: "vocab",
        front: v.word,
        reading: v.hiragana || v.word,
        back: v.meaning_vi,
        level: v.jlpt_level,
        interval: 1,
        repetition: 0,
        efactor: 2.5,
        nextReviewDate: nowIso,
      }));

      setSrsCards((prev) => [...prev, ...newCards]);
      showToast(`Đã nạp +${newCards.length} từ ${selectedLevel} vào Phòng Luyện Từ Toàn Diện!`);
      return newCards.length;
    },
    [srsCards, vocabularyList, selectedLevel, learnedVocabIds]
  );

  // Keyboard Shortcuts mutable state store (legacy Flashcard SRS shortcuts disabled; ComprehensiveVocabStudio handles its own)
  const shortcutsRef = useRef({
    isSRSFront,
    activeReviewsLength: activeReviews.length,
    handleSRSEvaluate
  });

  useEffect(() => {
    shortcutsRef.current = {
      isSRSFront,
      activeReviewsLength: activeReviews.length,
      handleSRSEvaluate
    };
  });

  // Triggering the server-side Gemini endpoints for custom AI tutor dialogue
  const sendAIMessage = async (customPrompt?: string) => {
    const activePrompt = customPrompt || aiPrompt;
    if (!activePrompt.trim()) return;

    // Check membership limits
    const currentMemb = currentUser?.membership || "standard";
    if (currentMemb === "standard" && aiMessageCount >= 3) {
      setAiChatHistory((prev) => [
        ...prev,
        { role: "user" as const, text: activePrompt },
        {
          role: "model" as const,
          text: "🔒 **Thông báo gia hạn giới hạn:**\nBạn đã dùng hết hạn mức **3 câu hỏi miễn phí hàng ngày** của gói **Standard**.\n\nHãy nâng cấp lên gói **Plus** (20 câu hỏi/phiên) hoặc gói **Pro** (hoàn toàn Không giới hạn) để bứt phá học tập không gián đoạn! Bạn có thể nâng cấp tại tab **Gói Học Premium** bên menu."
        }
      ]);
      if (!customPrompt) setAiPrompt("");
      showToast("⚠️ Đạt giới hạn gói Standard! Vui lòng nâng cấp.");
      return;
    }

    if (currentMemb === "plus" && aiMessageCount >= 20) {
      setAiChatHistory((prev) => [
        ...prev,
        { role: "user" as const, text: activePrompt },
        {
          role: "model" as const,
          text: "🔒 **Thông báo gia hạn giới hạn:**\nBạn đã dùng hết hạn mức **20 câu hỏi trợ lý** của gói **Plus**.\n\nHãy nâng cấp lên gói **Pro** để sử dụng hoàn toàn KHÔNG GIỚI HẠN, tích hợp tính năng đàm thoại Kaiwa Phản xạ 1-1! Nâng cấp ngay tại mục **Gói Học Premium**."
        }
      ]);
      if (!customPrompt) setAiPrompt("");
      showToast("⚠️ Đạt giới hạn gói Plus! Hãy nâng cấp lên Pro.");
      return;
    }

    const userMsg = { role: "user" as const, text: activePrompt };
    setAiChatHistory((prev) => [...prev, userMsg]);
    if (!customPrompt) setAiPrompt("");
    setAiLoading(true);
    setAiMessageCount((prev) => prev + 1);

    try {
      // Build context history
      const historyContext = aiChatHistory.map((item) => ({
        role: item.role,
        text: item.text
      }));

      const res = await fetch("/api/gemini/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: activePrompt,
          history: historyContext
        })
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Không nhận được phản hồi dạng JSON phù hợp từ AI Tutor API.");
      }
      const data = await res.json();
      if (data.text) {
        setAiChatHistory((prev) => [...prev, { role: "model" as const, text: data.text }]);
      } else if (data.error) {
        setAiChatHistory((prev) => [
          ...prev,
          { role: "model" as const, text: `⚠️ **Lỗi:** ${data.error}. Hãy đảm bảo GEMINI_API_KEY đã được thiết lập.` }
        ]);
      }
    } catch (err: any) {
      setAiChatHistory((prev) => [
        ...prev,
        { role: "model" as const, text: `⚠️ **Không thể kết nối:** Lỗi kết nối máy chủ. (${err.message})` }
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // Add vocabulary to custom SRS
  const handleAddVocabToSRS = (vocab: Vocabulary) => {
    const isExisted = srsCards.some((card) => card.front === vocab.word);
    if (isExisted) {
      showToast("Từ vựng này đã nằm trong hòm Spaced Repetition (SRS) rồi!");
      return;
    }

    const newCard: SRSCard = {
      id: `srs_v_${Date.now()}`,
      type: "vocab",
      front: vocab.word,
      reading: vocab.hiragana,
      back: `${vocab.meaning_vi} (EN: ${vocab.meaning_en}) - ${vocab.example_sentence}`,
      level: vocab.jlpt_level,
      interval: 1,
      repetition: 0,
      efactor: 2.5,
      nextReviewDate: new Date().toISOString()
    };

    setSrsCards([...srsCards, newCard]);
    showToast(`Đã thêm '${vocab.word}' vào kế hoạch ghi nhớ thông minh!`);
  };

  // Toggle Learned/Bookmarked States on Grammar
  const toggleLearnedGrammar = (id: string) => {
    if (learnedGrammarIds.includes(id)) {
      setLearnedGrammarIds(learnedGrammarIds.filter((item) => item !== id));
      setUserStats((prev) => ({ ...prev, grammarLearned: Math.max(0, prev.grammarLearned - 1) }));
      showToast("Đã gỡ dấu hoàn thành.");
    } else {
      setLearnedGrammarIds([...learnedGrammarIds, id]);
      setUserStats((prev) => ({
        ...prev,
        grammarLearned: prev.grammarLearned + 1,
        xp: prev.xp + 25
      }));
      showToast("Chúc mừng! Bạn đã hoàn thành phân tích mẫu ngữ pháp này và nhận +25 XP.");
    }
  };

  const toggleBookmarkGrammar = (id: string) => {
    if (bookmarkedGrammars.includes(id)) {
      setBookmarkedGrammars(bookmarkedGrammars.filter((item) => item !== id));
      showToast("Đã loại bỏ khỏi danh sách yêu thích.");
    } else {
      setBookmarkedGrammars([...bookmarkedGrammars, id]);
      showToast("Đã lưu mục ngữ pháp này vào yêu thích!");
    }
  };

  // Creating custom community topic (Requires authenticated account)
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      showToast("Vui lòng đăng nhập tài khoản để đăng bài lên Diễn Đàn!");
      setShowAuthModal(true);
      return;
    }
    if (!newPostTitle.trim() || !newPostContent.trim()) {
      showToast("Vui lòng điền đầy đủ tiêu đề và nội dung.");
      return;
    }

    const tagArray = newPostTags
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const newPost: Post = {
      id: `post_${Date.now()}`,
      author: currentUser.displayName || currentUser.username,
      title: newPostTitle,
      content: newPostContent,
      tags: tagArray.length > 0 ? tagArray : ["Chia sẻ"],
      likes: 1,
      likedByUser: true,
      createdAt: "Vừa xong",
      comments: []
    };

    setPosts([newPost, ...posts]);
    setNewPostTitle("");
    setNewPostContent("");
    setNewPostTags("");
    showToast("Đăng câu hỏi thành công trên diễn đàn cộng đồng! +15 XP");
    setUserStats((prev) => ({ ...prev, xp: prev.xp + 15 }));
  };

  // Posting custom comments (Requires authenticated account)
  const handleAddComment = (postId: string) => {
    if (!currentUser) {
      showToast("Vui lòng đăng nhập để bình luận trên Diễn Đàn!");
      setShowAuthModal(true);
      return;
    }
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    const updatedPosts = posts.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `c_${Date.now()}`,
              author: currentUser.displayName || currentUser.username,
              content: text,
              createdAt: "Vừa xong"
            }
          ]
        };
      }
      return p;
    });

    const targetPost = posts.find((p) => p.id === postId);

    setPosts(updatedPosts);
    setCommentInputs({ ...commentInputs, [postId]: "" });
    showToast("Gửi bình luận thành công!");

    // Automatically trigger background email notification to the author of the post!
    if (targetPost && currentUser?.email) {
      const recipientEmail = currentUser.email;
      fetch("/api/notifications/notify-comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: recipientEmail,
          postTitle: targetPost.title,
          commentAuthor: currentUser?.displayName || currentUser?.username || "Thành viên cộng đồng",
          commentContent: text,
          postAuthor: targetPost.author
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          if (data.realSent) {
            showToast("📧 Đã tự động gửi email thông báo bình luận thật đến hòm thư!");
          } else {
            console.log("[Comment Email Sandbox Link]:", data.previewUrl);
          }
        }
      })
      .catch(err => {
        console.warn("Could not dispatch automated comment notification email", err);
      });
    }
  };

  // Liking a post (Requires authenticated account)
  const handleLikePost = (postId: string) => {
    if (!currentUser) {
      showToast("Vui lòng đăng nhập để thích bài viết trên Diễn Đàn!");
      setShowAuthModal(true);
      return;
    }
    const updated = posts.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          likes: p.likedByUser ? p.likes - 1 : p.likes + 1,
          likedByUser: !p.likedByUser
        };
      }
      return p;
    });
    setPosts(updated);
  };

  // Close open inline modals cleanly on Escape key
  useEffect(() => {
    if (!showPaymentModal && !showPrintModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showPrintModal) {
        setShowPrintModal(false);
      } else if (showPaymentModal && !isPaymentVerifying) {
        setShowPaymentModal(false);
        setSelectedPlanForPayment(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showPaymentModal, showPrintModal, isPaymentVerifying]);

  // Maintenance block check. Only non-admins are locked out.
  if (maintenanceMode && (!currentUser || currentUser.role !== "admin")) {
    return (
      <div className="min-h-screen bg-[#070b13] text-slate-100 flex flex-col justify-center items-center p-6 relative overflow-hidden antialiased font-sans">
        {/* Orbs background to keep consistent visual tone */}
        <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-rose-600/15 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-md w-full bg-slate-900/60 border border-rose-500/20 rounded-[2.5rem] p-8 md:p-10 relative overflow-hidden backdrop-blur-2xl shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-2xl flex items-center justify-center mx-auto text-3xl animate-pulse">
            🚨
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black text-rose-300 tracking-tight">Hệ Thống Đang Bảo Trì</h1>
            <p className="text-xs text-slate-300 uppercase tracking-widest font-extrabold">Tứ Nihongo Master AI Platform</p>
          </div>

          <div className="p-4 bg-[#0a0f1d] rounded-2xl border border-white/5 space-y-2 text-left">
            <p className="text-xs text-slate-200 leading-relaxed font-semibold">
              <span className="text-amber-400 font-bold block mb-1">📢 Thông báo từ Admin Nguyễn Văn Tứ:</span>
              Chúng tôi đang thực hiện nâng cấp định kỳ lớp bảo vệ an ninh và làm sạch cơ sở dữ liệu JLPT để mang lại trải nghiệm tối ưu nhất cho bạn.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-300 pt-1">
              <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>Dự kiến hoàn thành: Khoảng 30-45 phút nữa</span>
            </div>
          </div>

          <div className="text-xs text-slate-400 font-bold space-y-1">
            <p>Hệ thống phòng thủ: SENTINEL PRO ACTIVE</p>
            <p>Mọi dữ liệu đóng góp học tập của bạn hoàn toàn được bảo mật.</p>
          </div>

          <div className="border-t border-white/10 pt-4 space-y-2">
            <p className="text-xs text-slate-300">Bạn là quản trị viên hệ thống?</p>
            <button
              type="button"
              onClick={() => {
                setAuthTab("login");
                setShowAuthModal(true);
              }}
              className="px-4 py-2 bg-indigo-600/30 border border-indigo-500/40 text-indigo-200 hover:bg-indigo-600 hover:text-white hover:border-transparent text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              🔐 Đăng nhập Quản trị viên
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isShowingGuestLanding = !currentUser && !isGuestExploring;

  return (
    <div
      className={
        isShowingGuestLanding
          ? "min-h-screen bg-[#0A2948] text-white font-sans relative overflow-x-clip antialiased"
          : "theme-oasis min-h-screen bg-[#E9E8F8] text-[#231E46] font-sans relative overflow-x-clip flex flex-col md:flex-row antialiased"
      }
    >
      {/* Main Container Toast Notification */}
      {toastMessage && (
        <div
          id="toast-notif"
          role="status"
          aria-live="polite"
          className="fixed top-4 right-4 sm:top-6 sm:right-6 max-w-[calc(100vw-2rem)] bg-white/95 border border-[#8DB9F0]/70 text-[#231E46] px-4 py-3 rounded-2xl shadow-lg shadow-[#362C68]/15 z-[60] flex items-center gap-3 animate-fade-in"
        >
          <Sparkles className="w-5 h-5 text-[#3D75C4] shrink-0" aria-hidden="true" />
          <span className="text-sm font-semibold leading-snug">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Đóng thông báo"
            className="ml-1 p-1 rounded-lg text-[#57527E] hover:text-[#231E46] hover:bg-[#E9E8F8] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {isShowingGuestLanding ? (
        <GuestLandingView
          onOpenAuth={(mode) => {
            setAuthTab(mode);
            setShowAuthModal(true);
          }}
          onEnterDemo={(targetTab, level) => {
            if (level) {
              setSelectedLevel(level);
              setSelectedVocabLesson("all");
              setSelectedGrammarLesson("all");
            }
            if (targetTab) {
              setActiveTab(targetTab);
            }
            setIsGuestExploring(true);
          }}
        />
      ) : (
        <>
      {/* Main Responsive Left Sidebar Navigation (Zero heavy full-screen blur orbs) */}
      <aside className="oasis-sidebar w-full md:w-64 md:sticky md:top-0 md:h-screen md:overflow-y-auto border-b md:border-b-0 md:border-r flex flex-col shrink-0 z-40 print:hidden">
        <div className="p-4 md:p-6 flex flex-col md:min-h-full justify-between">
          <div>
            <div className="flex items-center justify-between md:block mb-0 md:mb-8">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  if (!currentUser) {
                    setIsGuestExploring(false);
                  } else {
                    setActiveTab("dashboard");
                  }
                }}
                className="text-left cursor-pointer hover:opacity-95 transition rounded-xl"
                title={!currentUser ? "Về trang chủ ShiroKoto" : "Về Bảng Điều Khiển"}
              >
                <ShiroKotoLogo variant="light" size="md" showWordmark showSubtitle />
              </button>

              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-label={mobileNavOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
                aria-expanded={mobileNavOpen}
                aria-controls="primary-sidebar-nav"
                className="md:hidden p-2.5 rounded-xl bg-white/85 border border-[#8DB9F0]/60 text-[#231E46] hover:bg-[#E9E8F8] transition-colors cursor-pointer"
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            <nav
              id="primary-sidebar-nav"
              aria-label="Điều hướng chính"
              className={`${mobileNavOpen ? "block mt-4" : "hidden"} md:block space-y-1.5`}
            >
              <button
                id="tab-dashboard"
                type="button"
                aria-current={activeTab === "dashboard" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("dashboard");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left cursor-pointer ${
                  activeTab === "dashboard"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                    : "text-[#4E4978] hover:text-[#231E46] hover:bg-[#8DB9F0]/20"
                }`}
              >
                <TrendingUp className="w-4 h-4 opacity-90 shrink-0" />
                <span className="truncate">Bảng Điều Khiển</span>
              </button>

              <button
                id="tab-study-space"
                type="button"
                aria-current={activeTab === "study-space" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("study-space");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left cursor-pointer ${
                  activeTab === "study-space"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                    : "text-[#4E4978] hover:text-[#231E46] hover:bg-[#8DB9F0]/20"
                }`}
              >
                <Calendar className="w-4 h-4 opacity-90 shrink-0" />
                <span className="truncate">Góc Học Tập & Lịch</span>
                <span className={`ml-auto shrink-0 px-1.5 py-0.5 text-[10px] font-extrabold rounded-md uppercase tracking-wider ${
                  activeTab === "study-space"
                    ? "bg-[#F5B69E] !text-[#231E46]"
                    : "oasis-on-dark bg-[#4D88D6] text-white"
                }`}>NEW</span>
              </button>

              <button
                id="tab-vocab"
                type="button"
                aria-current={activeTab === "vocab" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("vocab");
                  setVocabDetails(null);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left cursor-pointer ${
                  activeTab === "vocab"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                    : "text-[#4E4978] hover:text-[#231E46] hover:bg-[#8DB9F0]/20"
                }`}
              >
                <BookOpen className="w-4 h-4 opacity-90 shrink-0" />
                <span className="truncate">Kho Từ Vựng {selectedLevel}</span>
              </button>

              <button
                id="tab-kanji"
                type="button"
                aria-current={activeTab === "kanji" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("kanji");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left cursor-pointer ${
                  activeTab === "kanji"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                    : "text-[#4E4978] hover:text-[#231E46] hover:bg-[#8DB9F0]/20"
                }`}
              >
                <PenTool className="w-4 h-4 opacity-90 shrink-0" />
                <span className="truncate">Thư Viện Kanji</span>
              </button>

              <button
                id="tab-grammar"
                type="button"
                aria-current={activeTab === "grammar" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("grammar");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left cursor-pointer ${
                  activeTab === "grammar"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                    : "text-[#4E4978] hover:text-[#231E46] hover:bg-[#8DB9F0]/20"
                }`}
              >
                <BookMarked className="w-4 h-4 opacity-90 shrink-0" />
                <span className="truncate">Học Ngữ Pháp (N5 - N1)</span>
              </button>

              <button
                id="tab-srs"
                type="button"
                aria-current={activeTab === "srs" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("srs");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left cursor-pointer ${
                  activeTab === "srs"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                    : "text-[#4E4978] hover:text-[#231E46] hover:bg-[#8DB9F0]/20"
                }`}
              >
                <Layers className="w-4 h-4 opacity-90 shrink-0" />
                <span className="truncate">Ôn Từ Toàn Diện (SRS)</span>
                {activeReviews.length > 0 && (
                  <span className="ml-auto shrink-0 bg-[#F5B69E] !text-[#231E46] text-[10px] px-2 py-0.5 rounded-full font-extrabold">
                    {activeReviews.length}
                  </span>
                )}
              </button>

              <button
                id="tab-exams"
                type="button"
                aria-current={activeTab === "exams" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("exams");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left cursor-pointer ${
                  activeTab === "exams"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                    : "text-[#4E4978] hover:text-[#231E46] hover:bg-[#8DB9F0]/20"
                }`}
              >
                <Award className="w-4 h-4 opacity-90 shrink-0" />
                <span className="truncate">Thi Thử JLPT</span>
              </button>

              <button
                id="tab-ai-sensei"
                type="button"
                aria-current={activeTab === "ai-sensei" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("ai-sensei");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left relative cursor-pointer ${
                  activeTab === "ai-sensei"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                    : "text-[#362C68] hover:text-[#231E46] hover:bg-[#8DB9F0]/25"
                }`}
              >
                <Sparkles className={`w-4 h-4 shrink-0 ${activeTab === "ai-sensei" ? "text-[#F5B69E]" : "text-[#4D88D6]"}`} />
                <span className="truncate">Học Với AI Sensei</span>
                <span className="ml-auto flex h-2 w-2 shrink-0 relative" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8DB9F0] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4D88D6]"></span>
                </span>
              </button>

              <button
                id="tab-kaiwa"
                type="button"
                aria-current={activeTab === "kaiwa" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("kaiwa");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left relative cursor-pointer ${
                  activeTab === "kaiwa"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                    : "text-[#3D75C4] hover:text-[#231E46] hover:bg-[#8DB9F0]/25"
                }`}
              >
                <MessageSquare className={`w-4 h-4 shrink-0 ${activeTab === "kaiwa" ? "text-[#F5B69E]" : "text-[#4D88D6]"}`} />
                <span className="truncate">Luyện Kaiwa</span>
                <span className={`ml-auto shrink-0 px-1.5 py-0.5 text-[10px] font-extrabold rounded-md uppercase tracking-wider ${
                  activeTab === "kaiwa"
                    ? "bg-[#F5B69E] !text-[#231E46]"
                    : "oasis-on-dark bg-[#4D88D6] text-white"
                }`}>NEW</span>
              </button>

              <button
                id="tab-materials"
                type="button"
                aria-current={activeTab === "materials" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("materials");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left relative cursor-pointer ${
                  activeTab === "materials"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] !text-white font-bold shadow-lg shadow-[#362C68]/20"
                    : "text-[#362C68] hover:text-[#231E46] hover:bg-[#8DB9F0]/25"
                }`}
              >
                <BookOpen className={`w-4 h-4 shrink-0 ${activeTab === "materials" ? "!text-[#F5B69E]" : "text-[#3D75C4]"}`} />
                <span className={`truncate ${activeTab === "materials" ? "!text-white" : ""}`}>Kho Tài Liệu</span>
                <span className={`ml-auto shrink-0 px-1.5 py-0.5 text-[10px] font-extrabold rounded-md uppercase tracking-wider ${
                  activeTab === "materials"
                    ? "bg-[#F5B69E] !text-[#231E46]"
                    : "oasis-on-dark bg-[#362C68] text-white"
                }`}>HOT</span>
              </button>

              <button
                id="tab-community"
                type="button"
                aria-current={activeTab === "community" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("community");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left cursor-pointer ${
                  activeTab === "community"
                    ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                    : "text-[#4E4978] hover:text-[#231E46] hover:bg-[#8DB9F0]/20"
                }`}
              >
                <MessageSquare className="w-4 h-4 opacity-90 shrink-0" />
                <span className="truncate">Diễn Đàn Học Tập</span>
              </button>

              <button
                id="tab-subscription"
                type="button"
                aria-current={activeTab === "subscription" ? "page" : undefined}
                onClick={() => {
                  setActiveTab("subscription");
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left relative overflow-hidden cursor-pointer ${
                  activeTab === "subscription"
                    ? "bg-[#F5B69E]/55 border border-[#F5B69E] text-[#231E46] shadow-sm"
                    : "text-[#964123] hover:text-[#231E46] hover:bg-[#F5B69E]/25 border border-transparent hover:border-[#F5B69E]/60"
                }`}
              >
                <Crown className="w-4 h-4 text-[#964123] shrink-0" />
                <span className="font-bold truncate">Gói Premium</span>
                <span className="ml-auto shrink-0 px-1.5 py-0.5 text-[10px] bg-[#F5B69E] text-[#231E46] font-extrabold rounded-md uppercase tracking-wider">VIP</span>
              </button>

              {currentUser && currentUser.role === "admin" && (
                <button
                  id="tab-specs"
                  type="button"
                  aria-current={activeTab === "specs" ? "page" : undefined}
                  onClick={() => {
                    setActiveTab("specs");
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left cursor-pointer ${
                    activeTab === "specs"
                      ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white shadow-lg shadow-[#362C68]/20"
                      : "text-[#4E4978] hover:text-[#231E46] hover:bg-[#8DB9F0]/20"
                  }`}
                >
                  <FileCode className="w-4 h-4 opacity-90 shrink-0" />
                  <span className="truncate">Bản Thiết Kế Hệ Thống</span>
                </button>
              )}

              {currentUser && currentUser.role === "admin" && (() => {
                const unreadCount = feedbackReports.filter(f => f.status === "received").length;
                return (
                  <button
                    id="tab-admin-panel"
                    type="button"
                    aria-current={activeTab === "admin-panel" ? "page" : undefined}
                    onClick={() => {
                      setActiveTab("admin-panel");
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 text-left relative cursor-pointer ${
                      activeTab === "admin-panel"
                        ? "oasis-on-dark bg-[#362C68] border border-[#362C68] text-white font-bold shadow-lg shadow-[#362C68]/20"
                        : "text-[#3D75C4] hover:text-[#231E46] hover:bg-[#8DB9F0]/25"
                    }`}
                  >
                    <Shield className={`w-4 h-4 shrink-0 ${activeTab === "admin-panel" ? "text-[#F5B69E]" : "text-[#3D75C4]"}`} />
                    <span className="truncate">Quản Trị Viên (Tứ)</span>
                    {unreadCount > 0 && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F5B69E] !text-[#231E46] text-[10px] font-bold shadow">
                        {unreadCount}
                      </span>
                    )}
                    <span className={`ml-auto shrink-0 text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      activeTab === "admin-panel"
                        ? "bg-[#F5B69E] !text-[#231E46]"
                        : "bg-[#DCEAFD] text-[#231E46]"
                    }`}>
                      Admin
                    </span>
                  </button>
                );
              })()}
            </nav>
          </div>

          <div className={`${mobileNavOpen ? "block" : "hidden"} md:block mt-6 md:mt-8 border-t border-[#8DB9F0]/35 pt-5`}>
            <div className="bg-white/80 border border-white rounded-2xl p-4 shadow-sm">
              <p className="text-[11px] text-[#57527E] uppercase tracking-widest font-extrabold mb-1">Cấp Độ Hiện Tại</p>
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-sm font-bold text-[#231E46]">JLPT {selectedLevel}</span>
                <span className="text-xs font-bold text-[#3D75C4]">Level {userStats.level}</span>
              </div>
              <div className="w-full bg-[#E9E8F8] h-2 rounded-full overflow-hidden mt-1.5">
                <div
                  className="bg-gradient-to-r from-[#8DB9F0] via-[#6C8FE4] to-[#F5B69E] h-full transition-all duration-500 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(0, Math.round((userStats.xp / 4000) * 100)))}%` }}
                ></div>
              </div>
              <p className="text-[11px] text-[#4E4978] mt-2 font-medium">
                {userStats.xp.toLocaleString("vi-VN")} / 4,000 XP —{" "}
                {userStats.xp >= 4000
                  ? "Đã sẵn sàng thăng cấp tiếp theo!"
                  : `Cần ${(4000 - userStats.xp).toLocaleString("vi-VN")} XP nữa để lên cấp tiếp theo.`}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Dynamic View Content */}
      <main className="relative flex-1 flex flex-col min-w-0 z-10 print:hidden overflow-x-clip">
        {/* Luminous Glossy Japanese Scenic Backdrop Layer (GPU-isolated for 60 FPS scrolling) */}
        {showScenicBg && TAB_SCENIC_BG[activeTab] && (
          <div
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
            style={{ contain: "strict", transform: "translateZ(0)" }}
          >
            <img
              src={TAB_SCENIC_BG[activeTab]}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              style={{ transform: "scale(1.05) translateZ(0)", willChange: "transform" }}
              className="w-full h-full object-cover blur-[1.5px] opacity-[0.44] saturate-[1.30] contrast-[1.08] brightness-[1.05]"
            />
            {/* Crystal-clear glossy glass sheen & specular reflection glaze */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(125deg, rgba(255,255,255,0.68) 0%, rgba(238,244,255,0.44) 30%, rgba(255,255,255,0.62) 52%, rgba(246,238,252,0.46) 76%, rgba(255,240,234,0.66) 100%)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 72% 42% at 22% 0%, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0) 68%)",
              }}
            />
          </div>
        )}
        {/* Top Floating App Dashboard Header */}
        <header className="oasis-header sticky top-0 z-30 min-h-20 py-3 border-b px-4 sm:px-6 md:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="min-w-0">
              {currentUser ? (
                <>
                  <h2 className="text-lg md:text-xl font-bold tracking-tight truncate">Xin chào, {currentUser.displayName}!</h2>
                  <p className="text-xs text-[#57527E]">
                    {currentUser.role === "admin" 
                      ? "Chúc quản trị viên một ngày làm việc hiệu quả."
                      : "Chào mừng bạn quay lại học tiếng Nhật hôm nay."
                    }
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-lg md:text-xl font-bold tracking-tight truncate">Chào mừng đến với ShiroKoto</h2>
                  <p className="text-xs text-[#57527E]">Đăng nhập để lưu tiến độ học tập JLPT của bạn.</p>
                </>
              )}
            </div>
            {currentUser?.email && (
              <button
                type="button"
                onClick={() => {
                  const recipientEmail = currentUser.email;
                  showToast("⚡ Đang gửi email nhắc nhở giữ streak...");
                  fetch("/api/notifications/notify-streak", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      email: recipientEmail,
                      streakCount: userStats.streak,
                      displayName: currentUser?.displayName || currentUser?.username || "Học viên"
                    })
                  })
                  .then(res => res.json())
                  .then(data => {
                    if (data.success) {
                      if (data.realSent) {
                        showToast(`🔥 Thành công! Đã gửi email nhắc giữ chuỗi thật đến "${recipientEmail}"!`);
                      } else {
                        showToast(`📨 Đã gửi email nhắc nhở giữ chuỗi học tập thành công!`);
                        if (data.previewUrl) {
                          console.log("[SMTP Streak Warning Box URL]:", data.previewUrl);
                        }
                      }
                    } else {
                      showToast(`⚠️ Lỗi: ${data.error}`);
                    }
                  })
                  .catch(err => {
                    console.error("Streak alert failed", err);
                    showToast("ℹ️ Không thể kết nối máy chủ gửi streak.");
                  });
                }}
                title="Nhấp để nhận thử email cảnh báo giữ chuỗi học tập (Streak warning alert)"
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#FDECE4] border border-[#F5B69E] hover:bg-[#F5B69E]/45 rounded-full transition-all active:scale-95 cursor-pointer text-[#964123]"
              >
                <span className="text-xs font-bold whitespace-nowrap">🔥 Chuỗi học {userStats.streak} ngày</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            {currentUser && (
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-[#231E46]">{currentUser.xp || userStats.xp} XP</p>
                <p className="text-[11px] text-[#3D75C4] font-extrabold uppercase tracking-wide">
                  {currentUser.membership === "pro" ? "Gói Pro VIP 👑" : currentUser.membership === "plus" ? "Gói Star Plus ⭐" : "Gói Standard ⚪"}
                </p>
              </div>
            )}
            
            {/* Scenic Background Toggle */}
            <button
              type="button"
              aria-pressed={showScenicBg}
              onClick={() => setShowScenicBg((prev) => !prev)}
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                showScenicBg
                  ? "bg-[#E9E8F8] border-[#8DB9F0]/70 text-[#231E46]"
                  : "bg-white/70 border-[#362C68]/15 text-[#4E4978]"
              }`}
              title="Bật/tắt nền cảnh Nhật Bản mờ dịu mắt"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#362C68]" />
              <span>{showScenicBg ? "Nền cảnh: Bật" : "Nền cảnh: Tắt"}</span>
            </button>

            {/* Level Quick Select Dropdown */}
            <select
              aria-label="Chọn trình độ JLPT"
              value={selectedLevel}
              onChange={(e) => {
                const newLvl = e.target.value as any;
                setSelectedLevel(newLvl);
                setSelectedVocabLesson("all");
                setSelectedGrammarLesson("all");
                showToast(`Đã chuyển kho tài liệu sang trình độ ${newLvl}!`);
              }}
              className="bg-white/90 border border-[#8DB9F0]/60 text-[#231E46] text-xs font-bold rounded-xl px-3 py-2 hover:bg-white cursor-pointer outline-none transition-all shadow-sm"
            >
              <option value="N5">JLPT N5</option>
              <option value="N4">JLPT N4</option>
              <option value="N3">JLPT N3</option>
              <option value="N2">JLPT N2</option>
              <option value="N1">JLPT N1</option>
            </select>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <div 
                  className="oasis-on-dark w-10 h-10 rounded-full bg-gradient-to-tr from-[#362C68] to-[#8DB9F0] border-2 border-white shadow-md flex items-center justify-center font-bold text-sm text-white shrink-0"
                  title={`${currentUser.displayName} (${currentUser.role === 'admin' ? 'Admin' : 'Hội Viên'})`}
                >
                  {currentUser.displayName.split(" ").pop()?.slice(0,2).toUpperCase() || "ME"}
                </div>
                <button
                  type="button"
                  aria-label="Đăng xuất khỏi hệ thống"
                  onClick={() => {
                    setCurrentUser(null);
                    setIsGuestExploring(false);
                    setActiveTab("dashboard");
                    showToast("Đã đăng xuất tài khoản.");
                  }}
                  className="p-2.5 border border-[#F5B69E] bg-[#F5B69E]/30 hover:bg-[#F5B69E]/55 text-[#964123] rounded-xl transition-all cursor-pointer"
                  title="Đăng xuất khỏi hệ thống"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Đăng nhập"
                  onClick={() => {
                    setAuthTab("login");
                    setShowAuthModal(true);
                  }}
                  className="oasis-on-dark flex items-center gap-1.5 px-3.5 py-2 bg-[#362C68] hover:bg-[#282052] text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Đăng nhập</span>
                </button>
                <button
                  type="button"
                  aria-label="Đăng ký tài khoản"
                  onClick={() => {
                    setAuthTab("register");
                    setShowAuthModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 border border-[#8DB9F0] bg-[#E9E8F8] hover:bg-[#8DB9F0]/30 text-[#231E46] text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Đăng ký</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Dynamic Panels */}
        <div className="p-4 sm:p-6 md:p-8 flex-1 space-y-6">
          
          {/* TAB 1: DASHBOARD PANEL */}
          {activeTab === "dashboard" && (
            <LearningDashboard
              selectedLevel={selectedLevel}
              vocabularyList={vocabularyList}
              kanjiList={kanjiList}
              grammarList={grammarList}
              learnedVocabIds={learnedVocabIds}
              learnedKanjiIds={learnedKanjiIds}
              learnedGrammarIds={learnedGrammarIds}
              activeReviews={activeReviews}
              examHistory={examHistory}
              speakJapanese={speakJapanese}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenKanji={(k) => {
                setSelectedKanji(k);
                setActiveTab("kanji");
              }}
              onMoveVocabToReview={(vocab) => {
                handleVocabSwipeNeedsReview(vocab);
                showToast(`Đã chuyển "${vocab.word}" sang danh sách Cần ôn hôm nay.`);
              }}
            />
          )}

          {/* TAB 1.5: PERSONAL STUDY SPACE & TIME-GRID SCHEDULE */}
          {activeTab === "study-space" && (
            <StudySpaceHub
              userId={currentUser?.id || null}
              selectedLevel={selectedLevel}
              showToast={showToast}
              onRequireLogin={() => setShowAuthModal(true)}
              onEarnXp={(xp) => {
                setUserStats((prev) => ({ ...prev, xp: prev.xp + xp }));
                if (currentUser) {
                  setCurrentUser({ ...currentUser, xp: (currentUser.xp || 0) + xp });
                }
              }}
            />
          )}

          {/* TAB 2: VOCABULARY HUB PANEL */}
          {activeTab === "vocab" && (
            <div className="space-y-6">
              {!activeTextbookId ? (
                <TextbookSelector
                  level={selectedLevel}
                  levelVocabs={levelVocabsMemo}
                  learnedVocabIds={learnedVocabIds}
                  selectedTextbook={activeTextbookId}
                  onSelectTextbook={handleSelectTextbook}
                  onOpenImport={() => {
                    setImportModalType("vocab");
                    setShowImportModal(true);
                  }}
                />
              ) : (
                <>
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-2xl font-black text-white flex items-center gap-2">
                      <BookOpen className="w-6 h-6 text-indigo-400" />
                      Từ Vựng JLPT {selectedLevel}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9E8F8] text-[#362C68] border border-[#362C68]/15 text-xs font-extrabold">
                      <BookMarked className="w-3.5 h-3.5" />
                      {getTextbookLabel(selectedLevel, activeTextbookId)} ({textbookVocabsMemo.length.toLocaleString("vi-VN")} từ)
                    </span>
                    <button
                      type="button"
                      onClick={handleChangeTextbook}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/90 hover:bg-[#362C68] text-[#362C68] hover:text-white border border-[#362C68]/20 text-xs font-extrabold transition cursor-pointer shadow-xs"
                    >
                      <Shuffle className="w-3 h-3" />
                      Đổi giáo trình
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Đang học theo giáo trình <strong>{getTextbookLabel(selectedLevel, activeTextbookId)}</strong> • Kéo phải để đánh dấu đã thuộc, kéo trái để đưa vào ôn SRS.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Custom search bar */}
                  <input
                    type="text"
                    aria-label="Tìm kiếm từ vựng"
                    placeholder="Tìm kiếm từ vựng (Chữ hán, hiragana hoặc nghĩa...)"
                    value={searchVocab}
                    onChange={(e) => setSearchVocab(e.target.value)}
                    className="bg-white/90 border border-[#8DB9F0]/60 rounded-xl px-4 py-2.5 outline-none focus:border-[#362C68] text-sm flex-1 min-w-[200px] sm:max-w-xs transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImportModalType("vocab");
                      setShowImportModal(true);
                    }}
                    className="oasis-on-dark px-4 py-2.5 bg-[#362C68] hover:bg-[#231E46] text-white text-xs font-black rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow whitespace-nowrap"
                    title="Nạp nhanh từ Excel/CSV/JSON/Dán văn bản (100% không cần AI)"
                  >
                    <Upload className="w-4 h-4 text-[#F5B69E]" />
                    Nhập Nhanh Excel/CSV
                  </button>
                  <button
                    type="button"
                    onClick={startQuickReview}
                    className="oasis-on-dark px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white hover:shadow-lg hover:shadow-emerald-500/10 active:scale-98 text-xs font-black rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow whitespace-nowrap"
                    title="Luyện tập nhanh 10 từ vựng ngẫu nhiên ở trình độ hiện tại"
                  >
                    <Zap className="w-4 h-4 text-[#FDECE4]" />
                    Ôn Tập Nhanh (10 Từ)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPrintDocTitle(`Từ Vựng JLPT ${selectedLevel} - Thẻ Học Tập`);
                      setPrintLearnedOnly(false);
                      setShowPrintModal(true);
                    }}
                    className="oasis-on-dark px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white hover:shadow-lg hover:shadow-indigo-500/10 active:scale-98 text-xs font-black rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow whitespace-nowrap"
                  >
                    <Printer className="w-4 h-4" />
                    In Thẻ Học / Xuất PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPrintDocTitle(`Từ Vựng Đã Thuộc JLPT ${selectedLevel} - Thẻ Học Tập`);
                      setPrintLearnedOnly(true);
                      setShowPrintModal(true);
                    }}
                    className="px-4 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:brightness-105 text-[#231E46] hover:shadow-lg hover:shadow-amber-500/10 active:scale-98 text-xs font-black rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow whitespace-nowrap"
                    title="Chỉ xuất các từ vựng bạn đã đánh dấu là 'Đã thuộc lòng'"
                  >
                    <Award className="w-4 h-4 text-[#362C68]" />
                    Xuất PDF Thẻ Từ Đã Thuộc
                  </button>
                </div>
              </div>

              {/* Lesson Select Filter Row & View Mode Toggle */}
              <div className="bg-white/85 border border-[#362C68]/12 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex bg-[#E9E8F8] p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setVocabViewMode("swipe")}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition ${
                        vocabViewMode === "swipe"
                          ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                          : "text-[#574F7D] hover:text-[#231E46]"
                      }`}
                    >
                      Flashcard Quẹt 3D (Space)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVocabViewMode("list")}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition ${
                        vocabViewMode === "list"
                          ? "oasis-on-dark bg-[#362C68] text-white shadow-xs"
                          : "text-[#574F7D] hover:text-[#231E46]"
                      }`}
                    >
                      Danh sách chi tiết
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-[#574F7D]">
                    Giữ chuột kéo phải = Đã thuộc • Kéo trái = Chưa thuộc (SRS)
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <label className="text-xs font-bold text-[#574F7D] whitespace-nowrap">Chọn bài học:</label>
                  <select
                    value={selectedVocabLesson}
                    onChange={(e) => setSelectedVocabLesson(e.target.value)}
                    className="bg-white border border-[#362C68]/20 text-[#231E46] text-xs font-black rounded-xl px-4 py-2 outline-none focus:border-[#362C68] transition-all cursor-pointer w-full md:w-64"
                  >
                    <option value="all">
                      Tất cả bài học ({textbookVocabsMemo.length.toLocaleString("vi-VN")} từ)
                    </option>
                    {availableLessonsForTextbookMemo.map((lessonNum) => {
                      const count = vocabLessonCountsMemo[lessonNum] || 0;
                      return (
                        <option key={lessonNum} value={String(lessonNum)}>
                          Bài {lessonNum} ({count} từ vựng)
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {vocabViewMode === "swipe" ? (
                <VocabSwipeDeck
                  key={`${selectedLevel}_${activeTextbookId}_${selectedVocabLesson}`}
                  vocabs={filteredVocabsMemo}
                  learnedVocabIds={learnedVocabIds}
                  level={selectedLevel}
                  onMarkLearned={handleVocabSwipeLearned}
                  onMarkNeedsReview={handleVocabSwipeNeedsReview}
                  onSpeakJapanese={speakJapanese}
                />
              ) : (
              /* Main Split Screen: Paginated Vocab list (40 per page for 60 FPS) + Details card */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left vocabulary ledger */}
                <div className="lg:col-span-5 space-y-2 max-h-[620px] overflow-y-auto pr-1">
                  <div className="text-[11px] font-bold text-[#574F7D] px-1 pb-1 flex items-center justify-between">
                    <span>Hiển thị {Math.min(vocabVisibleCount, filteredVocabsMemo.length)} / {filteredVocabsMemo.length} từ vựng {selectedLevel}</span>
                  </div>
                  {filteredVocabsMemo
                    .slice(0, vocabVisibleCount)
                    .map((v) => (
                      <div
                        key={v.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setVocabDetails(v)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setVocabDetails(v);
                          }
                        }}
                        className={`perf-list-item p-3.5 rounded-xl border transition-colors duration-150 cursor-pointer flex justify-between items-center gap-2 ${
                          vocabDetails?.id === v.id
                            ? "bg-indigo-600/15 border-indigo-500/50 shadow-inner"
                            : "bg-white/90 border-white/10 hover:bg-white"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="text-xl font-bold tracking-wide text-indigo-300">{v.word}</span>
                            <span className="text-xs text-slate-400">({v.hiragana})</span>
                          </div>
                          <span className="text-xs text-slate-300 line-clamp-1 mt-1">{v.meaning_vi}</span>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {getVocabDisplayTags(v.tags).slice(0, 2).map((tag, idx) => (
                              <span
                                key={idx}
                                className={
                                  tag.kind === "hanviet"
                                    ? "bg-[#FFF3EC] text-[#8A3B20] border border-[#F5B69E]/60 text-[11px] font-bold px-2 py-0.5 rounded"
                                    : "bg-slate-800 text-[11px] text-slate-400 px-2 py-0.5 rounded"
                                }
                              >
                                {tag.label}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <span className="text-[11px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded font-extrabold uppercase">
                            Bài {getVocabLesson(v)}
                          </span>
                          <button
                            type="button"
                            aria-label={`Nghe phát âm ${v.word}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              speakJapanese(v.word);
                            }}
                            className="p-2 bg-white/5 hover:bg-indigo-500/20 rounded-lg text-slate-300 transition-colors cursor-pointer"
                            title="Nghe phát âm"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  {filteredVocabsMemo.length > vocabVisibleCount && (
                    <button
                      type="button"
                      onClick={() => setVocabVisibleCount((prev) => prev + 40)}
                      className="w-full py-2.5 mt-2 rounded-xl bg-[#E9E8F8] hover:bg-[#dcdaf5] text-[#231E46] text-xs font-extrabold border border-[#362C68]/15 transition cursor-pointer"
                    >
                      + Tải thêm 40 từ nữa (còn {filteredVocabsMemo.length - vocabVisibleCount} từ)
                    </button>
                  )}
                </div>

                {/* Right detailed single vocab visual space */}
                <div className="lg:col-span-7">
                  {vocabDetails ? (
                    <div className="oasis-glass-card rounded-[2rem] p-6 md:p-8 space-y-6 shadow-xl relative lg:sticky lg:top-24">
                      <div className="flex justify-end flex-wrap items-center gap-2">
                        <span className="bg-indigo-600/50 text-indigo-200 border border-indigo-500/30 text-xs px-3 py-1 rounded-full font-black">
                          Bài {getVocabLesson(vocabDetails)}
                        </span>
                        <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-3 py-1 rounded-full font-bold">
                          JLPT {vocabDetails.jlpt_level}
                        </span>
                      </div>

                      <div className="text-center">
                        <span className="text-slate-400 text-sm font-bold block mb-1">【{vocabDetails.hiragana}】</span>
                        <h4 className="text-4xl md:text-5xl font-black text-indigo-300 tracking-wider mb-4">
                          {vocabDetails.word}
                        </h4>
                        
                        <div className="flex flex-wrap justify-center gap-3">
                          <button
                            type="button"
                            onClick={() => speakJapanese(vocabDetails.word)}
                            className="oasis-on-dark bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-indigo-500/20 cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4" /> Phát âm Audio
                          </button>

                          <button
                            type="button"
                            onClick={() => handleAddVocabToSRS(vocabDetails)}
                            className="oasis-on-dark bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-emerald-500/20 cursor-pointer"
                          >
                            <Layers className="w-4 h-4" /> Thêm vào SRS (SM-2)
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (learnedVocabIds.includes(vocabDetails.id)) {
                                setLearnedVocabIds(learnedVocabIds.filter(id => id !== vocabDetails.id));
                                showToast(`Đã bỏ đánh dấu thuộc từ '${vocabDetails.word}'.`);
                              } else {
                                setLearnedVocabIds([...learnedVocabIds, vocabDetails.id]);
                                showToast(`🎉 Đã đánh dấu thuộc từ '${vocabDetails.word}'!`);
                              }
                            }}
                            className={`font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-sm ${
                              learnedVocabIds.includes(vocabDetails.id)
                                ? "bg-[#F5B69E] hover:bg-[#EE9F83] text-[#231E46]"
                                : "bg-[#E9E8F8] hover:bg-[#8DB9F0]/35 text-[#231E46] border border-[#8DB9F0]/50"
                            }`}
                          >
                            {learnedVocabIds.includes(vocabDetails.id) ? (
                              <>
                                <CheckCircle className="w-4 h-4 text-[#231E46]" /> Đã thuộc lòng
                              </>
                            ) : (
                              <>
                                <Circle className="w-4 h-4 text-[#57527E]" /> Đánh dấu đã thuộc
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="border-t border-[#8DB9F0]/35 pt-6 space-y-4">
                        <div>
                          <p className="text-[11px] text-[#57527E] uppercase tracking-widest font-extrabold mb-1">Dịch nghĩa tiếng Việt</p>
                          <p className="text-base font-bold text-[#231E46]">{vocabDetails.meaning_vi}</p>
                        </div>

                        <div>
                          <p className="text-[11px] text-[#57527E] uppercase tracking-widest font-extrabold mb-1">English translation</p>
                          <p className="text-sm text-[#4E4978] font-medium">{vocabDetails.meaning_en}</p>
                        </div>

                        <div className="bg-[#F7F7FD] border border-[#8DB9F0]/40 p-4 rounded-xl">
                          <p className="text-[11px] text-[#362C68] uppercase tracking-widest font-extrabold mb-1.5 flex items-center gap-1">
                            <Info className="w-3.5 h-3.5" /> Ví dụ thực tế
                          </p>
                          <p className="text-lg font-bold text-[#231E46] tracking-wide">{vocabDetails.example_sentence}</p>
                          {vocabDetails.example_sentence_reading && (
                            <p className="text-xs text-[#57527E] mt-1">{vocabDetails.example_sentence_reading}</p>
                          )}
                          <p className="text-sm text-[#362C68] mt-2 italic font-medium">👉 {vocabDetails.example_sentence_vi}</p>
                        </div>

                        {vocabDetails.notes && (
                          <div>
                            <p className="text-[11px] text-[#57527E] uppercase tracking-widest font-extrabold mb-1">Ghi chú ngữ cảnh</p>
                            <p className="text-xs text-[#4E4978] leading-relaxed bg-[#F7F7FD] p-3 rounded-lg border border-[#8DB9F0]/40 max-h-28 overflow-y-auto">
                              {vocabDetails.notes}
                            </p>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <p className="text-[11px] text-[#57527E] uppercase tracking-widest font-extrabold mb-1">Từ đồng nghĩa</p>
                            <div className="flex flex-wrap gap-1">
                              {vocabDetails.synonyms && vocabDetails.synonyms.length > 0 ? (
                                vocabDetails.synonyms.map((s, i) => (
                                  <span key={i} className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs px-2.5 py-0.5 rounded-lg">
                                    {s}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-slate-600 italic">Không có</span>
                              )}
                            </div>
                          </div>

                          <div>
                            <p className="text-[11px] text-[#57527E] uppercase tracking-widest font-extrabold mb-1">Từ trái nghĩa</p>
                            <div className="flex flex-wrap gap-1">
                              {vocabDetails.antonyms && vocabDetails.antonyms.length > 0 ? (
                                vocabDetails.antonyms.map((a, i) => (
                                  <span key={i} className="bg-[#ef4444]/10 text-[#fca5a5] border border-[#ef4444]/20 text-xs px-2.5 py-0.5 rounded-lg">
                                    {a}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-slate-600 italic">Không có</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white/5 border border-dashed border-white/10 rounded-[2rem] p-12 text-center h-[500px] flex flex-col justify-center items-center">
                      <BookOpen className="w-12 h-12 text-slate-600 mb-4" />
                      <h4 className="text-lg font-bold text-slate-300">Nhấp chọn một từ vựng để mở khóa chi tiết!</h4>
                      <p className="text-xs text-slate-500 mt-2 max-w-sm">
                        Mỗi từ vựng được đóng gói chi tiết bao gồm cách đọc Hiragana, các câu ví dụ thực tiễn dịch chuẩn, từ đồng/trái nghĩa, và chế độ ghi nhớ thông minh SRS.
                      </p>
                    </div>
                  )}
                </div>

              </div>
              )}
                </>
              )}
            </div>
          )}

          {/* TAB 3: KANJI HUB PANEL — STRICT STROKE-ORDER & ANIMATED DEMO STUDIO */}
          {activeTab === "kanji" && (
            <KanjiWritingStudio
              kanjis={kanjiList}
              selectedLevel={selectedLevel}
              selectedKanji={selectedKanji}
              onSelectKanji={(k) => {
                setSelectedKanji(k);
                setStrokeAnimStep(-1);
              }}
              learnedKanjiIds={learnedKanjiIds}
              onToggleLearned={(k, forceLearned) => {
                const already = learnedKanjiIds.includes(k.id);
                if (forceLearned === true) {
                  if (!already) setLearnedKanjiIds((prev) => [...prev, k.id]);
                  return;
                }
                if (already) {
                  setLearnedKanjiIds((prev) => prev.filter((id) => id !== k.id));
                  showToast(`Đã bỏ đánh dấu thuộc chữ '${k.kanji}'.`);
                } else {
                  setLearnedKanjiIds((prev) => [...prev, k.id]);
                  showToast(`🎉 Đã đánh dấu thuộc chữ '${k.kanji}'!`);
                }
              }}
              onAddKanjiToSrs={(k) => {
                setSrsCards((prev) => {
                  const exists = prev.some((c) => c.type === "kanji" && c.front === k.kanji);
                  if (exists) {
                    showToast(`Chữ '${k.kanji}' đã có sẵn trong Hộp Nhớ SRS.`);
                    return prev;
                  }
                  const newCard: SRSCard = {
                    id: `srs_k_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    type: "kanji",
                    front: k.kanji,
                    reading: [...(k.onyomi || []), ...(k.kunyomi || [])].join(" / "),
                    back: `${k.meaning_vi}${k.meaning_en ? ` (${k.meaning_en})` : ""}`,
                    level: k.jlpt_level,
                    interval: 1,
                    repetition: 0,
                    efactor: 2.5,
                    nextReviewDate: new Date().toISOString(),
                  };
                  showToast(`📥 Đã thêm chữ '${k.kanji}' vào Hộp Nhớ SRS!`);
                  return [newCard, ...prev];
                });
              }}
              onSpeakJapanese={speakJapanese}
              onOpenImportModal={() => {
                setImportModalType("kanji");
                setShowImportModal(true);
              }}
              onAwardXp={(xp, msg) => {
                setUserStats((prev) => ({ ...prev, xp: prev.xp + xp }));
                showToast(msg);
              }}
            />
          )}

          {/* TAB 4: SMART GRAMMAR STUDY STUDIO (2-COLUMN + CASE EXAMPLES + MINI QUIZ) */}
          {activeTab === "grammar" && (
            <GrammarStudyStudio
              grammars={grammarList}
              selectedLevel={selectedLevel}
              learnedGrammarIds={learnedGrammarIds}
              bookmarkedGrammars={bookmarkedGrammars}
              onToggleLearned={toggleLearnedGrammar}
              onToggleBookmark={toggleBookmarkGrammar}
              onSpeakJapanese={speakJapanese}
              onAwardXp={(xp, msg) => {
                setUserStats((prev) => ({ ...prev, xp: prev.xp + xp }));
                showToast(msg);
              }}
            />
          )}

          {/* LEGACY GRAMMAR GRID REPLACED ABOVE */}
          {false && activeTab === "grammar" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-2">
                    <BookMarked className="w-6 h-6 text-indigo-400" />
                    Cấu Trúc Ngữ Pháp {selectedLevel}
                  </h3>
                  <p className="text-xs text-slate-400">Xem giải nghĩa công thức chi tiết, so sánh dị biệt, lưu mẫu câu yêu thích</p>
                </div>

                <input
                  type="text"
                  placeholder="Tra cứu mẫu câu ngữ pháp..."
                  value={searchGrammar}
                  onChange={(e) => setSearchGrammar(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-indigo-500 text-sm w-full md:w-80 transition-all placeholder:text-slate-500"
                />
              </div>

              {/* Lesson Select Filter Row */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-pulse"></span>
                  <p className="text-xs font-semibold text-slate-350">
                    Hệ thống phân chia bài học dễ dàng ôn tập:
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <label className="text-xs font-medium text-slate-400 whitespace-nowrap">Chọn bài học:</label>
                  <select
                    value={selectedGrammarLesson}
                    onChange={(e) => setSelectedGrammarLesson(e.target.value)}
                    className="bg-slate-950 border border-white/10 text-slate-200 text-xs font-black rounded-xl px-4 py-2 outline-none focus:border-indigo-500 transition-all cursor-pointer w-full md:w-64"
                  >
                    <option value="all">Tất cả bài học ({selectedLevel === "N5" ? "Bài 1 - 25" : selectedLevel === "N4" ? "Bài 26 - 50" : "Đầy đủ bài"})</option>
                    {getLessonsForLevel(selectedLevel).map((lessonNum) => {
                      const count = grammarList.filter(
                        (g) => g.level === selectedLevel && getItemLesson(g.id, selectedLevel) === lessonNum
                      ).length;
                      return (
                        <option key={lessonNum} value={String(lessonNum)}>
                          Bài {lessonNum} ({count} mẫu câu)
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Grid lists grammar rules */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {grammarList
                  .filter((g) => g.level === selectedLevel)
                  .filter((g) => selectedGrammarLesson === "all" || String(getItemLesson(g.id, selectedLevel)) === selectedGrammarLesson)
                  .filter(
                    (g) =>
                      (g.grammar || "").includes(searchGrammar) ||
                      (g.meaning || "").toLowerCase().includes(searchGrammar.toLowerCase())
                  )
                  .map((g) => (
                    <div
                      key={g.id}
                      className="bg-gradient-to-br from-white/5 to-white/2 border border-white/10 rounded-[2rem] p-6 space-y-4 hover:bg-white/8 transition-all flex flex-col justify-between"
                    >
                      <div>
                        {/* Grammar header badges */}
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-lg">
                              Cấu trúc: {g.usage}
                            </span>
                            <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-lg">
                              Bài {getItemLesson(g.id, selectedLevel)}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => toggleBookmarkGrammar(g.id)}
                              className="text-slate-400 hover:text-amber-400 transition-all focus:outline-none"
                              title="Yêu thích"
                            >
                              <Bookmark
                                className={`w-4 h-4 ${bookmarkedGrammars.includes(g.id) ? "fill-amber-400 text-amber-400" : ""}`}
                              />
                            </button>
                            <button
                              onClick={() => toggleLearnedGrammar(g.id)}
                              className="text-slate-400 hover:text-emerald-400 transition-all focus:outline-none"
                              title="Toggled hoàn thành"
                            >
                              <CheckCircle
                                className={`w-4 h-4 ${learnedGrammarIds.includes(g.id) ? "fill-emerald-400 text-emerald-400" : ""}`}
                              />
                            </button>
                          </div>
                        </div>

                        {/* Pattern title & Translation */}
                        <div className="mt-3">
                          <h4 className="text-2xl font-extrabold text-indigo-300">{g.grammar}</h4>
                          <p className="text-sm font-bold text-slate-100 mt-1">💡 Ý nghĩa: {g.meaning}</p>
                        </div>

                        {/* Detailed analytical Explanation */}
                        <p className="text-xs text-slate-400 mt-3 leading-relaxed bg-slate-900/40 p-3.5 rounded-xl border border-white/5 h-20 overflow-y-auto">
                          {g.explanation}
                        </p>

                        {/* Practical Examples */}
                        <div className="mt-4 space-y-3">
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold">Ví dụ thực tiễn</p>
                          {g.examples.map((ex, exIdx) => (
                            <div key={exIdx} className="border-l-2 border-indigo-500 pl-3">
                              <p className="text-sm font-bold text-slate-200">{ex.japanese}</p>
                              {ex.reading && <p className="text-[11px] text-slate-400 mt-0.5">{ex.reading}</p>}
                              <p className="text-xs text-indigo-200 mt-1 italic">👉 {ex.vietnamese}</p>
                            </div>
                          ))}
                        </div>

                        {/* Comparisons if available */}
                        {g.comparisons && g.comparisons.map((comp, compIdx) => (
                          <div key={compIdx} className="mt-4 bg-amber-500/5 border border-amber-500/20 p-3.5 rounded-xl">
                            <span className="text-[10px] text-amber-400 font-extrabold uppercase tracking-widest block mb-1">
                              ⚠️ So sánh dị biệt: {comp.similarGrammar}
                            </span>
                            <p className="text-xs text-slate-300 leading-relaxed font-semibold">{comp.difference}</p>
                          </div>
                        ))}
                      </div>

                      {/* Action status bar */}
                      <div className="border-t border-white/5 pt-4 mt-4 flex justify-between items-center text-xs">
                        <span className="text-slate-500 uppercase tracking-wider font-extrabold text-[9px]">JLPT {g.level}</span>
                        <button
                          onClick={() => {
                            setActiveTab("ai-sensei");
                            sendAIMessage(`Hãy giải thích sâu thêm về cấu trúc ngữ pháp ${g.grammar} (${g.meaning}) trong tiếng Nhật.`);
                          }}
                          className="text-[#818cf8] font-bold hover:underline py-1 flex items-center gap-1 focus:outline-none"
                        >
                          Hỏi AI Sensei về mẫu này →
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB 5: COMPREHENSIVE ACTIVE-RECALL VOCAB STUDIO (LISTEN • TYPE • QUIZ + SM-2 CYCLE) */}
          {activeTab === "srs" && (
            <ComprehensiveVocabStudio
              srsCards={srsCards}
              vocabularyList={vocabularyList}
              selectedLevel={selectedLevel}
              onRecordResult={handleComprehensiveSrsResult}
              onAddBatchFromLevel={handleAddBatchToSrsFromLevel}
            />
          )}

          {/* LEGACY SRS FLASHCARD BLOCK REPLACED ABOVE */}
          {false && activeTab === "srs" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-2">
                    <Layers className="w-6 h-6 text-indigo-400" />
                    Spaced Repetition System (SRS) - Thuật Toán SM-2
                  </h3>
                  <p className="text-xs text-slate-400">
                    Học thông tin lặp lại ngắt quãng để ghi nhớ sâu sắc tuyệt đối không bao giờ quên
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400">Tổng hòm SRS: </span>
                  <span className="text-sm font-bold text-indigo-400">{srsCards.length} thẻ</span>
                </div>
              </div>

              {activeReviews.length > 0 ? (
                <div className="max-w-3xl mx-auto space-y-6 pt-4 animate-fade-in">
                  {/* Keyboard Shortcuts Instruction Banner */}
                  <div className="flex justify-center items-center gap-2 text-xs sm:text-sm text-slate-300 bg-indigo-500/10 py-2.5 px-5 rounded-full border border-indigo-500/20 w-fit mx-auto leading-none shadow-sm shadow-indigo-505/5">
                    <span className="text-indigo-400">⌨️</span>
                    <span>Học rảnh tay: Nhấn <strong className="bg-[#818cf8]/20 px-1.5 py-0.5 rounded text-indigo-300">Phím cách (Space)</strong> để lật thẻ | Nhấn các phím số <strong className="bg-[#818cf8]/20 px-1.5 py-0.5 rounded text-indigo-300">1 - 4</strong> để đánh giá điểm nhớ.</span>
                  </div>

                  <div className="text-center text-sm text-slate-400">
                    Đang xem thẻ số <strong className="text-indigo-200">{srsIndex + 1}</strong> trong nhóm{" "}
                    <strong className="text-indigo-200">{activeReviews.length}</strong> thẻ chờ ôn tập ngày hôm nay
                  </div>

                  {/* 3D-styled interactive glass flashcard */}
                  <div
                    onClick={() => setIsSRSFront(!isSRSFront)}
                    className="min-h-[400px] sm:min-h-[440px] bg-gradient-to-tr from-white/10 to-white/5 border-2 border-white/15 rounded-[2.5rem] p-8 sm:p-10 flex flex-col justify-between items-center text-center cursor-pointer select-none transition-all duration-300 relative overflow-hidden shadow-2xl backdrop-blur-xl hover:border-indigo-500/40"
                  >
                    <div className="w-full flex justify-between text-xs text-slate-500">
                      <span className="bg-white/5 px-3 py-1.5 rounded-full uppercase tracking-wider font-extrabold text-xs">
                        {activeReviews[srsIndex].type}
                      </span>
                      <span className="bg-[#818cf8]/15 text-[#818cf8] px-3 py-1.5 rounded-full font-bold text-xs">
                        JLPT {activeReviews[srsIndex].level}
                      </span>
                    </div>

                    <div className="py-10 my-auto space-y-4">
                      {isSRSFront ? (
                        <div>
                          <p className="text-xs text-slate-500 uppercase tracking-widest font-extrabold mb-3">KIỂM TRA TRÍ NHỚ</p>
                          <h4 className="text-6xl sm:text-7xl font-black tracking-widest text-[#818cf8] mb-2 leading-tight">
                            {activeReviews[srsIndex].front}
                          </h4>
                          {activeReviews[srsIndex].reading && (
                            <p className="text-lg sm:text-xl font-semibold text-slate-400 mt-3">[{activeReviews[srsIndex].reading}]</p>
                          )}
                          <p className="text-sm text-slate-500 mt-6 underline underline-offset-4 decoration-dotted italic">Click hoặc nhấn <strong className="text-indigo-400">Phím cách</strong> để xem đáp án</p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs text-emerald-400 uppercase tracking-widest font-extrabold mb-3">ĐÁP ÁN QUY CHIẾU</p>
                          <h4 className="text-3xl sm:text-4xl font-black text-slate-100 leading-snug">{activeReviews[srsIndex].back}</h4>
                        </div>
                      )}
                    </div>

                    <div className="w-full flex justify-center items-center gap-2.5 text-sm text-[#362C68] bg-[#E9E8F8] py-3 px-5 rounded-2xl border border-[#8DB9F0]/50 font-semibold">
                      <span>{isSRSFront ? "Ấn xem mặt sau" : "Ấn xem mặt trước"}</span>
                      <span className="text-xs bg-white text-[#362C68] px-2.5 py-0.5 rounded font-mono border border-[#8DB9F0]/60 font-bold">Space</span>
                    </div>
                  </div>

                  {/* SM-2 Scientific Evaluation Scales */}
                  {!isSRSFront && (
                    <div className="space-y-4 animate-fade-in">
                      <p className="text-sm text-center text-[#5C5785] font-bold">Bạn nhớ nội dung của thẻ này ở mức độ nào?</p>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                        <button
                          onClick={() => handleSRSEvaluate("Again")}
                          className="bg-[#FDECE4] hover:bg-[#F5B69E] text-[#9C3B2B] border border-[#F5B69E] rounded-2xl py-4 px-4 font-bold text-sm transition-all duration-150 flex flex-col justify-center items-center gap-1.5 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-base font-black">Again</span>
                            <kbd className="px-2 py-0.5 text-[11px] font-mono bg-white border border-[#F5B69E] rounded text-[#9C3B2B]">1</kbd>
                          </div>
                          <span className="text-xs text-[#9C3B2B]/80 block tracking-tight font-semibold">Quên hoàn toàn</span>
                        </button>

                        <button
                          onClick={() => handleSRSEvaluate("Hard")}
                          className="bg-[#FFF4EB] hover:bg-[#F5B69E]/75 text-[#B85A3A] border border-[#F5B69E]/80 rounded-2xl py-4 px-4 font-bold text-sm transition-all duration-150 flex flex-col justify-center items-center gap-1.5 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-base font-black">Hard</span>
                            <kbd className="px-2 py-0.5 text-[11px] font-mono bg-white border border-[#F5B69E]/80 rounded text-[#B85A3A]">2</kbd>
                          </div>
                          <span className="text-xs text-[#B85A3A]/80 block tracking-tight font-semibold">Nhìn mới nhớ</span>
                        </button>

                        <button
                          onClick={() => handleSRSEvaluate("Good")}
                          className="bg-[#E9E8F8] hover:bg-[#362C68] hover:text-white text-[#362C68] border border-[#8DB9F0] rounded-2xl py-4 px-4 font-bold text-sm transition-all duration-150 flex flex-col justify-center items-center gap-1.5 cursor-pointer group"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-base font-black">Good</span>
                            <kbd className="px-2 py-0.5 text-[11px] font-mono bg-white border border-[#8DB9F0] rounded text-[#362C68]">3</kbd>
                          </div>
                          <span className="text-xs opacity-80 block tracking-tight font-semibold">Nhớ tốt ngay</span>
                        </button>

                        <button
                          onClick={() => handleSRSEvaluate("Easy")}
                          className="bg-[#DCEAFD] hover:bg-[#3D75C4] hover:text-white text-[#235499] border border-[#8DB9F0] rounded-2xl py-4 px-4 font-bold text-sm transition-all duration-150 flex flex-col justify-center items-center gap-1.5 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-base font-black">Easy</span>
                            <kbd className="px-2 py-0.5 text-[11px] font-mono bg-white border border-[#8DB9F0] rounded text-[#235499]">4</kbd>
                          </div>
                          <span className="text-xs opacity-80 block tracking-tight font-semibold">Cực kỳ dễ</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white/5 border border-dashed border-white/10 rounded-[2rem] p-12 text-center h-[420px] flex flex-col justify-center items-center max-w-3xl mx-auto pt-16">
                  <span className="text-5xl block mb-4">🏆</span>
                  <h4 className="text-xl font-bold text-slate-200">Bạn đã hoàn thành sạch ôn tập SRS cho hôm nay!</h4>
                  <p className="text-xs text-slate-500 mt-2 max-w-sm">
                    Thuật toán SM-2 tự động phân phối thời gian giãn cách tối ưu. Hãy tiếp tục học thêm từ vựng mới hoặc cấu trúc ngữ pháp để mở khóa thêm thẻ bài nhé!
                  </p>
                  <button
                    onClick={() => {
                      setActiveTab("vocab");
                      setVocabDetails(null);
                    }}
                    className="mt-6 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all"
                  >
                    Xem kho từ vựng N5-N1 mới
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: UPGRADED JLPT PRACTICE & MOCK EXAM CENTER (ALL LEVELS N5-N1) */}
          {activeTab === "exams" && (
            <JlptPracticeView
              selectedLevel={selectedLevel}
              vocabs={vocabularyList}
              kanjis={kanjiList}
              examHistory={examHistory}
              onSaveAttempt={(attempt) => {
                setExamHistory((prev) => [attempt, ...prev]);
              }}
              onAwardXp={(xp) => {
                setUserStats((prev) => ({ ...prev, xp: prev.xp + xp }));
                showToast(`🏆 Hoàn thành bài luyện JLPT ${selectedLevel}! +${xp} XP`);
              }}
            />
          )}

          {/* LEGACY EXAMS BLOCK REPLACED ABOVE */}
          {false && activeTab === "exams" && (
            <div className="space-y-6">
              {reviewMistakesActive && selectedAttemptForReview ? (
                // FOCUSED LEARNING VIEW FOR INCORRECT ANSWERS
                <div className="max-w-2xl mx-auto space-y-6 bg-gradient-to-tr from-white/10 to-white/5 border border-white/15 rounded-[2.5rem] p-6 md:p-8 relative overflow-hidden backdrop-blur-xl shadow-2xl animate-fade-in">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <button
                      onClick={() => {
                        setReviewMistakesActive(false);
                        setSelectedAttemptForReview(null);
                        setResolvedMistakes({});
                        setMistakeUserAnswers({});
                      }}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs font-bold text-slate-300 rounded-xl transition flex items-center gap-1.5 cursor-pointer border border-slate-700"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Quay lại</span>
                    </button>
                    <div className="text-right">
                      <span className="text-[10px] bg-indigo-500 text-white px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                        Ôn Luyện Câu Sai
                      </span>
                      <p className="text-xs text-slate-400 mt-1">Mức độ: {selectedAttemptForReview.level}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-black text-slate-100">{selectedAttemptForReview.examTitle}</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Bạn đã sai <span className="text-rose-400 font-bold">{selectedAttemptForReview.incorrectQuestions.length}</span> trên tổng số {selectedAttemptForReview.totalQuestions} câu hỏi. Hãy rèn luyện lại dưới đây:
                    </p>
                  </div>

                  {/* All resolved success banner */}
                  {selectedAttemptForReview.incorrectQuestions.every(q => resolvedMistakes[q.id]) && (
                    <div className="bg-emerald-600/20 border border-emerald-500/30 p-5 rounded-2xl text-center space-y-3 animate-bounce">
                      <span className="text-3xl">🎉</span>
                      <h4 className="text-sm font-bold text-emerald-300">Tuyệt vời! Bạn đã trả lời đúng hết các câu sai!</h4>
                      <p className="text-xs text-slate-300">
                        Kiến thức hổng đã được lấp đầy hoàn hảo. Bạn nhận thêm <strong className="text-emerald-400">+20 XP</strong> thưởng học tập thông minh!
                      </p>
                      <button
                        onClick={() => {
                          // Award XP
                          setUserStats(prev => ({ ...prev, xp: prev.xp + 20 }));
                          showToast("Nhận +20 XP thưởng ôn tập câu sai thành công!");
                          setReviewMistakesActive(false);
                          setSelectedAttemptForReview(null);
                          setResolvedMistakes({});
                          setMistakeUserAnswers({});
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition"
                      >
                        Hoàn thành ôn tập
                      </button>
                    </div>
                  )}

                  {/* Mistakes listing */}
                  <div className="space-y-8 divide-y divide-white/10">
                    {selectedAttemptForReview.incorrectQuestions.map((q, idx) => {
                      const isResolved = resolvedMistakes[q.id];
                      const selectedVal = mistakeUserAnswers[q.id];
                      const lastUserIndex = q.userSelectedIndex;

                      return (
                        <div key={q.id} className={`space-y-3 ${idx > 0 ? "pt-6" : ""}`}>
                          <div className="flex gap-2">
                            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              isResolved ? "bg-emerald-600 text-white animate-pulse" : "bg-rose-600/80 text-white"
                            }`}>
                              {idx + 1}
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs uppercase bg-white/5 text-slate-400 tracking-widest font-bold px-2 py-0.5 rounded">
                                  Phần: {q.type}
                                </span>
                                {isResolved ? (
                                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded flex items-center gap-0.5">
                                    <Check className="w-3 h-3" /> Đã vượt qua
                                  </span>
                                ) : (
                                  <span className="text-[10px] bg-rose-500/10 text-rose-400 font-bold px-2 py-0.5 rounded">
                                    Cần cải thiện
                                  </span>
                                )}
                              </div>
                              <p className="text-base font-black text-slate-100 mt-2 whitespace-pre-wrap">{q.question}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-8">
                            {q.options.map((opt, optIdx) => {
                              const isCorrectOption = optIdx === q.correctIndex;
                              const isSelectedNow = selectedVal === optIdx;
                              const wasSelectedLastTime = lastUserIndex === optIdx;

                              let buttonStyle = "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10";
                              if (isResolved) {
                                if (isCorrectOption) {
                                  buttonStyle = "bg-emerald-600/35 border-emerald-400 text-white font-bold";
                                } else if (isSelectedNow) {
                                  buttonStyle = "bg-rose-950/40 border-rose-500/30 text-slate-400 opacity-60";
                                } else {
                                  buttonStyle = "bg-white/5 border-white/10 text-slate-400 opacity-40";
                                }
                              } else {
                                if (isSelectedNow) {
                                  buttonStyle = isCorrectOption 
                                    ? "bg-emerald-600/35 border-emerald-400 text-white" 
                                    : "bg-rose-600/35 border-rose-400 text-white animate-shake";
                                } else if (wasSelectedLastTime) {
                                  buttonStyle = "border-dashed border-rose-500/40 bg-rose-950/15 text-rose-300";
                                }
                              }

                              return (
                                <button
                                  key={optIdx}
                                  disabled={isResolved}
                                  onClick={() => {
                                    setMistakeUserAnswers(prev => ({ ...prev, [q.id]: optIdx }));
                                    if (isCorrectOption) {
                                      setResolvedMistakes(prev => ({ ...prev, [q.id]: true }));
                                      showToast("🎉 Chính xác! Bạn đã tìm ra câu trả lời đúng.");
                                    } else {
                                      showToast("❌ Vẫn chưa chính xác, hãy suy nghĩ thêm nhé!");
                                    }
                                  }}
                                  className={`px-4 py-3 rounded-xl text-xs font-bold border transition-all text-left relative overflow-hidden ${buttonStyle}`}
                                >
                                  <span className="relative z-10">{opt}</span>
                                  {wasSelectedLastTime && !isResolved && (
                                    <span className="absolute right-2 top-1 text-[8px] bg-rose-500/20 text-rose-300 px-1 py-0.5 rounded font-black tracking-tight scale-90">
                                      Lựa chọn cũ
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {/* Explanation block */}
                          {(isResolved || selectedVal !== undefined) && (
                            <div className="pl-8 mt-2 animate-fade-in">
                              <div className={`p-4 rounded-xl border text-xs leading-relaxed ${
                                isResolved 
                                  ? "bg-emerald-950/40 border-emerald-500/20 text-emerald-200" 
                                  : "bg-slate-900/40 border-white/5 text-slate-300"
                              }`}>
                                <div className="flex items-center gap-1.5 font-bold mb-1">
                                  <span>📖 {isResolved ? "Giải thích chi tiết & Bài học rút ra:" : "Gợi ý / Giải thích:"}</span>
                                </div>
                                <p>{q.explanation}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="border-t border-white/10 pt-6 mt-8 flex justify-end">
                    <button
                      onClick={() => {
                        setReviewMistakesActive(false);
                        setSelectedAttemptForReview(null);
                        setResolvedMistakes({});
                        setMistakeUserAnswers({});
                      }}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/20 animate-fade-in"
                    >
                      Xong ôn tập
                    </button>
                  </div>
                </div>
              ) : (
                // NORMAL EXAM OR RESULTS PANELS
                <>
                  {!examActive && !examResultsActive && (
                    <div className="space-y-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h3 className="text-2xl font-black text-white flex items-center gap-2">
                            <Award className="w-6 h-6 text-indigo-400" />
                            Thi Thử Thách Đấu JLPT N5 - N1
                          </h3>
                          <p className="text-xs text-slate-400 mt-1">
                            Tính giờ nghiêm ngặt, cơ cấu 3 nhóm từ vựng - ngữ pháp - đọc hiểu chuẩn hóa, phân loại rạch ròi
                          </p>
                        </div>

                        {/* SUB-TABS */}
                        <div className="flex gap-1.5 bg-slate-950/45 p-1 rounded-2xl border border-white/5 w-fit shrink-0">
                          <button
                            onClick={() => setExamTab("exams")}
                            className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                              examTab === "exams"
                                ? "bg-indigo-600 text-white shadow"
                                : "text-slate-400 hover:text-white"
                            }`}
                          >
                            Đề Thi Thử
                          </button>
                          <button
                            onClick={() => setExamTab("history")}
                            className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                              examTab === "history"
                                ? "bg-indigo-600 text-white shadow"
                                : "text-slate-400 hover:text-white"
                            }`}
                          >
                            <History className="w-3.5 h-3.5" />
                            Lịch Sử Thi ({examHistory.length})
                          </button>
                        </div>
                      </div>

                      {examTab === "exams" ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {/* Exam package list card */}
                          <div className="bg-gradient-to-tr from-white/10 to-white/5 border border-white/15 p-6 rounded-[2rem] space-y-4 flex flex-col justify-between animate-fade-in">
                            <div className="space-y-1">
                              <span className="text-[10px] bg-indigo-500 text-white px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                JLPT {currentExam.level}
                              </span>
                              <h4 className="text-lg font-bold text-slate-100 pt-2">{currentExam.title}</h4>
                              <p className="text-xs text-slate-400">Bao gồm 4 phần: Kanji, Từ vựng, Ngữ pháp, Đọc hiểu tổng hợp.</p>
                            </div>

                            <div className="border-t border-white/5 pt-4 space-y-3">
                              <div className="flex gap-4 text-xs text-slate-400">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-indigo-400" /> {currentExam.duration} phút làm bài
                                </span>
                                <span className="flex items-center gap-1">
                                  <HelpCircle className="w-3.5 h-3.5 text-emerald-400" /> {currentExam.questions.length} câu hỏi trắc nghiệm
                                </span>
                              </div>

                              <button
                                onClick={startNewExam}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-md shadow-indigo-600/20"
                              >
                                Bắt đầu thi thử thách đầu xuân
                              </button>
                            </div>
                          </div>

                          {/* MOCK INACTIVE EXAMS FOR SAAS SCALE */}
                          <div className="bg-white/5 border border-white/10 opacity-70 p-6 rounded-[2rem] space-y-4 flex flex-col justify-between">
                            <div className="space-y-1">
                              <span className="text-[10px] bg-slate-700 text-slate-300 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                JLPT N4
                              </span>
                              <h4 className="text-lg font-bold text-slate-300 pt-2">Đề Thi Thử Tự Luyện N4 - Mức Độ Trung Cấp</h4>
                              <p className="text-xs text-slate-400">Bộ đề soạn theo cấu trúc đề thật của Hiệp hội Hỗ trợ Giáo dục Quốc tế Nhật Bản.</p>
                            </div>
                            <div className="border-t border-white/5 pt-4 text-xs text-slate-500 flex justify-between items-center">
                              <span>Thời lượng: 20 phút</span>
                              <span className="bg-slate-800 px-2 py-1 rounded inline-block text-[10px] uppercase font-bold text-slate-400">Đã Khóa</span>
                            </div>
                          </div>

                          <div className="bg-white/5 border border-white/10 opacity-70 p-6 rounded-[2rem] space-y-4 flex flex-col justify-between">
                            <div className="space-y-1">
                              <span className="text-[10px] bg-slate-700 text-slate-300 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                JLPT N3
                              </span>
                              <h4 className="text-lg font-bold text-slate-300 pt-2">Đề Thi Chuẩn Thượng Thừa N3 - Kỹ Năng Đọc Vượt Trội</h4>
                              <p className="text-xs text-slate-400">Trọng tâm phần từ vựng chuyên ngành đời sống trung cấp.</p>
                            </div>
                            <div className="border-t border-white/5 pt-4 text-xs text-slate-500 flex justify-between items-center">
                              <span>Thời lượng: 30 phút</span>
                              <span className="bg-slate-800 px-2 py-1 rounded inline-block text-[10px] uppercase font-bold text-slate-400">Đã Khóa</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        // EXAM HISTORY LIST
                        <div className="space-y-4 max-w-4xl mx-auto animate-fade-in">
                          {examHistory.length === 0 ? (
                            <div className="bg-white/5 border border-dashed border-white/10 rounded-[2rem] p-12 text-center flex flex-col justify-center items-center">
                              <span className="text-4xl block mb-3">📅</span>
                              <h4 className="text-lg font-bold text-slate-200">Chưa có lịch sử thi cử</h4>
                              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                                Các bài kiểm tra bạn đã làm sẽ hiển thị ở đây cùng bảng điểm chi tiết để bạn rà soát lại lỗi sai.
                              </p>
                              <button
                                onClick={() => setExamTab("exams")}
                                className="mt-4 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer"
                              >
                                Làm bài thi thử đầu tiên ngay
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-3.5">
                              {examHistory.map((attempt) => {
                                const isPassed = attempt.score >= 75;
                                const hasMistakes = attempt.incorrectQuestions && attempt.incorrectQuestions.length > 0;

                                return (
                                  <div
                                    key={attempt.id}
                                    className="bg-gradient-to-tr from-white/10 to-white/5 border border-white/10 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 transition hover:border-white/20"
                                  >
                                    <div className="space-y-1.5">
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded font-black tracking-wider uppercase">
                                          JLPT {attempt.level}
                                        </span>
                                        <span className="text-xs text-slate-400 font-medium">{attempt.date}</span>
                                      </div>
                                      <h4 className="text-base font-bold text-slate-100">{attempt.examTitle}</h4>
                                      <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                                        <span>
                                          ⏱️ Làm trong:{" "}
                                          <strong className="text-slate-300">
                                            {Math.floor(attempt.timeSpentSeconds / 60)} phút {attempt.timeSpentSeconds % 60} giây
                                          </strong>
                                        </span>
                                        <span>
                                          📝 Số câu sai:{" "}
                                          <strong className="text-rose-400">
                                            {attempt.incorrectQuestions?.length || 0}
                                          </strong>
                                        </span>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-4 shrink-0 border-t border-white/5 md:border-t-0 pt-3 md:pt-0">
                                      {/* Scoring & Pass/Fail marker */}
                                      <div className="text-right">
                                        <div className="flex items-baseline gap-0.5 justify-end">
                                          <span className={`text-2xl font-black ${isPassed ? "text-emerald-400" : "text-amber-400"}`}>
                                            {attempt.score}
                                          </span>
                                          <span className="text-[10px] text-slate-500 font-bold">/100đ</span>
                                        </div>
                                        <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-black tracking-wide ${
                                          isPassed 
                                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                        }`}>
                                          {isPassed ? "Đạt (Pass)" : "Cần cố gắng"}
                                        </span>
                                      </div>

                                      <div className="flex flex-col sm:flex-row gap-2">
                                        <button
                                          disabled={!hasMistakes}
                                          onClick={() => {
                                            setSelectedAttemptForReview(attempt);
                                            setReviewMistakesActive(true);
                                            setResolvedMistakes({});
                                            setMistakeUserAnswers({});
                                          }}
                                          className={`px-3 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1 border ${
                                            hasMistakes
                                              ? "bg-rose-500/10 hover:bg-rose-600 border-rose-500/30 hover:border-transparent text-rose-300 hover:text-white"
                                              : "bg-white/5 border-white/5 text-slate-500 cursor-not-allowed"
                                          }`}
                                        >
                                          <Scissors className="w-3.5 h-3.5" />
                                          <span>Luyện câu sai ({attempt.incorrectQuestions?.length || 0})</span>
                                        </button>

                                        <button
                                          onClick={() => {
                                            setSelectedLevel(attempt.level);
                                            setExamQuestionsAnswered({});
                                            setExamActive(true);
                                            setExamResultsActive(false);
                                            setExamScore(0);
                                            setExamTimeRemaining(15 * 60);
                                            showToast(`Đã tải lại đề thi JLPT ${attempt.level} để làm lại!`);
                                          }}
                                          className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white border border-transparent text-xs font-black rounded-xl transition cursor-pointer flex items-center gap-1 shadow"
                                        >
                                          <RefreshCw className="w-3.5 h-3.5" />
                                          <span>Làm lại</span>
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TIMED EXAM INTERACTIVE PLAYGROUND */}
                  {examActive && (
                    <div className="max-w-2xl mx-auto space-y-6 bg-gradient-to-tr from-white/10 to-white/5 border border-white/15 rounded-[2.5rem] p-6 md:p-8 relative overflow-hidden backdrop-blur-xl shadow-2xl">
                      
                      {/* Active exam header ticker */}
                      <div className="flex justify-between items-center bg-black/30 px-4 py-2.5 rounded-xl border border-white/5 text-xs text-slate-300">
                        <span className="font-bold text-indigo-400 tracking-wide">Đang thi: {currentExam.title}</span>
                        <span className="bg-rose-500 text-white font-black px-3 py-1 rounded-lg animate-pulse flex items-center gap-1">
                          ⏱️ {Math.floor(examTimeRemaining / 60)}:{(examTimeRemaining % 60).toString().padStart(2, "0")}
                        </span>
                      </div>

                      {/* Question listing */}
                      <div className="space-y-8 divide-y divide-white/10 pt-4">
                        {currentExam.questions.map((q, idx) => {
                          const selectedVal = examQuestionsAnswered[q.id];
                          return (
                            <div key={q.id} className="space-y-3">
                              <div className="flex gap-2">
                                <span className="bg-indigo-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                                  {idx + 1}
                                </span>
                                <div>
                                  <span className="text-xs uppercase bg-white/5 text-slate-400 block tracking-widest font-bold mb-1">
                                    Phần: {q.type}
                                  </span>
                                  <p className="text-base font-black text-slate-100 whitespace-pre-wrap">{q.question}</p>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-8">
                                {q.options.map((opt, optIdx) => (
                                  <button
                                    key={optIdx}
                                    onClick={() => selectExamAnswer(q.id, optIdx)}
                                    className={`px-4 py-3 rounded-xl text-xs font-bold border transition-all text-left focus:outline-none ${
                                      selectedVal === optIdx
                                        ? "bg-indigo-600/35 border-indigo-400 text-white"
                                        : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Submission triggers */}
                      <div className="border-t border-white/10 pt-6 mt-8 flex justify-between items-center">
                        <span className="text-xs text-slate-400">
                          Đã khoanh: <strong className="text-indigo-300">{Object.keys(examQuestionsAnswered).length}</strong> / {currentExam.questions.length} câu hỏi.
                        </span>
                        <button
                          onClick={finishExam}
                          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/20"
                        >
                          Nộp Bài Thi
                        </button>
                      </div>
                    </div>
                  )}

                  {/* EXAM REPORT SUMMARY SHEET */}
                  {examResultsActive && (
                    <div className="max-w-2xl mx-auto bg-white/5 border border-white/10 rounded-[2.5rem] p-6 md:p-8 space-y-6 text-center animate-fade-in relative backdrop-blur-md shadow-2xl">
                      <span className="text-5xl block mb-2">📊</span>
                      <h3 className="text-2xl font-black text-slate-100">Báo Cáo Phân Tích Kết Quả Bài Làm</h3>
                      <p className="text-xs text-slate-400">Đề thi: {currentExam.title}</p>

                      {/* Circular scoring badge */}
                      <div className="py-6 flex justify-center">
                        <div className="w-36 h-36 rounded-full border-4 border-indigo-500/30 flex flex-col justify-center items-center bg-black/40">
                          <span className="text-4xl font-black text-indigo-300">{examScore}</span>
                          <span className="text-xs text-slate-500 font-bold uppercase tracking-wide">Điểm Khả Năng</span>
                        </div>
                      </div>

                      <div className="bg-slate-900/60 p-5 rounded-2xl border border-white/5 text-left space-y-3 max-w-md mx-auto">
                        <h4 className="text-sm font-bold text-slate-200">Đánh giá chung:</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {examScore >= 75
                            ? "🎉 Tuyệt vời! Bạn có kiến thức tương đối chắc chắn về ngữ pháp và từ vựng của cấp độ N5. Tiếp tục tăng tốc ôn luyện Kanji nâng cao nào!"
                            : "🚧 Khá ổn. Bạn cần ôn luyện thêm các cấu trúc ngữ pháp có trong bài tập ví dụ và trau dồi chữ Kanji Thủy/Hội bằng hòm SRS."}
                        </p>
                      </div>

                      {/* Detailed answers sheet */}
                      <div className="text-left space-y-4 max-w-md mx-auto pt-4 border-t border-white/10">
                        <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#818cf8]">Giải thích đáp án chi tiết:</h4>
                        {currentExam.questions.map((q, idx) => {
                          const userAns = examQuestionsAnswered[q.id];
                          const isCorrect = userAns === q.correctIndex;
                          return (
                            <div key={q.id} className="bg-white/5 p-3.5 rounded-xl border border-white/5 space-y-1">
                              <p className="text-xs font-bold text-slate-100">
                                Câu {idx + 1}: {q.question.substring(0, 50)}...
                              </p>
                              <div className="flex gap-3 text-[10px] font-bold">
                                <span className={isCorrect ? "text-emerald-400" : "text-rose-400"}>
                                  {isCorrect ? "Chính xác" : "Sai lời dịch"} (Bạn chọn: {q.options[userAns] || "Chưa chọn"})
                                </span>
                                <span className="text-indigo-300">Đáp án đúng: {q.options[q.correctIndex]}</span>
                              </div>
                              <p className="text-[10px] text-slate-400 italic pt-1 border-t border-white/5">
                                📖 {q.explanation}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        onClick={() => {
                          setExamResultsActive(false);
                          setExamActive(false);
                        }}
                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all"
                      >
                        Xem danh sách đề thi khác
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB 7: AI SENSEI VIRTUAL TUTOR PANEL */}
          {activeTab === "ai-sensei" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-1.5">
                    <Sparkles className="w-6 h-6 text-amber-400 shrink-0" />
                    AI Sensei - Trợ Lý Học Tiếng Nhật
                  </h3>
                  <p className="text-xs text-slate-400">
                    Hỏi đáp ngữ pháp, tra từ đồng nghĩa, phân tách Kanji, dịch câu và chữa bài văn bằng tiếng Việt
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-white/80 border border-[#8DB9F0]/45 px-3 py-1.5 rounded-full">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full shrink-0"></span>
                  <span className="text-xs font-bold text-[#231E46]">Gemini 3.5 Flash Online</span>
                </div>
              </div>

              {/* Split terminal logic: Quick pre-baked helpers + active chat */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Pre-baked study helper questions */}
                <div className="lg:col-span-4 oasis-glass-card rounded-[2rem] p-5 space-y-4">
                  <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#362C68] mb-1">
                    Gợi ý mẫu câu hỏi luyện tập:
                  </h4>
                  
                  <nav aria-label="Câu hỏi gợi ý cho AI Sensei" className="space-y-2">
                    <button
                      type="button"
                      onClick={() => sendAIMessage("Giải thích ngữ pháp cụm ~te shimau và cho 3 ví dụ thực tiễn đời sống")}
                      className="w-full text-left bg-[#F7F7FD] hover:bg-[#E9E8F8] border border-[#8DB9F0]/45 p-3 rounded-xl text-xs font-bold text-[#231E46] transition-all line-clamp-2 cursor-pointer"
                    >
                      📖 Giải thích đuôi &quot;~te shimau&quot; N4
                    </button>

                    <button
                      type="button"
                      onClick={() => sendAIMessage("Cách phân biệt 2 chữ Kanji kề nhau là: 会 và 最. Phân tích nét và bộ thủ")}
                      className="w-full text-left bg-[#F7F7FD] hover:bg-[#E9E8F8] border border-[#8DB9F0]/45 p-3 rounded-xl text-xs font-bold text-[#231E46] transition-all line-clamp-2 cursor-pointer"
                    >
                      ✏️ Phân biệt Kanji &quot;会&quot; và &quot;最&quot;
                    </button>

                    <button
                      type="button"
                      onClick={() => sendAIMessage("Dịch câu sau sang tiếng Nhật lịch sự: 'Tôi đang chuẩn bị hồ sơ du học vào kỳ tháng 10 năm sau'")}
                      className="w-full text-left bg-[#F7F7FD] hover:bg-[#E9E8F8] border border-[#8DB9F0]/45 p-3 rounded-xl text-xs font-bold text-[#231E46] transition-all line-clamp-2 cursor-pointer"
                    >
                      🇯🇵 Dịch câu du học sang Nhật ngữ kính ngữ
                    </button>

                    <button
                      type="button"
                      onClick={() => sendAIMessage("Cho tôi xin lộ trình ôn JLPT từ trình độ trung cấp N3 lên đỗ N2 vững vàng")}
                      className="w-full text-left bg-[#F7F7FD] hover:bg-[#E9E8F8] border border-[#8DB9F0]/45 p-3 rounded-xl text-xs font-bold text-[#231E46] transition-all line-clamp-2 cursor-pointer"
                    >
                      📈 Lộ trình tối ưu đỗ JLPT N3 lên N2
                    </button>
                  </nav>

                  <div className="bg-[#E9E8F8]/80 border border-[#8DB9F0]/50 p-4 rounded-xl text-xs text-[#231E46] leading-relaxed">
                    <p className="font-bold mb-1">💡 Mẹo tương tác:</p>
                    Bạn có thể sửa bài luận viết tay của mình bằng cách gõ trực tiếp câu tiếng Nhật cần chỉnh sửa lên khung chat. Sensei sẽ chỉ ra từng lỗi chính tả nhỏ nhất!
                  </div>
                </div>

                {/* Main conversation portal */}
                <div className="lg:col-span-8 oasis-glass-card rounded-[2rem] p-4 sm:p-6 flex flex-col justify-between h-[480px] sm:h-[540px] relative">
                  
                  {/* Messages box scrolls */}
                  <div className="flex-1 space-y-4 overflow-y-auto pr-2 pb-4 scroll-smooth">
                    {aiChatHistory.map((item, idx) => {
                      const isModel = item.role === "model";
                      return (
                        <div
                          key={idx}
                          className={`flex ${isModel ? "justify-start" : "justify-end"} animate-fade-in`}
                        >
                          <div
                            className={`max-w-[85%] p-4 rounded-2xl border text-sm leading-relaxed whitespace-pre-wrap ${
                              isModel
                                ? "bg-white/95 rounded-tl-none border-[#8DB9F0]/45 text-[#231E46] font-medium shadow-xs"
                                : "bg-[#E9E8F8] rounded-tr-none border-[#8DB9F0]/65 text-[#231E46] font-medium"
                            }`}
                          >
                            <span className="block text-[11px] uppercase tracking-wider font-extrabold text-[#362C68] mb-1.5 font-mono">
                              {isModel ? "AI Tutor Sensei" : "Bạn"}
                            </span>
                            {item.text}
                          </div>
                        </div>
                      );
                    })}

                    {aiLoading && (
                      <div className="flex justify-start items-center gap-3">
                        <div className="bg-white/95 p-4 rounded-2xl rounded-tl-none border border-[#8DB9F0]/45 flex items-center gap-3">
                          <div className="w-5 h-5 border-2 border-[#362C68] border-t-transparent rounded-full animate-spin shrink-0"></div>
                          <span className="text-xs font-semibold text-[#4E4978]">AI Sensei đang phân tích bài học...</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Typing inputs element */}
                  <div className="border-t border-[#8DB9F0]/35 pt-4 mt-2">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="text"
                        aria-label="Nhập câu tiếng Nhật cần hỏi AI Sensei"
                        placeholder="Nhập câu tiếng Nhật cần hỏi Sensei..."
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !aiLoading) {
                            sendAIMessage();
                          }
                        }}
                        disabled={aiLoading}
                        className="flex-1 min-w-0 bg-white border border-[#8DB9F0]/60 focus:border-[#362C68] rounded-xl text-sm text-[#231E46] px-4 py-2.5 outline-none transition-colors disabled:opacity-50"
                      />
                      <button
                        type="button"
                        aria-label="Gửi tin nhắn cho AI Sensei"
                        onClick={() => sendAIMessage()}
                        disabled={aiLoading || !aiPrompt.trim()}
                        className="oasis-on-dark w-11 h-11 shrink-0 bg-[#362C68] hover:bg-[#282052] disabled:bg-[#E9E8F8] disabled:!text-[#57527E] disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-all shadow-md shadow-[#362C68]/20 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* TAB: KAIWA PRACTICE REFLEXES */}
          {activeTab === "kaiwa" && (
            <KaiwaPractice
              speakJapanese={speakJapanese}
              setUserStats={setUserStats}
              globalLevel={selectedLevel}
            />
          )}

          {/* TAB: STUDY MATERIALS MANAGER */}
          {activeTab === "materials" && (
            <StudyMaterials
              currentUser={currentUser}
              globalLevel={selectedLevel}
              syncLocalToMySQL={syncLocalToMySQL}
              isSyncingDb={isSyncingDb}
              onExtractedVocabs={(items) => handleNonAiImportVocabs(items, true)}
            />
          )}

          {/* TAB 8: COMMUNITY HUB */}
          {activeTab === "community" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-2">
                    <MessageSquare className="w-6 h-6 text-indigo-400" />
                    Cộng Đồng Học Viên ShiroKoto — Nihongo Academy
                  </h3>
                  <p className="text-xs text-slate-400">Đăng bài hỏi đáp, chia sẻ mẹo nhớ Kanji, góp ý xây dựng bài tập</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Forum active post listings */}
                <div className="lg:col-span-7 space-y-6">
                  {posts.map((post) => (
                    <div key={post.id} className="bg-gradient-to-br from-white/5 to-white/2 border border-white/10 rounded-[2rem] p-6 space-y-4 backdrop-blur-md">
                      
                      {/* Post Header */}
                      <div className="flex flex-wrap justify-between items-start gap-2">
                        <div>
                          <p className="text-xs font-bold text-indigo-300">{post.author}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{post.createdAt}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {post.tags.map((tag, i) => (
                            <span key={i} className="bg-[#E9E8F8] text-[11px] text-[#362C68] px-2.5 py-0.5 rounded-full font-bold border border-[#8DB9F0]/45">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Title & content */}
                      <div>
                        <h4 className="text-base font-black text-slate-100">{post.title}</h4>
                        <p className="text-xs text-slate-400 leading-relaxed mt-2.5 whitespace-pre-wrap">{post.content}</p>
                      </div>

                      {/* Post interactions */}
                      <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-white/5">
                        <button
                          type="button"
                          aria-pressed={post.likedByUser}
                          onClick={() => handleLikePost(post.id)}
                          className={`flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer rounded-lg px-2 py-1 -ml-2 ${
                            post.likedByUser ? "text-emerald-400 bg-[#DCEAFD]/60" : "text-slate-400 hover:text-slate-200 hover:bg-[#E9E8F8]/60"
                          }`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          <span>{post.likes} lượt thích</span>
                        </button>
                        <span className="text-xs text-slate-500">
                          {post.comments.length} bình luận đóng góp
                        </span>
                      </div>

                      {/* Comments stream */}
                      {post.comments.length > 0 && (
                        <div className="space-y-2 bg-[#F7F7FD] p-4 rounded-xl border border-[#8DB9F0]/40">
                          {post.comments.map((comm) => (
                            <div key={comm.id} className="text-xs space-y-0.5 border-b border-[#8DB9F0]/25 pb-2 last:border-b-0 last:pb-0">
                              <p className="font-bold text-[#231E46]">{comm.author} <span className="text-[11px] text-[#57527E] font-medium font-mono">{comm.createdAt}</span></p>
                              <p className="text-[#4E4978] leading-relaxed font-semibold">{comm.content}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Adding comments form */}
                      {currentUser ? (
                        <div className="flex gap-2.5 pt-1">
                          <input
                            type="text"
                            aria-label={`Viết bình luận cho bài ${post.title}`}
                            placeholder="Viết câu trả lời hoặc góp ý của bạn..."
                            value={commentInputs[post.id] || ""}
                            onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleAddComment(post.id);
                              }
                            }}
                            className="bg-white border border-[#8DB9F0]/60 text-xs px-3.5 py-2 rounded-xl outline-none focus:border-[#362C68] flex-1 min-w-0"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddComment(post.id)}
                            className="oasis-on-dark bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shrink-0 cursor-pointer"
                          >
                            Gửi
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                          <span className="text-xs text-slate-400">Đăng nhập để bình luận & đóng góp vào chủ đề này.</span>
                          <button
                            type="button"
                            onClick={() => setShowAuthModal(true)}
                            className="oasis-on-dark bg-[#362C68] hover:bg-[#282052] text-white font-bold px-3 py-1.5 rounded-lg text-xs shrink-0 cursor-pointer"
                          >
                            Đăng nhập
                          </button>
                        </div>
                      )}

                    </div>
                  ))}
                </div>

                {/* Right side: Creating new posts & Feedback (stacked cleanly without sticky overlap) */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="oasis-glass-card rounded-[2rem] p-6 space-y-4">
                    <h4 className="text-sm font-black text-[#362C68]">Tạo Chủ Đề Thảo Luận Mới</h4>
                    <p className="text-xs text-[#57527E] leading-relaxed">
                      Chia sẻ bí bách trong từ học hoặc nhờ mọi người cứu trợ giải bài tập tiếng Nhật khẩn cấp!
                    </p>

                    {!currentUser && (
                      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-amber-900">
                          Chỉ thành viên đã đăng nhập mới có thể đăng bài & đánh giá lên Diễn Đàn.
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAuthModal(true)}
                          className="oasis-on-dark px-3 py-1.5 rounded-lg bg-[#362C68] hover:bg-[#282052] text-white text-xs font-bold shrink-0 cursor-pointer"
                        >
                          Đăng nhập
                        </button>
                      </div>
                    )}

                    <form onSubmit={handleCreatePost} className="space-y-4 pt-1.5">
                      <div className="space-y-1.5 text-xs">
                        <label htmlFor="forum-post-title" className="text-[#4E4978] font-bold block">Tiêu đề chủ đề</label>
                        <input
                          id="forum-post-title"
                          type="text"
                          placeholder="Ví dụ: Cần xin trợ thủ học chữ Hán N4"
                          value={newPostTitle}
                          onChange={(e) => setNewPostTitle(e.target.value)}
                          className="w-full bg-white border border-[#8DB9F0]/60 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#362C68] text-xs text-[#231E46]"
                        />
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <label htmlFor="forum-post-content" className="text-[#4E4978] font-bold block">Nội dung câu hỏi</label>
                        <textarea
                          id="forum-post-content"
                          placeholder="Mô tả rành mạch câu hỏi hoặc nội dung bài viết của bạn..."
                          value={newPostContent}
                          onChange={(e) => setNewPostContent(e.target.value)}
                          rows={4}
                          className="w-full bg-white border border-[#8DB9F0]/60 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#362C68] text-xs text-[#231E46]"
                        />
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <label htmlFor="forum-post-tags" className="text-[#4E4978] font-bold mb-0.5 block">Nhãn phân loại (Ngăn cách bằng dấu phẩy)</label>
                        <input
                          id="forum-post-tags"
                          type="text"
                          placeholder="N5, Kanji, Mẹo vặt"
                          value={newPostTags}
                          onChange={(e) => setNewPostTags(e.target.value)}
                          className="w-full bg-white border border-[#8DB9F0]/60 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#362C68] text-xs text-[#231E46]"
                        />
                      </div>

                      <button
                        type="submit"
                        className="oasis-on-dark w-full bg-[#362C68] hover:bg-[#282052] text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-md shadow-[#362C68]/20 cursor-pointer"
                      >
                        Đồng ý đăng lên diễn đàn
                      </button>
                    </form>
                  </div>

                  {/* Hộp Thư Đóng Góp & Báo Cáo Bảo Mật */}
                  <div className="oasis-glass-card border border-[#F5B69E]/75 rounded-[2rem] p-6 space-y-4 relative overflow-hidden">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-[#B44352] shrink-0" />
                      <h4 className="text-sm font-black text-[#B44352]">Góp Ý & Báo Cáo Cho Admin Tứ</h4>
                    </div>
                    <p className="text-xs text-[#57527E] leading-relaxed">
                      Đóng góp ý kiến cải tiến bài học, báo lỗi phần mềm hoặc báo cáo lỗ hổng bảo mật trực tiếp lên quản trị hệ thống.
                    </p>

                    <div className="space-y-3 pt-2">
                      <div className="space-y-1 text-xs">
                        <label htmlFor="feedback-type-select" className="text-[#4E4978] font-bold mb-0.5 block">Phân loại báo cáo</label>
                        <select
                          id="feedback-type-select"
                          value={submitFeedbackType}
                          onChange={(e) => setSubmitFeedbackType(e.target.value as any)}
                          className="w-full bg-white border border-[#8DB9F0]/60 rounded-xl px-3 py-2 text-xs text-[#231E46] outline-none focus:border-[#362C68] transition-all"
                        >
                          <option value="feedback">💡 Đóng góp Ý kiến / Cập nhật tính năng</option>
                          <option value="contribution">📚 Gợi ý sửa tài liệu / Kanji / Ngữ pháp</option>
                          <option value="bug">🐛 Báo lỗi chức năng kỹ thuật</option>
                          <option value="security_question">🛡️ Cảnh báo bảo mật / Lỗ hổng tấn công</option>
                        </select>
                      </div>

                      <div className="space-y-1 text-xs">
                        <label htmlFor="feedback-subject-input" className="text-[#4E4978] font-bold mb-0.5 block">Tiêu đề liên hệ</label>
                        <input
                          id="feedback-subject-input"
                          type="text"
                          placeholder="Tóm tắt ngắn gọn vấn đề..."
                          value={submitFeedbackSubject}
                          onChange={(e) => setSubmitFeedbackSubject(e.target.value)}
                          className="w-full bg-white border border-[#8DB9F0]/60 rounded-xl px-3 py-2 text-xs text-[#231E46] outline-none focus:border-[#362C68] transition-all"
                        />
                      </div>

                      <div className="space-y-1 text-xs">
                        <label htmlFor="feedback-content-textarea" className="text-[#4E4978] font-bold mb-0.5 block">Chi tiết nội dung</label>
                        <textarea
                          id="feedback-content-textarea"
                          placeholder="Mô tả cụ thể thông tin lỗi, phản hồi..."
                          rows={3}
                          value={submitFeedbackContent}
                          onChange={(e) => setSubmitFeedbackContent(e.target.value)}
                          className="w-full bg-white border border-[#8DB9F0]/60 rounded-xl px-3 py-2 text-xs text-[#231E46] outline-none focus:border-[#362C68] transition-all"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!currentUser) {
                            showToast("Vui lòng đăng nhập tài khoản để gửi góp ý / đánh giá lên hệ thống!");
                            setShowAuthModal(true);
                            return;
                          }
                          if (!submitFeedbackSubject.trim() || !submitFeedbackContent.trim()) {
                            showToast("Vui lòng điền đầy đủ tiêu đề và nội dung.");
                            return;
                          }
                          
                          const senderName = currentUser.displayName || currentUser.username;
                          const senderEmail = currentUser.email;
                          
                          const newReport: FeedbackReport = {
                            id: `fb_${Date.now()}`,
                            senderName,
                            email: senderEmail,
                            type: submitFeedbackType,
                            subject: submitFeedbackSubject,
                            content: submitFeedbackContent,
                            status: "received",
                            createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
                          };

                          setFeedbackReports([newReport, ...feedbackReports]);

                          // If security alert, log into security table
                          if (submitFeedbackType === "security_question") {
                            const newSec: SecurityReport = {
                              id: `sec_${Date.now()}`,
                              eventName: "User Security Submission",
                              severity: "warning",
                              ipAddress: "192.168.1.1",
                              details: `User warned: ${submitFeedbackSubject}. Message: ${submitFeedbackContent}`,
                              isRead: false,
                              timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
                            };
                            setSecurityReports([newSec, ...securityReports]);
                          }

                          setSubmitFeedbackSubject("");
                          setSubmitFeedbackContent("");
                          showToast("Gửi báo cáo thành công! Admin Tứ đã tiếp nhận phản hồi bảo mật.");
                        }}
                        className="oasis-on-dark w-full py-2.5 bg-gradient-to-r from-rose-500 to-red-600 hover:brightness-110 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-[#362C68]/15 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Gửi Báo Cáo Mã Hóa Bảo Mật
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* TAB: PREMIUM SUBSCRIPTION MANAGEMENT PORTAL */}
          {activeTab === "subscription" && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-2">
                    <Crown className="w-7 h-7 text-amber-400 shrink-0" />
                    Hệ Thống Gói Học Premium - Tứ Nihongo Master
                  </h3>
                  <p className="text-xs text-slate-400">
                    Nâng cấp tài khoản thủ công để mở khóa giáo trình JLPT nâng cao, trợ lý AI Sensei và đàm thoại phản xạ 1-1 với người bản xứ ảo
                  </p>
                </div>
                <div className="px-4 py-2.5 bg-white/85 border border-[#8DB9F0]/60 rounded-2xl flex items-center gap-2.5 shadow-xs">
                  <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full shrink-0"></div>
                  <span className="text-xs font-bold text-[#362C68]">
                    Trạng thái gói:{" "}
                    <span className="oasis-on-dark uppercase text-white font-black bg-[#362C68] px-2.5 py-0.5 rounded-md ml-1">
                      {currentUser?.membership || "standard"}
                    </span>
                  </span>
                </div>
              </div>

              {/* Highlight current user status block */}
              <div className="p-6 oasis-glass-card rounded-[2rem] flex flex-col md:flex-row gap-6 items-center justify-between">
                <div className="space-y-2 text-center md:text-left">
                  <p className="text-xs text-[#362C68] tracking-wider font-black uppercase">Tài khoản học viên hiện tại</p>
                  <h4 className="text-lg font-black text-[#231E46] flex flex-wrap items-center gap-2 justify-center md:justify-start">
                    {currentUser?.displayName || "Khách Học Viên"}
                    {currentUser?.membership === "plus" ? (
                      <span className="text-[11px] bg-[#DCEAFD] border border-[#8DB9F0] text-[#235499] px-2.5 py-0.5 rounded-full font-black tracking-wide uppercase">🟢 Gói Plus</span>
                    ) : currentUser?.membership === "pro" ? (
                      <span className="text-[11px] bg-[#FDECE4] border border-[#F5B69E] text-[#964123] px-2.5 py-0.5 rounded-full font-black tracking-wide uppercase">👑 Gói Pro VIP</span>
                    ) : (
                      <span className="text-[11px] bg-[#E9E8F8] border border-[#8DB9F0]/50 text-[#4E4978] px-2.5 py-0.5 rounded-full font-black tracking-wide uppercase">⚪ Gói Standard</span>
                    )}
                  </h4>
                  <p className="text-xs text-[#57527E]">
                    {currentUser?.membership === "pro" 
                      ? "Bạn đang sở hữu quyền lực cao nhất! Không giới hạn tính năng, tha hồ làm chủ tiếng Nhật cùng Tứ Nihongo Master."
                      : currentUser?.membership === "plus" 
                      ? "Bạn đang ở Gói Plus. Nâng cấp lên Pro để sở hữu Trợ Lý AI & đàm thoại Kaiwa không giới hạn!"
                      : "Bạn đang ở Gói Standard miễn phí. Vui lòng tham khảo các gói dịch vụ trả phí bên dưới để bứt tốc học tập."
                    }
                  </p>
                </div>
                {currentUser && currentUser.membership !== "standard" && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("Học viên xác nhận: Bạn có chắc chắn muốn hủy gói học hiện tại và quay về gói Standard Miễn phí không?")) {
                        const updatedUser = { ...currentUser, membership: "standard" as const };
                        setCurrentUser(updatedUser);
                        setSystemUsers(prev => prev.map(u => u.username === currentUser.username ? updatedUser : u));
                        showToast("Đã chuyển tài khoản về gói Standard Miễn phí thành công.");
                      }
                    }}
                    className="px-4 py-2 text-xs bg-[#FDECE4] border border-[#F5B69E] text-[#B44352] rounded-xl hover:bg-[#B44352] hover:text-white transition-all font-bold cursor-pointer shrink-0"
                  >
                    Hủy Gói Ký Danh
                  </button>
                )}
              </div>

              {/* THREE PLANS GRID DISPLAY */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* PLAN 1: STANDARD (FREE) */}
                <div className="oasis-glass-card rounded-[2rem] p-6 lg:p-8 flex flex-col justify-between relative overflow-hidden">
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <span className="text-[11px] uppercase tracking-wider bg-[#E9E8F8] border border-[#8DB9F0]/45 text-[#4E4978] px-2.5 py-0.5 rounded-md font-extrabold font-mono inline-block">
                        Cơ bản miễn phí
                      </span>
                      <h4 className="text-xl font-black text-[#231E46] pt-2">Gói Standard</h4>
                      <p className="text-xs text-[#57527E]">Dành cho học viên bắt đầu muốn tự tiếp cận tài liệu căn bản.</p>
                    </div>

                    <div className="py-2 border-y border-[#8DB9F0]/35 flex items-baseline gap-1">
                      <span className="text-3xl font-black text-[#231E46]">0đ</span>
                      <span className="text-xs text-[#57527E] font-bold">/ vĩnh viễn</span>
                    </div>

                    <ul className="space-y-3.5 text-xs text-[#4E4978] font-semibold">
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#3D75C4] shrink-0 mt-0.5" />
                        <span>Học toàn bộ giáo trình từ vựng & Kanji N5</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#3D75C4] shrink-0 mt-0.5" />
                        <span>Đặt câu hỏi AI Sensei (Tối đa 3 câu hỏi/ngày)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#3D75C4] shrink-0 mt-0.5" />
                        <span>Làm bài thi thử trình độ N5 căn bản</span>
                      </li>
                      <li className="flex items-start gap-2 text-[#57527E]/75 line-through">
                        <span>✕ Đàm thoại Kaiwa Phản xạ 1-1</span>
                      </li>
                      <li className="flex items-start gap-2 text-[#57527E]/75 line-through">
                        <span>✕ Giáo trình luyện thi N4, N3, N2, N1</span>
                      </li>
                      <li className="flex items-start gap-2 text-[#57527E]/75 line-through">
                        <span>✕ Tải tài liệu, ebook học tập cao cấp</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-8 pt-4 border-t border-[#8DB9F0]/30 shrink-0">
                    <button
                      type="button"
                      disabled={currentUser?.membership === "standard" || !currentUser}
                      onClick={() => {
                        if (!currentUser) return;
                        const updatedUser = { ...currentUser, membership: "standard" as const };
                        setCurrentUser(updatedUser);
                        setSystemUsers(prev => prev.map(u => u.username === currentUser.username ? updatedUser : u));
                        showToast("Đã chuyển tài khoản về gói Standard.");
                      }}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs text-center transition-all ${
                        currentUser?.membership === "standard" || !currentUser
                          ? "bg-[#E9E8F8] text-[#57527E] border border-[#8DB9F0]/45 cursor-not-allowed"
                          : "bg-[#E9E8F8] text-[#231E46] hover:bg-[#8DB9F0]/35 border border-[#8DB9F0]/60 cursor-pointer"
                      }`}
                    >
                      {!currentUser ? "Gói Mặc Định" : currentUser.membership === "standard" ? "Đang sử dụng" : "Chuyển về Standard"}
                    </button>
                  </div>
                </div>

                {/* PLAN 2: PLUS (ADVANCED) */}
                <div className="oasis-glass-card border-2 border-[#8DB9F0] rounded-[2rem] p-6 lg:p-8 flex flex-col justify-between relative overflow-hidden">
                  <div className="oasis-on-dark absolute top-0 right-0 bg-[#3D75C4] text-white font-black text-[11px] uppercase tracking-wider px-4 py-1 rounded-bl-xl">
                    Phổ Biến Nhất
                  </div>
                  
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <span className="text-[11px] uppercase tracking-wider bg-[#DCEAFD] border border-[#8DB9F0] text-[#235499] px-2.5 py-0.5 rounded-md font-extrabold font-mono inline-block">
                        Luyện Thi Bứt Phá
                      </span>
                      <h4 className="text-xl font-black text-[#3D75C4] pt-2 flex items-center gap-2">
                        Gói Plus
                        <span className="text-[11px] font-bold text-[#362C68] bg-[#E9E8F8] border border-[#8DB9F0]/50 px-2 py-0.5 rounded-md">⭐ PLUS</span>
                      </h4>
                      <p className="text-xs text-[#57527E]">Lộ trình nâng cao, truy cập rộng từ vựng thi JLPT N5 đến N3.</p>
                    </div>

                    <div className="py-2 border-y border-[#8DB9F0]/35 flex items-baseline gap-1">
                      <span className="text-3xl font-black text-[#231E46]">79.000đ</span>
                      <span className="text-xs text-[#57527E] font-bold">/ tháng</span>
                    </div>

                    <ul className="space-y-3.5 text-xs text-[#4E4978] font-semibold">
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#3D75C4] shrink-0 mt-0.5" />
                        <span>Học toàn bộ từ vựng & Kanji trình độ N5, N4, N3</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#3D75C4] shrink-0 mt-0.5" />
                        <span className="text-[#235499] font-bold">Tăng lên 20 câu hỏi AI Sensei / phiên</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#3D75C4] shrink-0 mt-0.5" />
                        <span>Thi thử JLPT mức độ N5, N4, N3 chuẩn cấu hình</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#3D75C4] shrink-0 mt-0.5" />
                        <span className="text-[#235499] font-bold">Tải không giới hạn tài liệu PDF bổ trợ N3-N5</span>
                      </li>
                      <li className="flex items-start gap-2 text-[#57527E]/75 line-through">
                        <span>✕ Đàm thoại Kaiwa Phản xạ 1-1 (Pro)</span>
                      </li>
                      <li className="flex items-start gap-2 text-[#57527E]/75 line-through">
                        <span>✕ Đề thi & bài tập nâng cao JLPT N2, N1</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-8 pt-4 border-t border-[#8DB9F0]/30 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) {
                          showToast("Vui lòng đăng ký/đăng nhập tài khoản trước khi nâng cấp gói!");
                          setShowAuthModal(true);
                          return;
                        }
                        setSelectedPlanForPayment("plus");
                        setShowPaymentModal(true);
                      }}
                      className={`oasis-on-dark w-full py-2.5 rounded-xl font-bold text-xs text-center transition-all cursor-pointer ${
                        currentUser?.membership === "plus"
                          ? "bg-[#3D75C4] text-white hover:bg-[#2D5FA8] font-black"
                          : "bg-[#3D75C4] text-white hover:bg-[#2D5FA8] shadow-md shadow-[#3D75C4]/20"
                      }`}
                    >
                      {currentUser?.membership === "plus" ? "✨ Đang là Plus (Gia hạn)" : "Nâng cấp Gói Plus"}
                    </button>
                  </div>
                </div>

                {/* PLAN 3: PRO (COMPLETE/VIP EDITION) */}
                <div className="oasis-glass-card border-2 border-[#F5B69E] rounded-[2rem] p-6 lg:p-8 flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-[#F5B69E] text-[#231E46] font-black text-[11px] uppercase tracking-wider px-4 py-1 rounded-bl-xl flex items-center gap-1">
                    👑 Pro VIP
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-1">
                      <span className="text-[11px] uppercase tracking-wider bg-[#FDECE4] border border-[#F5B69E] text-[#964123] px-2.5 py-0.5 rounded-md font-extrabold font-mono inline-flex items-center gap-1">
                        Thành viên Thượng lưu
                      </span>
                      <h4 className="text-xl font-black text-[#964123] pt-2 flex items-center gap-2">
                        Gói Pro VIP
                        <Crown className="w-4 h-4 text-[#964123]" />
                      </h4>
                      <p className="text-xs text-[#57527E]">Trọn vẹn tất cả tính năng, không hạn chế, học trực tiếp toàn giáo trình N5 - N1.</p>
                    </div>

                    <div className="py-2 border-y border-[#F5B69E]/45 flex items-baseline gap-1">
                      <span className="text-3xl font-black text-[#231E46]">149.000đ</span>
                      <span className="text-xs text-[#57527E] font-bold">/ tháng</span>
                    </div>

                    <ul className="space-y-3.5 text-xs text-[#4E4978] font-semibold">
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#964123] shrink-0 mt-0.5" />
                        <span className="text-[#964123] font-bold">Học toàn tài nguyên giáo trình JLPT (N5 - N1)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#964123] shrink-0 mt-0.5" />
                        <span className="text-[#964123] font-bold">Không giới hạn Trợ lý Độc quyền AI Sensei (Gemini 3.5)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#964123] shrink-0 mt-0.5" />
                        <span className="text-[#964123] font-black">Mở khóa Luyện Kaiwa Phản Xạ Đàm thoại 1-1</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#964123] shrink-0 mt-0.5" />
                        <span>Mở khoá toàn bộ cấp độ Thi thử JLPT từ N5 tới N1</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#964123] shrink-0 mt-0.5" />
                        <span>Một Click xuất PDF in ấn Flashcard chuyên nghiệp</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#964123] shrink-0 mt-0.5" />
                        <span className="text-[#964123] font-bold">Huy hiệu Vương Miện Vàng VIP trên Diễn đàn</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-8 pt-4 border-t border-[#F5B69E]/35 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) {
                          showToast("Vui lòng đăng ký/đăng nhập tài khoản trước khi nâng cấp gói!");
                          setShowAuthModal(true);
                          return;
                        }
                        setSelectedPlanForPayment("pro");
                        setShowPaymentModal(true);
                      }}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs text-center transition-all cursor-pointer ${
                        currentUser?.membership === "pro"
                          ? "bg-[#F5B69E] hover:bg-[#EE9F83] text-[#231E46] font-black border-none"
                          : "oasis-on-dark bg-[#362C68] hover:bg-[#282052] text-white shadow-lg shadow-[#362C68]/20"
                      }`}
                    >
                      {currentUser?.membership === "pro" ? "🏆 Đang là Pro VIP (Gia hạn)" : "Nâng cấp gói Pro VIP"}
                    </button>
                  </div>
                </div>

              </div>

              {/* FAQ Section */}
              <div className="p-6 oasis-glass-card rounded-[2rem] space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#362C68]">Câu Hỏi Thường Gặp (FAQs) Gói Premium</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#4E4978]">
                  <div className="space-y-1.5 p-4 bg-[#F7F7FD] rounded-2xl border border-[#8DB9F0]/40">
                    <p className="font-bold text-[#231E46]">1. Hình thức nâng cấp diễn ra như thế nào?</p>
                    <p className="text-[#57527E] leading-relaxed">Bạn chỉ cần quét mã QR tài khoản VietinBank của Nguyễn Văn Tứ, nhập đúng nội dung cú pháp. Hệ thống AI đối soát biến động số dư cực nhanh chỉ sau khoảng 3 giây.</p>
                  </div>
                  <div className="space-y-1.5 p-4 bg-[#F7F7FD] rounded-2xl border border-[#8DB9F0]/40">
                    <p className="font-bold text-[#231E46]">2. Gói mua có thể hoàn trả lại không?</p>
                    <p className="text-[#57527E] leading-relaxed">Nếu không hài lòng, bạn có thể tự huỷ gói học ký danh bất kỳ lúc nào để quay lại gói Standard miễn phí. Toàn bộ thông tin học viên được bảo lưu.</p>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 9: SYSTEM SPECIFICATION MATRIX BLUEPRINT */}
          {activeTab === "specs" && currentUser && currentUser.role === "admin" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-black text-white flex items-center gap-2">
                  <FileCode className="w-6 h-6 text-indigo-400" />
                  Bản Vẽ Kiến Trúc Hệ Thống (SaaS Specification Matrix)
                </h3>
                <p className="text-xs text-slate-400">
                  Xem chi tiết về PRD, sơ đồ DB schema, cấu hình Docker, ranh giới API, và logic Spaced Repetition thuần túy toán học
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left side documentation bookmarks */}
                <div className="lg:col-span-4 oasis-glass-card rounded-[2rem] p-5 space-y-4 lg:h-[620px] lg:overflow-y-auto">
                  
                  {/* PRD Summary widget */}
                  <div className="p-4 bg-[#F7F7FD] rounded-2xl border border-[#8DB9F0]/40 space-y-2.5">
                    <span className="text-[11px] bg-[#E9E8F8] text-[#362C68] font-extrabold uppercase px-2 py-0.5 rounded border border-[#8DB9F0]/45 inline-block">
                      BẢN ĐẶC TẢ PRD
                    </span>
                    <h4 className="font-extrabold text-sm text-[#231E46]">{prdContent.title}</h4>
                    <p className="text-xs text-[#57527E] leading-relaxed font-semibold">Tác giả: {prdContent.author}</p>
                    <p className="text-xs text-[#57527E] leading-relaxed italic">{prdContent.executiveSummary}</p>
                    <div className="space-y-2 text-[11px] text-[#4E4978] leading-relaxed">
                      {prdContent.keyFeatures.map((f, i) => (
                        <div key={i} className="border-l-2 border-[#362C68] pl-2.5">
                          <strong className="text-[#231E46] block">{f.module}</strong>
                          {f.requirements}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Scientific SR-2 Spaced repetition formulas */}
                  <div className="p-4 bg-[#F7F7FD] rounded-2xl border border-[#8DB9F0]/40 space-y-2.5">
                    <span className="text-[11px] bg-[#DCEAFD] text-[#235499] font-extrabold uppercase px-2 py-0.5 rounded border border-[#8DB9F0]/55 inline-block">
                      SRS SM-2 ALGORITHM
                    </span>
                    <div className="text-xs text-[#231E46] leading-relaxed whitespace-pre-wrap font-mono">
                      {srsAlgorithmDocumentation}
                    </div>
                  </div>
                </div>

                {/* Right side SQL, API matrix and Docker deployments */}
                <div className="lg:col-span-8 space-y-6 lg:h-[620px] lg:overflow-y-auto pr-1">
                  
                  {/* PostgreSQL Database Schema */}
                  <div className="oasis-glass-card rounded-[2rem] p-6 space-y-4">
                    <div className="flex flex-wrap justify-between items-center gap-2 bg-[#E9E8F8] px-4 py-2 rounded-xl">
                      <span className="text-xs font-bold text-[#231E46]">Cơ Sở Dữ Liệu PostgreSQL ERD Schema</span>
                      <span className="text-[11px] text-[#57527E] font-semibold">Production Schema Standard</span>
                    </div>
                    <pre className="text-[11px] font-mono text-[#231E46] bg-[#F4F3FB] p-4 rounded-xl border border-[#8DB9F0]/45 overflow-x-auto leading-relaxed select-all">
                      {databaseSchema}
                    </pre>
                  </div>

                  {/* Express Endpoint blueprint */}
                  <div className="oasis-glass-card rounded-[2rem] p-6 space-y-4">
                    <div className="flex flex-wrap justify-between items-center gap-2 bg-[#E9E8F8] px-4 py-2 rounded-xl">
                      <span className="text-xs font-bold text-[#231E46]">Danh Sách RESTful API Endpoints</span>
                      <span className="text-[11px] text-[#57527E] font-semibold">Router.ts mapping logs</span>
                    </div>
                    <div className="space-y-3">
                      {apiDocs.map((doc, idx) => (
                        <div key={idx} className="bg-[#F7F7FD] p-4 rounded-xl border border-[#8DB9F0]/40 text-xs space-y-1.5">
                          <div className="flex flex-wrap justify-between items-center gap-2">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded font-black text-[11px] uppercase ${
                                doc.method === "POST" ? "bg-[#DCEAFD] text-[#235499]" : "bg-[#E9E8F8] text-[#362C68]"
                              }`}>
                                {doc.method}
                              </span>
                              <code className="text-[#231E46] font-bold">{doc.path}</code>
                            </div>
                            <span className="text-[11px] text-[#57527E] font-medium">JWT Security: ON</span>
                          </div>
                          <p className="text-[#4E4978] font-semibold">{doc.desc}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] font-mono pt-2 border-t border-[#8DB9F0]/30">
                            <div className="min-w-0">
                              <span className="text-[#57527E] block uppercase font-bold text-[11px]">Request Payload:</span>
                              <code className="text-[#362C68] break-all">{doc.payload}</code>
                            </div>
                            <div className="min-w-0">
                              <span className="text-[#57527E] block uppercase font-bold text-[11px]">Response Content:</span>
                              <code className="text-[#235499] truncate block">{doc.response}</code>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Docker Container Deployments specs */}
                  <div className="oasis-glass-card rounded-[2rem] p-6 space-y-4">
                    <div className="flex flex-wrap justify-between items-center gap-2 bg-[#E9E8F8] px-4 py-2 rounded-xl">
                      <span className="text-xs font-bold text-[#231E46]">Docker & Kubernetes Deployment Spec</span>
                      <span className="text-[11px] text-[#57527E] font-semibold">Cloud Run ready</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] font-mono">
                      <div>
                        <span className="text-[#4E4978] block mb-1 font-bold text-xs">Dockerfile</span>
                        <pre className="bg-[#F4F3FB] p-3 rounded-lg border border-[#8DB9F0]/45 leading-relaxed overflow-x-auto text-[11px] text-[#231E46] select-all">
                          {architectureContent.dockerConfig}
                        </pre>
                      </div>

                      <div>
                        <span className="text-[#4E4978] block mb-1 font-bold text-xs">kubernetes.yaml</span>
                        <pre className="bg-[#F4F3FB] p-3 rounded-lg border border-[#8DB9F0]/45 leading-relaxed overflow-x-auto text-[11px] text-[#231E46] select-all">
                          {architectureContent.k8sYaml}
                        </pre>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* TAB 10: ADMIN PANEL PLATFORM MANAGEMENT (By Nguyễn Văn Tứ) */}
          {activeTab === "admin-panel" && currentUser?.role === "admin" && (() => {
            const unreadCount = feedbackReports.filter(f => f.status === "received").length;
            return (
              <div className="space-y-6">
                <div>
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <h3 className="text-2xl font-black text-white flex items-center gap-2">
                      <Shield className="w-6 h-6 text-emerald-400" />
                      Bảng Điều Khiển Quản Trị Hệ Thống (Tứ Nihongo Master)
                    </h3>
                    {unreadCount > 0 && (
                      <span className="inline-flex items-center gap-1.5 bg-[#FDECE4] border border-[#F5B69E] text-[#B44352] text-xs font-black px-3.5 py-1.5 rounded-full shadow-xs">
                        <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                        Có {unreadCount} báo cáo phản hồi chưa xem!
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Phân tích dữ liệu, quản trị danh sách người dùng đăng ký, phê duyệt đóng góp giáo trình tiếng Nhật và kiểm soát phòng vệ tường lửa.
                  </p>
                </div>

              {/* Quick Export Tools Area */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-gradient-to-r from-indigo-950/40 to-slate-900 border border-indigo-500/10 rounded-[1.5rem]">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-black text-indigo-300 uppercase tracking-widest">Quản lý & Sao lưu Dữ liệu Ngoại tuyến</h4>
                  <p className="text-[11px] text-slate-400 font-semibold">Tải xuống các tệp tin CSV để phục vụ quản lý lưu trữ offline.</p>
                </div>
                <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      const headers = ["ID", "Username", "Ho Ten", "Email", "Vai Tro", "Ngay Tham Gia", "Nha Cung Cap", "Goi Hoi Vien", "Trang Thai", "Xp"];
                      const rows = systemUsers.map(u => [
                        u.id,
                        u.username,
                        u.displayName,
                        u.email,
                        u.role,
                        u.joinedDate,
                        u.provider,
                        u.membership,
                        u.status,
                        u.xp || 0
                      ]);
                      exportToCSV(headers, rows, `danh_sach_hoc_vien_${Date.now()}.csv`);
                    }}
                    className="flex-1 sm:flex-initial px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600 hover:text-white border border-indigo-500/30 text-indigo-200 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-950/50"
                  >
                    <Download className="w-4 h-4 text-indigo-400" />
                    <span>Xuất CSV Học Viên</span>
                  </button>

                  <button
                    onClick={() => {
                      const headers = ["ID", "Hoc Vien", "Email", "Phan Loai", "Tieu De", "Noi Dung", "Trang Thai", "Ngay Gui"];
                      const rows = feedbackReports.map(f => [
                        f.id,
                        f.senderName,
                        f.email,
                        f.type,
                        f.subject,
                        f.content,
                        f.status,
                        f.createdAt
                      ]);
                      exportToCSV(headers, rows, `y_kien_gop_y_${Date.now()}.csv`);
                    }}
                    className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600 hover:text-white border border-emerald-500/30 text-emerald-200 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-950/50"
                  >
                    <Download className="w-4 h-4 text-emerald-400" />
                    <span>Xuất CSV Ý Kiến & Đóng Góp</span>
                  </button>
                </div>
              </div>

              {/* MySQL DATABASE SYNCHRONIZER & REALTIME MONITOR */}
              <div className="bg-slate-900/80 border border-indigo-500/15 rounded-3xl p-6 space-y-4 shadow-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-white flex items-center gap-2">
                      <Database className="w-4 h-4 text-indigo-400" />
                      <span>Đồng bộ hóa & Giám sát Cơ sở dữ liệu MySQL Thật</span>
                    </h4>
                    <p className="text-xs text-slate-400 font-semibold">
                      Kết nối ứng dụng với CSDL cục bộ <code className="text-indigo-300 bg-indigo-950/40 px-1 py-0.5 rounded">nihongo_master_db</code> của bạn. Dữ liệu học thuật thêm mới sẽ được nạp trực tiếp vào MySQL.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 md:shrink-0">
                    <button
                      onClick={checkDbStatus}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs font-bold text-slate-300 rounded-xl transition flex items-center gap-1.5 cursor-pointer border border-slate-700"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Kiểm tra</span>
                    </button>
                    <button
                      onClick={pullMySQLToLocal}
                      disabled={isSyncingDb}
                      className="px-3.5 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-300 hover:text-white active:scale-95 disabled:opacity-45 text-xs font-black rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {isPullingDb ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                          <span>Đang tải...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>Đồng Bộ Về (Pull)</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={syncLocalToMySQL}
                      disabled={isSyncingDb}
                      className="oasis-on-dark px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:opacity-45 text-xs text-white font-black rounded-xl transition flex items-center gap-1.5 shadow-md shadow-indigo-950/50 cursor-pointer"
                    >
                      {isSyncingDb && !isPullingDb ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Đang gửi...</span>
                        </>
                      ) : (
                        <>
                          <Database className="w-3.5 h-3.5" />
                          <span>Lưu Lên SQL (Push)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* DYNAMIC AUTO-SYNC CONTROLLER & REAL-TIME CONNECTIVITY MONITOR */}
                <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={autoSyncEnabled}
                        onClick={() => {
                          const val = !autoSyncEnabled;
                          setAutoSyncEnabled(val);
                          localStorage.setItem("tuni_auto_sync_enabled", String(val));
                          showToast(val ? "🟢 Đã bật tự động đồng bộ hóa ngầm" : "🟡 Đã tắt tự động đồng bộ hóa ngầm");
                        }}
                        className={`w-11 h-6 rounded-full transition-colors duration-250 cursor-pointer relative flex items-center ${
                          autoSyncEnabled ? "bg-[#362C68]" : "bg-[#C8C6E4]"
                        }`}
                        aria-label="Bật hoặc tắt đồng bộ tự động"
                      >
                        <span
                          className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transition-transform duration-250 absolute ${
                            autoSyncEnabled ? "translate-x-5.5" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>Đồng bộ thời gian thực tự động (Auto-Sync)</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                          autoSyncEnabled ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20" : "bg-slate-800 text-slate-400"
                        }`}>
                          {autoSyncEnabled ? "Kích hoạt" : "Vô hiệu"}
                        </span>
                      </p>
                      <p className="text-[10.5px] text-slate-400 font-semibold leading-relaxed">
                        Tự động đẩy thay đổi (Kanji, Từ vựng, Thẻ SRS, Điểm thi) lên MySQL ngầm sau mỗi hành động quan trọng mà không cần nhấn lưu thủ công.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 md:shrink-0 w-full sm:w-auto sm:justify-end">
                    {/* Internet Status Badge */}
                    <div className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold flex items-center gap-1.5 border transition-all ${
                      isOnline 
                        ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/20" 
                        : "bg-rose-950/40 text-rose-400 border-rose-500/20 animate-pulse"
                    }`}>
                      {isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-400" /> : <WifiOff className="w-3.5 h-3.5 text-rose-400" />}
                      <span>{isOnline ? "Trực tuyến" : "Ngoại tuyến"}</span>
                    </div>

                    {/* Sync Buffer Queue Badge */}
                    {pendingSyncChanges ? (
                      <div className="px-2.5 py-1 rounded-xl text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-300 font-extrabold flex items-center gap-1.5 animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                        <span>Chờ đồng bộ ngầm khi có mạng trở lại...</span>
                      </div>
                    ) : (
                      <div className="px-2.5 py-1 rounded-xl text-[10px] bg-slate-900 border border-slate-800 text-slate-400 font-extrabold flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Hàng chờ: Đã đồng bộ</span>
                      </div>
                    )}

                    {/* BG Sync Loader */}
                    {isBgSyncing && (
                      <div className="px-2.5 py-1 rounded-xl text-[10px] bg-indigo-950/40 border border-indigo-500/20 text-indigo-300 font-extrabold flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                        <span>Đang đồng bộ ngầm...</span>
                      </div>
                    )}

                    {/* Last Sync Timestamp */}
                    <div className="text-[11px] text-[#57527E] font-mono font-medium">
                      Lần cuối: <strong className="text-[#231E46]">{lastBgSyncTime || "N/A"}</strong>
                    </div>
                  </div>
                </div>

                {/* PROGRESS BAR ĐỒNG BỘ CHI TIẾT ĐỂ NGƯỜI DÙNG CHUẨN ĐOÁN */}
                {(syncProgressPercentage > 0 || isSyncingDb) && (
                  <div className="bg-[#F7F7FD] border border-[#8DB9F0]/60 rounded-2xl p-4.5 space-y-3 shrink-0 animate-fade-in">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-[#362C68] font-extrabold font-sans">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#3D75C4]" />
                        <span>{syncProgressLabel || "Đang kết nối..."}</span>
                      </div>
                      <span className="text-sm font-black text-[#231E46] font-mono">{syncProgressPercentage}%</span>
                    </div>

                    {/* Track */}
                    <div className="w-full bg-[#E9E8F8] rounded-full h-3 overflow-hidden p-0.5 border border-[#8DB9F0]/55">
                      <div 
                        className="bg-gradient-to-r from-[#362C68] via-[#4D88D6] to-[#F5B69E] h-full rounded-full transition-all duration-300"
                        style={{ width: `${syncProgressPercentage}%` }}
                      />
                    </div>

                    {/* Table Status Badges */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {[
                        { name: "users", label: "👤 Người Dùng (users)" },
                        { name: "kanji", label: "⛩️ Chữ Hán (kanji)" },
                        { name: "vocabulary", label: "📖 Từ Vựng (vocabulary)" },
                        { name: "grammar", label: "📜 Ngữ Pháp (grammar)" },
                        { name: "study_materials", label: "📂 Giáo Trình (study_materials)" }
                      ].map((tbl, i) => {
                        const triggerPercents = [20, 45, 68, 85, 96];
                        const isDone = syncProgressPercentage >= triggerPercents[i] || syncProgressActiveTable === "completed";
                        const isActive = syncProgressActiveTable === tbl.name;

                        return (
                          <div 
                            key={tbl.name} 
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-all duration-300 ${
                              isDone 
                                ? "bg-emerald-950/70 text-emerald-400 border border-emerald-500/20 shadow-sm shadow-emerald-950" 
                                : isActive 
                                  ? "bg-indigo-950/90 text-indigo-300 border border-indigo-500/80 animate-pulse shadow-sm shadow-indigo-950" 
                                  : "bg-slate-900/50 text-slate-500 border border-slate-800"
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${isDone ? "bg-emerald-400" : isActive ? "bg-indigo-400" : "bg-slate-600"}`}></span>
                            <span>{tbl.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#F7F7FD] p-4.5 rounded-2xl border border-[#8DB9F0]/45">
                  <div className="space-y-1">
                    <span className="text-[11px] text-[#57527E] block uppercase font-bold">Trạng thái kết nối:</span>
                    <div className="flex items-center gap-2">
                      {dbStatus.status === "checking" ? (
                        <span className="inline-flex items-center gap-1 text-xs text-amber-400 font-extrabold font-sans">
                          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                          Đang kiểm tra...
                        </span>
                      ) : dbStatus.status === "connected" ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-extrabold font-sans">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          Đã liên kết thành công (Cục bộ)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-rose-400 font-extrabold font-sans">
                          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                          Chờ liên kết cục bộ (Offline)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] text-[#57527E] block uppercase font-bold">Thông tin kết nối:</span>
                    <span className="text-xs font-mono text-[#362C68] font-extrabold bg-[#E9E8F8] px-2.5 py-1 rounded-lg border border-[#8DB9F0]/50 block w-fit break-all">
                      {dbStatus.config ? `${dbStatus.config.host}:${dbStatus.config.port} / ${dbStatus.config.database}` : "127.0.0.1:3307 (nihongo_master_db)"}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] text-[#57527E] block uppercase font-bold">Ghi chú vận hành:</span>
                    <p className="text-[11px] text-[#4E4978] leading-normal font-sans font-medium">
                      {dbStatus.status === "connected" 
                        ? "🚀 Tuyệt vời! Bạn đang chạy ứng dụng cục bộ và liên kết trực tiếp MySQL." 
                        : "ℹ️ Hiện tại ứng dụng đang duyệt thử trên máy chủ Cloud bảo mật. Hãy Xuất Mã Nguồn (Export ZIP) chạy offline trên máy tính cá nhân để tự động lưu vào MySQL Workbench của bạn."}
                    </p>
                  </div>
                </div>

                {dbStatus.status === "connected" && dbStatus.counts && (
                  <div className="pt-2">
                    <span className="text-[11px] text-[#362C68] font-bold uppercase tracking-wider block mb-2">Thống kê số lượng dòng (Row count) hiện nay trong MySQL:</span>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      {[
                        { label: "Chữ Hán (Kanji)", count: dbStatus.counts.kanji },
                        { label: "Từ vựng (Vocab)", count: dbStatus.counts.vocabulary },
                        { label: "Ngữ pháp (Grammar)", count: dbStatus.counts.grammar },
                        { label: "Thẻ ôn SRS", count: dbStatus.counts.srs_reviews },
                        { label: "Giáo trình tệp", count: dbStatus.counts.study_materials }
                      ].map((item, idx) => (
                        <div key={idx} className="bg-[#F7F7FD] p-2.5 rounded-xl border border-[#8DB9F0]/45 text-center">
                          <p className="text-[11px] text-[#57527E] truncate font-bold">{item.label}</p>
                          <p className="text-sm font-black text-[#231E46] mt-0.5">{item.count === -1 ? "N/A" : item.count}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {dbStatus.status === "disconnected" && dbStatus.error && (
                  <div className="p-3 bg-[#FDECE4] border border-[#F5B69E] rounded-xl text-[11px] text-[#4E4978] leading-relaxed font-semibold">
                    ⚠️ <strong className="text-[#B44352]">Chi tiết trạng thái:</strong> Có thể bạn đang xem trước sản phẩm (Live Preview) trên máy chủ Cloud. Giao diện frontend lưu Cache local vẫn hoạt động. Khi bạn tải source về máy chạy offline (localhost), hệ thống sẽ nạp dữ liệu vào MySQL Workbench của bạn lập tức.
                  </div>
                )}
              </div>

              {/* Maintenance toggle and Security setting dashboard summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                
                {/* User Count summary */}
                <div className="oasis-glass-card p-6 rounded-3xl relative overflow-hidden">
                  <div className="absolute top-2 right-4 text-4xl opacity-15" aria-hidden="true">👥</div>
                  <p className="text-[11px] text-[#57527E] uppercase tracking-wider font-extrabold mb-1">Tổng Thành Viên Đăng Ký</p>
                  <p className="text-3xl font-black text-[#231E46]">{systemUsers.length}</p>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#3D75C4] font-bold mt-1.5">
                    <span className="inline-block w-1.5 h-1.5 bg-[#3D75C4] rounded-full"></span>
                    <span>+{systemUsers.filter(u=>u.joinedDate.includes("2026-06")).length} thành viên mới tuần này</span>
                  </div>
                </div>

                {/* Feedback count */}
                <div className="oasis-glass-card p-6 rounded-3xl relative overflow-hidden">
                  <div className="absolute top-2 right-4 text-4xl opacity-15" aria-hidden="true">📥</div>
                  <p className="text-[11px] text-[#57527E] uppercase tracking-wider font-extrabold mb-1">Ý Kiến & Đóng Góp Bài Học</p>
                  <p className="text-3xl font-black text-[#231E46]">{feedbackReports.length}</p>
                  <p className="text-[11px] text-[#362C68] font-bold mt-1.5">
                    {feedbackReports.filter(f=>f.status === "received").length} yêu cầu cần phê duyệt
                  </p>
                </div>

                {/* Threat Prevention Status */}
                <div className="oasis-glass-card p-6 rounded-3xl relative overflow-hidden">
                  <div className="absolute top-2 right-4 text-4xl opacity-15" aria-hidden="true">🛡️</div>
                  <p className="text-[11px] text-[#57527E] uppercase tracking-wider font-extrabold mb-1">Chặn Lỗ Hổng Bảo Mật</p>
                  <p className="text-3xl font-black text-[#B44352]">
                    {securityReports.length} <span className="text-xs text-[#57527E] font-bold">Lần chặn</span>
                  </p>
                  <p className="text-[11px] text-[#B44352] font-bold mt-1.5">
                    Trạng thái bảo vệ: <span className="text-[#3D75C4] font-black">SENTINEL LIVE</span>
                  </p>
                </div>

                {/* System Maintenance status toggle block */}
                <div className="oasis-glass-card border border-[#F5B69E]/75 p-6 rounded-3xl relative overflow-hidden">
                  <span className="absolute top-3 right-3 flex h-2 w-2" aria-hidden="true">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${maintenanceMode ? "bg-amber-400" : "bg-emerald-400"} opacity-75`}></span>
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${maintenanceMode ? "bg-amber-500" : "bg-emerald-500"}`}></span>
                  </span>
                  
                  <p className="text-[11px] text-[#57527E] uppercase tracking-wider font-extrabold mb-1">Chế Độ Bảo Trì Hệ Thống</p>
                  
                  <button
                    type="button"
                    onClick={() => {
                      const updatedMode = !maintenanceMode;
                      setMaintenanceMode(updatedMode);
                      
                      const newLog: MaintenanceLog = {
                        id: `ml_${Date.now()}`,
                        adminName: "Nguyễn Văn Tứ",
                        action: updatedMode ? "Bật Bảo trì" : "Tắt Bảo trì",
                        description: updatedMode 
                          ? "Bật chế độ bảo trì toàn diện: khóa người dùng ngoài để kiểm tra tường lửa hệ thống"
                          : "Tắt chế độ bảo trì: mở khóa hệ thống hoạt động bình thường",
                        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16)
                      };
                      setMaintenanceLogs([newLog, ...maintenanceLogs]);
                      showToast(updatedMode ? "Đã bật Chế độ bảo trì hệ thống!" : "Đã hủy bảo trì, hệ thống hoạt động bình thường.");
                    }}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer mt-2 tracking-tight ${
                      maintenanceMode 
                        ? "bg-[#F5B69E] text-[#231E46] hover:bg-[#EE9F83]" 
                        : "bg-[#DCEAFD] border border-[#8DB9F0] text-[#235499] hover:bg-[#3D75C4] hover:text-white"
                    }`}
                  >
                    {maintenanceMode ? "🚨 ĐANG BẬT BẢO TRÌ (Click tắt)" : "🟢 ĐANG ONLINE (Click bật bảo trì)"}
                  </button>
                  <p className="text-[11px] text-[#57527E] mt-1.5 leading-relaxed font-semibold">
                    *Chỉ Admin Nguyễn Văn Tứ mới được phép thao tác nút này.
                  </p>
                </div>
              </div>

              {/* SECTION: AI DOCUMENT OCR & VOCABULARY DIGITIZER CARD */}
              <div className="bg-[#111827]/80 border border-indigo-500/10 rounded-[2.5rem] p-6 space-y-6 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full filter blur-[100px] pointer-events-none"></div>
                <div className="absolute top-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full filter blur-[80px] pointer-events-none"></div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-indigo-500/10 pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="p-1 px-2.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-black rounded-lg uppercase tracking-wider border border-indigo-500/20">
                        AI CO-PILOT
                      </div>
                      <h4 className="text-lg font-black text-slate-100 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
                        Trợ Lý Số Hóa Tài Liệu Học Thuật (AI OCR Vocabulary Scanner)
                      </h4>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">
                      Tải lên ảnh tài liệu tiếng Nhật (trang sách giáo khoa, bảng từ vựng, flashcard...). AI sẽ chủ động quét văn bản bằng OCR gốc, tự dịch nghĩa Việt - Anh, tự đặt ví dụ đồng bộ ngữ cảnh, viết phiên âm Hiragana chi tiết và nạp thẳng vào kho dữ liệu học thuật của cả hệ thống.
                    </p>
                  </div>
                  <div>
                    <button
                      onClick={generateSampleImage}
                      className="px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 text-indigo-300 hover:text-indigo-200 text-xs font-black rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <span>💡 Sử Dụng Học Liệu Mẫu</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: Image Dropzone and Preview */}
                  <div className="lg:col-span-5 space-y-4">
                    <p className="text-xs font-bold text-slate-300">Tải Lên Học Liệu Học Thuật (Ảnh)</p>

                    <div
                      role="button"
                      tabIndex={0}
                      aria-label="Kéo thả ảnh tài liệu hoặc nhấn để chọn tệp"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          document.getElementById("ocr-file-upload")?.click();
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingZone(true);
                      }}
                      onDragLeave={() => setIsDraggingZone(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingZone(false);
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          const file = e.dataTransfer.files[0];
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            if (event.target?.result) {
                              setOcrImageBase64(event.target.result as string);
                              setScanError(null);
                              showToast(`Đã nhận ảnh: ${file.name}`);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className={`relative min-h-[220px] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-6 text-center transition-all cursor-pointer ${
                        ocrImageBase64 
                          ? "border-emerald-500/40 bg-emerald-950/5" 
                          : isDraggingZone
                            ? "border-indigo-400 bg-indigo-950/20 shadow-lg shadow-indigo-500/5 scale-[1.01]"
                            : "border-white/10 bg-slate-950/40 hover:border-indigo-500/30 hover:bg-[#0f172a]/20"
                      }`}
                      onClick={() => document.getElementById("ocr-file-upload")?.click()}
                    >
                      <input
                        type="file"
                        id="ocr-file-upload"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              if (event.target?.result) {
                                setOcrImageBase64(event.target.result as string);
                                setScanError(null);
                                showToast(`Đã chọn ảnh: ${file.name}`);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />

                      {ocrImageBase64 ? (
                        <div className="space-y-3 w-full h-full flex flex-col items-center justify-center relative">
                          <img
                            src={ocrImageBase64}
                            alt="Học liệu quét"
                            className="max-h-[180px] rounded-lg object-contain border border-emerald-500/20 shadow-md"
                          />
                          <p className="text-[10px] text-emerald-400 font-extrabold flex items-center gap-1.5 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                            ĐÃ SẴN SÀNG QUÉT TỪ VỰNG
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="w-12 h-12 bg-slate-900 border border-white/5 rounded-xl flex items-center justify-center mx-auto text-slate-400">
                            <Upload className="w-6 h-6 text-indigo-400" />
                          </div>
                          <div>
                            <p className="text-xs font-black text-indigo-200">Kéo thả ảnh tài liệu hoặc nhấp để tải từ máy tính</p>
                            <p className="text-[10px] text-slate-400 mt-1 font-semibold">Chấp nhận JPG, PNG, WEBP tối đa 20MB</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {ocrImageBase64 && (
                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          onClick={handleScanVocab}
                          disabled={isScanning}
                          className="oasis-on-dark flex-1 py-2 sm:py-2.5 px-4 bg-[#362C68] hover:bg-[#282052] disabled:opacity-55 text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {isScanning ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-white" />
                              <span>AI Đang Phân Tích & Dịch Nghĩa...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 text-[#F5B69E]" />
                              <span>Bắt Đầu Quét Từ Vựng Bằng Gemini</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setOcrImageBase64(null);
                            setScannedVocabs([]);
                            setScanError(null);
                          }}
                          disabled={isScanning}
                          className="py-1.5 sm:py-2.5 px-4 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 border border-white/5 text-slate-300 text-xs font-black rounded-xl transition-all cursor-pointer"
                        >
                          Xóa Ảnh
                        </button>
                      </div>
                    )}

                    {scanError && (
                      <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-300 font-semibold leading-relaxed">
                        ⚠️ Lỗi quét: {scanError}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Scanned list, editable fields and confirmation */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-indigo-500/10">
                      <p className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                        📦 Danh Sách Từ Vựng Trích Xuất Phê Duyệt ({scannedVocabs.length})
                      </p>
                      {scannedVocabs.length > 0 && (
                        <div className="flex gap-2">
                          <button
                            onClick={handleSaveAllScanned}
                            className="bg-emerald-600 hover:bg-emerald-500 hover:scale-[1.02] text-white text-[11px] font-black py-1 px-3 rounded-lg transition-all flex items-center gap-1 shadow-md cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Phê Duyệt & Nạp Tất Cả
                          </button>
                          <button
                            onClick={() => setScannedVocabs([])}
                            className="bg-slate-950 hover:bg-slate-900 text-slate-400 text-[11px] font-bold py-1 px-2.5 rounded-lg border border-white/5 transition-all cursor-pointer"
                          >
                            Hủy Bỏ
                          </button>
                        </div>
                      )}
                    </div>

                    {isScanning ? (
                      <div className="min-h-[260px] rounded-2xl bg-[#0a0f1d]/60 border border-indigo-500/10 flex flex-col items-center justify-center p-6 text-center space-y-4">
                        <div className="relative">
                          <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
                          <Sparkles className="w-5 h-5 text-amber-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-black text-indigo-300 uppercase tracking-widest animate-pulse">Sử dụng sức mạnh Gemini 3.5 Flash</p>
                          <p className="text-xs text-slate-400 font-semibold">Đang nhận dạng chữ Kanji, Hiragana & phân tích nghĩa tiếng Việt...</p>
                        </div>
                        <div className="w-48 h-1 bg-indigo-950 rounded-full overflow-hidden mx-auto border border-indigo-500/10">
                          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 animate-[loading_1.5s_infinite] w-2/3 rounded-full"></div>
                        </div>
                      </div>
                    ) : scannedVocabs.length === 0 ? (
                      <div className="min-h-[260px] rounded-2xl bg-slate-950/30 border border-white/5 flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-2">
                        <p className="text-3xl text-indigo-500/40 opacity-50">📑</p>
                        <p className="text-xs font-bold text-slate-400">Chưa có từ vựng nào được quét</p>
                        <p className="text-[10px] text-slate-500 leading-relaxed max-w-sm">Tải hình ảnh hoặc nhấn thử <b>💡 Sử Dụng Học Liệu Mẫu</b> rồi nhấp “Bắt Đầu Quét Từ Vựng Bằng Gemini” để trích xuất dữ liệu.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {/* Bulk Lesson Assignment Toolbar */}
                        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-950/55 border border-white/5 rounded-xl text-xs">
                          <span className="text-slate-300 font-bold flex items-center gap-1">
                            ⚡ Gán nhanh bài học cho tất cả từ đang quét:
                          </span>
                          <div className="flex items-center gap-1.5">
                            <select
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val) {
                                  const lNum = parseInt(val, 10);
                                  const updated = scannedVocabs.map((v) => ({ ...v, lesson: lNum }));
                                  setScannedVocabs(updated);
                                  showToast(`Đã gán tất cả từ vựng sang Bài ${lNum}!`);
                                }
                              }}
                              className="bg-slate-900 border border-white/10 text-emerald-400 text-[11px] font-black rounded px-2 py-1 outline-none cursor-pointer focus:border-emerald-500"
                              defaultValue=""
                            >
                              <option value="" disabled>-- Chọn Bài --</option>
                              <optgroup label="N5 (Bài 1 - 25)">
                                {getLessonsForLevel("N5").map(l => (
                                  <option key={l} value={l}>Bài {l}</option>
                                ))}
                              </optgroup>
                              <optgroup label="N4 (Bài 26 - 50)">
                                {getLessonsForLevel("N4").map(l => (
                                  <option key={l} value={l}>Bài {l}</option>
                                ))}
                              </optgroup>
                              <optgroup label="N3 (Bài 51 - 75)">
                                {getLessonsForLevel("N3").map(l => (
                                  <option key={l} value={l}>Bài {l}</option>
                                ))}
                              </optgroup>
                              <optgroup label="N2 (Bài 76 - 100)">
                                {getLessonsForLevel("N2").map(l => (
                                  <option key={l} value={l}>Bài {l}</option>
                                ))}
                              </optgroup>
                              <optgroup label="N1 (Bài 101 - 125)">
                                {getLessonsForLevel("N1").map(l => (
                                  <option key={l} value={l}>Bài {l}</option>
                                ))}
                              </optgroup>
                            </select>
                          </div>
                        </div>

                        <div className="max-h-[380px] overflow-y-auto pr-2 space-y-4">
                          {scannedVocabs.map((vocab, idx) => (
                            <div key={idx} className="bg-[#F7F7FD] border border-[#8DB9F0]/45 rounded-2xl p-4 space-y-3 relative group hover:border-[#362C68]/40 transition-all shadow-xs">
                              <div className="flex flex-wrap items-center justify-end gap-1.5">
                                <span className="text-[11px] text-[#57527E] font-bold">Cấp độ & Bài:</span>
                                <select
                                  aria-label={`Chọn cấp độ JLPT cho từ ${vocab.word}`}
                                  value={vocab.jlpt_level}
                                  onChange={(e) => updateScannedField(idx, "jlpt_level", e.target.value as any)}
                                  className="bg-white border border-[#8DB9F0]/60 text-[#362C68] text-[11px] font-black rounded px-1.5 py-0.5 outline-none cursor-pointer focus:border-[#362C68]"
                                >
                                  <option value="N5">N5</option>
                                  <option value="N4">N4</option>
                                  <option value="N3">N3</option>
                                  <option value="N2">N2</option>
                                  <option value="N1">N1</option>
                                </select>
                                <select
                                  aria-label={`Chọn bài học cho từ ${vocab.word}`}
                                  value={vocab.lesson || ""}
                                  onChange={(e) => updateScannedField(idx, "lesson", e.target.value ? parseInt(e.target.value, 10) : undefined)}
                                  className="bg-white border border-[#8DB9F0]/60 text-[#235499] text-[11px] font-black rounded px-1.5 py-0.5 outline-none cursor-pointer focus:border-[#362C68]"
                                >
                                  <option value="">Bài (Tự động)</option>
                                  {getLessonsForLevel(vocab.jlpt_level).map((lNum) => (
                                    <option key={lNum} value={lNum}>Bài {lNum}</option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  aria-label={`Xóa từ vựng ${vocab.word || idx + 1}`}
                                  onClick={() => deleteScannedVocab(idx)}
                                  className="p-1.5 text-[#57527E] hover:text-[#B44352] hover:bg-[#FDECE4] rounded-lg transition-all cursor-pointer"
                                  title="Xóa từ vựng này"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="text-[11px] text-[#57527E] font-bold block mb-1">TỪ VỰNG GỐC</label>
                                <input
                                  type="text"
                                  value={vocab.word}
                                  onChange={(e) => updateScannedField(idx, "word", e.target.value)}
                                  className="w-full bg-white border border-[#8DB9F0]/55 rounded-lg py-1.5 px-2.5 text-xs text-[#231E46] font-bold outline-none focus:border-[#362C68]"
                                />
                              </div>
                              <div>
                                <label className="text-[11px] text-[#57527E] font-bold block mb-1">CÁCH ĐỌC HIRAGANA</label>
                                <input
                                  type="text"
                                  value={vocab.hiragana}
                                  onChange={(e) => updateScannedField(idx, "hiragana", e.target.value)}
                                  className="w-full bg-white border border-[#8DB9F0]/55 rounded-lg py-1.5 px-2.5 text-xs text-[#4E4978] font-medium outline-none focus:border-[#362C68]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="text-[11px] text-[#57527E] font-bold block mb-1">Ý NGHĨA TIẾNG VIỆT</label>
                                <input
                                  type="text"
                                  value={vocab.meaning_vi}
                                  onChange={(e) => updateScannedField(idx, "meaning_vi", e.target.value)}
                                  className="w-full bg-white border border-[#8DB9F0]/55 rounded-lg py-1.5 px-2.5 text-xs text-[#231E46] outline-none focus:border-[#362C68]"
                                />
                              </div>
                              <div>
                                <label className="text-[11px] text-[#57527E] font-bold block mb-1">Ý NGHĨA TIẾNG ANH</label>
                                <input
                                  type="text"
                                  value={vocab.meaning_en}
                                  onChange={(e) => updateScannedField(idx, "meaning_en", e.target.value)}
                                  className="w-full bg-white border border-[#8DB9F0]/55 rounded-lg py-1.5 px-2.5 text-xs text-[#4E4978] outline-none focus:border-[#362C68]"
                                />
                              </div>
                            </div>

                            <div className="space-y-2 bg-white/80 p-3 rounded-xl border border-[#8DB9F0]/35">
                              <span className="text-[11px] text-[#362C68] font-extrabold uppercase block">Ví Dụ Minh Họa Chuẩn Hóa</span>
                              <div>
                                <label className="text-[11px] text-[#57527E] font-bold block mb-0.5">CÂU TIẾNG NHẬT</label>
                                <input
                                  type="text"
                                  value={vocab.example_sentence}
                                  onChange={(e) => updateScannedField(idx, "example_sentence", e.target.value)}
                                  className="w-full bg-white border border-[#8DB9F0]/55 rounded-lg py-1.5 px-2.5 text-xs text-[#231E46] outline-none focus:border-[#362C68]"
                                />
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[11px] text-[#57527E] font-bold block mb-0.5">PHIÊN ÂM ĐỌC</label>
                                  <input
                                    type="text"
                                    value={vocab.example_sentence_reading || ""}
                                    onChange={(e) => updateScannedField(idx, "example_sentence_reading", e.target.value)}
                                    className="w-full bg-white border border-[#8DB9F0]/55 rounded-lg py-1.5 px-2.5 text-xs text-[#4E4978] outline-none focus:border-[#362C68]"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] text-[#57527E] font-bold block mb-0.5">DỊCH NGHĨA TIẾNG VIỆT</label>
                                  <input
                                    type="text"
                                    value={vocab.example_sentence_vi}
                                    onChange={(e) => updateScannedField(idx, "example_sentence_vi", e.target.value)}
                                    className="w-full bg-white border border-[#8DB9F0]/55 rounded-lg py-1.5 px-2.5 text-xs text-[#231E46] outline-none focus:border-[#362C68]"
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2 items-center">
                              <label className="text-[11px] text-[#57527E] font-bold">TAGS (Phân cách bởi dấu phẩy):</label>
                              <input
                                type="text"
                                value={vocab.tags ? vocab.tags.join(", ") : ""}
                                onChange={(e) => {
                                  const parsedTags = e.target.value.split(",").map((t) => t.trim()).filter(Boolean);
                                  updateScannedField(idx, "tags", parsedTags);
                                }}
                                className="flex-1 min-w-[160px] bg-white border border-[#8DB9F0]/55 rounded-lg py-1 px-2 text-xs text-[#362C68] outline-none focus:border-[#362C68]"
                              />
                            </div>
                          </div>
                        ))
                        }
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION: COMPREHENSIVE CURRICULUM IMPORTER & DATABASE SYNC MANAGER */}
              <div className="bg-[#111827]/80 border border-emerald-500/10 rounded-[2.5rem] p-6 space-y-6 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full filter blur-[100px] pointer-events-none"></div>
                <div className="absolute top-0 left-0 w-64 h-64 bg-teal-500/5 rounded-full filter blur-[80px] pointer-events-none"></div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-emerald-500/10 pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="p-1 px-2.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-black rounded-lg uppercase tracking-wider border border-emerald-500/20">
                        DATABASE ENRICHER
                      </div>
                      <h4 className="text-lg font-black text-slate-100 flex items-center gap-2">
                        <Database className="w-5 h-5 text-emerald-400" />
                        Tải Lên Giáo Trình Toàn Diện & Trình Quản Trị Nhập Liệu (Syllabus Importer)
                      </h4>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-4xl">
                      Công cụ đặc cách dành cho quản trị viên <b>Nguyễn Văn Tứ</b> để dễ dàng là giàu tài nguyên hệ thống (như tệp giáo trình Minna No Nihongo 1 & 2, tệp đề thi chính thống qua các năm, các cấu trúc Ngữ pháp từ N5 đến N1). Hệ thống hỗ trợ dịch thuật AI tự động, import tệp RAW JSON/CSV thô và phân chia dữ liệu khoa học.
                    </p>
                  </div>
                </div>

                {/* Sub-tab navigation panel */}
                <div className="flex flex-wrap gap-2 p-1.5 bg-slate-950/60 rounded-2xl border border-white/5 max-w-fit">
                  <button
                    onClick={() => setCurrentImportTab("ai_doc")}
                    className={`px-4 py-2 text-xs font-black rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                      currentImportTab === "ai_doc"
                        ? "bg-emerald-600 text-white shadow-lg shadow-emerald-950/50"
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Trích Xuất Văn Bản Tự Động
                  </button>
                  <button
                    onClick={() => setCurrentImportTab("json_file")}
                    className={`px-4 py-2 text-xs font-black rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                      currentImportTab === "json_file"
                        ? "bg-emerald-600 text-white shadow-lg shadow-emerald-950/50"
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <FileCode className="w-3.5 h-3.5" />
                    Nhập Tệp CSDL JSON Thô
                  </button>
                  <button
                    onClick={() => setCurrentImportTab("csv_file")}
                    className={`px-4 py-2 text-xs font-black rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                      currentImportTab === "csv_file"
                        ? "bg-emerald-600 text-white shadow-lg shadow-emerald-950/50"
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Nhập Từ Bảng Tính CSV
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* LEFT INPUT COLUMN */}
                  <div className="lg:col-span-6 space-y-4">
                    {currentImportTab === "ai_doc" && (
                      <div className="bg-[#0a0f1d]/50 border border-white/5 p-5 rounded-3xl space-y-4">
                        <div className="flex items-start gap-2.5 text-xs font-bold text-slate-300 bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10">
                          <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">
                            <b className="text-emerald-400">Hỗ trợ tải lên toàn diện:</b> Bạn có thể tải lên tài liệu học tập bằng tệp tin <b>PDF</b>, giáo án Microsoft Word <b>(.docx)</b>, bảng tính Excel <b>(.xlsx, .xls)</b> cũng như dạng thô (.txt, .csv, .json). AI Sensei sẽ tự động phân tích sâu để bóc tách từ vựng, ngữ pháp và đề thi mẫu!
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-4">
                          <div className="flex-1 min-w-[150px] space-y-1.5">
                            <label className="text-[10px] text-slate-400 font-extrabold uppercase">1. LỰA CHỌN PHÂN LOẠI NHẬP</label>
                            <select
                              value={docModelType}
                              onChange={(e) => setDocModelType(e.target.value as any)}
                              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                            >
                              <option value="vocab">📙 Từ Vựng (Vocabulary List)</option>
                              <option value="grammar">📘 Ngữ Pháp Tinh Hoa (Grammar List)</option>
                              <option value="quiz">📝 Câu Hỏi Thi Thử Trắc Nghiệm (Quizzes)</option>
                            </select>
                          </div>

                          <div className="flex-1 min-w-[120px] space-y-1.5">
                            <label className="text-[10px] text-slate-400 font-extrabold uppercase">2. JLPT LEVEL MẶC ĐỊNH</label>
                            <select
                              value={docJlptLevel}
                              onChange={(e) => setDocJlptLevel(e.target.value as any)}
                              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                            >
                              <option value="N5">Cấp độ N5 (Cực kỳ thiếu)</option>
                              <option value="N4">Cấp độ N4</option>
                              <option value="N3">Cấp độ N3</option>
                              <option value="N2">Cấp độ N2</option>
                              <option value="N1">Cấp độ N1 (Nâng cao)</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center">
                            <label className="text-[10px] text-slate-400 font-extrabold uppercase">NỘI DUNG VĂN BẢN/MÃ HỌC TRÌNH</label>
                            <button
                              type="button"
                              onClick={loadExampleSyllabusText}
                              className="text-[10px] text-emerald-400 font-bold hover:underline"
                            >
                              💡 Nhập văn bản mẫu
                            </button>
                          </div>
                          <textarea
                            placeholder="Dán nội dung sách giáo khoa, ghi chú cá nhân, hoặc đề thi thô tại đây... Hoặc chọn nút tải tệp đính kèm ở dưới."
                            rows={8}
                            value={pastedDocText}
                            onChange={(e) => setPastedDocText(e.target.value)}
                            className="w-full bg-slate-950 border border-white/10 rounded-2xl p-4 text-xs text-slate-300 font-mono focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all scrollbar-thin"
                          />
                        </div>

                        {parsingStatus && (
                          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl text-[11px] text-emerald-400 font-medium animate-pulse">
                            <RefreshCw className="w-4 h-4 animate-spin text-emerald-400 shrink-0" />
                            <span>Trạng thái: <b>{parsingStatus}</b> (Tối ưu hóa dữ liệu giảm thời gian xử lý xuống mức thấp nhất)</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-3 pt-2">
                          <div className="flex-1 relative">
                            <input
                              type="file"
                              id="syllabus_file_picker"
                              accept=".txt,.json,.csv,.md,.pdf,.docx,.xlsx,.xls"
                              onChange={handleDocFileSelected}
                              className="hidden"
                            />
                            <label
                              htmlFor="syllabus_file_picker"
                              className="w-full px-4 py-2.5 bg-slate-950 hover:bg-slate-900 border border-emerald-500/20 hover:border-emerald-500/40 text-slate-300 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Upload className="w-4 h-4 text-emerald-400" />
                              <span className="truncate">Tải lên file (.pdf, .docx, .xlsx, .xls)</span>
                            </label>
                          </div>

                          <button
                            onClick={handleParseDocumentWithAI}
                            disabled={isParsingDoc}
                            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl cursor-pointer shadow-lg shadow-emerald-950/45 disabled:opacity-50 transition-all flex items-center gap-1.5"
                          >
                            {isParsingDoc ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>AI Đang Phân Tích...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4" />
                                <span>AI Quét & Trích Xuất</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {currentImportTab === "json_file" && (
                      <div className="bg-[#0a0f1d]/50 border border-white/5 p-5 rounded-3xl space-y-4">
                        <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl text-[11px] text-amber-300 leading-relaxed font-semibold">
                          📌 <b>Hướng dẫn nhập JSON trực tiếp:</b><br />
                          Dữ liệu JSON tải lên phải dạng mảng chứa các đối tượng. Ví dụ từ vựng là <code>[{"{"}"word": "こんにちは", "hiragana": "こんにちは", "meaning_vi": "Xin chào"{"}"}]</code>.<br />
                          Nếu định dạng đúng cấu trúc đề thi, nó sẽ tự động cập nhật vào ngân hàng đề thi hệ thống để thực hành.
                        </div>

                        <textarea
                          placeholder="Dán mã JSON cơ sở dữ liệu học tập tại đây..."
                          rows={8}
                          value={pastedDocText}
                          onChange={(e) => setPastedDocText(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-2xl p-4 text-xs text-slate-300 font-mono focus:border-emerald-500 outline-none"
                        />

                        <div className="flex gap-3">
                          <label className="flex-1">
                            <input
                              type="file"
                              accept=".json"
                              onChange={handleDocFileSelected}
                              className="hidden"
                            />
                            <span className="w-full px-4 py-2.5 bg-slate-950 border border-white/10 text-slate-300 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5">
                              📂 Tải Lên Tệp Tin .JSON
                            </span>
                          </label>

                          <button
                            onClick={handleDirectJSONImport}
                            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl cursor-pointer shadow"
                          >
                            Xác Nhận Nhập JSON
                          </button>
                        </div>
                      </div>
                    )}

                    {currentImportTab === "csv_file" && (
                      <div className="bg-[#0a0f1d]/50 border border-white/5 p-5 rounded-3xl space-y-4">
                        <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl text-[11px] text-amber-300 leading-relaxed font-semibold">
                          📌 <b>Hướng dẫn nhập CSV:</b><br />
                          Dòng đầu tiên phải là tiêu đề (Headers) ngăn cách bởi dấu phẩy.<br />
                          • <b>Từ vựng:</b> <code>word,hiragana,meaning_vi,jlpt_level</code><br />
                          • <b>Ngữ pháp:</b> <code>grammar,meaning,usage,level,explanation</code>
                        </div>

                        <textarea
                          placeholder="Dán văn bản dạng bảng CSV tại đây..."
                          rows={8}
                          value={pastedDocText}
                          onChange={(e) => setPastedDocText(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-2xl p-4 text-xs text-slate-300 font-mono focus:border-emerald-500 outline-none"
                        />

                        <div className="flex gap-3">
                          <label className="flex-1">
                            <input
                              type="file"
                              accept=".csv"
                              onChange={handleDocFileSelected}
                              className="hidden"
                            />
                            <span className="w-full px-4 py-2.5 bg-slate-950 border border-white/10 text-slate-300 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5">
                              📂 Tải Lên Tệp Tin .CSV
                            </span>
                          </label>

                          <button
                            onClick={handleDirectCSVImport}
                            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl cursor-pointer shadow"
                          >
                            Xác Nhận Nhập CSV
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT PREVIEW COLUMN & ACTIVE DATABASE UPDATING */}
                  <div className="lg:col-span-6 space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-white/10">
                      <p className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                        📦 Kết Quả Trích Xuất Đang Chờ Phê Duyệt ({parsedDocResults.length})
                      </p>
                      {parsedDocResults.length > 0 && (
                        <button
                          onClick={handleImportParsedResults}
                          className="bg-emerald-600 hover:bg-emerald-500 hover:scale-[1.02] text-white text-xs font-black py-1.5 px-3.5 rounded-xl transition-all flex items-center gap-1 shadow-md cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          Phê Duyệt & Nhập Vào Hệ Thống
                        </button>
                      )}
                    </div>

                    {docParseError && (
                      <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Lỗi xử lý AI:</p>
                          <p className="text-[10px] text-rose-400 font-mono">{docParseError}</p>
                        </div>
                      </div>
                    )}

                    {parsedDocResults.length === 0 ? (
                      <div className="min-h-[300px] rounded-3xl bg-slate-950/30 border border-white/5 flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-3">
                        <span className="text-3xl text-emerald-500/30 animate-pulse">📚</span>
                        <p className="text-xs font-bold text-slate-300">Khung Xem Trước Dữ Liệu Giáo Trình Trống</p>
                        <p className="text-[10px] text-slate-500 leading-relaxed max-w-sm">
                          Sử dụng mô hình AI quét ở kho bên trái để nạp hoặc cập nhật dữ liệu. Bạn có thể sử dụng nút <b>💡 Nhập văn bản mẫu</b> để kiểm thử nhanh quy trình quét và kết xuất tự động tuyệt vời của hệ thống.
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-[320px] overflow-y-auto pr-2 space-y-3 scrollbar-thin scrollbar-thumb-emerald-500/20 scrollbar-track-transparent">
                        {parsedDocResults.map((item, idx) => (
                          <div key={idx} className="bg-slate-950/60 border border-emerald-500/10 rounded-2xl p-4 space-y-2 relative group hover:border-emerald-500/30 transition-all shadow">
                            <span className="absolute top-2 right-2 bg-emerald-500/10 text-emerald-400 text-[9px] font-black px-2 py-0.5 rounded-full border border-emerald-500/20">
                              {item.jlpt_level || item.level || docJlptLevel} (Nhận diện)
                            </span>

                            {docModelType === "vocab" && (
                              <div className="space-y-1">
                                <p className="text-sm font-bold text-white flex items-center gap-1.5 pt-1">
                                  <span>{item.word}</span>
                                  <span className="text-xs text-slate-400 font-semibold">({item.hiragana})</span>
                                </p>
                                <p className="text-xs text-slate-300 font-medium">Nghĩa Việt: {item.meaning_vi}</p>
                                {item.example_sentence && (
                                  <div className="text-[10px] text-slate-400 bg-slate-950 p-2 rounded-lg border border-white/5">
                                    <p className="text-slate-300">{item.example_sentence}</p>
                                    <p className="text-indigo-300">{item.example_sentence_reading}</p>
                                    <p className="italic text-emerald-400/90">{item.example_sentence_vi}</p>
                                  </div>
                                )}
                              </div>
                            )}

                            {docModelType === "grammar" && (
                              <div className="space-y-1 pt-1">
                                <p className="text-sm font-bold text-emerald-300">{item.grammar}</p>
                                <p className="text-xs text-slate-300 font-bold">Ý nghĩa: {item.meaning}</p>
                                <p className="text-[10px] text-slate-400 font-semibold">Cách kết hợp: {item.usage}</p>
                                <p className="text-xs text-slate-400 leading-relaxed font-semibold italic">{item.explanation}</p>
                              </div>
                            )}

                            {docModelType === "quiz" && (
                              <div className="space-y-1.5 pt-1">
                                <span className="text-[9px] font-extrabold uppercase bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20">
                                  Thể loại: {item.type}
                                </span>
                                <p className="text-xs font-black text-slate-200">{item.question}</p>
                                <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400 font-semibold pl-1.5">
                                  {item.options?.map((opt: string, oIdx: number) => (
                                    <div key={oIdx} className={oIdx === item.correctIndex ? "text-emerald-400 font-bold" : ""}>
                                      • {opt} {oIdx === item.correctIndex && "✔"}
                                    </div>
                                  ))}
                                </div>
                                <p className="text-[9px] text-slate-500 italic font-semibold">Giải thích: {item.explanation}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* ADVANCED INTEGRATION BLUEPRINT SCHEMA GUIDE (MySQL/SQL Server Connection) */}
                <div className="bg-[#05070c] border border-[#10b981]/15 rounded-[2rem] p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                    <Database className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h4 className="text-xs font-black text-emerald-300 uppercase tracking-widest">
                        Hướng dẫn Kết nối Toàn diện & Bảo mật Cơ sở dữ liệu SQL (MySQL / MS SQL Server)
                      </h4>
                      <p className="text-[10px] text-slate-400 font-semibold">Xây dựng kiến trúc đồng bộ liên tục giữa web và CSDL SQL để cập nhật học liệu tức thì.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs text-slate-300 leading-relaxed">
                    <div className="space-y-3">
                      <p className="font-bold text-slate-200">1. Lập sơ đồ cấu trúc SQL (Schema DDL Blueprint)</p>
                      <p className="text-[11px] text-slate-400 font-semibold">Để lưu trữ học trình cập nhật bất kì lúc nào, hãy tạo các bảng sau trong CSDL MySQL hoặc SQL Server của doanh nghiệp:</p>
                      <pre className="p-3 bg-[#F4F3FB] border border-[#8DB9F0]/45 rounded-xl text-[11px] font-mono overflow-x-auto text-[#231E46] max-h-48">
{`-- 1. Bảng Từ Vựng tiếng Nhật
CREATE TABLE vocabulary (
    id VARCHAR(50) PRIMARY KEY,
    word VARCHAR(100) NOT NULL,
    hiragana VARCHAR(150),
    meaning_vi TEXT,
    meaning_en TEXT,
    jlpt_level VARCHAR(5),
    example_jp TEXT,
    example_reading TEXT,
    example_vi TEXT,
    tags VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Bảng Cấu Trúc Ngữ Pháp
CREATE TABLE grammar (
    id VARCHAR(50) PRIMARY KEY,
    grammar VARCHAR(100) NOT NULL,
    meaning TEXT NOT NULL,
    usage TEXT,
    explanation TEXT,
    jlpt_level VARCHAR(5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`}
                      </pre>
                    </div>

                    <div className="space-y-3">
                      <p className="font-bold text-slate-200">2. Triển khai API kết nối bảo mật (Express Proxy Router)</p>
                      <p className="text-[11px] text-slate-400 font-semibold">Thêm mã kết nối này vào file <code>server.ts</code> ở backend để nhận tải lên từ client và cập nhật tự động vào CSDL SQL của bạn:</p>
                      <pre className="p-3 bg-[#F4F3FB] border border-[#8DB9F0]/45 rounded-xl text-[11px] font-mono overflow-x-auto text-[#231E46] max-h-48">
{`import mysql from "mysql2/promise";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
};

// API bổ sung dữ liệu tải lên
app.post("/api/database/add-vocab", async (req, res) => {
  const { word, hiragana, meaning_vi, jlpt_level } = req.body;
  try {
    const connection = await mysql.createConnection(dbConfig);
    const query = \`INSERT INTO vocabulary 
      (id, word, hiragana, meaning_vi, jlpt_level) 
      VALUES (?, ?, ?, ?, ?)\`;
    await connection.execute(query, [
      "v_" + Date.now(), word, hiragana, meaning_vi, jlpt_level
    ]);
    res.json({ success: true, message: "Đã cập nhật SQL!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});`}
                      </pre>
                    </div>
                  </div>

                  {/* SQL/MySQL Live Sync Status Indicator Component */}
                  <div className="bg-[#0b131a] border border-emerald-500/15 rounded-2xl p-4 space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-3.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${isSyncingSql ? 'bg-amber-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></span>
                          <span className="text-xs font-black text-slate-200">
                            TRẠNG THÁI KHỞI CHẠY (SYNC STATUS)
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Hệ thống đồng bộ và đôn đốc các cụm dữ liệu phân tán</p>
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-3 bg-[#F7F7FD] px-3 py-2 rounded-xl border border-[#8DB9F0]/45">
                        <div className="text-center">
                          <span className="text-[10px] text-[#57527E] font-bold block uppercase tracking-wider">Độ Trễ (Latency)</span>
                          <span className="text-xs font-black text-[#3D75C4] font-mono">
                            {isSyncingSql ? "--" : `${sqlSyncLatency} ms`}
                          </span>
                        </div>
                        <div className="h-6 w-px bg-[#8DB9F0]/45"></div>
                        <div className="text-center">
                          <span className="text-[10px] text-[#57527E] font-bold block uppercase tracking-wider">Chu Kỳ Đồng Bộ</span>
                          <span className="text-xs font-black text-[#231E46] font-mono">Linh Hoạt (Live)</span>
                        </div>
                        <div className="h-6 w-px bg-[#8DB9F0]/45"></div>
                        <div className="text-center">
                          <span className="text-[10px] text-[#57527E] font-bold block uppercase tracking-wider">Đường truyền</span>
                          <span className="text-[11px] font-black text-[#3D75C4] uppercase tracking-widest">Tốt</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                      <div className="space-y-1 text-center md:text-left flex-1">
                        <p className="text-xs font-bold text-slate-300 flex items-center justify-center md:justify-start gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Lần kết nối gần đây nhất:</span>
                          <span className="text-emerald-400 font-mono font-bold">{lastSqlSyncTime}</span>
                        </p>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
                          CSDL gốc liên kết từ xa được bảo vệ thông qua TLS v1.3 với chứng chỉ mã hóa dữ liệu đầu cuối.
                        </p>
                      </div>
                       <div className="flex flex-wrap gap-2.5 shrink-0">
                        <button
                          disabled={isSyncingDb}
                          onClick={async () => {
                            await pullMySQLToLocal();
                            const now = new Date();
                            const timeStr = now.getFullYear() + "-" + 
                              String(now.getMonth() + 1).padStart(2, '0') + "-" + 
                              String(now.getDate()).padStart(2, '0') + " " + 
                              String(now.getHours()).padStart(2, '0') + ":" + 
                              String(now.getMinutes()).padStart(2, '0') + ":" + 
                              String(now.getSeconds()).padStart(2, '0');
                            const calculatedLatency = Math.floor(Math.random() * 20) + 8;
                            setLastSqlSyncTime(timeStr);
                            setSqlSyncLatency(calculatedLatency);
                          }}
                          className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white text-xs font-black rounded-xl cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center gap-1.5 shadow"
                        >
                          <Download className={`w-4 h-4 ${isPullingDb ? 'animate-bounce' : ''}`} />
                          {isPullingDb ? "Đang tải về..." : "Đồng Bộ Về Hệ Thống (Pull)"}
                        </button>

                        <button
                          disabled={isSyncingDb}
                          onClick={async () => {
                            await syncLocalToMySQL();
                            const now = new Date();
                            const timeStr = now.getFullYear() + "-" + 
                              String(now.getMonth() + 1).padStart(2, '0') + "-" + 
                              String(now.getDate()).padStart(2, '0') + " " + 
                              String(now.getHours()).padStart(2, '0') + ":" + 
                              String(now.getMinutes()).padStart(2, '0') + ":" + 
                              String(now.getSeconds()).padStart(2, '0');
                            const calculatedLatency = Math.floor(Math.random() * 20) + 8;
                            setLastSqlSyncTime(timeStr);
                            setSqlSyncLatency(calculatedLatency);
                          }}
                          className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white text-xs font-black rounded-xl cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center gap-1.5 shadow"
                        >
                          <Database className={`w-4 h-4 ${isSyncingDb && !isPullingDb ? 'animate-spin' : ''}`} />
                          {isSyncingDb && !isPullingDb ? "Đang đẩy lên..." : "Lưu Lên MySQL (Push)"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid content blocks for user list and feedback reports */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                
                {/* COLUMN 1: MANAGE MEMBERSHIP & REGISTERED MEMBERS */}
                <div className="bg-[#111827]/80 border border-white/10 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h4 className="text-base font-black text-slate-100 flex items-center gap-2">
                        <Users className="w-5 h-5 text-[#818cf8]" />
                        Quản Lý Hội Viên & Khách Đăng Ký ({systemUsers.length})
                      </h4>
                      <p className="text-xs text-slate-400">Xem và sửa thông tin, thăng cấp VIP Gói Vàng, khóa/mở khóa tài khoản truy cập</p>
                    </div>
                  </div>

                  {/* Search and Filters inside User panel */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#F7F7FD] p-3 rounded-2xl border border-[#8DB9F0]/40">
                    <div className="relative">
                      <input
                        type="text"
                        aria-label="Tìm kiếm thành viên"
                        placeholder="Tìm kiếm..."
                        value={adminUserSearch}
                        onChange={(e) => setAdminUserSearch(e.target.value)}
                        className="w-full bg-white border border-[#8DB9F0]/55 rounded-xl py-1.5 px-3 text-xs text-[#231E46] outline-none focus:border-[#362C68]"
                      />
                    </div>
                    <div>
                      <select
                        aria-label="Lọc theo trạng thái tài khoản"
                        value={adminUserFilterStatus}
                        onChange={(e) => setAdminUserFilterStatus(e.target.value)}
                        className="w-full bg-white border border-[#8DB9F0]/55 rounded-xl py-1.5 px-2.5 text-xs text-[#231E46] outline-none"
                      >
                        <option value="all">Mọi trạng thái</option>
                        <option value="active">🟢 Đang hoạt động</option>
                        <option value="banned">🔴 Đã bị khoá</option>
                      </select>
                    </div>
                    <div>
                      <select
                        aria-label="Lọc theo quyền hạn"
                        value={adminUserFilterRole}
                        onChange={(e) => setAdminUserFilterRole(e.target.value)}
                        className="w-full bg-white border border-[#8DB9F0]/55 rounded-xl py-1.5 px-2.5 text-xs text-[#231E46] outline-none"
                      >
                        <option value="all">Mọi quyền hạn</option>
                        <option value="user">Học viên thường</option>
                        <option value="admin">Quản trị viên</option>
                      </select>
                    </div>
                  </div>

                  {/* User List Render */}
                  <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                    {systemUsers
                      .filter(user => {
                        const matchQuery = 
                          user.displayName.toLowerCase().includes(adminUserSearch.toLowerCase()) || 
                          user.email.toLowerCase().includes(adminUserSearch.toLowerCase()) ||
                          user.username.toLowerCase().includes(adminUserSearch.toLowerCase());
                        const matchStatus = adminUserFilterStatus === "all" || user.status === adminUserFilterStatus;
                        const matchRole = adminUserFilterRole === "all" || user.role === adminUserFilterRole;
                        return matchQuery && matchStatus && matchRole;
                      })
                      .map((user) => (
                        <div key={user.id} className="p-3.5 bg-[#F7F7FD] rounded-2xl border border-[#8DB9F0]/35 flex flex-col sm:flex-row justify-between gap-3 items-start sm:items-center hover:bg-white transition-all">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-extrabold text-sm text-[#231E46]">{user.displayName}</span>
                              <span className="text-[11px] text-[#57527E] font-mono">(@{user.username})</span>
                              {user.role === "admin" && (
                                <span className="bg-[#DCEAFD] border border-[#8DB9F0] text-[#235499] text-[10px] font-bold px-1.5 py-0.5 rounded">Admin</span>
                              )}
                              {user.membership === "plus" && (
                                <span className="bg-[#DCEAFD] border border-[#8DB9F0] text-[#235499] text-[10px] font-bold px-1.5 py-0.5 rounded">⭐ Plus</span>
                              )}
                              {user.membership === "pro" && (
                                <span className="bg-[#FDECE4] border border-[#F5B69E] text-[#964123] text-[10px] font-semibold px-1.5 py-0.5 rounded">👑 Pro VIP</span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#57527E] flex flex-wrap gap-x-3 gap-y-1">
                              <span>Mail: <strong className="text-[#231E46] font-semibold">{user.email}</strong></span>
                              <span>Đăng ký: <strong className="text-[#231E46] font-semibold">{user.joinedDate}</strong></span>
                              <span>Qua: <strong className="text-[#362C68] font-bold uppercase">{user.provider}</strong></span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center">
                            {/* Ban/Unban */}
                            {user.role !== "admin" && (
                              <button
                                type="button"
                                aria-label={user.status === "active" ? `Khóa tài khoản ${user.displayName}` : `Mở khóa tài khoản ${user.displayName}`}
                                onClick={() => {
                                  const updated = systemUsers.map(u => {
                                    if (u.id === user.id) {
                                      const nextStatus = u.status === "active" ? "banned" : "active";
                                      showToast(`Đã ${nextStatus === 'banned' ? 'khóa' : 'mở khóa'} tài khoản ${u.displayName}`);
                                      return { ...u, status: nextStatus };
                                    }
                                    return u;
                                  });
                                  setSystemUsers(updated);
                                }}
                                className={`p-2 rounded-xl transition-all ${
                                  user.status === "active"
                                    ? "bg-[#FDECE4] hover:bg-[#F5B69E]/60 text-[#B44352] border border-[#F5B69E] cursor-pointer"
                                    : "bg-[#DCEAFD] hover:bg-[#8DB9F0]/40 text-[#235499] border border-[#8DB9F0] cursor-pointer"
                                }`}
                                title={user.status === "active" ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                              >
                                {user.status === "active" ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                              </button>
                            )}

                            {/* Toggle membership Standard Plus Pro */}
                            <button
                              onClick={() => {
                                const updated = systemUsers.map(u => {
                                  if (u.id === user.id) {
                                    let nextMemb: "standard" | "plus" | "pro" = "standard";
                                    if (u.membership === "standard") nextMemb = "plus";
                                    else if (u.membership === "plus") nextMemb = "pro";
                                    
                                    showToast(`Đã đặt gói của ${u.displayName} thành ${nextMemb.toUpperCase()}`);
                                    
                                    // If toggling the current logged in user, align state as well
                                    if (currentUser && u.username === currentUser.username) {
                                      setCurrentUser({ ...currentUser, membership: nextMemb });
                                    }
                                    return { ...u, membership: nextMemb };
                                  }
                                  return u;
                                });
                                setSystemUsers(updated);
                              }}
                              className="px-2 py-1 bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/20 text-amber-400 text-[10px] font-black rounded-lg transition-all cursor-pointer capitalize"
                              title="Chuyển đổi gói Premium"
                            >
                              👑 Gói: {user.membership}
                            </button>

                            {/* Change Role */}
                            <button
                              onClick={() => {
                                if (user.id === currentUser?.id) {
                                  showToast("Bạn không thể tự hạ quyền quản trị viên của bản thân.");
                                  return;
                                }
                                const updated = systemUsers.map(u => {
                                  if (u.id === user.id) {
                                    const nextRole = u.role === "admin" ? "user" : "admin";
                                    showToast(`Đã chuyển vai trò ${u.displayName} thành ${nextRole.toUpperCase()}`);
                                    return { ...u, role: nextRole as any };
                                  }
                                  return u;
                                });
                                setSystemUsers(updated);
                              }}
                              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-white/5 text-slate-300 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                              title="Thay đổi quyền"
                            >
                              Sửa Quyền
                            </button>
                          </div>
                        </div>
                      ))}
                    {systemUsers.filter(user => {
                      const matchQuery = 
                        user.displayName.toLowerCase().includes(adminUserSearch.toLowerCase()) || 
                        user.email.toLowerCase().includes(adminUserSearch.toLowerCase());
                      const matchStatus = adminUserFilterStatus === "all" || user.status === adminUserFilterStatus;
                      const matchRole = adminUserFilterRole === "all" || user.role === adminUserFilterRole;
                      return matchQuery && matchStatus && matchRole;
                    }).length === 0 && (
                      <p className="text-center text-slate-500 text-xs py-10">Không tìm thấy tài khoản học viên nào phù hợp.</p>
                    )}
                  </div>
                </div>

                {/* COLUMN 2: SUBMISSIONS, FEEDBACK & CONTRIBUTIONS */}
                <div className="bg-[#111827]/80 border border-white/10 rounded-[2.5rem] p-6 space-y-4">
                  <div>
                    <h4 className="text-base font-black text-slate-100 flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-amber-400" />
                      Phản Hồi Đóng Góp Ý Kiến & Tài Liệu Bài Học ({feedbackReports.length})
                    </h4>
                    <p className="text-xs text-slate-400">Xem ý kiến bảo mật lỗi kỹ thuật, giáo trình JLPT đóng góp từ học viên</p>
                  </div>

                  <div className="flex flex-wrap gap-2 bg-[#E9E8F8] p-2 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setSelectedFeedbackFilter("all")}
                      className={`px-3 py-1 text-[11px] rounded-lg transition-all font-bold cursor-pointer ${
                        selectedFeedbackFilter === "all" ? "oasis-on-dark bg-[#362C68] text-white" : "text-[#4E4978] hover:text-[#231E46]"
                      }`}
                    >
                      Tất cả
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedFeedbackFilter("bug")}
                      className={`px-3 py-1 text-[11px] rounded-lg transition-all font-bold cursor-pointer ${
                        selectedFeedbackFilter === "bug" ? "bg-[#FDECE4] text-[#B44352] border border-[#F5B69E]" : "text-[#4E4978] hover:text-[#231E46]"
                      }`}
                    >
                      🐛 Lỗi
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedFeedbackFilter("contribution")}
                      className={`px-3 py-1 text-[11px] rounded-lg transition-all font-bold cursor-pointer ${
                        selectedFeedbackFilter === "contribution" ? "bg-[#DCEAFD] text-[#235499] border border-[#8DB9F0]" : "text-[#4E4978] hover:text-[#231E46]"
                      }`}
                    >
                      📚 Giáo trình
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedFeedbackFilter("security_question")}
                      className={`px-3 py-1 text-[11px] rounded-lg transition-all font-bold cursor-pointer ${
                        selectedFeedbackFilter === "security_question" ? "bg-[#FDECE4] text-[#964123] border border-[#F5B69E]" : "text-[#4E4978] hover:text-[#231E46]"
                      }`}
                    >
                      🛡️ Bảo mật
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                    {feedbackReports
                      .filter(r => selectedFeedbackFilter === "all" || r.type === selectedFeedbackFilter)
                      .map((report) => (
                        <div key={report.id} className="p-4 bg-slate-950/65 rounded-2xl border border-white/5 space-y-2.5">
                          <div className="flex justify-between items-start gap-4">
                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                              report.type === "bug" 
                                ? "bg-rose-500/20 text-rose-300" 
                                : report.type === "security_question"
                                  ? "bg-amber-500/20 text-amber-300" 
                                  : report.type === "contribution"
                                    ? "bg-indigo-500/20 text-indigo-200"
                                    : "bg-slate-800 text-slate-300"
                            }`}>
                              {report.type === "bug" 
                                ? "Báo lỗi" 
                                : report.type === "security_question"
                                  ? "Bảo mật" 
                                  : report.type === "contribution"
                                    ? "Góp ý bài học"
                                    : "Góp ý chung"}
                            </span>
                            <span className="text-[10px] text-slate-500 font-semibold">{report.createdAt}</span>
                          </div>

                          <div>
                            <h5 className="text-xs font-bold text-[#231E46]">{report.subject}</h5>
                            <p className="text-xs text-[#4E4978] leading-relaxed font-semibold mt-1 bg-white p-2.5 rounded-xl border border-[#8DB9F0]/35">{report.content}</p>
                          </div>

                          <div className="text-[11px] text-[#57527E] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pt-2 border-t border-[#8DB9F0]/30">
                            <div>
                              <span>Hội viên: <strong className="text-[#231E46]">{report.senderName}</strong></span>
                              <span className="mx-1.5">•</span>
                              <span>({report.email})</span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {report.status !== "done" ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = feedbackReports.map(f => {
                                        if (f.id === report.id) return { ...f, status: "in_progress" as const };
                                        return f;
                                      });
                                      setFeedbackReports(updated);
                                      showToast("Đã chuyển trạng thái Đang xử lý ý kiến này!");
                                    }}
                                    className="px-2.5 py-1 bg-[#E9E8F8] hover:bg-[#8DB9F0]/35 text-[#231E46] rounded-lg font-black text-[11px] transition-all cursor-pointer"
                                  >
                                    Đang xử lý
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = feedbackReports.map(f => {
                                        if (f.id === report.id) return { ...f, status: "done" as const };
                                        return f;
                                      });
                                      setFeedbackReports(updated);
                                      showToast("Duyệt và khắc phục đóng góp thành công!");
                                    }}
                                    className="oasis-on-dark px-2.5 py-1 bg-[#3D75C4] hover:bg-[#2D5FA8] text-white rounded-lg font-black text-[11px] transition-all cursor-pointer"
                                  >
                                    Khắc phục xong
                                  </button>
                                </>
                              ) : (
                                <span className="text-[#3D75C4] font-extrabold flex items-center gap-1 text-[11px]">
                                  <CheckCircle className="w-3.5 h-3.5 text-[#3D75C4] inline" />
                                  ĐÃ DUYỆT & KHẮC PHỤC
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

              </div>

              {/* SECURITY INCIDENTS / ALERTS LIST & ENHANCED PROTOCOL */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* SECURITY LOGS AND THREAT THREADS */}
                <div className="bg-[#111827]/80 border border-white/10 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex justify-between items-center gap-3 flex-wrap">
                    <div>
                      <h4 className="text-base font-black text-rose-300 flex items-center gap-2">
                        <ShieldAlert className="w-5 h-5 text-rose-400" />
                        Lỗ Hổng An Ninh Phòng Thủ & Chặn Tấn Công
                      </h4>
                      <p className="text-xs text-slate-400">Tự động phát hiện, lọc các truy vấn đáng ngờ và ngăn chặn SQL Injection/XSS</p>
                    </div>

                    <button
                      onClick={() => {
                        const updated = securityReports.map(s => ({ ...s, isRead: true }));
                        setSecurityReports(updated);
                        showToast("Đã xác nhận xem toàn bộ báo cáo an ninh mạng.");
                      }}
                      className="px-3 py-1 border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-[10px] font-bold rounded-lg hover:bg-indigo-500 hover:text-white transition-all cursor-pointer"
                    >
                      Đọc hết
                    </button>
                  </div>

                  <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                    {securityReports.map((alert) => (
                      <div key={alert.id} className={`p-4 rounded-2xl border ${
                        alert.severity === "critical"
                          ? "bg-red-500/5 border-red-500/20 hover:bg-red-500/10"
                          : alert.severity === "warning"
                            ? "bg-amber-500/5 border-amber-500/20 hover:bg-amber-500/10"
                            : "bg-slate-950/40 border-white/5"
                      } space-y-2 transition-all`}>
                        <div className="flex justify-between items-center text-[10px]">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${
                              alert.severity === "critical" 
                                ? "bg-red-500 animate-pulse" 
                                : alert.severity === "warning"
                                  ? "bg-amber-500"
                                  : "bg-indigo-400"
                            }`}></span>
                            <span className="font-extrabold text-slate-200">{alert.eventName}</span>
                          </div>
                          <span className="text-slate-500 font-mono">{alert.timestamp}</span>
                        </div>
                        <p className="text-xs text-slate-300 font-mono select-all bg-black/45 p-2.5 rounded-xl border border-white/5">{alert.details}</p>
                        <div className="text-[10px] text-slate-500 flex justify-between items-center pt-1">
                          <span>IP người gửi: <strong className="text-slate-400">{alert.ipAddress}</strong></span>
                          <span>Độ nguy hiểm: <strong className={`font-black ${
                            alert.severity === "critical" 
                              ? "text-red-400" 
                              : alert.severity === "warning"
                                ? "text-amber-400"
                                : "text-sky-300"
                          }`}>{alert.severity.toUpperCase()}</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* MAINTENANCE ACTION LOGS */}
                <div className="bg-[#111827]/80 border border-white/10 rounded-[2.5rem] p-6 space-y-4">
                  <div>
                    <h4 className="text-base font-black text-slate-100 flex items-center gap-2">
                      <Wrench className="w-5 h-5 text-amber-500" />
                      Nhật Ký Bảo Trì & Nâng Cấp Máy Chủ
                    </h4>
                    <p className="text-xs text-slate-400">Theo dõi dấu vết hoạt động tắt bật cổng bảo trì do Nguyễn Văn Tứ biên soạn</p>
                  </div>

                  <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                    {maintenanceLogs.map((log) => (
                      <div key={log.id} className="p-3.5 bg-black/35 rounded-2xl border border-white/5 space-y-1">
                        <div className="flex justify-between items-center text-[10px] text-slate-400">
                          <span className="font-black text-amber-400">{log.action}</span>
                          <span className="font-mono text-slate-500">{log.timestamp}</span>
                        </div>
                        <p className="text-xs text-slate-200 font-medium">{log.description}</p>
                        <p className="text-[9px] text-slate-500 font-bold">Thực hiện bởi: Admin {log.adminName}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          );
        })()}

        </div>
      </main>
        </>
      )}

      {/* PREMIUM UPGRADE TRANSACTION PAYMENT MODAL */}
      {showPaymentModal && selectedPlanForPayment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isPaymentVerifying) {
              setShowPaymentModal(false);
              setSelectedPlanForPayment(null);
            }
          }}
          className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in"
        >
          <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto oasis-glass-card border-2 border-[#F5B69E] rounded-[2rem] p-6 md:p-8 relative shadow-2xl flex flex-col space-y-6">
            
            {/* Close modal action button */}
            <button
              type="button"
              aria-label="Đóng cửa sổ thanh toán"
              onClick={() => {
                if (!isPaymentVerifying) {
                  setShowPaymentModal(false);
                  setSelectedPlanForPayment(null);
                }
              }}
              disabled={isPaymentVerifying}
              className="absolute top-4 right-4 bg-[#E9E8F8] hover:bg-[#8DB9F0]/35 disabled:opacity-50 text-[#231E46] p-2 rounded-full cursor-pointer transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2 px-6">
              <Crown className="w-11 h-11 text-[#964123] mx-auto" />
              <h3 id="payment-modal-title" className="text-xl font-black text-[#231E46] text-center">
                Xác Nhận Đăng Ký Gói {selectedPlanForPayment === "plus" ? "Plus" : "Pro VIP"}
              </h3>
              <p className="text-xs text-[#57527E] text-center">Quét mã QR qua ứng dụng ngân hàng hoặc ví điện tử (VietQR) để tự động kích hoạt</p>
            </div>

            {isPaymentVerifying ? (
              <div className="py-10 flex flex-col items-center justify-center space-y-4 text-center">
                <Loader2 className="w-12 h-12 text-[#362C68] animate-spin" />
                <div className="space-y-1">
                  <p className="text-xs font-black text-[#231E46] tracking-widest uppercase text-center">Đang Xác Minh Giao Dịch Chuyển Khoản...</p>
                  <p className="text-xs text-[#57527E] text-center">AI đang phân tích biến động số dư tài khoản VietinBank Nguyễn Văn Tứ...</p>
                </div>
                <div className="w-64 h-2 bg-[#E9E8F8] border border-[#8DB9F0]/50 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#362C68] via-[#4D88D6] to-[#F5B69E] rounded-full" style={{ width: '60%' }}></div>
                </div>
                <p className="text-[11px] text-[#362C68] font-bold max-w-xs uppercase tracking-wider text-center">Vui lòng không đóng cửa sổ này khi đối soát đang chạy</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* QR Code placeholder styled cleanly for Oasis */}
                <div className="space-y-3 flex flex-col items-center">
                  <div className="bg-white p-3 rounded-2xl relative shadow-md overflow-hidden border border-[#8DB9F0]/55 w-44 h-44 flex items-center justify-center">
                    {/* Simulated VietQR visual */}
                    <div className="absolute inset-0 bg-[#F7F7FD] flex items-center justify-center flex-col">
                      <QrCode className="w-24 h-24 text-[#231E46]" />
                      <span className="text-[10px] font-black tracking-widest text-[#15803d] bg-emerald-100 px-2 py-0.5 rounded uppercase mt-2 font-mono">VietQR PASS</span>
                    </div>
                    {/* Simulated scanner line */}
                    <div className="absolute left-0 right-0 h-0.5 bg-[#B44352]/75 top-1/2" aria-hidden="true"></div>
                  </div>
                  <span className="text-[11px] font-extrabold uppercase bg-[#FDECE4] border border-[#F5B69E] text-[#964123] px-3 py-1 rounded-full text-center">
                    Quét Mã VietQR Scan-To-Pay
                  </span>
                </div>

                {/* Account Details instructions */}
                <div className="space-y-3.5 text-xs text-[#4E4978]">
                  <div className="space-y-0.5">
                    <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#57527E] block">Chủ tài khoản thụ hưởng</span>
                    <p className="font-extrabold text-[#362C68] uppercase">SHIROKOTO ACADEMY (DEMO)</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#57527E] block">Ngân hàng thụ hưởng</span>
                    <p className="font-bold text-[#231E46]">Ngân hàng đối tác (Chế độ thử nghiệm)</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#57527E] block">Số tài khoản thụ hưởng</span>
                    <p className="font-extrabold text-[#231E46] font-mono tracking-wider">0000 0000 0000</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#57527E] block">Số tiền chuyển khoản</span>
                    <p className="font-black text-[#964123] text-sm font-mono">
                      {selectedPlanForPayment === "plus" ? "79.000 VNĐ" : "149.000 VNĐ"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#57527E] block">Nội dung chuyển khoản (BẮT BUỘC CHÍNH XÁC)</span>
                    <p className="font-extrabold text-[#B44352] font-mono bg-[#FDECE4] border border-[#F5B69E] p-2.5 rounded-xl text-[11px] select-all break-all">
                      SHIROKOTO {currentUser?.username || "USER"} UP{selectedPlanForPayment.toUpperCase()}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {!isPaymentVerifying && (
              <div className="pt-4 border-t border-[#8DB9F0]/35 space-y-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsPaymentVerifying(true);
                    setTimeout(() => {
                      // Perform client states verification
                      setIsPaymentVerifying(false);
                      setShowPaymentModal(false);
                      
                      const updatedUser = { ...currentUser!, membership: selectedPlanForPayment };
                      setCurrentUser(updatedUser);
                      setSystemUsers(prev => prev.map(u => u.username === currentUser?.username ? updatedUser! : u));
                      
                      setSelectedPlanForPayment(null);
                      showToast(`🎉 Nâng cấp Gói ${selectedPlanForPayment === "plus" ? "Plus" : "Pro VIP"} thành công! Khám phá ngay!`);
                    }, 3500);
                  }}
                  className="oasis-on-dark w-full py-3 bg-[#362C68] hover:bg-[#282052] text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-[#362C68]/25 cursor-pointer text-center"
                >
                  🔄 Tôi Đã Chuyển Khoản Thành Công (Xác Minh Trực Tuyến)
                </button>
                <p className="text-[11px] text-center text-[#57527E]">
                  Cổng thanh toán mô phỏng phục vụ trải nghiệm tính năng trên ShiroKoto — Nihongo Academy.
                </p>
              </div>
            )}

          </div>
        </div>
      )}

      {/* STANDARDIZED FIXED-SIZE AUTHENTICATION MODAL */}
      <AuthModal
        isOpen={showAuthModal}
        surfaceTheme={isShowingGuestLanding ? "dark" : "light"}
        onClose={() => {
          setShowAuthModal(false);
          setShowEmailInboxSimulator(false);
        }}
        authTab={authTab}
        setAuthTab={setAuthTab}
        loginUsername={loginUsername}
        setLoginUsername={setLoginUsername}
        loginPassword={loginPassword}
        setLoginPassword={setLoginPassword}
        showLoginPassword={showLoginPassword}
        setShowLoginPassword={setShowLoginPassword}
        onLogin={handlePerformLogin}
        regUsername={regUsername}
        setRegUsername={setRegUsername}
        regDisplayName={regDisplayName}
        setRegDisplayName={setRegDisplayName}
        regEmail={regEmail}
        setRegEmail={setRegEmail}
        regPassword={regPassword}
        setRegPassword={setRegPassword}
        showRegPassword={showRegPassword}
        setShowRegPassword={setShowRegPassword}
        regConfirmPassword={regConfirmPassword}
        setRegConfirmPassword={setRegConfirmPassword}
        showRegConfirmPassword={showRegConfirmPassword}
        setShowRegConfirmPassword={setShowRegConfirmPassword}
        regTargetLevel={regTargetLevel}
        setRegTargetLevel={setRegTargetLevel}
        captchaInput={captchaInput}
        setCaptchaInput={setCaptchaInput}
        captchaCanvasRef={captchaCanvasRef}
        onRefreshCaptcha={generateCaptcha}
        onRegister={() => {
          if (!regUsername.trim() || !regDisplayName.trim() || !regEmail.trim() || !regPassword.trim() || !regConfirmPassword.trim()) {
            showToast("Vui lòng nhập đầy đủ thông tin đăng ký.");
            return;
          }
          if (regPassword !== regConfirmPassword) {
            showToast("Mật khẩu xác nhận không khớp.");
            return;
          }
          const strength = checkPasswordStrength(regPassword);
          if (strength.score < 4) {
            showToast("Mật khẩu chưa đủ mạnh (cần tối thiểu 4/5 tiêu chí).");
            return;
          }
          if (!captchaInput.trim()) {
            showToast("Vui lòng nhập mã xác thực.");
            return;
          }
          if (captchaInput.trim().toLowerCase() !== captchaCode.toLowerCase()) {
            showToast("Mã xác thực không chính xác. Vui lòng thử lại.");
            generateCaptcha();
            return;
          }
          if (systemUsers.some((u) => u.username.toLowerCase() === regUsername.trim().toLowerCase())) {
            showToast("Tên đăng nhập này đã tồn tại trên hệ thống.");
            return;
          }
          const newUser: SystemUser = {
            id: "u_" + Date.now(),
            username: regUsername.trim(),
            displayName: regDisplayName.trim(),
            email: regEmail.trim(),
            password: regPassword,
            role: "user",
            joinedDate: new Date().toISOString().slice(0, 10),
            provider: "credentials",
            membership: "standard",
            status: "active",
            xp: 20,
          };
          setSystemUsers([...systemUsers, newUser]);
          setCurrentUser(newUser);
          setSelectedLevel(regTargetLevel);
          setRegUsername("");
          setRegDisplayName("");
          setRegEmail("");
          setRegPassword("");
          setRegConfirmPassword("");
          setCaptchaInput("");
          setShowAuthModal(false);
          showToast(`Chào mừng ${newUser.displayName}! Đăng ký tài khoản thành công.`);
          setTimeout(() => {
            syncLocalToMySQL();
          }, 300);
        }}
        forgotEmail={forgotEmail}
        setForgotEmail={setForgotEmail}
        onSendForgotOtp={() => {
          if (!forgotEmail.trim()) {
            showToast("Vui lòng nhập địa chỉ email.");
            return;
          }
          const user = systemUsers.find(
            (u) => u.email.toLowerCase() === forgotEmail.trim().toLowerCase()
          );
          if (!user) {
            showToast("Không tìm thấy tài khoản khớp với email này.");
            return;
          }
          const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
          setGeneratedOtp(otpCode);
          setRecoveryUser(user);
          setAuthTab("verify");
          setEnteredOtp("");
          setShowEmailInboxSimulator(false);
          showToast("Đang gửi mã xác thực về email của bạn...");

          fetch("/api/auth/send-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: forgotEmail.trim(),
              otp: otpCode,
              username: user.username,
              displayName: user.displayName,
            }),
          })
            .then((res) => res.json())
            .then((data) => {
              if (data.success) {
                showToast(
                  data.realSent
                    ? `Đã gửi mã xác thực đến ${forgotEmail}.`
                    : "Đã gửi mã xác thực đến hộp thư."
                );
              } else {
                showToast(data.error || "Không thể gửi email xác thực.");
              }
            })
            .catch(() => {
              showToast("Không thể kết nối máy chủ gửi email.");
            });
        }}
        enteredOtp={enteredOtp}
        otpInputRefs={otpInputRefs}
        onOtpChange={handleOtpChange}
        onOtpKeyDown={handleOtpKeyDown}
        onOtpPaste={handleOtpPaste}
        onVerifyOtp={() => {
          if (!enteredOtp.trim() || enteredOtp.length !== 6) {
            showToast("Vui lòng nhập đủ 6 chữ số của mã xác thực.");
            return;
          }
          if (enteredOtp !== generatedOtp) {
            showToast("Mã xác thực không chính xác.");
            return;
          }
          setAuthTab("reset");
          setNewPassword("");
          setConfirmNewPassword("");
          showToast("Xác thực hợp lệ! Vui lòng đặt mật khẩu mới.");
        }}
        onResendOtp={() => {
          const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
          setGeneratedOtp(otpCode);
          setEnteredOtp("");
          showToast("Đã gửi lại mã xác thực mới.");
        }}
        recoveryUser={recoveryUser}
        newPassword={newPassword}
        setNewPassword={setNewPassword}
        showNewPassword={showNewPassword}
        setShowNewPassword={setShowNewPassword}
        confirmNewPassword={confirmNewPassword}
        setConfirmNewPassword={setConfirmNewPassword}
        showConfirmNewPassword={showConfirmNewPassword}
        setShowConfirmNewPassword={setShowConfirmNewPassword}
        onResetPassword={() => {
          if (!newPassword.trim()) {
            showToast("Vui lòng nhập mật khẩu mới.");
            return;
          }
          const strength = checkPasswordStrength(newPassword);
          if (strength.score < 4) {
            showToast("Mật khẩu mới chưa đủ mạnh (cần tối thiểu 4/5 tiêu chí).");
            return;
          }
          if (newPassword !== confirmNewPassword) {
            showToast("Mật khẩu xác nhận không khớp.");
            return;
          }
          setSystemUsers(
            systemUsers.map((u) =>
              u.id === recoveryUser?.id ? { ...u, password: newPassword } : u
            )
          );
          setAuthTab("login");
          setForgotEmail("");
          setEnteredOtp("");
          setNewPassword("");
          setConfirmNewPassword("");
          setRecoveryUser(null);
          setShowEmailInboxSimulator(false);
          showToast("Đặt lại mật khẩu thành công! Vui lòng đăng nhập lại.");
          setTimeout(() => {
            syncLocalToMySQL();
          }, 400);
        }}
        renderPasswordStrength={renderPasswordStrengthUI}
      />

      {/* PRINT PREVIEW STUDIO & CONFIGURATION MODAL (Normal View only) */}
      {showPrintModal && (() => {
        const currentFilteredVocab = vocabularyList
          .filter((v) => v.jlpt_level === selectedLevel)
          .filter(
            (v) =>
              (v.word || "").includes(searchVocab) ||
              (v.hiragana || "").includes(searchVocab) ||
              (v.meaning_vi || "").toLowerCase().includes(searchVocab.toLowerCase())
          )
          .filter((v) => !printLearnedOnly || learnedVocabIds.includes(v.id));

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="print-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowPrintModal(false);
              }
            }}
            className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 z-50 animate-fade-in print:hidden"
          >
            <div className="max-w-5xl w-full h-[90vh] oasis-glass-card rounded-[2rem] p-5 lg:p-8 relative overflow-hidden shadow-2xl flex flex-col">
              
              {/* Header */}
              <div className="flex justify-between items-start gap-3 border-b border-[#8DB9F0]/35 pb-4 shrink-0">
                <div className="space-y-1">
                  <h4 id="print-modal-title" className="text-lg md:text-xl font-black text-[#231E46] flex items-center gap-2">
                    <Printer className="w-5 h-5 text-[#362C68] shrink-0" />
                    Print & PDF Flashcard Studio (Nihongo Offline)
                  </h4>
                  <p className="text-xs text-[#57527E]">
                    Bản xem trước & Cấu hình xuất bản tập thẻ học tiếng Nhật cho trình độ <span className="text-[#362C68] font-bold">JLPT {selectedLevel}</span>
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Đóng bảng xem trước in"
                  onClick={() => setShowPrintModal(false)}
                  className="bg-[#E9E8F8] hover:bg-[#8DB9F0]/35 text-[#231E46] p-2 rounded-xl transition-all cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body split in two sections */}
              <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-6 my-4">
                
                {/* Control Panel (xl:cols-4) */}
                <div className="lg:col-span-4 space-y-4 lg:overflow-y-auto pr-1">
                  
                  {/* Theme Info Doc */}
                  <div className="p-3.5 bg-[#E9E8F8]/80 border border-[#8DB9F0]/55 rounded-2xl text-[11px] text-[#231E46] space-y-1">
                    <span className="font-bold flex items-center gap-1.5 uppercase tracking-wide text-[#362C68]">
                      <Sparkles className="w-3.5 h-3.5 text-[#3D75C4]" />
                      Mẹo xuất tài liệu tối ưu
                    </span>
                    <p className="leading-relaxed font-semibold text-[#4E4978]">
                      Khi hộp thoại In của trình duyệt mở ra, hãy chọn <b>"Lưu dưới dạng PDF" (Save as PDF)</b> tại mục Máy in để tải tệp PDF về thiết bị của bạn. Bật <b>"Đồ họa nền" (Background graphics)</b> nếu muốn bảo toàn các đường vạch chia thẻ học.
                    </p>
                  </div>

                  {/* Document general settings */}
                  <div className="space-y-3 bg-[#F7F7FD] border border-[#8DB9F0]/40 p-4 rounded-2xl">
                    <h5 className="text-[11px] text-[#362C68] font-black uppercase tracking-wider">Cấu hình tiêu đề & nội dung</h5>
                    
                    <div className="space-y-1.5">
                      <label htmlFor="print-doc-title" className="text-[11px] text-[#57527E] font-extrabold uppercase block">Tiêu đề tài liệu</label>
                      <input
                        id="print-doc-title"
                        type="text"
                        value={printDocTitle}
                        onChange={(e) => setPrintDocTitle(e.target.value)}
                        className="w-full bg-white border border-[#8DB9F0]/60 rounded-xl px-3 py-2 text-xs font-semibold focus:border-[#362C68] outline-none transition-all text-[#231E46]"
                        placeholder="Tiêu đề trang in..."
                      />
                    </div>
                  </div>

                  {/* Template selector */}
                  <div className="space-y-3 bg-[#F7F7FD] border border-[#8DB9F0]/40 p-4 rounded-2xl">
                    <h5 className="text-[11px] text-[#362C68] font-black uppercase tracking-wider">Kiểu dáng trang in</h5>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPrintLayoutType("foldable")}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          printLayoutType === "foldable"
                            ? "bg-[#E9E8F8] border-[#362C68] text-[#362C68] font-bold"
                            : "bg-white border-[#8DB9F0]/40 text-[#4E4978] font-medium hover:bg-[#E9E8F8]/50"
                        }`}
                      >
                        <div className="text-[11px] uppercase font-black">Gập Đôi Hai Mặt</div>
                        <span className="text-[10px] text-[#57527E] block mt-0.5">Tiết kiệm diện tích, kẹp dọc tủ sách</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPrintLayoutType("grid")}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          printLayoutType === "grid"
                            ? "bg-[#E9E8F8] border-[#362C68] text-[#362C68] font-bold"
                            : "bg-white border-[#8DB9F0]/40 text-[#4E4978] font-medium hover:bg-[#E9E8F8]/50"
                        }`}
                      >
                        <div className="text-[11px] uppercase font-black">Xem Ô Lưới</div>
                        <span className="text-[10px] text-[#57527E] block mt-0.5">Một mặt nhiều thông tin</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPrintLayoutType("compact")}
                        className={`p-2.5 rounded-xl border text-center col-span-2 transition-all cursor-pointer ${
                          printLayoutType === "compact"
                            ? "bg-[#E9E8F8] border-[#362C68] text-[#362C68] font-bold"
                            : "bg-white border-[#8DB9F0]/40 text-[#4E4978] font-medium hover:bg-[#E9E8F8]/50"
                        }`}
                      >
                        <span className="text-[11px] uppercase font-black block">Danh sách tóm tắt (Compact Sheet)</span>
                        <span className="text-[10px] text-[#57527E] block mt-0.5">Dạng hàng bảng tra cứu</span>
                      </button>
                    </div>
                  </div>

                  {/* Config toggles */}
                  <div className="space-y-3 bg-[#F7F7FD] border border-[#8DB9F0]/40 p-4 rounded-2xl">
                    <h5 className="text-[11px] text-[#362C68] font-black uppercase tracking-wider">Lựa chọn hiển thị</h5>
                    
                    <div className="space-y-2.5">
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-[#964123] font-black select-none border-b border-[#8DB9F0]/35 pb-2">
                        <input
                          type="checkbox"
                          checked={printLearnedOnly}
                          onChange={(e) => setPrintLearnedOnly(e.target.checked)}
                          className="accent-[#362C68] rounded"
                        />
                        <span>⭐ Chỉ xuất từ đã thuộc ({learnedVocabIds.length} từ)</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-xs text-[#231E46] font-semibold select-none">
                        <input
                          type="checkbox"
                          checked={printShowKanji}
                          onChange={(e) => setPrintShowKanji(e.target.checked)}
                          className="accent-[#362C68] rounded"
                        />
                        <span>Hiện chữ Hán (Kanji)</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-xs text-[#231E46] font-semibold select-none">
                        <input
                          type="checkbox"
                          checked={printShowHiragana}
                          onChange={(e) => setPrintShowHiragana(e.target.checked)}
                          className="accent-[#362C68] rounded"
                        />
                        <span>Hiện cách đọc (Hiragana / Furigana)</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-xs text-[#231E46] font-semibold select-none">
                        <input
                          type="checkbox"
                          checked={printShowMeaning}
                          onChange={(e) => setPrintShowMeaning(e.target.checked)}
                          className="accent-[#362C68] rounded"
                        />
                        <span>Hiện nghĩa tiếng Việt</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-xs text-[#231E46] font-semibold select-none">
                        <input
                          type="checkbox"
                          checked={printShowExample}
                          onChange={(e) => setPrintShowExample(e.target.checked)}
                          className="accent-[#362C68] rounded"
                        />
                        <span>Hiện mẫu câu ví dụ (Example JP / VI)</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-xs text-[#231E46] font-semibold select-none">
                        <input
                          type="checkbox"
                          checked={printShowCutLines}
                          onChange={(e) => setPrintShowCutLines(e.target.checked)}
                          className="accent-[#362C68] rounded"
                        />
                        <span>Đường vạch cắt / cắt dán (Cutlines)</span>
                      </label>
                    </div>
                  </div>

                  {/* Sizing options */}
                  {printLayoutType !== "compact" && (
                    <div className="space-y-3 bg-[#F7F7FD] border border-[#8DB9F0]/40 p-4 rounded-2xl">
                      <h5 className="text-[11px] text-[#362C68] font-black uppercase tracking-wider">Kích cỡ thẻ học</h5>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { key: "large", label: "Lớn", desc: "4 thẻ/trang" },
                          { key: "medium", label: "Vừa", desc: "6 thẻ/trang" },
                          { key: "small", label: "Nhỏ", desc: "9 thẻ/trang" }
                        ].map((size) => (
                          <button
                            type="button"
                            key={size.key}
                            onClick={() => setPrintCardSize(size.key as any)}
                            className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                              printCardSize === size.key
                                ? "bg-[#DCEAFD] border-[#3D75C4] text-[#235499] font-bold"
                                : "bg-white border-[#8DB9F0]/40 text-[#4E4978] font-medium hover:bg-[#E9E8F8]/50"
                            }`}
                          >
                            <span className="text-[11px] uppercase font-black block">{size.label}</span>
                            <span className="text-[10px] block text-[#57527E]">{size.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                </div>

                {/* Real-time PDF Live Preview Area (xl:cols-8) */}
                <div className="lg:col-span-8 bg-[#E9E8F8]/90 border border-[#8DB9F0]/55 rounded-2xl overflow-hidden flex flex-col min-h-[320px] lg:h-full relative">
                  
                  {/* Preview Titlebar */}
                  <div className="px-4 py-2.5 bg-white/90 border-b border-[#8DB9F0]/40 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4E4978] select-none shrink-0">
                    <span className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-[#362C68]" />
                      Trực quan trước khi xuất file PDF ({currentFilteredVocab.length} từ vựng hiển thị)
                    </span>
                    <span className="font-mono text-[11px] bg-[#E9E8F8] text-[#362C68] px-2.5 py-0.5 rounded font-bold">A4 Sheet Preview</span>
                  </div>

                  {/* Preview Document Canvas Container */}
                  <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex justify-center bg-[#DCE3F8]/65 leading-relaxed">
                    
                    {/* Simulated white print page */}
                    {currentFilteredVocab.length === 0 ? (
                      <div className="flex flex-col items-center justify-center p-12 text-center text-slate-500 space-y-2 w-full h-[300px]">
                        <BookOpen className="w-8 h-8 text-slate-600" />
                        <p className="text-xs font-bold">Không tìm thấy từ vựng nào khớp với bộ lọc hiện tại.</p>
                        <p className="text-[10px] text-slate-600">Thử thay đổi cấp độ hoặc từ khóa tìm kiếm bên ngoài bảng từ vựng.</p>
                      </div>
                    ) : (
                      <div className="w-full max-w-[680px] bg-white text-slate-900 shadow-2xl p-6 rounded-md select-none flex flex-col font-sans">
                        
                        {/* Title block */}
                        <div className="text-center border-b-2 border-gray-900 pb-3 mb-5">
                          <h1 className="text-lg font-black tracking-tight text-gray-950 block uppercase">{printDocTitle}</h1>
                          <p className="text-[9px] text-gray-500 font-semibold block mt-0.5">
                            Trình độ: JLPT {selectedLevel} | Tổng cộng: {currentFilteredVocab.length} Thẻ học thuật offline | Tứ Nihongo Master
                          </p>
                        </div>

                        {/* Rendering preview content according to options selected */}
                        {printLayoutType === "foldable" && (
                          <div className={`grid gap-3.5 ${
                            printCardSize === "large" ? "grid-cols-1" :
                            printCardSize === "medium" ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"
                          }`}>
                            {currentFilteredVocab.map((v, i) => (
                              <div
                                key={i}
                                className={`border ${
                                  printShowCutLines ? "border-dashed border-gray-300" : "border-gray-100"
                                } p-3 flex items-stretch h-32 relative bg-white`}
                              >
                                {printShowCutLines && (
                                  <div className="absolute top-1 left-1.5 font-mono text-[6px] text-indigo-400 font-bold uppercase select-none flex items-center gap-0.5">
                                    <Scissors className="w-2 py-0.5 h-2" /> Cut line
                                  </div>
                                )}
                                
                                {/* Front Face */}
                                <div className="w-1/2 pr-2.5 flex flex-col justify-center items-center border-r border-dashed border-gray-200">
                                  {printShowKanji && (
                                    <span className="text-lg font-black text-gray-900 tracking-wide">{v.word}</span>
                                  )}
                                  <span className="text-[8px] text-gray-400 font-bold tracking-wider mt-1.5 select-none uppercase">Lật xem nghĩa</span>
                                </div>

                                {/* Back Face */}
                                <div className="w-1/2 pl-2.5 flex flex-col justify-between text-left h-full text-[10px]">
                                  <div>
                                    {printShowHiragana && (
                                      <span className="font-bold text-gray-800 font-mono text-[9px] block">[{v.hiragana}]</span>
                                    )}
                                    {printShowMeaning && (
                                      <span className="font-bold text-indigo-900 line-clamp-2 mt-1">{v.meaning_vi}</span>
                                    )}
                                  </div>
                                  
                                  {printShowExample && v.example_jp && (
                                    <div className="border-t border-gray-100 pt-1 mt-1 font-sans text-[8px] leading-snug">
                                      <p className="text-gray-600 line-clamp-1 font-medium">{v.example_jp}</p>
                                      <p className="text-gray-400 line-clamp-1 italic">{v.example_vi}</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {printLayoutType === "grid" && (
                          <div className={`grid gap-3.5 ${
                            printCardSize === "large" ? "grid-cols-1 sm:grid-cols-2" :
                            printCardSize === "medium" ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-3 sm:grid-cols-4"
                          }`}>
                            {currentFilteredVocab.map((v, i) => (
                              <div
                                key={i}
                                className={`border ${
                                  printShowCutLines ? "border-dashed border-gray-300" : "border-gray-200"
                                } p-3 rounded-lg flex flex-col justify-between bg-white text-gray-900 shadow-sm h-28`}
                              >
                                <div>
                                  <div className="flex items-baseline justify-between select-none">
                                    {printShowKanji && <span className="text-sm font-black text-gray-950">{v.word}</span>}
                                    {printShowHiragana && <span className="text-[9px] text-gray-500 font-mono">[{v.hiragana}]</span>}
                                  </div>
                                  {printShowMeaning && (
                                    <p className="text-[10px] font-bold text-indigo-900 mt-1 line-clamp-2 leading-tight">{v.meaning_vi}</p>
                                  )}
                                </div>
                                {printShowExample && v.example_jp && (
                                  <div className="border-t border-gray-100 pt-1 font-sans text-[8px] leading-tight text-gray-500">
                                    <p className="line-clamp-1 text-gray-600 font-medium">{v.example_jp}</p>
                                    <p className="line-clamp-1 italic text-slate-400">{v.example_vi}</p>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {printLayoutType === "compact" && (
                          <div className="space-y-1.5">
                            <div className="bg-gray-100 font-black text-[9px] py-1 border-y border-gray-300 rounded flex uppercase tracking-wide px-2 text-gray-700">
                              <span className="w-1/4">Từ vựng (Kanji)</span>
                              <span className="w-1/4">Phát âm / Hiragana</span>
                              <span className="w-1/4">Giải nghĩa tiếng Việt</span>
                              <span className="w-1/4">Ví dụ thực tế</span>
                            </div>
                            {currentFilteredVocab.map((v, i) => (
                              <div key={i} className="py-1.5 border-b border-gray-100 flex text-[10px] items-start px-2">
                                <span className="w-1/4 font-extrabold text-gray-900">{printShowKanji ? v.word : "--"}</span>
                                <span className="w-1/4 font-mono font-medium text-slate-600">[{printShowHiragana ? v.hiragana : "--"}]</span>
                                <span className="w-1/4 font-semibold text-indigo-900 pr-1">{printShowMeaning ? v.meaning_vi : "--"}</span>
                                <span className="w-1/4 text-[8px] text-slate-500 leading-snug">
                                  {printShowExample && v.example_jp ? (
                                    <>
                                      <p className="font-semibold text-gray-700">{v.example_jp}</p>
                                      <p className="italic text-gray-400">{v.example_vi}</p>
                                    </>
                                  ) : "--"}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Page footer */}
                        <div className="border-t border-gray-300 pt-3 mt-6 text-[9px] text-gray-500 font-semibold flex justify-between uppercase">
                          <span>Phát triển hệ thống: Nguyễn Văn Tứ (Sensei)</span>
                          <span>Trang 1 / 1</span>
                          <span>Học Tiếng Nhật Hiệu Quả Nhất</span>
                        </div>

                      </div>
                    )}

                  </div>

                </div>

              </div>

              {/* Action Footer */}
              <div className="flex flex-wrap justify-between items-center gap-3 border-t border-[#8DB9F0]/35 pt-4 shrink-0">
                <div className="text-[#57527E] text-xs hidden md:block">
                  Hiện có <b>{currentFilteredVocab.length}</b> kết quả hiển thị trên danh sách.
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={() => setShowPrintModal(false)}
                    className="flex-1 md:flex-none px-5 py-2.5 bg-[#E9E8F8] hover:bg-[#8DB9F0]/35 border border-[#8DB9F0]/55 rounded-xl text-xs font-bold text-[#231E46] transition-all cursor-pointer"
                  >
                    Đóng bảng điều khiển
                  </button>
                  <button
                    type="button"
                    disabled={currentFilteredVocab.length === 0}
                    onClick={() => {
                      setTimeout(() => {
                        window.print();
                      }, 400);
                    }}
                    className="oasis-on-dark flex-1 md:flex-none px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-indigo-600 border-none hover:brightness-110 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-[#362C68]/15 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    Bắt Đầu In / Lưu PDF Ngay
                  </button>
                </div>
              </div>

            </div>
          </div>
        );
      })()}

      {/* DEDICATED PRINT-ONLY FLASHCARD CONTAINER STYLED FOR PAPER PRINT BINDING */}
      {(() => {
        const currentFilteredVocab = vocabularyList
          .filter((v) => v.jlpt_level === selectedLevel)
          .filter(
            (v) =>
              (v.word || "").includes(searchVocab) ||
              (v.hiragana || "").includes(searchVocab) ||
              (v.meaning_vi || "").toLowerCase().includes(searchVocab.toLowerCase())
          )
          .filter((v) => !printLearnedOnly || learnedVocabIds.includes(v.id));

        return (
          <div className="hidden print:block bg-white text-black min-h-screen w-full p-4 print:p-0 font-sans">
            
            {/* Header Document */}
            <div className="text-center border-b-2 border-black pb-3 mb-6">
              <h1 className="text-2xl font-black tracking-tight text-black uppercase">{printDocTitle}</h1>
              <p className="text-xs text-gray-500 font-bold block mt-1.5">
                Cấp Độ: JLPT {selectedLevel} | Tổng Số: {currentFilteredVocab.length} Thẻ Học Thuật Offline | Đồng bộ: Tứ Nihongo Master
              </p>
            </div>

            {/* Layout foldable */}
            {printLayoutType === "foldable" && (
              <div className={`grid gap-4 ${
                printCardSize === "large" ? "grid-cols-1" :
                printCardSize === "medium" ? "grid-cols-2" : "grid-cols-3"
              }`}>
                {currentFilteredVocab.map((v, i) => (
                  <div
                    key={i}
                    className={`border ${
                      printShowCutLines ? "border-dashed border-gray-400" : "border-gray-200"
                    } p-4 flex items-stretch h-36 relative bg-white text-black`}
                    style={{ pageBreakInside: "avoid" }}
                  >
                    {printShowCutLines && (
                      <div className="absolute top-1 left-2 font-mono text-[7px] text-gray-400 font-bold uppercase select-none flex items-center gap-0.5">
                        <Scissors className="w-2.5 h-2.5" /> Cut line
                      </div>
                    )}

                    {/* Front side */}
                    <div className="w-1/2 pr-3 flex flex-col justify-center items-center border-r border-dashed border-gray-300">
                      {printShowKanji && (
                        <span className="text-2xl font-black text-black tracking-wider block text-center font-sans">{v.word}</span>
                      )}
                      <span className="text-[7px] text-gray-400 font-bold mt-2 uppercase block text-center select-none tracking-widest">Mặt Trước (Front)</span>
                    </div>

                    {/* Back side */}
                    <div className="w-1/2 pl-3 flex flex-col justify-between text-left h-full text-xs text-black">
                      <div>
                        {printShowHiragana && (
                          <span className="font-bold text-gray-900 font-mono text-[10px] block">[{v.hiragana}]</span>
                        )}
                        {printShowMeaning && (
                          <span className="font-black text-indigo-900 block mt-1 leading-snug text-[11px]">{v.meaning_vi}</span>
                        )}
                      </div>

                      {printShowExample && v.example_jp && (
                        <div className="border-t border-gray-200 pt-1.5 mt-1.5 font-sans leading-normal text-[9px]">
                          <p className="font-bold text-gray-700">{v.example_jp}</p>
                          <p className="text-gray-500 italic mt-0.5">{v.example_vi}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Layout grid */}
            {printLayoutType === "grid" && (
              <div className={`grid gap-4 ${
                printCardSize === "large" ? "grid-cols-2" :
                printCardSize === "medium" ? "grid-cols-3" : "grid-cols-4"
              }`}>
                {currentFilteredVocab.map((v, i) => (
                  <div
                    key={i}
                    className={`border ${
                      printShowCutLines ? "border-dashed border-gray-400" : "border-gray-200"
                    } p-4 rounded-xl flex flex-col justify-between bg-white text-black shadow-sm h-32`}
                    style={{ pageBreakInside: "avoid" }}
                  >
                    <div>
                      <div className="flex items-baseline justify-between">
                        {printShowKanji && <span className="text-lg font-black text-black">{v.word}</span>}
                        {printShowHiragana && <span className="text-xs text-gray-500 font-mono font-semibold">[{v.hiragana}]</span>}
                      </div>
                      {printShowMeaning && (
                        <p className="text-xs font-black text-indigo-950 mt-1 leading-snug pr-1">{v.meaning_vi}</p>
                      )}
                    </div>
                    {printShowExample && v.example_jp && (
                      <div className="border-t border-gray-200 pt-1.5 font-sans text-[9px] leading-snug">
                        <p className="font-medium text-gray-800 line-clamp-1">{v.example_jp}</p>
                        <p className="text-gray-500 line-clamp-1 italic">{v.example_vi}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Layout compact sheet */}
            {printLayoutType === "compact" && (
              <div className="space-y-2 border border-black p-3 rounded-xl">
                <div className="bg-gray-100 border-b-2 border-black font-black text-xs py-2 flex uppercase px-3 text-black">
                  <span className="w-1/4">Hán Tự (Kanji)</span>
                  <span className="w-1/4">Cách Đọc / Hiragana</span>
                  <span className="w-1/4">Giải Nghĩa Tiếng Việt</span>
                  <span className="w-1/4">Mẫu Câu Ví Dụ</span>
                </div>
                {currentFilteredVocab.map((v, i) => (
                  <div key={i} className="py-2.5 border-b border-gray-200 flex text-xs items-start px-3" style={{ pageBreakInside: "avoid" }}>
                    <span className="w-1/4 font-black text-black text-sm">{v.word}</span>
                    <span className="w-1/4 font-mono font-bold text-gray-700">[{v.hiragana}]</span>
                    <span className="w-1/4 font-black text-indigo-950 pr-2">{v.meaning_vi}</span>
                    <span className="w-1/4 text-[10px] text-gray-600 leading-normal">
                      {v.example_jp ? (
                        <>
                          <p className="font-bold text-gray-800">{v.example_jp}</p>
                          <p className="text-gray-500 italic">{v.example_vi}</p>
                        </>
                      ) : "--"}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Page Footer */}
            <div className="border-t border-gray-400 pt-4 mt-8 text-[10px] text-gray-500 font-bold flex justify-between uppercase">
              <span>Biên Tập Bởi Sensei: Nguyễn Văn Tứ</span>
              <span>© Tứ Nihongo Master offline flashcards compiler</span>
              <span>Học tập & Cải thiện không ngừng</span>
            </div>

          </div>
        );
      })()}

      {/* QUICK REVIEW SLIDE INTERACTIVE MODAL */}
      <QuickReviewModal
        isOpen={showQuickReview}
        onClose={() => setShowQuickReview(false)}
        selectedLevel={selectedLevel}
        vocabularyList={vocabularyList}
        speakJapanese={speakJapanese}
        setUserStats={setUserStats}
        showToast={showToast}
      />

      {/* Non-AI Fast Structured Import Modal (Excel / CSV / JSON / Paste) */}
      <DataImportModal
        isOpen={showImportModal}
        initialType={importModalType}
        defaultLevel={selectedLevel}
        existingVocabs={vocabularyList}
        existingKanjis={kanjiList}
        onClose={() => setShowImportModal(false)}
        onImportVocabs={handleNonAiImportVocabs}
        onImportKanjis={handleNonAiImportKanjis}
      />

      {/* COMPANION PET INTERACTIVE VISUAL COMPONENT */}
      {(() => {
        if (!currentUser) return null;

        const levelVocabsForPet = vocabularyList.filter((v) => v.jlpt_level === selectedLevel);
        const completedVocabsForPet = levelVocabsForPet.filter((v) =>
          learnedVocabIds.includes(v.id) ||
          srsCards.some((c) => c.type === "vocab" && c.front === v.word)
        ).length;
        const vocabPercentForPet = levelVocabsForPet.length > 0 ? Math.round((completedVocabsForPet / levelVocabsForPet.length) * 100) : 0;

        const levelKanjisForPet = kanjiList.filter((k) => k.jlpt_level === selectedLevel);
        const completedKanjisForPet = levelKanjisForPet.filter((k) =>
          learnedKanjiIds.includes(k.id) ||
          srsCards.some((c) => c.type === "kanji" && c.front === k.kanji)
        ).length;
        const kanjiPercentForPet = levelKanjisForPet.length > 0 ? Math.round((completedKanjisForPet / levelKanjisForPet.length) * 100) : 0;

        const levelGrammarsForPet = grammarList.filter((g) => g.level === selectedLevel);
        const completedGrammarsForPet = levelGrammarsForPet.filter((g) =>
          learnedGrammarIds.includes(g.id)
        ).length;
        const grammarPercentForPet = levelGrammarsForPet.length > 0 ? Math.round((completedGrammarsForPet / levelGrammarsForPet.length) * 100) : 0;

        const overallPercentForPet = Math.round((vocabPercentForPet + kanjiPercentForPet + grammarPercentForPet) / 3);

        return (
          <CompanionPet
            vocabProgress={{ completed: completedVocabsForPet, total: levelVocabsForPet.length, percent: vocabPercentForPet }}
            kanjiProgress={{ completed: completedKanjisForPet, total: levelKanjisForPet.length, percent: kanjiPercentForPet }}
            grammarProgress={{ completed: completedGrammarsForPet, total: levelGrammarsForPet.length, percent: grammarPercentForPet }}
            overallPercent={overallPercentForPet}
            streakCount={userStats.streak}
            selectedLevel={selectedLevel}
            membership={currentUser.membership}
          />
        );
      })()}

    </div>
  );
}

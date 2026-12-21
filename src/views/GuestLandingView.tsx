import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  Play,
  Search,
  Layers,
  BookOpen,
  Award,
  Sparkles,
  X,
  Compass,
  FileText,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";
import { ShiroKotoLogo } from "./components/ShiroKotoLogo";

type TargetTab =
  | "dashboard"
  | "vocab"
  | "kanji"
  | "grammar"
  | "srs"
  | "exams"
  | "ai-sensei"
  | "kaiwa"
  | "materials"
  | "community";

interface GuestLandingViewProps {
  onOpenAuth: (mode: "login" | "register") => void;
  onEnterDemo: (targetTab?: TargetTab, level?: "N5" | "N4" | "N3" | "N2" | "N1") => void;
}

interface HeroSlide {
  id: string;
  indexLabel: string;
  badge: string;
  titleLine1: string;
  titleLine2: string;
  titleHighlight: string;
  description: string;
  image: string;
  imagePosition: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "fuji-clouds",
    indexLabel: "01",
    badge: "VƯỢT KHỎI CÁCH HỌC TRUYỀN THỐNG",
    titleLine1: "Một góc nhìn",
    titleLine2: "cao hơn",
    titleHighlight: "về Tiếng Nhật.",
    description:
      "Khám phá lộ trình chinh phục JLPT N5 – N1 chuẩn mực, thẻ từ vựng kéo thả trực quan, không gian tập trung yên bình và cộng đồng cùng đam mê Nhật ngữ.",
    image: "/images/backgrounds/bg-dashboard.jpg",
    imagePosition: "object-[72%_42%]",
  },
  {
    id: "kyoto-autumn",
    indexLabel: "02",
    badge: "HỌC SÂU CÙNG BẢN SẮC NHẬT BẢN",
    titleLine1: "Nắm trọn",
    titleLine2: "tinh hoa ngôn ngữ",
    titleHighlight: "cùng ShiroKoto.",
    description:
      "Kết hợp thư viện Kanji đầy đủ bộ thủ, thuật toán lặp lại ngắt quãng SM-2 và kho đề thi thử sát chuẩn cấu trúc kỳ thi JLPT thực tế.",
    image: "/images/backgrounds/hero-guest.jpg",
    imagePosition: "object-[72%_center]",
  },
  {
    id: "fuji-clear",
    indexLabel: "03",
    badge: "TRỢ LÝ AI SENSEI ĐỒNG HÀNH 24/7",
    titleLine1: "Luyện tập đều,",
    titleLine2: "phản xạ chuẩn",
    titleHighlight: "mỗi ngày.",
    description:
      "Giải thích chi tiết từng cấu trúc ngữ pháp, dịch đọc hiểu song ngữ, sửa lỗi câu tự nhiên và rèn hội thoại Kaiwa theo đúng cấp độ của bạn.",
    image: "/images/backgrounds/bg-exams.jpg",
    imagePosition: "object-[70%_40%]",
  },
];

const JLPT_ROADMAP: {
  level: "N5" | "N4" | "N3" | "N2" | "N1";
  title: string;
  stats: string;
  desc: string;
}[] = [
  {
    level: "N5",
    title: "Nền Tảng Sơ Cấp",
    stats: "800+ từ · 100 Kanji",
    desc: "Làm chủ bảng chữ cái, mẫu câu giao tiếp cơ bản và cấu trúc câu cốt lõi.",
  },
  {
    level: "N4",
    title: "Sơ Trung Cấp",
    stats: "1.500+ từ · 300 Kanji",
    desc: "Đọc hiểu đoạn văn ngắn, làm chủ chia thể động từ và hội thoại hàng ngày.",
  },
  {
    level: "N3",
    title: "Trung Cấp Ứng Dụng",
    stats: "3.500+ từ · 650 Kanji",
    desc: "Bước ngoặt đọc báo, hiểu sắc thái tự nhiên và giao tiếp công việc tại Nhật.",
  },
  {
    level: "N2",
    title: "Thượng Cấp Chuyên Nghiệp",
    stats: "6.000+ từ · 1.000 Kanji",
    desc: "Đọc hiểu văn bản dài, kính ngữ chuẩn xác và phản xạ hội thoại lưu loát.",
  },
  {
    level: "N1",
    title: "Thành Thạo Bản Xứ",
    stats: "10.000+ từ · 2.000 Kanji",
    desc: "Phân tích nghị luận học thuật, văn phong tinh tế và chinh phục cấp độ cao nhất.",
  },
];

const FEATURE_CARDS: {
  icon: React.ReactNode;
  tag: string;
  title: string;
  desc: string;
  image: string;
  tab: TargetTab;
}[] = [
  {
    icon: <Layers className="w-4 h-4" />,
    tag: "TRÍ NHỚ DÀI HẠN",
    title: "Thẻ Từ Vựng Kéo Thả & SM-2",
    desc: "Giữ chuột kéo sang phải đánh dấu đã thuộc, kéo sang trái để tự động đưa vào lịch ôn lặp lại ngắt quãng khoa học.",
    image: "/images/backgrounds/bg-vocab.jpg",
    tab: "vocab",
  },
  {
    icon: <BookOpen className="w-4 h-4" />,
    tag: "HÁN TỰ ĐẦY ĐỦ",
    title: "Thư Viện Kanji & Luyện Viết",
    desc: "Tra cứu âm On, âm Kun, bộ thủ, từ ghép thực tế và bảng tập viết trực quan đồng bộ theo từng cấp độ N5 – N1.",
    image: "/images/backgrounds/bg-kanji.jpg",
    tab: "kanji",
  },
  {
    icon: <Award className="w-4 h-4" />,
    tag: "CHUẨN ĐỀ JLPT",
    title: "Phòng Ôn Luyện Đủ Dạng Bài",
    desc: "Rèn riêng Từ vựng, Kanji, Ngữ pháp dấu sao (★), Đọc hiểu song ngữ, Nghe hiểu và Đề tổng hợp tính giờ.",
    image: "/images/backgrounds/bg-srs.jpg",
    tab: "exams",
  },
  {
    icon: <Sparkles className="w-4 h-4" />,
    tag: "TRỢ LÝ 24/7",
    title: "AI Sensei & Phản Xạ Kaiwa",
    desc: "Phân biệt ngữ pháp dễ nhầm, sửa câu tiếng Nhật theo ngữ cảnh tự nhiên và thực hành hội thoại 1-1.",
    image: "/images/backgrounds/bg-ai-sensei.jpg",
    tab: "ai-sensei",
  },
];

export const GuestLandingView: React.FC<GuestLandingViewProps> = React.memo(({
  onOpenAuth,
  onEnterDemo,
}) => {
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [activeNav, setActiveNav] = useState<string>("home");
  const [showQuickJump, setShowQuickJump] = useState<boolean>(false);

  useEffect(() => {
    if (showQuickJump) return;
    const timer = setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [showQuickJump]);

  useEffect(() => {
    if (!showQuickJump) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowQuickJump(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showQuickJump]);

  const slide = HERO_SLIDES[activeSlideIdx];

  const scrollToSection = (id: string, navKey: string) => {
    setActiveNav(navKey);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0A2948] text-white font-sans overflow-x-hidden selection:bg-[#B4E33D] selection:text-[#07243B]">
      {/* =====================================================================
          SECTION 1: EXACT HERO MATCHING REFERENCE (Midnight Navy + Lime)
          Razor-sharp photo on right; selective blur + scrim ONLY behind text
          ===================================================================== */}
      <section className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-[#0A2948]">
        {/* Crisp Full-Bleed Background Images (ZERO blur on the photo itself) */}
        <div className="absolute inset-0 z-0">
          {HERO_SLIDES.map((s, idx) => (
            <img
              key={s.id}
              src={s.image}
              alt={s.titleHighlight}
              loading={idx === 0 ? "eager" : "lazy"}
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover ${s.imagePosition} transition-opacity duration-700 ease-out ${
                idx === activeSlideIdx
                  ? "opacity-100"
                  : "opacity-0 pointer-events-none"
              }`}
            />
          ))}

          {/* Smooth Midnight Ocean Navy Gradient protecting left text, keeping right Fuji/Pagoda 100% razor-sharp at 60 FPS */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(96deg, rgba(10,41,72,0.97) 0%, rgba(12,46,79,0.92) 34%, rgba(14,49,81,0.52) 54%, rgba(10,41,72,0.08) 74%, rgba(10,41,72,0.20) 100%)",
            }}
          />

          {/* Mobile contrast protection over bright right-side scenic photo */}
          <div className="md:hidden absolute inset-0 pointer-events-none bg-[#0A2948]/55" />

          {/* Top & Bottom subtle scrim so Navbar & Bottom Glass Strip always read cleanly */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(8,31,55,0.74) 0%, rgba(8,31,55,0.04) 22%, rgba(8,31,55,0.04) 72%, rgba(8,30,52,0.94) 100%)",
            }}
          />
        </div>

        {/* TOP TRANSPARENT NAVBAR */}
        <header className="relative z-20 w-full max-w-[1380px] mx-auto px-4 sm:px-6 md:px-12 pt-5 sm:pt-6 pb-4 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            aria-label="Về đầu trang ShiroKoto"
            onClick={() => {
              setActiveNav("home");
              setActiveSlideIdx(0);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4E33D] rounded-xl hover:opacity-95 transition min-w-0"
          >
            <span className="inline-flex sm:hidden">
              <ShiroKotoLogo variant="dark" size="sm" showWordmark showSubtitle />
            </span>
            <span className="hidden sm:inline-flex">
              <ShiroKotoLogo variant="dark" size="md" showWordmark showSubtitle />
            </span>
          </button>

          {/* Center Navigation Links with Chartreuse Lime Active Underline */}
          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-6 lg:gap-9">
            {[
              { id: "home", label: "Trang chủ", target: null },
              { id: "roadmap", label: "Lộ trình", target: "roadmap" },
              { id: "methods", label: "Trải nghiệm", target: "methods" },
              { id: "library", label: "Thư viện", target: "library" },
              { id: "join", label: "Tham gia", target: "join-cta" },
            ].map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!item.target) {
                      setActiveNav("home");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    } else {
                      scrollToSection(item.target, item.id);
                    }
                  }}
                  className={`relative py-2 text-sm font-semibold tracking-wide transition-colors cursor-pointer ${
                    isActive ? "text-white" : "text-white/80 hover:text-white"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-[#B4E33D] shadow-[0_0_10px_rgba(180,227,61,0.75)]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Circular Quick-Course Search + Dark Pill CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowQuickJump((v) => !v)}
              title="Chọn nhanh khóa học JLPT N5 – N1"
              aria-label={showQuickJump ? "Đóng chọn nhanh khóa học JLPT" : "Mở chọn nhanh khóa học JLPT"}
              aria-expanded={showQuickJump}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 backdrop-blur-md flex items-center justify-center text-white/95 transition-all cursor-pointer shrink-0"
            >
              {showQuickJump ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#071A2E]/92 hover:bg-[#0D2A47] border border-white/22 text-white text-xs sm:text-sm font-bold shadow-lg shadow-black/30 backdrop-blur-md transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
            >
              <span>Đăng nhập</span>
              <ArrowRight className="w-4 h-4 text-[#B4E33D]" />
            </button>
          </div>
        </header>

        {/* FLOATING QUICK COURSE JUMP BAR */}
        {showQuickJump && (
          <div className="relative z-30 w-full max-w-[1380px] mx-auto px-6 md:px-12">
            <div className="ml-auto max-w-xl bg-[#0B2844]/94 border border-[#B4E33D]/35 backdrop-blur-xl rounded-2xl p-4 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#C8D8E6]">
                <Compass className="w-4 h-4 text-[#B4E33D] shrink-0" />
                <span className="font-semibold">Vào xem nhanh theo cấp độ:</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(["N5", "N4", "N3", "N2", "N1"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onEnterDemo("dashboard", lvl)}
                    className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-white/10 hover:bg-[#B4E33D] text-white hover:text-[#07243B] border border-white/15 transition-all cursor-pointer"
                  >
                    JLPT {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MAIN HERO CONTENT */}
        <div className="relative z-20 flex-1 w-full max-w-[1380px] mx-auto px-6 md:px-12 py-8 md:py-12 flex items-center justify-between gap-8">
          <div className="max-w-xl space-y-6">
            {/* Pill Badge with Chartreuse Lime Dot */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0A2948]/80 border border-white/20 backdrop-blur-md shadow-md">
              <span className="w-2 h-2 rounded-full bg-[#B4E33D] shadow-[0_0_8px_#B4E33D]" />
              <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#DCE8F2]">
                {slide.badge}
              </span>
            </div>

            {/* 3-Line Display Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-black leading-[1.06] tracking-tight text-white drop-shadow-[0_6px_26px_rgba(4,16,30,0.45)]">
              <span className="block">{slide.titleLine1}</span>
              <span className="block">{slide.titleLine2}</span>
              <span className="block text-[#B4E33D]">{slide.titleHighlight}</span>
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base text-[#D7E6F2] leading-relaxed max-w-md font-medium drop-shadow-[0_2px_10px_rgba(4,16,30,0.4)]">
              {slide.description}
            </p>

            {/* Primary Lime CTA + Ghost Play CTA */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onOpenAuth("register")}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#B4E33D] hover:bg-[#C6F153] text-[#07243B] font-extrabold text-sm shadow-[0_12px_32px_-8px_rgba(180,227,61,0.55)] transition-all cursor-pointer active:scale-95"
              >
                <span>Bắt đầu học ngay</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              <button
                type="button"
                onClick={() => onEnterDemo("dashboard")}
                className="inline-flex items-center gap-3 px-4 py-2.5 rounded-full hover:bg-white/10 text-white font-semibold text-sm transition-all cursor-pointer group"
              >
                <span className="w-10 h-10 rounded-full bg-white/14 group-hover:bg-[#B4E33D]/25 border border-white/30 group-hover:border-[#B4E33D] backdrop-blur-md flex items-center justify-center transition-all">
                  <Play className="w-3.5 h-3.5 text-[#B4E33D] fill-[#B4E33D] ml-0.5" />
                </span>
                <span>Xem trải nghiệm</span>
              </button>
            </div>

            {/* Mobile Horizontal Slide Switcher */}
            <div role="group" aria-label="Chọn cảnh nền Hero" className="flex md:hidden items-center gap-2 pt-1">
              {HERO_SLIDES.map((s, idx) => {
                const isCurrent = idx === activeSlideIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Chọn cảnh nền ${s.indexLabel}`}
                    aria-pressed={isCurrent}
                    onClick={() => setActiveSlideIdx(idx)}
                    className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold border transition-all cursor-pointer ${
                      isCurrent
                        ? "bg-[#B4E33D]/20 border-[#B4E33D] text-[#B4E33D]"
                        : "bg-[#0A2948]/65 border-white/20 text-white/80 hover:text-white"
                    }`}
                  >
                    {s.indexLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Vertical Frosted Slide Rail (01 / 02 / 03) */}
          <div role="group" aria-label="Chọn cảnh nền Hero" className="hidden md:flex flex-col items-center gap-3 px-3 py-4 rounded-full bg-[#0A2948]/65 border border-white/22 backdrop-blur-xl shadow-xl">
            <span className="w-2 h-2 rounded-full bg-[#B4E33D] shadow-[0_0_8px_#B4E33D]" />
            <div className="w-px h-3 bg-white/20" />
            {HERO_SLIDES.map((s, idx) => {
              const isCurrent = idx === activeSlideIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Chọn cảnh nền ${s.indexLabel}`}
                  aria-pressed={isCurrent}
                  onClick={() => setActiveSlideIdx(idx)}
                  className={`text-xs font-mono font-bold px-1.5 py-1 rounded-full transition-all cursor-pointer ${
                    isCurrent
                      ? "text-[#B4E33D] scale-110"
                      : "text-white/80 hover:text-white"
                  }`}
                  title={`Cảnh ${s.indexLabel}`}
                >
                  {s.indexLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* BOTTOM FROSTED-GLASS 4-COLUMN BAR */}
        <div className="relative z-20 w-full max-w-[1380px] mx-auto px-4 sm:px-6 md:px-12 pb-7 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 divide-y sm:divide-y-0 md:divide-x divide-white/14 sm:[&>*:nth-child(-n+2)]:border-b sm:[&>*:nth-child(-n+2)]:border-white/14 md:[&>*:nth-child(-n+2)]:border-b-0 rounded-[1.75rem] bg-[#0C2C46]/76 border border-white/20 backdrop-blur-xl shadow-[0_18px_50px_-14px_rgba(4,16,30,0.65)] overflow-hidden">
            <button
              type="button"
              onClick={() => onEnterDemo("vocab")}
              className="flex items-center gap-3.5 px-5 py-4 text-left hover:bg-white/8 transition-all cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#B4E33D]/15 border border-[#B4E33D]/35 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Layers className="w-4 h-4 text-[#B4E33D]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">Từ vựng Swipe & SRS</p>
                <p className="text-[11px] text-[#D2E2F0] truncate">Kéo phải thuộc · Kéo trái ôn lại</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onEnterDemo("kanji")}
              className="flex items-center gap-3.5 px-5 py-4 text-left hover:bg-white/8 transition-all cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#B4E33D]/15 border border-[#B4E33D]/35 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <BookOpen className="w-4 h-4 text-[#B4E33D]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">Thư viện Kanji N5 – N1</p>
                <p className="text-[11px] text-[#D2E2F0] truncate">Bộ thủ · Âm On/Kun · Tập viết</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onEnterDemo("exams")}
              className="flex items-center gap-3.5 px-5 py-4 text-left hover:bg-white/8 transition-all cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#B4E33D]/15 border border-[#B4E33D]/35 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Award className="w-4 h-4 text-[#B4E33D]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">Luyện đề chuẩn JLPT</p>
                <p className="text-[11px] text-[#D2E2F0] truncate">Từ vựng · Ngữ pháp ★ · Đọc Nghe</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onEnterDemo("ai-sensei")}
              className="flex items-center gap-3.5 px-5 py-4 text-left hover:bg-white/8 transition-all cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#B4E33D]/15 border border-[#B4E33D]/35 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Sparkles className="w-4 h-4 text-[#B4E33D]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">Trợ lý AI Sensei 24/7</p>
                <p className="text-[11px] text-[#D2E2F0] truncate">Dịch câu · Sửa bài · Hỏi đáp tức thì</p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: LỘ TRÌNH JLPT N5 → N1 (Spacious Midnight Navy)
          ===================================================================== */}
      <section id="roadmap" className="py-20 md:py-24 bg-[#082038] border-t border-white/10">
        <div className="max-w-[1380px] mx-auto px-6 md:px-12 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#B4E33D]">
                <span className="w-2 h-2 rounded-full bg-[#B4E33D]" />
                LỘ TRÌNH CHUẨN HÓA
              </div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Năm chặng đường chinh phục JLPT
              </h2>
              <p className="text-sm sm:text-base text-[#C8D8E6]/85 leading-relaxed">
                Chọn đúng cấp độ mục tiêu — toàn bộ kho Từ vựng, Kanji, Ngữ pháp, Đề thi và Tài liệu sẽ tự động đồng bộ theo hành trình của bạn.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEnterDemo("dashboard", "N5")}
              className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#B4E33D] hover:text-white border-b border-[#B4E33D]/50 pb-1.5 self-start md:self-auto cursor-pointer transition-colors"
            >
              <span>Vào không gian học thử</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {JLPT_ROADMAP.map((item) => (
              <button
                key={item.level}
                type="button"
                onClick={() => onEnterDemo("dashboard", item.level)}
                className="group text-left p-6 rounded-3xl bg-[#0D2E4D]/75 hover:bg-[#123B61] border border-white/10 hover:border-[#B4E33D]/55 transition-all duration-200 flex flex-col justify-between gap-5 cursor-pointer shadow-lg shadow-black/15"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#B4E33D] text-[#07243B] text-xs font-black tracking-wider">
                      JLPT {item.level}
                    </span>
                    <ArrowRight className="w-4 h-4 text-white/40 group-hover:text-[#B4E33D] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <h3 className="text-base font-extrabold text-white">{item.title}</h3>
                  <p className="text-xs text-[#C8D8E6]/85 leading-relaxed">{item.desc}</p>
                </div>
                <div className="pt-3 border-t border-white/10 text-[11px] font-bold text-[#8DB9F0]">
                  {item.stats}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: 4 TRỤ CỘT TRẢI NGHIỆM (Sharp Photos + Selective Bottom Blur)
          ===================================================================== */}
      <section id="methods" className="py-20 md:py-24 bg-[#0A2948] border-t border-white/10">
        <div className="max-w-[1380px] mx-auto px-6 md:px-12 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#B4E33D]">
              <span className="w-2 h-2 rounded-full bg-[#B4E33D]" />
              TRẢI NGHIỆM HỌC TẬP
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Mọi công cụ cần thiết trong một không gian tinh gọn
            </h2>
            <p className="text-sm sm:text-base text-[#C8D8E6]/85">
              Hình ảnh sắc nét truyền cảm hứng Nhật Bản, kết hợp lớp kính mờ chọn lọc để chữ luôn nổi bật và dịu mắt.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FEATURE_CARDS.map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={() => onEnterDemo(card.tab)}
                className="group relative h-[320px] w-full text-left rounded-[2rem] overflow-hidden border border-white/15 hover:border-[#B4E33D]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4E33D] transition-all cursor-pointer shadow-2xl block"
              >
                {/* Crisp Full-Sharp Scenic Image */}
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {/* Hardware-accelerated bottom contrast scrim — top half stays 100% razor sharp at 60 FPS */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(10,41,72,0.10) 0%, rgba(10,41,72,0.32) 42%, rgba(7,26,46,0.94) 76%, rgba(7,26,46,0.99) 100%)",
                  }}
                />

                {/* Top Badge */}
                <div className="relative z-10 p-6 h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0A2948]/88 border border-white/20 text-[10px] font-extrabold tracking-[0.18em] uppercase text-[#B4E33D]">
                      {card.icon}
                      {card.tag}
                    </span>
                    <span className="w-9 h-9 rounded-full bg-[#0A2948]/88 border border-white/20 flex items-center justify-center text-white group-hover:bg-[#B4E33D] group-hover:text-[#07243B] transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>

                  {/* Crisp Legible Bottom Copy */}
                  <div className="space-y-2 max-w-lg">
                    <h3 className="text-xl font-black text-white">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-[#D7E6F2] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: KHO TÀI LIỆU & CỘNG ĐỒNG (Crisp Kyoto Autumn Feature Card)
          ===================================================================== */}
      <section id="library" className="py-20 md:py-24 bg-[#082038] border-t border-white/10">
        <div className="max-w-[1380px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Crisp Original Kyoto Autumn Temple Image with selective bottom-only blur */}
          <div className="lg:col-span-5">
            <div className="relative rounded-[2.2rem] overflow-hidden border border-white/18 shadow-2xl h-[360px]">
              <img
                src="/images/backgrounds/hero-guest.jpg"
                alt="Không gian học thuật Nhật Bản tại ShiroKoto"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(8,32,56,0.06) 45%, rgba(7,26,46,0.96) 100%)",
                }}
              />
              <div className="absolute bottom-6 left-6 right-6 space-y-1">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#B4E33D]">
                  SHIROKOTO LIBRARY
                </p>
                <p className="text-lg font-black text-white">
                  Giáo trình JLPT, sổ tay Kanji & kho đề luyện chọn lọc
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#B4E33D]">
              <span className="w-2 h-2 rounded-full bg-[#B4E33D]" />
              TÀI LIỆU & CỘNG ĐỒNG
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Nạp giáo trình cá nhân và luyện tập ngay trong một nền tảng
            </h2>
            <p className="text-sm sm:text-base text-[#C8D8E6]/88 leading-relaxed">
              Tải lên tài liệu PDF, file Excel từ vựng hoặc sử dụng kho giáo trình JLPT đã được phân loại sẵn — trích xuất từ vựng nhanh và đồng bộ trực tiếp vào bộ thẻ ôn tập.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {[
                "Kho PDF, Excel, Đề thi phân chia rõ N5 – N1",
                "Nạp từ vựng nhanh từ file, ảnh chụp hoặc danh sách",
                "Diễn đàn trao đổi ngữ pháp và kinh nghiệm thi thật",
                "Ghi nhận tiến độ và chuỗi ngày học tập liên tục",
              ].map((line) => (
                <div
                  key={line}
                  className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#0D2E4D]/75 border border-white/10"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#B4E33D] shrink-0 mt-0.5" />
                  <span className="text-xs text-[#E3EFF9] font-medium leading-relaxed">
                    {line}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onEnterDemo("materials")}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 text-xs font-extrabold text-white transition cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#B4E33D]" />
                <span>Xem kho tài liệu</span>
              </button>
              <button
                type="button"
                onClick={() => onEnterDemo("community")}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 text-xs font-extrabold text-white transition cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#B4E33D]" />
                <span>Diễn đàn học viên</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: FINAL CTA & CLEAN FOOTER
          ===================================================================== */}
      <section id="join-cta" className="py-20 bg-[#0A2948] border-t border-white/10">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Bắt đầu hành trình Nhật ngữ cùng{" "}
            <span className="text-[#B4E33D]">ShiroKoto</span>
          </h2>
          <p className="text-sm sm:text-base text-[#C8D8E6]/88 max-w-xl mx-auto">
            Tạo tài khoản miễn phí để lưu tiến độ thẻ từ vựng, chữ Hán, kết quả thi thử JLPT và nhận lịch ôn tập thông minh mỗi ngày.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onOpenAuth("register")}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#B4E33D] hover:bg-[#C6F153] text-[#07243B] font-extrabold text-sm shadow-[0_12px_32px_-8px_rgba(180,227,61,0.45)] transition cursor-pointer"
            >
              <span>Đăng ký miễn phí</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/28 hover:border-[#B4E33D] text-white font-bold text-sm transition cursor-pointer"
            >
              <span>Đăng nhập</span>
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-[#06182B] border-t border-white/10 py-8">
        <div className="max-w-[1380px] mx-auto px-6 md:px-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <ShiroKotoLogo variant="dark" size="sm" showWordmark showSubtitle />
          <p className="text-xs text-[#9BB4C9]">
            © 2026 ShiroKoto — Nihongo Academy. Nền tảng tự học tiếng Nhật N5 – N1.
          </p>
        </div>
      </footer>
    </div>
  );
});

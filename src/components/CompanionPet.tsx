import React, { useState, useEffect, useRef } from "react";
import { 
  X, 
  Sparkles, 
  Heart, 
  Flame, 
  Award, 
  HelpCircle, 
  CheckCircle2, 
  Volume2,
  Moon,
  Footprints,
  Maximize2,
  Minimize2,
  BookOpen,
  Lock
} from "lucide-react";

interface CompanionPetProps {
  vocabProgress: { completed: number; total: number; percent: number };
  kanjiProgress: { completed: number; total: number; percent: number };
  grammarProgress: { completed: number; total: number; percent: number };
  overallPercent: number;
  streakCount: number;
  selectedLevel: string;
  membership?: "standard" | "plus" | "pro";
}

type PetState = "happy" | "studying" | "sleeping" | "hungry" | "playing";

interface QuizOption {
  text: string;
  isCorrect: boolean;
}

interface PetQuiz {
  question: string;
  options: QuizOption[];
  explanation: string;
}

const GENERAL_QUIZZES: PetQuiz[] = [
  {
    question: "Đố bạn, từ 'お名前' (onamae) có nghĩa là gì?",
    options: [
      { text: "Tuổi tác", isCorrect: false },
      { text: "Tên của bạn/Họ tên", isCorrect: true },
      { text: "Địa chỉ", isCorrect: false }
    ],
    explanation: "Đúng rồi! 'Namae' là tên, thêm tiền tố lịch sự 'o' để hỏi tên người khác kính cẩn nhé! ✨"
  },
  {
    question: "Trợ từ nào thường dùng để chỉ chủ ngữ chủ đề chính?",
    options: [
      { text: "は (wa)", isCorrect: true },
      { text: "を (o)", isCorrect: false },
      { text: "に (ni)", isCorrect: false }
    ],
    explanation: "Chính xác! Trợ từ 'は' (phát âm là wa) biểu thị chủ đề đứng trước nó. 🌟"
  },
  {
    question: "Từ chào buổi trưa/chiều trong tiếng Nhật là gì?",
    options: [
      { text: "おはよう (Ohayou)", isCorrect: false },
      { text: "こんにちは (Konnichiwa)", isCorrect: true },
      { text: "こんばんは (Konbanwa)", isCorrect: false }
    ],
    explanation: "Tuyệt quá! 'Konnichiwa' là xin chào dùng vào ban ngày (từ buổi trưa đến chiều nè)! ☀️"
  },
  {
    question: "Chữ Hán '日' thường mang ý nghĩa gì?",
    options: [
      { text: "Mặt Trăng / Tháng", isCorrect: false },
      { text: "Mặt Trời / Ngày", isCorrect: true },
      { text: "Ngọn núi", isCorrect: false }
    ],
    explanation: "Đúng rồi! 'Nhật' (日) tức là mặt trời hay ngày, xuất hiện trong 日本 (Nhật Bản - nguồn gốc mặt trời)! 🇯🇵"
  },
  {
    question: "Đuôi động từ ở thể lịch sự phủ định là gì?",
    options: [
      { text: "~ます (~masu)", isCorrect: false },
      { text: "~ません (~masen)", isCorrect: true },
      { text: "~ました (~mashita)", isCorrect: false }
    ],
    explanation: "Chuẩn luôn! Đuôi '~masen' dùng để phủ định hành động ở thì hiện tại hoặc tương lai lịch sự. 📘"
  }
];

const COMPANION_QUOTES = [
  "Cố lên nhé! Mỗi ngày học một chút sẽ tích tiểu thành đại đó! ⛩️",
  "Hôm nay bạn siêu đẹp trai/xinh gái và tràn đầy năng lượng học tập nha! 🦊",
  "Động não một chút cùng tớ nào! Hãy luyện tập rèn phản xạ cùng Flashcard nhé! 📖",
  "Bạn có biết: Não bộ ghi nhớ lâu hơn 4 lần khi ôn tập ngắt quãng (SRS) không? 🧠",
  "Tứ-kun luôn ở đây cổ vũ bạn chinh phục đỉnh cao tiếng Nhật! 🐶🐾",
  "Nghỉ tay uống ngụm nước rồi tụi mình ôn luyện tiếp nha cậu ơi! 🥤"
];

export const CompanionPet: React.FC<CompanionPetProps> = ({
  vocabProgress,
  kanjiProgress,
  grammarProgress,
  overallPercent,
  streakCount,
  selectedLevel,
  membership = "standard"
}) => {
  const [petState, setPetState] = useState<PetState>("happy");
  const [bubbleText, setBubbleText] = useState<string>("");
  const [showBubble, setShowBubble] = useState<boolean>(true);
  const [activeQuiz, setActiveQuiz] = useState<PetQuiz | null>(null);
  const [quizStatus, setQuizStatus] = useState<"pending" | "correct" | "incorrect">("pending");
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [heartCount, setHeartCount] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Trigger bubble text rotation randomly or based on state
  const speakRandomQuote = () => {
    setActiveQuiz(null);
    setQuizStatus("pending");
    setSelectedOptionIdx(null);

    // Contextual notifications
    const rand = Math.random();
    if (rand < 0.25) {
      setBubbleText(`Chà! Cậu đã hoàn thành được ${overallPercent}% chương trình JLPT ${selectedLevel} rồi đấy! Tuyệt vời quá! 🎉`);
    } else if (rand < 0.45 && streakCount > 0) {
      setBubbleText(`Chuỗi học tập liên tục ${streakCount} ngày của cậu đỉnh thật sự! Giữ vững ngọn lửa này nhé! 🔥🐾`);
    } else if (rand < 0.6) {
      const vocabLeft = vocabProgress.total - vocabProgress.completed;
      if (vocabLeft > 0) {
        setBubbleText(`Chúng mình còn ${vocabLeft} từ vựng ${selectedLevel} chưa học. Làm vài lượt flashcard nhé ? 📖`);
      } else {
        setBubbleText(`Chúc mừng cậu đã nắm vững toàn bộ từ vựng ${selectedLevel}! Bạn thực sự là thiên tài! 🎖️`);
      }
    } else {
      const quote = COMPANION_QUOTES[Math.floor(Math.random() * COMPANION_QUOTES.length)];
      setBubbleText(quote);
    }
    
    setShowBubble(true);
    setIsSpeaking(true);
    setTimeout(() => setIsSpeaking(false), 2000);
  };

  const triggerQuiz = () => {
    const randomQuiz = GENERAL_QUIZZES[Math.floor(Math.random() * GENERAL_QUIZZES.length)];
    setActiveQuiz(randomQuiz);
    setQuizStatus("pending");
    setSelectedOptionIdx(null);
    setPetState("studying");
    setBubbleText("");
    setShowBubble(true);
  };

  const handleSelectOption = (idx: number, isCorrect: boolean) => {
    if (quizStatus !== "pending") return;
    setSelectedOptionIdx(idx);
    if (isCorrect) {
      setQuizStatus("correct");
      setPetState("playing");
      setHeartCount(prev => prev + 1);
      
      // Happy bark
      try {
        const synth = window.speechSynthesis;
        if (synth) {
          const utter = new SpeechSynthesisUtterance("Yatta!");
          utter.lang = "ja-JP";
          utter.rate = 1.1;
          synth.speak(utter);
        }
      } catch (e) {}
    } else {
      setQuizStatus("incorrect");
      setPetState("happy");
    }
  };

  // Setup periodic quotes
  useEffect(() => {
    // Initial greeting after 1.5 seconds
    const initialTimer = setTimeout(() => {
      setBubbleText(`Gâu! Chào cậu học viên chăm chỉ! Tớ là Kuri - chú chó Companion đồng hành cùng cậu học tập tốt hơn! 🐶❤️`);
      setShowBubble(true);
    }, 1500);

    // Periodic rotation
    timerRef.current = setInterval(() => {
      if (petState !== "sleeping" && !activeQuiz) {
        speakRandomQuote();
      }
    }, 45000); // 45 seconds

    return () => {
      clearTimeout(initialTimer);
      if (timerRef.current) clearInterval(timerRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [overallPercent, streakCount, selectedLevel]);

  // Idle fallback to sleep
  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setPetState("sleeping");
      setBubbleText("Khò khò... Kuri đang ngủ mơ thấy bánh xương vàng... Zzz...");
      setActiveQuiz(null);
    }, 300000); // Sleep after 5 mins of idle
  };

  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowMenu(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showMenu]);

  const handleAction = (action: "pet" | "feed" | "study" | "sleep" | "quiz") => {
    resetIdleTimer();
    setShowMenu(false);

    if (membership === "standard") {
      if (action !== "study" && action !== "sleep") {
        setBubbleText("Gâu! Tính năng này yêu cầu nâng cấp gói Star Plus ⭐ hoặc Pro VIP 👑. Hãy đăng ký nâng cấp để Kuri được quấn quýt bên cậu nhiều hơn nhé! 🔒🐾");
        setShowBubble(true);
        setPetState("happy");
        return;
      }
    } else if (membership === "plus") {
      if (action === "feed" || action === "quiz") {
        setBubbleText("Gâu gâu! Bánh Taiyaki thơm phức 🍘 và Đố vui thông thái 💡 chỉ dành riêng cho gói Pro VIP 👑 cao nhất thôi ạ! Hãy nâng cấp lên Pro VIP để mở khóa trọn vẹn nhé! 🔒🏆");
        setShowBubble(true);
        setPetState("happy");
        return;
      }
    }
    
    if (action === "pet") {
      setPetState("playing");
      setHeartCount(prev => prev + 3);
      setBubbleText("Ư hử... Gâu gâu! Sướng quá đi à! Cậu xoa đầu tớ thích lắm, tớ sẽ cùng cậu học thi JLPT tốt nhất nha! 🥰🐾");
      setShowBubble(true);
      setTimeout(() => setPetState("happy"), 4000);
    } else if (action === "feed") {
      setPetState("playing");
      setBubbleText("Măm măm... 🍘 Bánh Taiyaki này ngon tuyệt vời xỉu up xỉu down! Nào, lấy thêm động lực chiến đấu bài học nhé!");
      setShowBubble(true);
      setHeartCount(prev => prev + 2);
      setTimeout(() => setPetState("happy"), 4000);
    } else if (action === "study") {
      setPetState("studying");
      setBubbleText("Kuri đã đeo kính cận thông thái vào rồi! 🤓 Hãy cùng kiểm tra từ vựng hoặc cày ngữ pháp tốc lực nào!");
      setShowBubble(true);
    } else if (action === "sleep") {
      setPetState("sleeping");
      setBubbleText("Ưm... Chúc cậu ngủ ngon nha, tớ chợp mắt một lát đây... Khò khò... 💤");
      setShowBubble(true);
    } else if (action === "quiz") {
      triggerQuiz();
    }
  };

  return (
    <div id="companion-pet-wrapper" className="fixed bottom-4 right-5 z-50 flex items-end gap-3 select-none font-sans">
      
      {/* Outer elements: SNOWING ON CORRECT OR FLOATING HEARTS */}
      {heartCount > 0 && (
        <div className="absolute -top-12 right-6 flex gap-1 pointer-events-none">
          {Array.from({ length: Math.min(heartCount, 6) }).map((_, i) => (
            <span 
              key={i} 
              className="text-rose-500 text-sm animate-bounce"
              style={{ animationDelay: `${i * 150}ms` }}
            >
              ❤️
            </span>
          ))}
        </div>
      )}

      {/* Bubble component */}
      {!isMinimized && showBubble && (
        <div
          role="region"
          aria-label="Tin nhắn từ bạn đồng hành Kuri"
          className={`absolute bottom-32 right-0 w-72 max-w-[calc(100vw-2rem)] bg-gradient-to-br from-[#F7F7FD] via-[#E9E8F8] to-[#FDECE4] border-2 ${
            petState === "studying" ? "border-[#8DB9F0]" : "border-[#8DB9F0]/75"
          } text-[#231E46] p-4 rounded-[2rem] shadow-2xl shadow-[#362C68]/15 animate-fade-in z-50 flex flex-col gap-2.5`}
        >
          {/* Bubble header */}
          <div className="flex items-center justify-between border-b border-[#8DB9F0]/40 pb-1.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-[#362C68] uppercase tracking-widest flex items-center gap-1">
                🐶 Companion Kuri {membership === "pro" ? "👑" : membership === "plus" ? "⭐" : "⚪"}
                {petState === "sleeping" && " 💤"}
                {petState === "studying" && " 🤓"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowBubble(false)}
              aria-label="Đóng khung trò chuyện Kuri"
              title="Đóng"
              className="text-[#5C5785] hover:text-[#231E46] p-1 rounded-full hover:bg-[#8DB9F0]/25 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bubble body (Quiz or text quote) */}
          {activeQuiz ? (
            <div className="space-y-3">
              <p className="text-xs font-bold text-[#231E46] leading-relaxed bg-white/85 p-2.5 rounded-xl border border-[#362C68]/12">
                {activeQuiz.question}
              </p>

              {/* Options */}
              <div className="space-y-1.5">
                {activeQuiz.options.map((opt, i) => {
                  const isSelected = selectedOptionIdx === i;
                  let btnStyle =
                    "bg-white/85 border-[#362C68]/15 text-[#231E46] hover:bg-[#E9E8F8] hover:border-[#362C68]/35";

                  if (quizStatus !== "pending") {
                    if (opt.isCorrect) {
                      btnStyle = "bg-emerald-50 border-emerald-400 text-emerald-800 font-extrabold";
                    } else if (isSelected) {
                      btnStyle = "bg-rose-50 border-rose-400 text-rose-800 font-bold";
                    } else {
                      btnStyle = "bg-white/55 border-[#362C68]/10 text-[#5C5785] opacity-70 pointer-events-none";
                    }
                  }

                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={quizStatus !== "pending"}
                      onClick={() => handleSelectOption(i, opt.isCorrect)}
                      className={`w-full text-left p-2 rounded-xl text-xs border transition duration-200 cursor-pointer disabled:cursor-default flex items-center justify-between gap-2 ${btnStyle}`}
                    >
                      <span>{opt.text}</span>
                      {quizStatus !== "pending" && opt.isCorrect && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next action */}
              {quizStatus !== "pending" && (
                <div className="bg-white/90 p-2.5 rounded-xl border border-[#362C68]/15 space-y-2 animate-fade-in">
                  <p className="text-[11px] text-[#4E4978] leading-relaxed font-medium">
                    {activeQuiz.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveQuiz(null);
                      setQuizStatus("pending");
                      setSelectedOptionIdx(null);
                      setPetState("happy");
                      setBubbleText("Gấu gâu, luyện tập nhiều sẽ giúp não bạn ghi nhớ sâu hơn đó! Kuri rất tự hào về bạn! 🌟🐾");
                    }}
                    className="oasis-on-dark w-full bg-[#362C68] hover:bg-[#231E46] text-white text-[11px] font-black py-1.5 rounded-lg cursor-pointer transition-all uppercase tracking-wider"
                  >
                    Tiếp tục học tập
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#231E46] font-medium leading-relaxed">
              {bubbleText}
            </p>
          )}

          {/* Quick tips label */}
          {!activeQuiz && petState !== "sleeping" && (
            <div className="flex items-center gap-2 mt-1 border-t border-[#8DB9F0]/40 pt-2 justify-between">
              <button
                type="button"
                onClick={triggerQuiz}
                className="text-[11px] text-[#362C68] hover:text-[#231E46] font-black cursor-pointer flex items-center gap-1 hover:underline"
              >
                <HelpCircle className="w-3 h-3" /> Đố vui nhanh
              </button>
              <button
                type="button"
                onClick={speakRandomQuote}
                className="text-[11px] text-[#4E4978] hover:text-[#231E46] font-bold cursor-pointer flex items-center gap-0.5 hover:underline"
              >
                Trò chuyện <Sparkles className="w-3 h-3 text-[#362C68]" />
              </button>
            </div>
          )}

          {/* Little speech tail pointing down to dog on the right */}
          <div className="absolute -bottom-2 right-12 w-4 h-4 bg-[#F5E8E7] border-r-2 border-b-2 border-[#8DB9F0]/75 transform rotate-45"></div>
        </div>
      )}

      {/* Dog model container */}
      <div className="relative flex flex-col items-center">
        
        {/* State Indicator badge */}
        {!isMinimized && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 bg-white/95 border border-[#8DB9F0]/75 px-2.5 py-0.5 rounded-full shadow-md text-[10px] font-black uppercase text-[#362C68] tracking-wider flex items-center gap-1 whitespace-nowrap">
            {petState === "happy" && (
              <>
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                <span>Vui Vẻ</span>
              </>
            )}
            {petState === "studying" && (
              <>
                <span className="w-1.5 h-1.5 bg-[#362C68] rounded-full"></span>
                <span>Thanh Tra</span>
              </>
            )}
            {petState === "sleeping" && (
              <>
                <span className="w-1.5 h-1.5 bg-[#726D99] rounded-full"></span>
                <span>Khò Khò</span>
              </>
            )}
            {petState === "playing" && (
              <>
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce"></span>
                <span>Quấn Quýt</span>
              </>
            )}
          </div>
        )}

        {/* Pet Core Trigger button / Body */}
        <button
          type="button"
          onClick={() => {
            if (isMinimized) {
              setIsMinimized(false);
              setShowBubble(true);
            } else {
              setShowMenu(!showMenu);
            }
          }}
          aria-label={isMinimized ? "Mở rộng bạn đồng hành Kuri" : "Mở menu tương tác Kuri"}
          aria-expanded={!isMinimized ? showMenu : undefined}
          className={`relative cursor-pointer transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#362C68] ${isSpeaking ? "scale-105" : "hover:scale-102"} ${
            isMinimized ? "w-10 h-10 hover:bg-[#E9E8F8] rounded-full border-2 border-[#8DB9F0] flex items-center justify-center p-1 bg-white/95 shadow-lg" : "w-28 h-28 bg-transparent border-0 p-0"
          }`}
          title={isMinimized ? "Mở rộng bạn đồng hành" : "Menu tương tác Kuri"}
        >
          {isMinimized ? (
            <div className="relative flex items-center justify-center">
              {/* Simple stylized puppy icon or head */}
              <svg viewBox="0 0 100 100" className="w-8 h-8">
                <circle cx="50" cy="50" r="45" fill="#f59e0b" />
                {/* Ears */}
                <path d="M15,25 L35,25 L25,50 Z" fill="#b45309" />
                <path d="M85,25 L65,25 L75,50 Z" fill="#b45309" />
                {/* Face details */}
                <circle cx="35" cy="45" r="5" fill="#000" />
                <circle cx="65" cy="45" r="5" fill="#000" />
                <polygon points="50,52 46,47 54,47" fill="#000" />
                {/* Red bow */}
                <rect x="42" y="62" width="16" height="5" rx="2" fill="#ef4444" />
              </svg>
              {/* Badge count of accumulated hearts */}
              {heartCount > 0 && (
                <span className="oasis-on-dark absolute -top-2 -right-2 bg-rose-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full scale-90">
                  {heartCount}
                </span>
              )}
            </div>
          ) : (
            /* High-Fidelity SVG Interactive Cartoon Dog vector matching references! */
            <svg 
              viewBox="0 0 160 160" 
              className={`w-full h-full drop-shadow-xl select-none ${
                petState === "sleeping" ? "opacity-90 scale-95" : ""
              } ${petState === "playing" ? "animate-bounce" : ""}`}
            >
              <defs>
                <radialGradient id="pupGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="60%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#d97706" />
                </radialGradient>
                <linearGradient id="pawCollar" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f87171" />
                  <stop offset="100%" stopColor="#b91c1c" />
                </linearGradient>
                <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
              </defs>

              {/* TAIL (Wagging Animation using SVGs and CSS keyframes inline!) */}
              <g 
                className={`${
                  petState === "playing" 
                    ? "animate-tail-wag-fast" 
                    : petState === "sleeping" 
                      ? "opacity-60" 
                      : "animate-tail-wag-slow"
                }`}
                style={{ transformOrigin: "115px 115px" }}
              >
                <path 
                  d="M108 115 C125 115, 145 95, 140 80 C135 70, 115 90, 108 105 Z" 
                  fill="#d97706" 
                  stroke="#fbbf24" 
                  strokeWidth="2"
                />
                {/* Tail white tip */}
                <path d="M140 80 C138 75, 131 75, 128 85 C132 87, 138 88, 140 80 Z" fill="#fef08a" />
              </g>

              {/* BODY */}
              <ellipse cx="80" cy="115" rx="35" ry="28" fill="url(#bodyGrad)" />
              {/* Soft White chest */}
              <ellipse cx="80" cy="110" rx="20" ry="16" fill="#fef08a" opacity="0.9" />

              {/* FRONT LEGS */}
              {petState === "sleeping" ? (
                /* Sleeping paws tucked under */
                <g>
                  <ellipse cx="65" cy="132" rx="12" ry="7" fill="#b45309" />
                  <ellipse cx="95" cy="132" rx="12" ry="7" fill="#b45309" />
                  <ellipse cx="65" cy="130" rx="10" ry="6" fill="#fbbf24" />
                  <ellipse cx="95" cy="130" rx="10" ry="6" fill="#fbbf24" />
                </g>
              ) : (
                /* Standing/sitting paws */
                <g>
                  {/* Left paw */}
                  <rect x="55" y="115" width="14" height="24" rx="7" fill="url(#bodyGrad)" />
                  <circle cx="62" cy="138" r="8" fill="#fef08a" />
                  {/* Right paw */}
                  <rect x="91" y="115" width="14" height="24" rx="7" fill="url(#bodyGrad)" />
                  <circle cx="98" cy="138" r="8" fill="#fef08a" />
                </g>
              )}

              {/* HIND LEGS */}
              <circle cx="48" cy="122" r="16" fill="#d97706" />
              <circle cx="112" cy="122" r="16" fill="#d97706" />

              {/* RED COLLAR + GOLD MEDAL */}
              <g>
                {/* Collar curve */}
                <path d="M52 95 Q80 114 108 95 Q108 102 80 108 Q52 102 52 95 Z" fill="url(#pawCollar)" />
                {/* Yellow circle border for Gold medal */}
                <circle cx="80" cy="108" r="8" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
                {/* Gold Paw printing logo on medal */}
                <path d="M80 105 Q78 107 80 109 Q82 107 80 105 Z" fill="#78350f" />
                <circle cx="77" cy="107" r="1.5" fill="#78350f" />
                <circle cx="83" cy="107" r="1.5" fill="#78350f" />
                <circle cx="80" cy="111" r="2" fill="#78350f" />
              </g>

              {/* EAR LEFT */}
              <g 
                className={`${petState === "happy" ? "animate-ear-wiggle" : ""}`}
                style={{ transformOrigin: "45px 44px" }}
              >
                <path d="M22 38 Q18 72 42 66 Q48 42 42 38 Z" fill="#b45309" />
                <path d="M26 42 Q23 66 38 62 Q43 45 38 42 Z" fill="#f87171" opacity="0.6" />
              </g>

              {/* EAR RIGHT */}
              <g 
                className={`${petState === "happy" ? "animate-ear-wiggle" : ""}`}
                style={{ transformOrigin: "115px 44px" }}
              >
                <path d="M138 38 Q142 72 118 66 Q112 42 118 38 Z" fill="#b45309" />
                <path d="M134 42 Q137 66 122 62 Q117 45 122 42 Z" fill="#f87171" opacity="0.6" />
              </g>

              {/* HEAD */}
              <ellipse cx="80" cy="55" rx="42" ry="34" fill="url(#pupGlow)" />

              {/* CROWN FOR PRO VIP */}
              {membership === "pro" && (
                <g className="animate-bounce" style={{ animationDuration: "2s", transformOrigin: "80px 20px" }}>
                  <path d="M64 22 L68 10 L74 16 L80 8 L86 16 L92 10 L96 22 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
                  {/* Crown jewels */}
                  <circle cx="68" cy="10" r="1.5" fill="#ef4444" />
                  <circle cx="80" cy="8" r="1.5" fill="#3b82f6" />
                  <circle cx="92" cy="10" r="1.5" fill="#ec4899" />
                  <rect x="70" y="19" width="20" height="2" fill="#d97706" rx="1" />
                </g>
              )}

              {/* STAR FOR STAR PLUS */}
              {membership === "plus" && (
                <g style={{ transform: "translate(50px, 25px)" }} className="animate-pulse">
                  <polygon points="0,-6 2,-2 6,-2 3,1 4,5 0,3 -4,5 -3,1 -6,-2 -2,-2" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
                </g>
              )}

              {/* CUTE BLUSH */}
              <circle cx="48" cy="65" r="6" fill="#f87171" opacity="0.6" />
              <circle cx="112" cy="65" r="6" fill="#f87171" opacity="0.6" />

              {/* WHITE FOREHEAD PATCH */}
              <path d="M72 23 Q80 44 80 48 Q80 44 88 23 Q80 20 72 23 Z" fill="#fef08a" opacity="0.95" />

              {/* EYES */}
              {petState === "sleeping" ? (
                /* Sleep eyes (smiling arcs) */
                <g>
                  <path d="M48 55 Q56 63 64 55" fill="none" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
                  <path d="M96 55 Q104 63 112 55" fill="none" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
                </g>
              ) : petState === "studying" ? (
                /* Focused study eyes + transparent specs */
                <g>
                  {/* Eye pupils */}
                  <circle cx="56" cy="54" r="7" fill="#1e1b4b" />
                  <circle cx="104" cy="54" r="7" fill="#1e1b4b" />
                  {/* Eye light sparkles */}
                  <circle cx="54" cy="51" r="2.5" fill="#fff" />
                  <circle cx="102" cy="51" r="2.5" fill="#fff" />
                  
                  {/* Smart glass frames */}
                  <circle cx="55" cy="54" r="14" fill="none" stroke="#6366f1" strokeWidth="3" />
                  <circle cx="105" cy="54" r="14" fill="none" stroke="#6366f1" strokeWidth="3" />
                  <line x1="69" y1="54" x2="91" y2="54" stroke="#6366f1" strokeWidth="3" />
                </g>
              ) : (
                /* Happy/Regular glossy puppy eyes with real-time blinking! */
                <g className="animate-blink">
                  {/* Eyebrows */}
                  <path d="M48 41 Q56 36 62 43" fill="none" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M112 41 Q104 36 98 43" fill="none" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />

                  {/* Eyeballs */}
                  <circle cx="56" cy="54" r="8" fill="#1e293b" />
                  <circle cx="104" cy="54" r="8" fill="#1e293b" />

                  {/* Highlights */}
                  <circle cx="53" cy="51" r="3.5" fill="#ffffff" />
                  <circle cx="101" cy="51" r="3.5" fill="#ffffff" />
                  <circle cx="59" cy="57" r="1.5" fill="#ffffff" />
                  <circle cx="107" cy="57" r="1.5" fill="#ffffff" />
                </g>
              )}

              {/* MUZZLE / SNOUT */}
              <ellipse cx="80" cy="69" rx="14" ry="11" fill="#fffef0" />

              {/* NOSE */}
              <ellipse cx="80" cy="63" rx="7" ry="5" fill="#1e293b" />
              <circle cx="78" cy="61" r="1.5" fill="#fff" />

              {/* MOUTH & TONGUE */}
              {petState === "sleeping" ? (
                /* Small soft line */
                <path d="M74 69 Q80 73 86 69" fill="none" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                /* Smiley tongue out */
                <g>
                  {/* W shaped mouth line */}
                  <path d="M68 67 Q74 74 80 69" fill="none" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M80 69 Q86 74 92 67" fill="none" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
                  
                  {/* Tongue out */}
                  <g className="animate-pulse">
                    <path d="M75 70 Q80 84 85 70 Z" fill="#f87171" stroke="#b91c1c" strokeWidth="0.5" />
                    {/* Line in center of tongue */}
                    <line x1="80" y1="70" x2="80" y2="78" stroke="#b91c1c" strokeWidth="1" />
                  </g>
                </g>
              )}
            </svg>
          )}
        </button>

        {/* Floating details when sleeping */}
        {!isMinimized && petState === "sleeping" && (
          <div className="absolute top-0 right-2 px-1 text-[#362C68] font-extrabold text-xs tracking-widest flex flex-col pointer-events-none">
            <span className="animate-ping" style={{ animationDelay: "0ms" }}>Z</span>
            <span className="scale-90 ml-2" style={{ animationDelay: "400ms" }}>z</span>
            <span className="scale-75 animate-bounce ml-4" style={{ animationDelay: "800ms" }}>z</span>
          </div>
        )}

        {/* Interactive Popup Action menu (Right-aligned so it never clips off viewport) */}
        {!isMinimized && showMenu && (
          <div
            role="menu"
            aria-label="Menu chăm sóc Kuri"
            className="absolute bottom-28 right-0 bg-white/96 border border-[#8DB9F0]/75 rounded-2xl p-2.5 shadow-2xl shadow-[#362C68]/15 w-44 max-w-[calc(100vw-2rem)] flex flex-col gap-1 z-50 animate-fade-in text-xs text-[#231E46]"
          >
            <span className="text-[10px] font-black uppercase text-[#362C68] border-b border-[#362C68]/10 pb-1.5 mb-1 tracking-widest text-center">
              🐾 Chăm Sóc Kuri
            </span>
            
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction("pet")}
              className="px-2.5 py-1.5 text-left rounded-lg text-[#231E46] hover:bg-[#E9E8F8] transition flex items-center justify-between gap-2 cursor-pointer font-semibold"
            >
              <span className="flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-500 shrink-0" /> Xoa đầu Kuri
              </span>
              {membership === "standard" && (
                <span title="Yêu cầu gói Plus/Pro" aria-label="Yêu cầu gói Plus/Pro" className="shrink-0">
                  <Lock className="w-3 h-3 text-amber-600" />
                </span>
              )}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction("feed")}
              className="px-2.5 py-1.5 text-left rounded-lg text-[#231E46] hover:bg-[#E9E8F8] transition flex items-center justify-between gap-2 cursor-pointer font-semibold"
            >
              <span className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" /> Cho ăn Taiyaki
              </span>
              {(membership === "standard" || membership === "plus") && (
                <span title="Yêu cầu gói Pro VIP" aria-label="Yêu cầu gói Pro VIP" className="shrink-0">
                  <Lock className="w-3 h-3 text-rose-600" />
                </span>
              )}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction("study")}
              className="px-2.5 py-1.5 text-left rounded-lg text-[#231E46] hover:bg-[#E9E8F8] transition flex items-center gap-1.5 cursor-pointer font-semibold"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#362C68] shrink-0" /> Cùng học bài
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction("sleep")}
              className="px-2.5 py-1.5 text-left rounded-lg text-[#231E46] hover:bg-[#E9E8F8] transition flex items-center gap-1.5 cursor-pointer font-semibold"
            >
              <Moon className="w-3.5 h-3.5 text-[#5C5785] shrink-0" /> Cho Kuri đi ngủ
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction("quiz")}
              className="px-2.5 py-1.5 text-left rounded-lg text-[#231E46] hover:bg-[#E9E8F8] transition flex items-center justify-between gap-2 cursor-pointer font-semibold"
            >
              <span className="flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Thử sức Đố Vui
              </span>
              {(membership === "standard" || membership === "plus") && (
                <span title="Yêu cầu gói Pro VIP" aria-label="Yêu cầu gói Pro VIP" className="shrink-0">
                  <Lock className="w-3 h-3 text-rose-600" />
                </span>
              )}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsMinimized(true);
                setShowMenu(false);
              }}
              className="px-2.5 py-1.5 text-left rounded-lg text-[#5C5785] hover:text-[#231E46] hover:bg-[#F4F5FC] border-t border-[#362C68]/10 mt-1 transition flex items-center gap-1.5 cursor-pointer font-semibold"
            >
              <Minimize2 className="w-3.5 h-3.5 shrink-0" /> Ẩn Kuri đi
            </button>
          </div>
        )}
      </div>

      {/* Floating Minimize-maximize trigger if Kuri is hidden */}
      {!isMinimized ? (
        <button
          type="button"
          onClick={() => setIsMinimized(true)}
          className="bg-white/95 border border-[#8DB9F0]/75 p-1.5 rounded-full text-[#4E4978] hover:text-[#231E46] cursor-pointer hover:bg-[#E9E8F8] transition shadow-lg shrink-0 self-end mb-2"
          title="Thu nhỏ Kuri"
          aria-label="Thu nhỏ bạn đồng hành Kuri"
        >
          <Minimize2 className="w-3.5 h-3.5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            setIsMinimized(false);
            setShowBubble(true);
          }}
          className="oasis-on-dark bg-[#362C68] border border-[#362C68] p-1.5 rounded-full text-white cursor-pointer hover:bg-[#231E46] transition shadow-lg shrink-0 self-end"
          title="Hiển thị bạn đồng hành Kuri"
          aria-label="Hiển thị bạn đồng hành Kuri"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Custom Global inline keyframes for the high fidelity visuals */}
      <style>{`
        @keyframes ear-wiggle {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-6deg); }
        }
        @keyframes tail-wag-slow {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(10deg); }
        }
        @keyframes tail-wag-fast {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(18deg); }
        }
        @keyframes blink {
          0%, 90%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.05); }
        }
        .animate-ear-wiggle {
          animation: ear-wiggle 1.2s ease-in-out infinite;
        }
        .animate-tail-wag-slow {
          animation: tail-wag-slow 1s ease-in-out infinite;
        }
        .animate-tail-wag-fast {
          animation: tail-wag-fast 0.25s linear infinite;
        }
        .animate-blink {
          animation: blink 4.5s ease-in-out infinite;
        }
      `}</style>

    </div>
  );
};

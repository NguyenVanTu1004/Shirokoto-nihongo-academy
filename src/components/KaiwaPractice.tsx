import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Volume2, 
  CheckCircle2, 
  ArrowRight, 
  RotateCcw, 
  Sparkles, 
  Award, 
  HelpCircle, 
  MessageCircle, 
  User, 
  Smile, 
  Mic,
  Bookmark,
  ChevronDown,
  Info,
  Timer,
  BookOpen,
  Send,
  Check,
  AlertTriangle,
  Flame,
  Zap,
  Database,
  Copy
} from "lucide-react";

// Types for the Kaiwa Practice Component
interface SuggestedAnswer {
  japanese: string;
  reading: string;
  vietnamese: string;
  tone: "Lịch sự (Polite)" | "Thân mật (Casual)" | "Thuyết phục (Formal)";
  scoreBoost: number;
}

interface DialogueTurn {
  id: string;
  characterPrompt: string;
  characterReading: string;
  characterVi: string;
  grammarFocus: string;
  suggestedAnswers: SuggestedAnswer[];
}

interface KaiwaLesson {
  id: string;
  title: string;
  level: "N5" | "N4" | "N3" | "N2" | "N1";
  grammarPoint: string;
  grammarExplanation: string;
  characterName: string;
  characterAvatar: string;
  context: string;
  dialogue: DialogueTurn[];
}

// Rich Mock Data for Lessons tied to Grammar levels
const KAIWA_LESSONS: KaiwaLesson[] = [
  {
    id: "kaiwa_n5_1",
    title: "Bài 1: Giới thiệu bản thân & Nghề nghiệp",
    level: "N5",
    grammarPoint: "〜は〜です / 〜から 来ました",
    grammarExplanation: "Sử dụng mẫu khẳng định danh từ và giới thiệu nguồn gốc xuất thân của bản thân.",
    characterName: "Yuki (Lễ tân công ty Nhật)",
    characterAvatar: "🌸",
    context: "Bạn đến phỏng vấn tại công ty công nghệ ở Tokyo và gặp Yuki ở quầy tiếp đón.",
    dialogue: [
      {
        id: "turn_n5_1_1",
        characterPrompt: "はじめまして、私はユキです。お名前は何ですか。どうぞよろしく。",
        characterReading: "はじめまして、わたし は ユキ です。おなまえ は なん です か。どうぞ よろしく。",
        characterVi: "Rất vui được gặp bạn, tôi là Yuki. Tên của bạn là gì? Rất mong được giúp đỡ.",
        grammarFocus: "〜は〜です",
        suggestedAnswers: [
          {
            japanese: "はじめまして、私はミンです。ベトナムから来ました。よろしくお願いします。",
            reading: "はじめまして、わたし は ミン です。ベトナム から きました。よろしく おねがいします。",
            vietnamese: "Rất vui được gặp bạn, tôi là Minh. Tôi đến từ Việt Nam. Rất mong được giúp đỡ.",
            tone: "Lịch sự (Polite)",
            scoreBoost: 15
          },
          {
            japanese: "ミンです！ベトナム出身です。よろしくね！",
            reading: "ミン です！ベトナム しゅっしん です。よろしく ね！",
            vietnamese: "Mình là Minh! Xuất thân từ Việt Nam. Rất vui được làm quen nha!",
            tone: "Thân mật (Casual)",
            scoreBoost: 10
          }
        ]
      },
      {
        id: "turn_n5_1_2",
        characterPrompt: "ミンさんは学生ですか、それとも会社員ですか。",
        characterReading: "ミンさん は がくせい です か、それとも かいしゃいん です か。",
        characterVi: "Bạn Minh là học sinh hay là nhân viên văn phòng thế?",
        grammarFocus: "A ですか、B ですか (Lựa chọn)",
        suggestedAnswers: [
          {
            japanese: "私は IT の会社員です。日本の技術を勉強しています。",
            reading: "わたし は アイティー の かいしゃいん です。にほん の ぎじゅつ を べんきょう しています。",
            vietnamese: "Tôi là nhân viên công ty công nghệ thông tin. Tôi đang học hỏi kỹ thuật của Nhật Bản.",
            tone: "Thuyết phục (Formal)",
            scoreBoost: 20
          },
          {
            japanese: "学生です。日本語学校で勉強しています。",
            reading: "がくせい です。にほんご がっこう で べんきょう しています。",
            vietnamese: "Tôi là học sinh. Tôi đang học tập tại trường Nhật ngữ.",
            tone: "Lịch sự (Polite)",
            scoreBoost: 15
          }
        ]
      }
    ]
  },
  {
    id: "kaiwa_n5_2",
    title: "Bài 2: Nhờ vả giúp đỡ trong công sở",
    level: "N5",
    grammarPoint: "〜てください (Hãy làm gì...)",
    grammarExplanation: "Yêu cầu hành động một cách lịch sự, nhẹ nhàng.",
    characterName: "Sato (Trưởng phòng kỹ thuật)",
    characterAvatar: "💼",
    context: "Bạn đang làm việc và trưởng phòng Sato bước đến cần bạn giúp photo và kiểm tra tài liệu.",
    dialogue: [
      {
        id: "turn_n5_2_1",
        characterPrompt: "お疲れ様です。すみませんが、この資料を３部コピーしてください。",
        characterReading: "おつかれさま です。すみません が、この しりょう を さんぶ コピー してください。",
        characterVi: "Mọi người đã vất vả rồi. Xin lỗi nhưng nhờ cậu copy tài liệu này thành 3 bản giúp tôi nhé.",
        grammarFocus: "〜てください",
        suggestedAnswers: [
          {
            japanese: "はい, かしこまりました。今すぐコピーしてきます。",
            reading: "はい、かしこまりました。いま すぐ コピー してきます。",
            vietnamese: "Vâng, tôi đã hiểu rõ rồi ạ. Tôi đi sao chụp ngay lập tức đây.",
            tone: "Thuyết phục (Formal)",
            scoreBoost: 20
          },
          {
            japanese: "分かりました！すぐやりますね。",
            reading: "わかりました！すぐ やります ね。",
            vietnamese: "Dạ em hiểu rồi! Em làm ngay đây ạ.",
            tone: "Thân mật (Casual)",
            scoreBoost: 12
          }
        ]
      },
      {
        id: "turn_n5_2_2",
        characterPrompt: "コピーが終わったら、会議室に持ってきてください。お願いします。",
        characterReading: "コピー が おわったら、かいぎしつ に もってきて ください。おねがい します。",
        characterVi: "Copy xong thì mang đến phòng họp giùm tôi nhé. Nhờ cậu.",
        grammarFocus: "〜たら、〜てください",
        suggestedAnswers: [
          {
            japanese: "承知いたしました。会議室までお持ちいたします。",
            reading: "しょうち いたしました。かいぎしつ まで おもち いたします。",
            vietnamese: "Tôi hoàn toàn tiếp nhận ạ. Tôi sẽ mang tới tận phòng họp cho ngài.",
            tone: "Thuyết phục (Formal)",
            scoreBoost: 25
          },
          {
            japanese: "はーい、終わったら持っていきます！",
            reading: "はーい、おわったら もっていきます！",
            vietnamese: "Dạ vâng, xong xuôi là em mang qua liền nha!",
            tone: "Thân mật (Casual)",
            scoreBoost: 10
          }
        ]
      }
    ]
  },
  {
    id: "kaiwa_n4_1",
    title: "Bài 3: Chia sẻ về kế hoạch & Dự định tương lai",
    level: "N4",
    grammarPoint: "〜つもりです (Dự định...) / 〜たいと思います",
    grammarExplanation: "Bày tỏ ý chí học tập hoặc kế hoạch sắp tới một cách tự tin.",
    characterName: "Asuka (Bạn học cùng lớp)",
    characterAvatar: "🎒",
    context: "Sau giờ học tại trường, bạn và Asuka thảo luận về kỳ nghỉ hè sắp đến.",
    dialogue: [
      {
        id: "turn_n4_1_1",
        characterPrompt: "もうすぐ夏休みですね！どこかへ旅行に行く予定はありますか。",
        characterReading: "もうすぐ なつやすみ です ね！どこか へ りょこう に いく よてい は あります か。",
        characterVi: "Sắp tới kỳ nghỉ hè rồi nhỉ! Bạn có dự định đi du lịch ở đâu đó chưa?",
        grammarFocus: "予定があります (Có kế hoạch...)",
        suggestedAnswers: [
          {
            japanese: "はい、今年の夏休みは北海道に行くつもりです。ラベンダーを見たいです。",
            reading: "はい、ことし の なつやすみ は ほっかいどう に いく つもり です。ラベンダー を みたい です。",
            vietnamese: "Vâng, kỳ nghỉ hè năm nay tôi dự định đi Hokkaido. Tôi muốn ngắm hoa oải hương.",
            tone: "Lịch sự (Polite)",
            scoreBoost: 20
          },
          {
            japanese: "まだ決めていないですが, 富士山に登りたいと思っています。",
            reading: "まだ きめていない です が、ふじさん に のぼりたい と おもっています。",
            vietnamese: "Tôi vẫn chưa quyết định chắc chắn nhưng đang nghĩ là muốn leo núi Phú Sĩ.",
            tone: "Lịch sự (Polite)",
            scoreBoost: 18
          }
        ]
      },
      {
        id: "turn_n4_1_2",
        characterPrompt: "へえ、いいですね！一人で行きますか、それとも友達と一緒ですか。",
        characterReading: "へえ、いい です ね！ひとり で いきます か、それとも ともだち と いっしょ です か。",
        characterVi: "Ồ, tuyệt quá nhỉ! Bạn đi một mình hay đi cùng với bạn bè thế?",
        grammarFocus: "それとも (Hoặc)",
        suggestedAnswers: [
          {
            japanese: "友達と行くつもりです。車を運転していくので安心です。",
            reading: "ともだち と いく つもり です。くるま を うんてん していく ので あんしん です。",
            vietnamese: "Tôi định đi cùng bạn bè. Vì tự lái xe ô tô đi nên cũng yên tâm.",
            tone: "Lịch sự (Polite)",
            scoreBoost: 22
          },
          {
            japanese: "一人旅に挑戦したいと思います。日本語の練習にもなりますから。",
            reading: "ひとりたび に ちょうせん したい と おもいます。にほんご の れんしゅう にも なります から。",
            vietnamese: "Tôi muốn thử thách chuyến đi một mình. Vì làm như vậy cũng là để rèn luyện tiếng Nhật luôn.",
            tone: "Thuyết phục (Formal)",
            scoreBoost: 25
          }
        ]
      }
    ]
  },
  {
    id: "kaiwa_n3_1",
    title: "Bài 4: Đàm phán và Bày tỏ ý kiến cá nhân",
    level: "N3",
    grammarPoint: "〜ほうがいい (Nên...) / 〜ようにしている (Cố gắng...)",
    grammarExplanation: "Biểu đạt ý đồ khuyên bảo tinh tế và thói quen tích cực tự thiết lập.",
    characterName: "Kenji (Senpai hướng dẫn dự án)",
    characterAvatar: "💻",
    context: "Bạn đang gặp khó khăn khi học từ vựng nhanh để phục vụ công việc viết code.",
    dialogue: [
      {
        id: "turn_n3_1_1",
        characterPrompt: "仕事で使う日本語って難しいよね。どうやって単語を覚えているの？",
        characterReading: "しごと で つかう にほんご って むずかしい よね。どうやって たんご を おぼえている の？",
        characterVi: "Tiếng Nhật dùng trong công việc quả thực khó nhỉ. Cậu đang ghi nhớ từ vựng bằng cách nào vậy?",
        grammarFocus: "どうやって (Bằng cách nào)",
        suggestedAnswers: [
          {
            japanese: "毎日、通勤電車の中でスマホアプリを使って復習するようにしています。",
            reading: "まいにち、つうきんでんしゃ の なか で スマhoアプリ を つかって ふくしゅう するように しています。",
            vietnamese: "Mỗi ngày, tôi luôn cố gắng tận dụng ứng dụng trên điện thoại để ôn tập ngay trong tàu điện đi làm.",
            tone: "Lịch sự (Polite)",
            scoreBoost: 22
          },
          {
            japanese: "単語は書いて覚えるより, 実際の会話で使ってみたほうがいいと思います。",
            reading: "たんご は かいて おぼえる より、じっさい の かいわ で つかってみた ほうが いい と おもいます。",
            vietnamese: "Tôi nghĩ đối với từ vựng, thay vì viết đi viết lại để nhớ, chúng ta nên ứng dụng trực tiếp vào hội thoại thực tế thì tốt hơn.",
            tone: "Thuyết phục (Formal)",
            scoreBoost: 25
          }
        ]
      },
      {
        id: "turn_n3_1_2",
        characterPrompt: "なるほど！確かに使うのが一番だね。まずは簡単なフレーズから始めてみたら？",
        characterReading: "なるほど！たしかに つかう の が いちばん だね。まずは かんたん な フレーズ から はじめてみたら？",
        characterVi: "Ra là vậy! Đúng là dùng trực tiếp là hiệu quả số một. Hay là trước mắt cậu thử bắt đầu từ các cụm từ ngắn đơn giản xem sao?",
        grammarFocus: "〜てみたら？ (Lời khuyên thân mật)",
        suggestedAnswers: [
          {
            japanese: "アドバイスありがとうございます。明日から早速同僚と話してみます！",
            reading: "アドバイス ありがとう ございます。あした から さっそく どうりょう と はなしてみます！",
            vietnamese: "Cám ơn lời khuyên bổ ích của anh ạ. Từ ngày mai tôi sẽ áp dụng nói chuyện ngay với đồng nghiệp!",
            tone: "Lịch sự (Polite)",
            scoreBoost: 20
          },
          {
            japanese: "そうだね！今日からチャットとかで少しずつ使ってみるよ、ありがとう！",
            reading: "そうだ ね！きょう から チャット とか で すこしずつ つかってみる よ、ありがとう！",
            vietnamese: "Đúng thế thật! Từ hôm nay tớ sẽ tập nhắn tin qua chat từng chút một xem sao, cảm ơn cậu!",
            tone: "Thân mật (Casual)",
            scoreBoost: 15
          }
        ]
      }
    ]
  },
  {
    id: "kaiwa_n2_1",
    title: "Bài 5: Bàn luận về xu hướng Xã hội & Công nghệ",
    level: "N2",
    grammarPoint: "〜に伴って (Cùng với...) / 〜わけにはいかない",
    grammarExplanation: "Phân tích mối quan hệ nhân quả xã hội và biểu thị tính bắt buộc chuẩn mực.",
    characterName: "Yamada (Giám đốc nhân sự)",
    characterAvatar: "🤵",
    context: "Bạn đang thảo luận về sự phát triển của AI thế hệ mới tác động tới công việc lập trình viên.",
    dialogue: [
      {
        id: "turn_n2_1_1",
        characterPrompt: "AIの進化に伴って、プログラマーの仕事が奪われるという議論がありますが、どう考えますか。",
        characterReading: "エイアイ の しんか に ともなって、プログラマー の しごと が うばわれる という ぎろん が あります が、どう かんがえます か。",
        characterVi: "Đang có những tranh luận cho rằng cùng với sự tiến hóa của AI, công việc của lập trình viên sẽ bị chiếm đoạt, cậu nghĩ thế nào về điều này?",
        grammarFocus: "〜に伴って",
        suggestedAnswers: [
          {
            japanese: "AIが普及するに伴って、開発効率は劇的に向上しますが、人間の設計能力や倫理的判断を無くすわけにはいかないと考えます。",
            reading: "エイアイ が ふきゅう する に ともなって、かいはつ こうりつ は げきてき に こうじょう しますが、にんげん の せっけい のうりょく や りんりてき はんだん を なくす わけにはいかない と かんがえます。",
            vietnamese: "Tôi nghĩ rằng cùng với việc phổ cập AI, hiệu suất phát triển sẽ tăng lên cực kỳ mạnh mẽ, tuy nhiên chúng ta hoàn toàn không thể đánh mất năng lực thiết kế hay phán đoán đạo đức xã hội của con người được.",
            tone: "Thuyết phục (Formal)",
            scoreBoost: 30
          },
          {
            japanese: "AIはただの便利な道具なので、過度に恐れる必要はなく、むしろ使いこなしていくほうが賢明だと思います。",
            reading: "エイアイ は ただの べんり な どうぐ なので、かど に おそれる ひつよう は なく、むしろ つかいこなしていく ほう が けんめい だ と おもいます。",
            vietnamese: "AI thực chất chỉ là một công cụ hỗ trợ tiện ích, do đó ta không nên sợ hãi quá đà, trái lại việc làm chủ để sử dụng thông thạo nó mới là thông minh.",
            tone: "Lịch sự (Polite)",
            scoreBoost: 22
          }
        ]
      },
      {
        id: "turn_n2_1_2",
        characterPrompt: "素晴らしい視点です。それでは、我々開発者が今から準備しておくべきスキルは何でしょうか。",
        characterReading: "すばらしい してん です. それでは、われわれ かいはつしゃ が いま から じゅんび しておくべき スキル は なん でしょう か。",
        characterVi: "Góc nhìn rất tuyệt vời. Vậy thì, những kỹ năng mà nhà phát triển chúng ta cần chuẩn bị sẵn sàng ngay bây giờ là gì thế?",
        grammarFocus: "〜ておくべき (Nên làm sẵn)",
        suggestedAnswers: [
          {
            japanese: "単なるコーディングに留まらず、ビジネスモデルの理解やAIとの高度なコラボレーションスキルを磨いておくべきです。",
            reading: "たんなる コーディング に とどまらず、ビジネスモデル の りかい や エイアイ との こうど な コラボレーションスキル を みがいて おくべき です。",
            vietnamese: "Chúng ta không nên dừng lại ở việc gõ code thông thường, mà cần phải rèn luyện trước kỹ năng am hiểu mô hình kinh doanh cũng như phối hợp nâng cao với AI.",
            tone: "Thuyết phục (Formal)",
            scoreBoost: 28
          },
          {
            japanese: "英語の最新ドキュメントをいち早く読んで、常に新しい技術をキャッチアップしておくことが重要だと思います。",
            reading: "えいご の さいしん ドキュメント を いちはやく よんで、つねに あたらしい ぎじゅつ を キャッチアップ しておく こと が じゅうよう だ と おもいます。",
            vietnamese: "Tôi nghĩ việc đọc nhanh các tài liệu tiếng Anh mới nhất, chuẩn bị sẵn định hướng cập nhật liên tục công nghệ mới là điều cực kỳ thiết yếu.",
            tone: "Lịch sự (Polite)",
            scoreBoost: 24
          }
        ]
      }
    ]
  }
];

interface KaiwaPracticeProps {
  speakJapanese: (text: string) => void;
  setUserStats?: React.Dispatch<React.SetStateAction<any>>;
  globalLevel?: "N5" | "N4" | "N3" | "N2" | "N1";
}

export function KaiwaPractice({ speakJapanese, setUserStats, globalLevel }: KaiwaPracticeProps) {
  const [selectedLesson, setSelectedLesson] = useState<KaiwaLesson>(KAIWA_LESSONS[0]);

  useEffect(() => {
    if (!globalLevel) return;
    const match = KAIWA_LESSONS.find((l) => l.level === globalLevel);
    if (match) {
      setSelectedLesson(match);
      setCurrentTurnIndex(0);
    }
  }, [globalLevel]);
  const [currentTurnIndex, setCurrentTurnIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<"practice" | "grammar_reference" | "db_sync">("practice");
  
  // Conversation flow states
  const [userCustomAnswer, setUserCustomAnswer] = useState<string>("");
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [conversationHistory, setConversationHistory] = useState<
    { sender: "ai" | "user"; text: string; reading?: string; vi: string; tone?: string; score?: number }[]
  >([]);
  const [isEvaluationModalOpen, setIsEvaluationModalOpen] = useState<boolean>(false);
  const [evaluationFeedback, setEvaluationFeedback] = useState<{
    score: number;
    speedMessage: string;
    grammarEvaluation: string;
    tip: string;
    xpGained: number;
  } | null>(null);

  // Sound & Speech Reflex timer state
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(false);
  const [autoSpeakQuestion, setAutoSpeakQuestion] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [speechFinished, setSpeechFinished] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // SQL Generator Form States
  const [dbLevel, setDbLevel] = useState<"N5" | "N4" | "N3" | "N2" | "N1">("N5");
  const [dbTitle, setDbTitle] = useState<string>("Bài học mới: Giao tiếp văn phòng");
  const [dbGrammarPoint, setDbGrammarPoint] = useState<string>("〜ば〜ほど");
  const [dbGrammarExplanation, setDbGrammarExplanation] = useState<string>("Càng... càng... diễn tả mức độ tăng tiến đồng thời.");
  const [dbCharacterName, setDbCharacterName] = useState<string>("Sakura (Sếp tổng)");
  const [dbCharacterAvatar, setDbCharacterAvatar] = useState<string>("👩‍💼");
  const [dbContext, setDbContext] = useState<string>("Gặp gỡ sếp tổng tại sảnh lớn để đàm đạo về dự án.");
  
  // First Turn default values for generation
  const [dbPrompt, setDbPrompt] = useState<string>("日本語の勉強、進んでいますか。");
  const [dbPromptReading, setDbPromptReading] = useState<string>("にほんご の べんきょう、すすんでいます か。");
  const [dbPromptVi, setDbPromptVi] = useState<string>("Việc học tiếng Nhật của bạn có tiến triển tốt không?");
  const [dbSuggestedAns, setDbSuggestedAns] = useState<string>("はい、勉強すればするほど、日本語の面白さが分かります。");
  const [dbSuggestedAnsReading, setDbSuggestedAnsReading] = useState<string>("はい、べんきょう すれば する ほど、にほんご の おもしろさ が わかります。");
  const [dbSuggestedAnsVi, setDbSuggestedAnsVi] = useState<string>("Dạ có, càng học tôi càng nhận thấy nét hấp dẫn thú vị của tiếng Nhật.");
  const [copySuccess, setCopySuccess] = useState<string>("");

  const handleCopyToClipboard = (text: string) => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).catch((err) => {
        fallbackCopyText(text);
      });
    } else {
      fallbackCopyText(text);
    }
  };

  const fallbackCopyText = (text: string) => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.width = "2em";
      textArea.style.height = "2em";
      textArea.style.padding = "0";
      textArea.style.border = "none";
      textArea.style.outline = "none";
      textArea.style.boxShadow = "none";
      textArea.style.background = "transparent";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    } catch (err) {
      console.warn("Fallback sao chép không thành công:", err);
    }
  };

  const generateSchemaSQL = () => {
    return `-- Khởi tạo Cơ sở dữ liệu Kaiwa
CREATE DATABASE KaiwaLearn;
GO
USE KaiwaLearn;
GO

CREATE TABLE Lessons (
    id NVARCHAR(100) PRIMARY KEY,
    title NVARCHAR(250) NOT NULL,
    level NVARCHAR(15) NOT NULL,
    grammarPoint NVARCHAR(150) NOT NULL,
    grammarExplanation NVARCHAR(MAX) NOT NULL,
    characterName NVARCHAR(150) NOT NULL,
    characterAvatar NVARCHAR(50) NOT NULL,
    context NVARCHAR(500) NOT NULL
);

CREATE TABLE DialogueTurns (
    id NVARCHAR(100) PRIMARY KEY,
    lessonId NVARCHAR(100) FOREIGN KEY REFERENCES Lessons(id) ON DELETE CASCADE,
    characterPrompt NVARCHAR(MAX) NOT NULL,
    characterReading NVARCHAR(MAX) NOT NULL,
    characterVi NVARCHAR(MAX) NOT NULL,
    grammarFocus NVARCHAR(150) NOT NULL
);

CREATE TABLE SuggestedAnswers (
    id INT IDENTITY(1,1) PRIMARY KEY,
    turnId NVARCHAR(100) FOREIGN KEY REFERENCES DialogueTurns(id) ON DELETE CASCADE,
    japanese NVARCHAR(MAX) NOT NULL,
    reading NVARCHAR(MAX) NOT NULL,
    vietnamese NVARCHAR(MAX) NOT NULL,
    tone NVARCHAR(100) NOT NULL,
    scoreBoost INT NOT NULL
);`;
  };

  const generateInsertSQL = () => {
    // Generate safe dynamic ID
    const lessonId = `lesson_${dbTitle.toLowerCase().replace(/[^a-z0-9]/g, "_").substring(0, 15) || "custom"}`;
    const turnId = `turn_${lessonId}_1`;
    
    // Escaping single quotes for SQL Server safety
    const escapeSQL = (str: string) => (str || "").replace(/'/g, "''");

    return `-- 1. Nhập thông tin Chuyên đề bài học
INSERT INTO Lessons (id, title, level, grammarPoint, grammarExplanation, characterName, characterAvatar, context)
VALUES (
    N'${escapeSQL(lessonId)}', 
    N'${escapeSQL(dbTitle)}', 
    N'${escapeSQL(dbLevel)}', 
    N'${escapeSQL(dbGrammarPoint)}', 
    N'${escapeSQL(dbGrammarExplanation)}', 
    N'${escapeSQL(dbCharacterName)}', 
    N'${escapeSQL(dbCharacterAvatar)}', 
    N'${escapeSQL(dbContext)}'
);

-- 2. Nhập lượt hội thoại của AI
INSERT INTO DialogueTurns (id, lessonId, characterPrompt, characterReading, characterVi, grammarFocus)
VALUES (
    N'${escapeSQL(turnId)}', 
    N'${escapeSQL(lessonId)}', 
    N'${escapeSQL(dbPrompt)}', 
    N'${escapeSQL(dbPromptReading)}', 
    N'${escapeSQL(dbPromptVi)}', 
    N'${escapeSQL(dbGrammarPoint)}'
);

-- 3. Nhập các phương án câu phản xạ mẫu gợi ý
INSERT INTO SuggestedAnswers (turnId, japanese, reading, vietnamese, tone, scoreBoost)
VALUES 
(N'${escapeSQL(turnId)}', N'${escapeSQL(dbSuggestedAns)}', N'${escapeSQL(dbSuggestedAnsReading)}', N'${escapeSQL(dbSuggestedAnsVi)}', N'Lịch sự (Polite)', 20),
(N'${escapeSQL(turnId)}', N'本当にそうです。よく練習します。', N'ほんとう に そう です。よく れんしゅう します。', N'Quả đúng là như thế. Tôi cũng tập luyện nó rất nhiều.', N'Lịch sự (Polite)', 15),
(N'${escapeSQL(turnId)}', N'まだ難しそうですね。', N'まだ むずかしそう です ね。', N'Hình như cấu trúc này còn hơi khó nhỉ.', N'Thân mật (Casual)', 10);`;
  };

  const generateNodeJsSnippet = () => {
    return `import mssql from "mssql";

const config: mssql.config = {
  user: "sa", 
  password: "YourStrongPassword123", 
  server: "YOUR_SQL_SERVER_HOST", 
  database: "KaiwaLearn",
  options: {
    encrypt: true, 
    trustServerCertificate: true 
  }
};

export async function getLessonsFromSQLServer(req, res) {
  try {
    let pool = await mssql.connect(config);
    let lessonsResult = await pool.request().query("SELECT * FROM Lessons");
    let dialogueResult = await pool.request().query("SELECT * FROM DialogueTurns");
    let answersResult = await pool.request().query("SELECT * FROM SuggestedAnswers");

    const poolData = lessonsResult.recordset.map(lesson => {
      const dialogueForLesson = dialogueResult.recordset
        .filter(d => d.lessonId === lesson.id)
        .map(turn => ({
          ...turn,
          suggestedAnswers: answersResult.recordset.filter(ans => ans.turnId === turn.id)
        }));
      return { ...lesson, dialogue: dialogueForLesson };
    });

    res.json(poolData);
  } catch (error) {
    console.error("Lỗi đồng bộ SQL Server:", error);
    res.status(500).json({ error: "Không kết nối được SQL Server" });
  }
}`;
  };

  // Trigger setup whenever lesson or turn index changes
  useEffect(() => {
    resetPractice();
  }, [selectedLesson]);

  // Handle reflex timer
  useEffect(() => {
    if (isTimerActive) {
      timerRef.current = setInterval(() => {
        setTimerSeconds(prev => prev + 0.1);
      }, 100);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerActive]);

  const resetPractice = () => {
    setCurrentTurnIndex(0);
    setConversationHistory([
      {
        sender: "ai",
        text: selectedLesson.dialogue[0].characterPrompt,
        reading: selectedLesson.dialogue[0].characterReading,
        vi: selectedLesson.dialogue[0].characterVi
      }
    ]);
    setSelectedAnswerIndex(null);
    setUserCustomAnswer("");
    setSpeechFinished(false);
    setTimerSeconds(0);
    setIsTimerActive(true);
    
    // Auto voice if checked
    if (autoSpeakQuestion) {
      setTimeout(() => {
        speakJapanese(selectedLesson.dialogue[0].characterPrompt);
      }, 300);
    }
  };

  const handleSelectSuggestedAnswer = (idx: number) => {
    setSelectedAnswerIndex(idx);
    setIsTimerActive(false); // Stop reflex timing
  };

  // Speaks current text using speakJapanese prop
  const handlePlayVoice = (text: string) => {
    speakJapanese(text);
  };

  // Submit response (Suggested or Custom)
  const handleSubmitResponse = () => {
    const currentTurn = selectedLesson.dialogue[currentTurnIndex];
    let userText = "";
    let userReading = "";
    let userVi = "";
    let userTone = "Lịch sự (Polite)";
    let xpAwarded = 10;

    if (selectedAnswerIndex !== null) {
      const ans = currentTurn.suggestedAnswers[selectedAnswerIndex];
      userText = ans.japanese;
      userReading = ans.reading;
      userVi = ans.vietnamese;
      userTone = ans.tone;
      xpAwarded = ans.scoreBoost;
    } else if (userCustomAnswer.trim()) {
      userText = userCustomAnswer;
      userVi = "Phân tích từ vựng riêng của người học";
      xpAwarded = 25; // Bonus for writing custom answer
    } else {
      return; // Nothing chosen or typed
    }

    // Stop timer
    setIsTimerActive(false);

    // Calculate Reflex Score
    const responseTimeSec = parseFloat(timerSeconds.toFixed(1));
    let score = 90;
    let speedMsg = "Khá tốt! Tốc độ phản xạ trung bình.";
    
    if (responseTimeSec <= 1.5) {
      score = 100;
      speedMsg = `Tuyệt đỉnh! Phản xạ siêu nhanh trong ${responseTimeSec}s.`;
      xpAwarded += 10;
    } else if (responseTimeSec <= 3.0) {
      score = 95;
      speedMsg = `Tuyệt vời! Phản xạ bài bản dưới ${responseTimeSec}s.`;
      xpAwarded += 5;
    } else if (responseTimeSec > 6.0) {
      score = 80;
      speedMsg = `Thành công! Hãy cố gắng ôn tập để phản xạ nhanh hơn ${responseTimeSec}s nhé.`;
    }

    // Push User to history
    const nextHistory = [...conversationHistory];
    nextHistory.push({
      sender: "user",
      text: userText,
      reading: userReading,
      vi: userVi,
      score: score,
      tone: userTone
    });

    setConversationHistory(nextHistory);

    // Prep evaluation details
    const feedback = {
      score: score,
      speedMessage: speedMsg,
      grammarEvaluation: `Sử dụng cấu trúc '${currentTurn.grammarFocus}' chính xác. Sắc thái câu: ${userTone}.`,
      tip: selectedAnswerIndex !== null 
        ? "Mẫu câu này cực kỳ tự nhiên. Hãy tập lặp lại (Shadowing) 3 lần để cơ miệng quen với nhịp điệu." 
        : "Khuyến khích bạn ghi âm so sánh giọng đọc để chuẩn hóa ngữ âm tiếng Nhật.",
      xpGained: xpAwarded
    };

    setEvaluationFeedback(feedback);
    setIsEvaluationModalOpen(true);

    // Award XP
    if (setUserStats) {
      setUserStats((prev: any) => ({
        ...prev,
        xp: (prev.xp || 5800) + xpAwarded,
        grammarLearned: prev.grammarLearned + 1
      }));
    }
  };

  const handleNextTurn = () => {
    setIsEvaluationModalOpen(false);
    const nextIndex = currentTurnIndex + 1;
    
    if (nextIndex < selectedLesson.dialogue.length) {
      setCurrentTurnIndex(nextIndex);
      setSelectedAnswerIndex(null);
      setUserCustomAnswer("");
      setTimerSeconds(0);
      setIsTimerActive(true);

      const nextTurn = selectedLesson.dialogue[nextIndex];
      setConversationHistory(prev => [
        ...prev,
        {
          sender: "ai",
          text: nextTurn.characterPrompt,
          reading: nextTurn.characterReading,
          vi: nextTurn.characterVi
        }
      ]);

      if (autoSpeakQuestion) {
        setTimeout(() => {
          speakJapanese(nextTurn.characterPrompt);
        }, 500);
      }
    } else {
      // Completed last turn!
      setSpeechFinished(true);
    }
  };

  const startVoiceRecording = () => {
    setIsRecording(true);
    // Simulate Speech recognition feedback after 2 seconds
    setTimeout(() => {
      setIsRecording(false);
      // Auto select first response template for ease
      setSelectedAnswerIndex(0);
      setIsTimerActive(false);
    }, 2000);
  };

  return (
    <div id="kaiwa-practice-page" className="space-y-6 max-w-6xl mx-auto px-1 md:px-4 py-3 pb-20">
      
      {/* HEADER SECTION WITH GLOW */}
      <div className="relative overflow-hidden bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl shadow-indigo-950/20">
        <div className="absolute top-0 right-0 -transtlate-y-12 translate-x-12 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-60 h-60 rounded-full bg-emerald-500/5 blur-3xl" />

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-[#E9E8F8] text-[#362C68] text-xs font-extrabold px-3 py-1 rounded-full border border-[#362C68]/15 uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> Kaiwa Reflex AI Coach {globalLevel ? `• ${globalLevel}` : ""}
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#231E46] tracking-tight">
              Luyện Tập Phản Xạ Kaiwa Nhật Ngữ
            </h1>
            <p className="text-sm text-[#574F7D] max-w-2xl">
              Nâng cấp tức thì phản xạ nói tiếng Nhật theo từng ngữ cảnh bài học thực tế. Lựa chọn bài học linh hoạt, đối thoại trực tiếp cùng AI và luyện nghe nói Shadowing hiệu quả.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-[#F4F5FC] border border-[#362C68]/15 px-4 py-3 rounded-2xl shadow-xs">
            <div className="flex items-center gap-1.5 text-amber-600">
              <Flame className="w-5 h-5 fill-amber-500/20" />
              <span className="font-extrabold text-sm text-[#231E46]">Daily Streak: 5 ngày</span>
            </div>
            <div className="h-4 w-px bg-[#362C68]/20" />
            <div className="flex items-center gap-1.5 text-[#362C68]">
              <Zap className="w-5 h-5" />
              <span className="font-extrabold text-sm text-[#231E46]">Reflex Master</span>
            </div>
          </div>
        </div>
      </div>

      {/* TABS & NAVIGATION CONTROL */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white/90 p-3 rounded-2xl border border-[#362C68]/15 shadow-xs">
        
        {/* DROPDOWN CHỌN BÀI HỌC */}
        <div className="flex items-center gap-3 w-full md:w-[450px]">
          <span className="text-xs font-bold text-[#574F7D] whitespace-nowrap uppercase tracking-wider flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> Chọn bài học:
          </span>
          <div className="relative w-full">
            <select
              value={selectedLesson.id}
              onChange={(e) => {
                const lesson = KAIWA_LESSONS.find(l => l.id === e.target.value);
                if (lesson) setSelectedLesson(lesson);
              }}
              className="w-full bg-[#F6F7FD] hover:bg-[#E9E8F8] text-[#231E46] font-bold text-sm rounded-xl py-3 px-4 pr-10 border border-[#362C68]/20 focus:outline-none focus:ring-2 focus:ring-[#362C68]/30 cursor-pointer appearance-none transition-all"
            >
              {KAIWA_LESSONS.map((les) => (
                <option key={les.id} value={les.id} className="text-slate-200">
                  [{les.level}] {les.title} ({les.grammarPoint})
                </option>
              ))}
            </select>
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* VIEW NAVIGATION TABS */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 flex-wrap">
          <button
            onClick={() => setActiveTab("practice")}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              activeTab === "practice"
                ? "bg-indigo-600 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Luyện Hội Thoại nói
          </button>
          <button
            onClick={() => setActiveTab("grammar_reference")}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              activeTab === "grammar_reference"
                ? "bg-indigo-600 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Kiến Thức cấu trúc
          </button>
        </div>
      </div>

      {activeTab === "grammar_reference" ? (
        /* PANEL 1: GRAMMAR EXPLANATION */
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
              {selectedLesson.level}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Chuyên đề ngữ pháp bài học</h2>
              <p className="text-xs text-slate-400">Phân tích chuyên sâu cấu trúc '{selectedLesson.grammarPoint}' áp dụng trong đàm thoại</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-850">
                <span className="text-xs text-indigo-400 font-extrabold uppercase tracking-wide block mb-1">Mẫu ngữ pháp mục tiêu</span>
                <div className="text-xl font-bold font-sans text-emerald-400">{selectedLesson.grammarPoint}</div>
              </div>

              <div className="bg-slate-950/30 p-5 rounded-2xl space-y-2">
                <h3 className="text-sm font-bold text-slate-300 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-indigo-400" /> Giải thích chi tiết:
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">{selectedLesson.grammarExplanation}</p>
              </div>
            </div>

            <div className="space-y-4">
              <span className="text-xs text-indigo-400 font-extrabold uppercase tracking-wide block">Câu Ví dụ mẫu Shadowing</span>
              <div className="space-y-3">
                {selectedLesson.dialogue.flatMap((d) => d.suggestedAnswers).map((ans, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-start gap-3 hover:border-slate-700 transition">
                    <button 
                      onClick={() => handlePlayVoice(ans.japanese)} 
                      className="mt-1 h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center hover:bg-emerald-500/20 active:scale-95 transition"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white">{ans.japanese}</div>
                      <div className="text-xs text-slate-400 font-mono italic">{ans.reading}</div>
                      <div className="text-xs text-indigo-300/90">{ans.vietnamese}</div>
                      <div className="inline-block bg-slate-800 text-[10px] text-slate-300 font-medium px-2 py-0.5 rounded mt-1">
                        Tone: {ans.tone}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === "db_sync" ? (
        /* PANEL 3: DATABASE SYNCHRONIZATION AND DYNAMIC CREATOR */
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-8 animate-fade-in text-slate-100">
          
          {/* HEADER INTRO */}
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5 gap-4">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Database className="w-6 h-6 text-emerald-400" /> Hướng dẫn Đồng bộ & Tạo Cơ sở dữ liệu SQL Server 2022
              </h2>
              <p className="text-xs text-slate-400">
                Lập trình lưu trữ nâng cao, tạo bảng đàm thoại Kaiwa và kết nối trực tiếp đến Microsoft SQL Server Management Studio (SSMS) của bạn.
              </p>
            </div>
            
            <div className="inline-flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Máy chủ mục tiêu: <strong>YOUR_SQL_SERVER_HOST</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT: STEP BY STEP & CONFIGURATION CODING TEMPLATE (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* STEP VISUAL GUIDE CARDS */}
              <div className="space-y-4">
                <h3 className="text-sm font-black text-indigo-400 uppercase tracking-wider">
                  🛠️ 3 Bước Tạo CSDL trên giao diện SSMS của bạn
                </h3>
                
                <div className="grid grid-cols-1 gap-3.5">
                  <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-850/80 hover:border-slate-800 transition flex gap-3.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 font-black text-sm flex items-center justify-center shrink-0 border border-indigo-500/20">
                      1
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white">Mở Trình viết truy vấn mới (New Query)</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Trên thanh công cụ Microsoft SQL Server Management Studio (như hình chụp của bạn), nhấp vào nút <strong className="text-indigo-300">New Query</strong> (phím tắt <kbd className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-slate-300">Ctrl + N</kbd>) để mở tab gõ code SQL.
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-850/80 hover:border-slate-800 transition flex gap-3.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 font-black text-sm flex items-center justify-center shrink-0 border border-emerald-500/20">
                      2
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white">Chạy mã khởi tạo bảng Schema bên dưới</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Sao chép mã <strong className="text-emerald-300">Mẫu Cấu trúc bảng SQL Server</strong> nằm ở khung bên phải, dán vào SSMS và ấn nút <strong className="bg-[#1e293b] text-white px-2 py-0.5 rounded text-[10px] border border-slate-700">▶ Execute</strong> (hoặc nhấn phím <strong className="text-emerald-400 font-mono text-[10px]">F5</strong>) để tự động khởi tạo.
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-850/80 hover:border-slate-800 transition flex gap-3.5">
                    <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-400 font-black text-sm flex items-center justify-center shrink-0 border border-amber-500/20">
                      3
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white">Nạp dữ liệu & Kết nối ứng dụng</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Sử dụng form nhập liệu phía dưới để thêm các câu hỏi đàm thoại theo ý của bạn, bấm sinh mã SQL để chạy nạp trực tiếp vào cơ sở dữ liệu và đồng bộ hóa qua API.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* INTERACTIVE FORM TO GENERATE NEW LESSON INSERT DATA */}
              <div className="bg-slate-950/70 p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                  <span className="text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-2.5 py-0.5 rounded-full uppercase">NEW</span>
                  <h3 className="text-sm font-black text-white">Form Tạo Bài Học Đàm Thoại Mới để nạp SQL</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold">Chuyên đề / Cấp độ:</label>
                    <select 
                      value={dbLevel} 
                      onChange={(e: any) => setDbLevel(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="N5">N5 - Sơ cấp cơ bản</option>
                      <option value="N4">N4 - Sơ trung cấp</option>
                      <option value="N3">N3 - Trung cấp đàm thoại</option>
                      <option value="N2">N2 - Thượng trung đàm thoại</option>
                      <option value="N1">N1 - Cao cấp chuyên nghiệp</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold">Tên bài học tiếng Việt:</label>
                    <input 
                      type="text" 
                      value={dbTitle} 
                      onChange={(e) => setDbTitle(e.target.value)} 
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-1.5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-bold">Mẫu Ngữ pháp áp dụng:</label>
                        <input 
                          type="text" 
                          value={dbGrammarPoint} 
                          onChange={(e) => setDbGrammarPoint(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-bold">Giải thích ngữ pháp ngắn:</label>
                        <input 
                          type="text" 
                          value={dbGrammarExplanation} 
                          onChange={(e) => setDbGrammarExplanation(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-1.5 border-t border-slate-900 pt-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs text-slate-400 font-bold font-mono">Nhân vật AI:</label>
                        <input 
                          type="text" 
                          value={dbCharacterName} 
                          onChange={(e) => setDbCharacterName(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 font-bold font-mono">Avatar Emoji:</label>
                        <input 
                          type="text" 
                          value={dbCharacterAvatar} 
                          onChange={(e) => setDbCharacterAvatar(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 font-bold font-mono">Ngữ cảnh đàm thoại:</label>
                        <input 
                          type="text" 
                          value={dbContext} 
                          onChange={(e) => setDbContext(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-2 border-t border-slate-900 pt-3">
                    <h4 className="text-xs font-extrabold text-indigo-400 uppercase tracking-widest">💬 Nội dung hội thoại (Lượt thứ nhất)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400">Câu hỏi của Nhân vật (tiếng Nhật):</label>
                        <input 
                          type="text" 
                          value={dbPrompt} 
                          onChange={(e) => setDbPrompt(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-2.5 text-xs text-white focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400">Phiên âm Furigana/Kana:</label>
                        <input 
                          type="text" 
                          value={dbPromptReading} 
                          onChange={(e) => setDbPromptReading(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-2.5 text-xs text-white focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400">Dịch nghĩa tiếng Việt:</label>
                        <input 
                          type="text" 
                          value={dbPromptVi} 
                          onChange={(e) => setDbPromptVi(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-2.5 text-xs text-white focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-2">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400">Câu người học phản xạ (Mẫu Gợi ý):</label>
                        <input 
                          type="text" 
                          value={dbSuggestedAns} 
                          onChange={(e) => setDbSuggestedAns(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-2.5 text-xs text-white focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400">Phiên âm Phản xạ:</label>
                        <input 
                          type="text" 
                          value={dbSuggestedAnsReading} 
                          onChange={(e) => setDbSuggestedAnsReading(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-2.5 text-xs text-white focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400">Dịch nghĩa Phản xạ:</label>
                        <input 
                          type="text" 
                          value={dbSuggestedAnsVi} 
                          onChange={(e) => setDbSuggestedAnsVi(e.target.value)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-2.5 text-xs text-white focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-900 pt-4 flex flex-col md:flex-row items-center justify-between gap-3 bg-slate-950/40 p-4 rounded-xl">
                  <div className="space-y-0.5 text-left">
                    <span className="text-xs text-emerald-400 font-extrabold flex items-center gap-1">⚡ Mã INSERT động tức thì</span>
                    <p className="text-[10px] text-slate-400">Bất cứ khi nào bạn thay đổi form, hộp code SQL bên phải sẽ tự thay đổi.</p>
                  </div>
                  <button 
                    onClick={() => {
                      const insertSql = generateInsertSQL();
                      handleCopyToClipboard(insertSql);
                      setCopySuccess("insert");
                      setTimeout(() => setCopySuccess(""), 2000);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-xs font-bold rounded-lg text-white transition flex items-center gap-2"
                  >
                    {copySuccess === "insert" ? <CheckCircle2 className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                    {copySuccess === "insert" ? "Đã sao chép mã INSERT!" : "Sao Chép Mã INSERT SQL"}
                  </button>
                </div>
              </div>

              {/* NODE JS INTEGRATION EXPLANATION CODE */}
              <div className="bg-slate-950/40 border border-slate-850 p-5 rounded-2xl space-y-3.5">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  📁 Gợi ý viết code lấy dữ liệu từ SQL Server về Web App (NodeJS Express)
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Để đồng bộ dữ liệu thật, bạn có thể triển khai thư viện <code className="text-sky-400 font-mono">mssql</code> ở file server backend của React / Express. Dưới đây là cấu hình kết nối tiêu chuẩn bảo mật cho SQL Server 2022:
                </p>
                <div className="relative">
                  <pre className="bg-slate-950 p-4 rounded-xl text-left overflow-x-auto text-[11px] text-sky-300 font-mono shadow-inner border border-slate-900 max-h-72">
{`import mssql from "mssql";

// Cấu hình kết nối SQL Server 2022 của bạn
const config: mssql.config = {
  user: "sa", // Tài khoản đăng nhập (hoặc dùng Windows Authentication)
  password: "YourStrongPassword123", // Mật khẩu của bạn
  server: "YOUR_SQL_SERVER_HOST", // Server Name trong ảnh Management Studio
  database: "KaiwaLearn",
  options: {
    encrypt: true, // Khuyên dùng cho SQL Server Cloud/Container
    trustServerCertificate: true // Chấp nhận chứng chỉ tự ký cục bộ
  }
};

// API lấy toàn bộ bài học từ SQL Server kết nối nội bộ
export async function getLessonsFromSQLServer(req, res) {
  try {
    let pool = await mssql.connect(config);
    let lessonsResult = await pool.request().query("SELECT * FROM Lessons");
    let dialogueResult = await pool.request().query("SELECT * FROM DialogueTurns");
    let answersResult = await pool.request().query("SELECT * FROM SuggestedAnswers");

    // Ghép dữ liệu thô từ cơ sở dữ liệu thành JSON phân cấp chuẩn cho app
    const output = lessonsResult.recordset.map(lesson => {
      const dialogueForLesson = dialogueResult.recordset
        .filter(d => d.lessonId === lesson.id)
        .map(turn => ({
          ...turn,
          suggestedAnswers: answersResult.recordset.filter(ans => ans.turnId === turn.id)
        }));
      return { ...lesson, dialogue: dialogueForLesson };
    });

    res.json(output);
  } catch (error) {
    console.error("Lỗi đồng bộ SQL Server:", error);
    res.status(500).json({ error: "Không kết nối được SQL Server" });
  }
}`}
                  </pre>
                  <button 
                    onClick={() => {
                      handleCopyToClipboard(generateNodeJsSnippet());
                      setCopySuccess("nodejs");
                      setTimeout(() => setCopySuccess(""), 2000);
                    }}
                    className="absolute right-3.5 top-3.5 p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition"
                    title="Sao chép code Node.js"
                  >
                    {copySuccess === "nodejs" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

            </div>

            {/* RIGHT: DYNAMIC SQL OUTPUT BOX (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* BOX 1: SCHEMA GENERATOR CODE */}
              <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 bg-yellow-500 rounded-full animate-pulse" />
                    <h3 className="text-xs font-black text-white uppercase tracking-wider">Mẫu Cấu Trúc Bảng SQL Server Schema</h3>
                  </div>
                  <button 
                    onClick={() => {
                      handleCopyToClipboard(generateSchemaSQL());
                      setCopySuccess("schema");
                      setTimeout(() => setCopySuccess(""), 2000);
                    }}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 transition flex items-center gap-1 text-[10px]"
                    title="Sao chép cấu trúc tạo bảng"
                  >
                    {copySuccess === "schema" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copySuccess === "schema" ? "Đã chép!" : "Copy"}</span>
                  </button>
                </div>

                <div className="relative">
                  <pre className="bg-slate-920 text-slate-300 p-3.5 rounded-2xl text-left text-[11px] font-mono overflow-auto max-h-56 leading-relaxed border border-slate-900">
{`-- Bước 1: Khởi tạo database
CREATE DATABASE KaiwaLearn;
GO
USE KaiwaLearn;
GO

-- Bước 2: Tạo bàng Lessons lưu trữ thông tin chuyên đề
CREATE TABLE Lessons (
    id NVARCHAR(100) PRIMARY KEY,
    title NVARCHAR(250) NOT NULL,
    level NVARCHAR(15) NOT NULL,
    grammarPoint NVARCHAR(150) NOT NULL,
    grammarExplanation NVARCHAR(MAX) NOT NULL,
    characterName NVARCHAR(150) NOT NULL,
    characterAvatar NVARCHAR(50) NOT NULL,
    context NVARCHAR(500) NOT NULL
);

-- Bước 3: Tạo bảng DialogueTurns (Câu thoại của AI)
CREATE TABLE DialogueTurns (
    id NVARCHAR(100) PRIMARY KEY,
    lessonId NVARCHAR(100) FOREIGN KEY REFERENCES Lessons(id) ON DELETE CASCADE,
    characterPrompt NVARCHAR(MAX) NOT NULL,
    characterReading NVARCHAR(MAX) NOT NULL,
    characterVi NVARCHAR(MAX) NOT NULL,
    grammarFocus NVARCHAR(150) NOT NULL
);

-- Bước 4: Tạo bảng SuggestedAnswers (Gợi ý câu phản thoại)
CREATE TABLE SuggestedAnswers (
    id INT IDENTITY(1,1) PRIMARY KEY,
    turnId NVARCHAR(100) FOREIGN KEY REFERENCES DialogueTurns(id) ON DELETE CASCADE,
    japanese NVARCHAR(MAX) NOT NULL,
    reading NVARCHAR(MAX) NOT NULL,
    vietnamese NVARCHAR(MAX) NOT NULL,
    tone NVARCHAR(100) NOT NULL,
    scoreBoost INT NOT NULL
);`}
                  </pre>
                </div>
                <div className="text-[10px] text-slate-500 italic">
                  💡 Đoạn mã sử dụng định dạng <strong className="text-slate-400">NVARCHAR</strong> hỗ trợ lưu trữ hoàn hảo ký tự tiếng Nhật và tiếng Việt có dấu trong SQL Server.
                </div>
              </div>

              {/* BOX 2: INSERT SCRIPT CORRESPONDING TO THE FORM CONTENT */}
              <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-indigo-300 uppercase tracking-widest flex items-center gap-1.5">
                    📝 Dòng Lệnh SQL INSERT Thêm Dữ Liệu Tự Động
                  </h3>
                  <button 
                    onClick={() => {
                      handleCopyToClipboard(generateInsertSQL());
                      setCopySuccess("insert-panel");
                      setTimeout(() => setCopySuccess(""), 2000);
                    }}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 transition flex items-center gap-1 text-[10px]"
                    title="Sao chép lệnh insert"
                  >
                    {copySuccess === "insert-panel" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copySuccess === "insert-panel" ? "Đã chép!" : "Copy Code"}</span>
                  </button>
                </div>

                <div className="relative">
                  <pre className="bg-slate-920 text-emerald-400/90 p-4 rounded-xl text-left text-[11px] font-mono overflow-auto max-h-[300px] leading-relaxed border border-indigo-950/20">
{generateInsertSQL()}
                  </pre>
                </div>
                
                <div className="bg-teal-500/10 border border-teal-500/20 p-3 rounded-xl text-xs text-teal-300 leading-snug">
                  📌 <strong>Cách nạp thêm dữ liệu:</strong> Sau khi tạo xong cấu trúc database lần đầu, mỗi lần muốn thêm một chuyên đề bài học mới, bạn chỉ cần điều chỉnh các thông tin ở khung soạn thảo bên trái rồi dán đoạn mã <strong className="text-white">INSERT</strong> này trực tiếp trong SSMS và bấm <strong>Execute</strong>!
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : (
        /* PANEL 2: INTERACTIVE PRACTICE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* LEFT: LIVE DIALOGUE INTERACTION PANELS (8 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden min-h-[580px] shadow-xl">
            
            {/* CONVERSATION SCENE INFO HEADER */}
            <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedLesson.characterAvatar}</span>
                <div>
                  <div className="text-xs text-emerald-400 font-extrabold tracking-wider uppercase">Đối thoại cùng {selectedLesson.characterName}</div>
                  <div className="text-xs text-slate-400 italic line-clamp-1">{selectedLesson.context}</div>
                </div>
              </div>

              {/* TIMERS OF SPEECH RESPONSE */}
              {!speechFinished && isTimerActive && (
                <div className="flex items-center gap-1 px-3 py-1 bg-rose-500/15 border border-rose-500/20 text-rose-400 rounded-full text-xs font-mono font-bold animate-pulse">
                  <Timer className="w-3.5 h-3.5" />
                  Phản xạ: {timerSeconds.toFixed(1)} giây
                </div>
              )}
            </div>

            {/* LIVE CHAT INTERFACE HISTORY */}
            <div className="p-4 md:p-6 space-y-4 flex-1 overflow-y-auto max-h-[350px] bg-slate-920">
              {conversationHistory.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${msg.sender === "ai" ? "justify-start" : "justify-end"} items-start gap-2.5`}
                >
                  {msg.sender === "ai" && (
                    <div className="w-8 h-8 rounded-full bg-slate-800 text-sm flex items-center justify-center font-bold">
                      {selectedLesson.characterAvatar}
                    </div>
                  )}

                  <div className={`max-w-[85%] rounded-2xl p-4 border ${
                    msg.sender === "ai" 
                      ? "bg-slate-950 border-slate-800 text-slate-100 rounded-tl-none" 
                      : "bg-indigo-600/15 border-indigo-500/20 text-indigo-100 rounded-tr-none"
                  }`}>
                    {/* TTS Voice output icon */}
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <span className="text-[10px] uppercase font-bold text-slate-500">
                        {msg.sender === "ai" ? selectedLesson.characterName : "Bạn (You)"}
                      </span>
                      <button 
                        onClick={() => handlePlayVoice(msg.text)} 
                        className="p-1 rounded bg-slate-800/85 hover:bg-slate-700 text-slate-300 transition"
                        title="Nghe phát âm chuẩn giọng AI"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-base font-bold leading-relaxed">{msg.text}</div>
                    
                    {/* Reading furigana assistant */}
                    {msg.reading && (
                      <div className="text-xs text-slate-400 font-mono italic mt-1 leading-snug">
                        {msg.reading}
                      </div>
                    )}

                    <div className="text-xs text-indigo-300/85 border-t border-slate-800/60 mt-2.5 pt-1.5">
                      {msg.vi}
                    </div>

                    {msg.score && (
                      <div className="mt-2 text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Điểm phản xạ: {msg.score}/100 
                        {msg.tone && <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded ml-2">{msg.tone}</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* FINISHED CELEBRATION CARD */}
              {speechFinished && (
                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-5 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto text-xl font-bold">
                    🎉
                  </div>
                  <h3 className="text-white font-bold text-lg">Chúc mừng! Bạn đã hoàn thành buổi Kaiwa</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Kỹ năng đối thoại phản xạ của bạn đã tăng tốc. Bạn có muốn luyện tập lại để nâng thêm kỹ năng phát âm của bản thân không?
                  </p>
                  <button 
                    onClick={resetPractice}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Luyện lại bài này
                  </button>
                </div>
              )}
            </div>

            {/* CONTROLS AREA */}
            <div className="bg-slate-950 p-4 border-t border-slate-800 space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 gap-3">
                <div className="flex items-center gap-1.5">
                  {autoSpeakQuestion ? (
                    <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                  ) : (
                    <span className="text-base" role="img" aria-label="Mute">🔇</span>
                  )}
                  <span>
                    Hệ thống: <strong className={autoSpeakQuestion ? "text-emerald-400" : "text-amber-400/90"}>{autoSpeakQuestion ? "Tự động phát giọng nói khi có tin nhắn mới" : "Chế độ Im lặng (Nhấn nút Loa để nghe thủ công)"}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoSpeakQuestion(false);
                      try {
                        if ("speechSynthesis" in window) {
                          window.speechSynthesis.cancel();
                        }
                      } catch (err) {
                        console.warn("speechSynthesis.cancel failed", err);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all border ${
                      !autoSpeakQuestion 
                        ? "bg-amber-500/10 text-amber-300 border-amber-500/30 shadow-sm" 
                        : "bg-slate-900 text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-850"
                    }`}
                    title="Chế độ bảo vệ thính giác và tắt tự động đọc để luyện thầm lặng"
                  >
                    🔇 Chế độ Im lặng
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoSpeakQuestion(true)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all border ${
                      autoSpeakQuestion 
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" 
                        : "bg-slate-900 text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-850"
                    }`}
                    title="Bật tự động đọc giọng AI mỗi khi nhân vật phản hồi"
                  >
                    🔊 Bật âm thanh
                  </button>
                </div>
              </div>

              {!speechFinished ? (
                /* RECORD / ENTER BUTTONS */
                <div className="flex items-stretch gap-2.5">
                  <button
                    onClick={startVoiceRecording}
                    className={`flex items-center justify-center gap-2 px-4 rounded-xl font-bold text-sm transition-all focus:outline-none ${
                      isRecording 
                        ? "bg-rose-600 animate-pulse text-white w-full md:w-auto" 
                        : "bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                    }`}
                    title="Bấm để ghi âm phát nói phản xạ"
                  >
                    <Mic className={`w-4 h-4 ${isRecording ? "text-white" : "text-indigo-400"}`} />
                    {isRecording ? "Đang lắng nghe..." : "Thử nói"}
                  </button>

                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={userCustomAnswer}
                      onChange={(e) => {
                        setUserCustomAnswer(e.target.value);
                        setSelectedAnswerIndex(null); // Custom input resets selected suggest
                      }}
                      placeholder="Gõ nhanh câu phản xạ tiếng Nhật của riêng bạn hoặc chọn mẫu..."
                      className="w-full bg-slate-900 hover:bg-slate-850 text-white placeholder-slate-500 rounded-xl py-3.5 px-4 pr-10 border border-slate-800 focus:border-indigo-500 focus:outline-none text-sm transition"
                    />
                    {userCustomAnswer.trim().length > 0 && (
                      <button
                        onClick={handleSubmitResponse}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-indigo-500 hover:bg-indigo-600 text-white p-2 rounded-lg transition"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center text-xs text-indigo-400 font-bold py-2">
                  ✓ Hoàn thành tất cả hội thoại của chuyên đề này!
                </div>
              )}
            </div>

          </div>

          {/* RIGHT: MULTIPLE TEMPLATE REFLEX RESPONSES (5 cols) */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 flex flex-col justify-between space-y-6">
            
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">Mẫu câu phản xạ gợi ý</h2>
                </div>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono font-bold">
                  Dành cho {selectedLesson.level}
                </span>
              </div>

              <div className="bg-indigo-950/20 rounded-2xl p-4 border border-indigo-500/10 space-y-2">
                <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wild flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-emerald-400" /> Ngữ pháp áp dụng:
                </h3>
                <p className="text-sm text-slate-300 font-sans">
                  Sử dụng ngữ pháp: <span className="font-extrabold text-emerald-400 font-mono bg-slate-950 text-xs px-2 py-0.5 rounded">{selectedLesson.grammarPoint}</span>
                </p>
                <p className="text-xs text-slate-400 leading-snug">
                  {selectedLesson.grammarExplanation}
                </p>
              </div>

              {!speechFinished ? (
                /* OPTION SELECTIONS FOR ACTIVE QUESTION */
                <div className="space-y-3.5">
                  <div className="text-xs text-slate-400 font-bold px-1 uppercase tracking-wider">
                    👉 Lựa chọn một mẫu câu để kiểm tra phản xạ:
                  </div>

                  {selectedLesson.dialogue[currentTurnIndex]?.suggestedAnswers.map((ans, idx) => {
                    const isSelected = selectedAnswerIndex === idx;
                    return (
                      <div
                        key={idx}
                        onClick={() => handleSelectSuggestedAnswer(idx)}
                        className={`group relative p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                          isSelected 
                            ? "bg-indigo-600/20 border-indigo-500 shadow-md shadow-indigo-950/35 scale-[1.01]" 
                            : "bg-slate-950 border-slate-800/80 hover:bg-slate-850 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs ${
                            isSelected 
                              ? "bg-indigo-500 text-white" 
                              : "border border-slate-700 text-slate-500 group-hover:border-slate-500"
                          }`}>
                            {isSelected ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                          </div>

                          <div className="space-y-1.5 flex-1">
                            <div className="text-sm font-extrabold text-white leading-relaxed">
                              {ans.japanese}
                            </div>
                            <div className="text-xs text-slate-400 font-mono italic">
                              {ans.reading}
                            </div>
                            <div className="text-xs text-slate-300/90 leading-normal border-t border-slate-900 pt-1.5 mt-1">
                              {ans.vietnamese}
                            </div>
                            
                            <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-900/40">
                              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                Sắc thái: {ans.tone}
                              </span>
                              <span className="text-[10px] text-emerald-400 font-bold">
                                +{ans.scoreBoost} XP
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center p-6 text-slate-500">
                  Hội thoại đã kết thúc thành công! Hãy chuyển sang bài tiếp theo.
                </div>
              )}
            </div>

            {/* ACTION SUBMIT BUTTON */}
            {!speechFinished && (
              <button
                onClick={handleSubmitResponse}
                disabled={selectedAnswerIndex === null}
                className={`w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition focus:outline-none ${
                  selectedAnswerIndex !== null 
                    ? "bg-emerald-500 text-white hover:bg-emerald-400 shadow-lg shadow-emerald-950/20 transform active:scale-98" 
                    : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-850"
                }`}
              >
                <span>Nộp phản xạ của bạn</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

          </div>

        </div>
      )}

      {/* DETAILED INTERACTIVE EVALUATION MODAL */}
      {isEvaluationModalOpen && evaluationFeedback && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl p-6 space-y-6">
            
            {/* GRADIE COMPONENT SCORE STATUS */}
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/20 uppercase tracking-widest mx-auto">
                <Award className="w-4 h-4" /> Đánh giá hiệu suất phản xạ
              </div>

              <div className="relative inline-flex items-center justify-center">
                {/* Visual score display */}
                <div className="w-24 h-24 rounded-full border-4 border-dashed border-indigo-500 flex flex-col items-center justify-center bg-slate-950 shadow-inner">
                  <span className="text-3xl font-black text-white">{evaluationFeedback.score}</span>
                  <span className="text-[10px] text-slate-500 font-bold">ĐIỂM</span>
                </div>
              </div>

              <h3 className="text-xl font-bold text-white tracking-tight">{evaluationFeedback.speedMessage}</h3>
            </div>

            {/* BREAKDOWN METRICS */}
            <div className="space-y-4">
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-850 space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Phân tích chuyên sâu văn phạm:</span>
                    <span className="text-sm text-slate-200">{evaluationFeedback.grammarEvaluation}</span>
                  </div>
                </div>

                <div className="h-px bg-slate-800" />

                <div className="flex items-start gap-2.5">
                  <HelpCircle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Bí quyết phát âm & Shadowing:</span>
                    <span className="text-sm text-slate-200">{evaluationFeedback.tip}</span>
                  </div>
                </div>
              </div>

              {/* XP AWARD DISPLAY */}
              <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20 text-center text-sm font-bold text-emerald-400 flex items-center justify-center gap-2">
                🌟 Nhận thưởng hoàn thành: <span className="text-white bg-emerald-500 px-2.5 py-0.5 rounded-full font-black">+{evaluationFeedback.xpGained} XP</span>
              </div>
            </div>

            {/* CONTINUE BUTTON */}
            <button
              onClick={handleNextTurn}
              className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm tracking-wide shadow-md shadow-indigo-950/40 active:scale-98 transition flex items-center justify-center gap-2"
            >
              <span>Tiếp tục đàm thoại</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

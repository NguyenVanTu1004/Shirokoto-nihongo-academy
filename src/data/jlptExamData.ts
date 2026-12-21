/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type JlptLevel = "N5" | "N4" | "N3" | "N2" | "N1";
export type JlptSectionType = "vocab" | "kanji" | "grammar" | "reading" | "listening";

export interface JlptQuestion {
  id: string;
  level: JlptLevel;
  type: JlptSectionType;
  subFormat?: "meaning" | "usage" | "kanji_read" | "kanji_write" | "grammar_blank" | "star_order" | "reading_comp" | "listening_qa";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  readingText?: string;
  readingTranslation?: string;
  audioScript?: string;
  audioTranslation?: string;
}

export const jlptQuestionBank: JlptQuestion[] = [
  // ============================ JLPT N5 ============================
  {
    id: "jlpt_n5_v1",
    level: "N5",
    type: "vocab",
    subFormat: "meaning",
    question: "あさ、まいにち コーヒーを （　　　）。",
    options: ["たべます", "のみます", "よみます", "ききます"],
    correctIndex: 1,
    explanation: "コーヒー (cà phê) đi với động từ のみます (uống)."
  },
  {
    id: "jlpt_n5_v2",
    level: "N5",
    type: "vocab",
    subFormat: "usage",
    question: "この へやは とても （　　　）です。べんきょう しやすいです。",
    options: ["しずか", "うるさい", "にぎやか", "あつい"],
    correctIndex: 0,
    explanation: "しずか (yên tĩnh) hợp nghĩa với 'dễ học bài' (べんきょう しやすい)."
  },
  {
    id: "jlpt_n5_v3",
    level: "N5",
    type: "vocab",
    subFormat: "meaning",
    question: "「としょかん」で なにを しますか。",
    options: ["ほんを かります", "くすりを かいます", "りょうりを つくります", "きっぷを かいます"],
    correctIndex: 0,
    explanation: "としょかん (thư viện) là nơi mượn sách (ほんを かります)."
  },
  {
    id: "jlpt_n5_k1",
    level: "N5",
    type: "kanji",
    subFormat: "kanji_read",
    question: "まいにち 【学校】 へ いきます。Cách đọc đúng của 【学校】 là gì?",
    options: ["がっこう", "がくこう", "かっこう", "ぎょうこう"],
    correctIndex: 0,
    explanation: "学校 đọc là がっこう (trường học), âm ngắt っ."
  },
  {
    id: "jlpt_n5_k2",
    level: "N5",
    type: "kanji",
    subFormat: "kanji_read",
    question: "あした 【電気】 の みせへ いきます。Cách đọc của 【電気】 là gì?",
    options: ["てんき", "でんき", "でんしゃ", "げんき"],
    correctIndex: 1,
    explanation: "電気 đọc là でんき (điện / đồ điện). Lưu ý てんき là 天気 (thời tiết)."
  },
  {
    id: "jlpt_n5_k3",
    level: "N5",
    type: "kanji",
    subFormat: "kanji_write",
    question: "ちちは 【あたらしい】 くるまを かいました。Kanji đúng của 【あたらしい】 là?",
    options: ["古い", "新しい", "高い", "早い"],
    correctIndex: 1,
    explanation: "新しい (あたらしい) nghĩa là 'mới'. 古い (cũ), 高い (cao/đắt), 早い (sớm)."
  },
  {
    id: "jlpt_n5_g1",
    level: "N5",
    type: "grammar",
    subFormat: "grammar_blank",
    question: "わたしは まいにち バス （　　　） かいしゃへ いきます。",
    options: ["に", "で", "を", "へ"],
    correctIndex: 1,
    explanation: "Trợ từ で chỉ phương tiện giao thông (đi bằng xe buýt: バスで)."
  },
  {
    id: "jlpt_n5_g2",
    level: "N5",
    type: "grammar",
    subFormat: "star_order",
    question: "Chọn từ điền vào vị trí dấu ★: わたしは ＿＿ ＿＿ ★ ＿＿ あります。",
    options: ["にほんへ", "いった", "ことが", "まだ"],
    correctIndex: 1,
    explanation: "Thứ tự đúng: まだ (1) → にほんへ (2) → いった (★) → ことが (4) → あります (Tôi từng / chưa từng đi Nhật). Cấu trúc: V-た ことがある."
  },
  {
    id: "jlpt_n5_g3",
    level: "N5",
    type: "grammar",
    subFormat: "grammar_blank",
    question: "ここに なまえを （　　　） ください。",
    options: ["かいて", "かく", "かきます", "かいた"],
    correctIndex: 0,
    explanation: "Mẫu câu nhờ vả lịch sự: V-て ください (Xin hãy viết tên vào đây)."
  },
  {
    id: "jlpt_n5_r1",
    level: "N5",
    type: "reading",
    subFormat: "reading_comp",
    readingText: "わたしは まいにち 六じに おきます。あさごはんを たべてから、七じはんに いえを でます。えきまで じてんしゃで 十分 かかります。それから、でんしゃに のって、八じはんに がっこうへ つきます。",
    readingTranslation: "Mỗi ngày tôi thức dậy lúc 6 giờ. Sau khi ăn sáng xong, tôi rời khỏi nhà lúc 7 giờ rưỡi. Từ nhà đến nhà ga đi bằng xe đạp mất 10 phút. Sau đó tôi lên tàu điện và đến trường lúc 8 giờ rưỡi.",
    question: "この ひとは どうやって えきまで いきますか。",
    options: ["あるいて いきます", "バスで いきます", "じてんしゃで いきます", "でんしゃで いきます"],
    correctIndex: 2,
    explanation: "Trong đoạn văn có câu 'えきまで じてんしゃで 十分 かかります' → đi đến nhà ga bằng xe đạp."
  },
  {
    id: "jlpt_n5_l1",
    level: "N5",
    type: "listening",
    subFormat: "listening_qa",
    audioScript: "おんなの ひと：すみません、えきは どこですか。おとこの ひと：この みちを まっすぐ いって、みぎに まがってください。ぎんこうの となりです。",
    audioTranslation: "Nữ: Xin lỗi, nhà ga ở đâu ạ?\nNam: Bạn hãy đi thẳng con đường này rồi rẽ phải nhé. Nó ở ngay cạnh ngân hàng.",
    question: "えきは どこに ありますか。",
    options: ["ぎんこうの まえ", "ぎんこうの となり", "ぎんこうの うしろ", "ひだりに まがった ところ"],
    correctIndex: 1,
    explanation: "Người nam chỉ đường: đi thẳng rồi rẽ phải, ở ngay cạnh ngân hàng (ぎんこうの となり)."
  },

  // ============================ JLPT N4 ============================
  {
    id: "jlpt_n4_v1",
    level: "N4",
    type: "vocab",
    subFormat: "meaning",
    question: "りょこうの （　　　） は もう おわりましたか。",
    options: ["じゅんび", "しつもん", "しょうかい", "あんしん"],
    correctIndex: 0,
    explanation: "じゅんび (準備 - chuẩn bị) kết hợp tự nhiên với 'chuyến du lịch'."
  },
  {
    id: "jlpt_n4_v2",
    level: "N4",
    type: "vocab",
    subFormat: "usage",
    question: "わからない ことばを じしょで （　　　）。",
    options: ["しらべました", "あつめました", "つづけました", "なおしました"],
    correctIndex: 0,
    explanation: "調べる (しらべる) nghĩa là tra cứu (từ điển)."
  },
  {
    id: "jlpt_n4_k1",
    level: "N4",
    type: "kanji",
    subFormat: "kanji_read",
    question: "しゅみは 【音楽】 を きくことです。Cách đọc của 【音楽】 là?",
    options: ["おんらく", "おんがく", "いんがく", "おとがく"],
    correctIndex: 1,
    explanation: "音楽 đọc là おんがく (âm nhạc)."
  },
  {
    id: "jlpt_n4_k2",
    level: "N4",
    type: "kanji",
    subFormat: "kanji_read",
    question: "きょうは 【病院】 へ いきました。Cách đọc của 【病院】 là?",
    options: ["びよういん", "びょういん", "びょうき", "へいいん"],
    correctIndex: 1,
    explanation: "病院 là びょういん (bệnh viện). Chú ý びよういん là 美容院 (tiệm làm tóc)."
  },
  {
    id: "jlpt_n4_g1",
    level: "N4",
    type: "grammar",
    subFormat: "grammar_blank",
    question: "あした しけんが あるので、こんや はやく ねなければ （　　　）。",
    options: ["いけません", "いいです", "ほしいです", "みたいです"],
    correctIndex: 0,
    explanation: "V-なければなりません / いけません: phải làm gì đó (vì mai thi nên tối nay phải ngủ sớm)."
  },
  {
    id: "jlpt_n4_g2",
    level: "N4",
    type: "grammar",
    subFormat: "star_order",
    question: "Chọn từ điền vào vị trí dấu ★: にほんごが ＿＿ ＿＿ ★ ＿＿ なりました。",
    options: ["すこしずつ", "はなせる", "ように", "まえより"],
    correctIndex: 2,
    explanation: "Thứ tự đúng: まえより (1) → すこしずつ (2) → はなせる (3) → ように (★) — hoặc まえより はなせる ように: mẫu V khả năng + ようになる (trở nên có thể làm gì)."
  },
  {
    id: "jlpt_n4_r1",
    level: "N4",
    type: "reading",
    subFormat: "reading_comp",
    readingText: "先月、わたしは初めて一人で京都へ旅行に行きました。有名な寺を見たり、美味しい抹茶のお菓子を食べたりしました。少し道に迷いましたが、親切な日本人に教えてもらって、無事にホテルへ帰ることができました。",
    readingTranslation: "Tháng trước, lần đầu tiên tôi đi du lịch Kyoto một mình. Tôi đã ngắm những ngôi chùa nổi tiếng và thưởng thức bánh ngọt matcha rất ngon. Dù có bị lạc đường một chút, nhưng được người Nhật tốt bụng chỉ dẫn nên tôi đã về khách sạn an toàn.",
    question: "わたしは 京都で こまった とき、どう しましたか。",
    options: ["タクシーで ホテルへ かえりました", "しんせつな にほんじんに みちを おしえて もらいました", "ともだちに でんわを しました", "すぐ いえへ かえりました"],
    correctIndex: 1,
    explanation: "Đoạn văn nêu rõ: '親切な日本人に教えてもらって、無事にホテルへ帰ることができました'."
  },
  {
    id: "jlpt_n4_l1",
    level: "N4",
    type: "listening",
    subFormat: "listening_qa",
    audioScript: "せんせい：みなさん、らいしゅうの げつようびに かんじの テストを します。きょうかしょの １０ページから ２５ページまで べんきょうして きて ください。じしょは つかっては いけません。",
    audioTranslation: "Giáo viên: Các em chú ý, thứ Hai tuần sau lớp ta sẽ có bài kiểm tra Kanji. Hãy ôn từ trang 10 đến trang 25 sách giáo khoa nhé. Không được phép dùng từ điển.",
    question: "テストの とき、じしょを つかっても いいですか。",
    options: ["はい、つかっても いいです", "いいえ、つかっては いけません", "１０ページだけ みても いいです", "せんせいに かりられます"],
    correctIndex: 1,
    explanation: "Giáo viên dặn rõ: 'じしょは つかっては いけません' (Không được dùng từ điển)."
  },

  // ============================ JLPT N3 ============================
  {
    id: "jlpt_n3_v1",
    level: "N3",
    type: "vocab",
    subFormat: "meaning",
    question: "この もんだいを はやく （　　　） しなければならない。",
    options: ["かいけつ", "かんしゃ", "きたい", "さんか"],
    correctIndex: 0,
    explanation: "解決する (かいけつする - giải quyết) là cụm từ chuẩn đi với 問題 (vấn đề)."
  },
  {
    id: "jlpt_n3_v2",
    level: "N3",
    type: "vocab",
    subFormat: "usage",
    question: "二つの プランの メリットを （　　　） してみましょう。",
    options: ["ひかく", "へんか", "どりょく", "じつげん"],
    correctIndex: 0,
    explanation: "比較する (ひかくする - so sánh) ưu điểm giữa hai kế hoạch."
  },
  {
    id: "jlpt_n3_k1",
    level: "N3",
    type: "kanji",
    subFormat: "kanji_read",
    question: "地球の 【環境】 を守ることは大切だ。Cách đọc của 【環境】 là?",
    options: ["かんけい", "かんきょう", "けいきょう", "げんきょう"],
    correctIndex: 1,
    explanation: "環境 đọc là かんきょう (môi trường). 関係 mới là かんけい (quan hệ)."
  },
  {
    id: "jlpt_n3_k2",
    level: "N3",
    type: "kanji",
    subFormat: "kanji_read",
    question: "最後まで 【責任】 を持って仕事をする。Cách đọc của 【責任】 là?",
    options: ["せきにん", "せいにん", "しゃくにん", "しゅにん"],
    correctIndex: 0,
    explanation: "責任 đọc là せきにん (trách nhiệm)."
  },
  {
    id: "jlpt_n3_g1",
    level: "N3",
    type: "grammar",
    subFormat: "grammar_blank",
    question: "この 本は 読めば （　　　） ほど、面白くなる。",
    options: ["読む", "読んで", "読んだ", "読もう"],
    correctIndex: 0,
    explanation: "Mẫu ngữ pháp N3: V-ば + Vる + ほど (Càng làm V thì càng...)."
  },
  {
    id: "jlpt_n3_g2",
    level: "N3",
    type: "grammar",
    subFormat: "star_order",
    question: "Chọn từ điền vào vị trí dấu ★: 彼に ＿＿ ＿＿ ★ ＿＿ ことにした。",
    options: ["相談した", "うえで", "転職する", "かどうか決める"],
    correctIndex: 2,
    explanation: "Thứ tự đúng: 彼に 相談した (1) うえで (2) 転職する (★) かどうか決める (4) ことにした (Tôi quyết định sau khi bàn với anh ấy sẽ xem có chuyển việc hay không)."
  },
  {
    id: "jlpt_n3_r1",
    level: "N3",
    type: "reading",
    subFormat: "reading_comp",
    readingText: "外国語を身につけるためには、毎日少しずつでも触れ続けることが重要である。一度に何時間も勉強するより、一日十五分でも単語を復習したり音声を聞いたりする方が、記憶に定着しやすいと言われている。",
    readingTranslation: "Để nắm vững một ngoại ngữ, việc tiếp xúc liên tục mỗi ngày dù chỉ một chút là rất quan trọng. Người ta nói rằng thay vì học dồn nhiều giờ trong một lần, việc ôn từ vựng hoặc nghe âm thanh 15 phút mỗi ngày sẽ giúp kiến thức bám sâu vào trí nhớ hơn.",
    question: "筆者が一番言いたいことは何か。",
    options: ["週末にまとめて長時間勉強するべきだ", "毎日短時間でも継続して学ぶ方が効果的だ", "音声を聞くだけでは語学は上達しない", "単語を覚える必要はない"],
    correctIndex: 1,
    explanation: "Tác giả nhấn mạnh việc học duy trì mỗi ngày dù ngắn (15 phút) hiệu quả hơn học dồn nhiều giờ."
  },
  {
    id: "jlpt_n3_l1",
    level: "N3",
    type: "listening",
    subFormat: "listening_qa",
    audioScript: "ぶちょう：さとうさん、らいしゅうの かいぎの しりょう、もう できましたか。さとう：すみません、グラフの データは おわったんですが、まとめの ページが まだ なんです。きょうの ゆうがた までには おくります。",
    audioTranslation: "Trưởng phòng: Sato ơi, tài liệu họp tuần sau đã làm xong chưa?\nSato: Xin lỗi anh, dữ liệu biểu đồ em làm xong rồi nhưng trang tổng kết thì vẫn chưa ạ. Trước chiều tối nay em sẽ gửi ạ.",
    question: "さとうさんは これから 何をしますか。",
    options: ["グラフの データを作る", "まとめの ページを 完成させて 送る", "来週まで 資料を 出さない", "会議の 時間を 変更する"],
    correctIndex: 1,
    explanation: "Sato đã xong biểu đồ, việc cần làm tiếp là hoàn thiện trang tổng kết (まとめのページ) và gửi trước chiều tối nay."
  },

  // ============================ JLPT N2 ============================
  {
    id: "jlpt_n2_v1",
    level: "N2",
    type: "vocab",
    subFormat: "meaning",
    question: "新しいシステムの導入により、作業の （　　　） が大幅に上がった。",
    options: ["効率", "批判", "根拠", "傾向"],
    correctIndex: 0,
    explanation: "効率が上がる (hiệu suất tăng lên) là cụm cố định rất hay gặp trong JLPT N2."
  },
  {
    id: "jlpt_n2_k1",
    level: "N2",
    type: "kanji",
    subFormat: "kanji_read",
    question: "健康を 【維持】 するために食生活を見直した。Cách đọc của 【維持】 là?",
    options: ["いじ", "ゆいじ", "いち", "いし"],
    correctIndex: 0,
    explanation: "維持 đọc là いじ (duy trì)."
  },
  {
    id: "jlpt_n2_g1",
    level: "N2",
    type: "grammar",
    subFormat: "grammar_blank",
    question: "努力した （　　　）、志望校に合格することができなかった。",
    options: ["にもかかわらず", "おかげで", "につれて", "にしたがって"],
    correctIndex: 0,
    explanation: "〜にもかかわらず (Mặc dù... nhưng vẫn...) biểu thị kết quả trái ngược kỳ vọng."
  },
  {
    id: "jlpt_n2_g2",
    level: "N2",
    type: "grammar",
    subFormat: "star_order",
    question: "Chọn từ điền vào vị trí dấu ★: 調査の結果、＿＿ ＿＿ ★ ＿＿ 判明した。",
    options: ["予想以上に", "深刻な", "問題である", "ことが"],
    correctIndex: 2,
    explanation: "Thứ tự đúng: 予想以上に (1) 深刻な (2) 問題である (★) ことが (4) 判明した (Kết quả điều tra cho thấy đây là vấn đề nghiêm trọng hơn dự kiến)."
  },
  {
    id: "jlpt_n2_r1",
    level: "N2",
    type: "reading",
    subFormat: "reading_comp",
    readingText: "リモートワークの普及に伴い、通勤時間が削減された一方で、社員同士の何気ない雑談が減少し、新しいアイデアが生まれにくくなったという指摘もある。そのため、近年では出社と在宅を組み合わせたハイブリッド勤務を採用する企業が増えている。",
    readingTranslation: "Cùng với sự phổ biến của làm việc từ xa, thời gian đi lại được cắt giảm nhưng mặt khác cũng có ý kiến chỉ ra rằng những cuộc trò chuyện ngẫu nhiên giữa nhân viên giảm đi, khiến ý tưởng mới khó nảy sinh hơn. Do đó, gần đây ngày càng nhiều doanh nghiệp áp dụng mô hình làm việc kết hợp (hybrid).",
    question: "ハイブリッド勤務を採用する企業が増えている理由は何か。",
    options: ["通勤時間を増やすため", "リモートワークの利点と対面コミュニケーションの両立を図るため", "オフィスを完全に廃止するため", "社員の残業時間を増やすため"],
    correctIndex: 1,
    explanation: "Doanh nghiệp chọn hybrid để kết hợp lợi ích làm việc tại nhà và giao tiếp trực tiếp tại văn phòng."
  },
  {
    id: "jlpt_n2_l1",
    level: "N2",
    type: "listening",
    subFormat: "listening_qa",
    audioScript: "おんな：ねえ、今度のイベントの会場、AホールとBホールどっちにする？おとこ：Aホールは駅から近いけど、予算を少しオーバーしちゃうんだよね。Bホールは遠いけど設備が新しいし、予算内に収まるよ。おんな：じゃあ、予算を優先してBにしようか。",
    audioTranslation: "Nữ: Này, địa điểm sự kiện tới chọn Hội trường A hay B?\nNam: Hội trường A gần ga nhưng hơi vượt ngân sách. Hội trường B xa hơn chút nhưng thiết bị mới và nằm trong ngân sách.\nNữ: Vậy ưu tiên ngân sách, chọn B nhé.",
    question: "二人はどの会場に決めましたか。",
    options: ["駅から近いAホール", "設備が新しく予算内のBホール", "まだ決めていない", "別のCホールを探す"],
    correctIndex: 1,
    explanation: "Hai người thống nhất ưu tiên ngân sách và chọn Hội trường B."
  },

  // ============================ JLPT N1 ============================
  {
    id: "jlpt_n1_v1",
    level: "N1",
    type: "vocab",
    subFormat: "meaning",
    question: "その建築家の （　　　） なアイデアは世界中から高く評価された。",
    options: ["斬新", "曖昧", "妥協", "葛藤"],
    correctIndex: 0,
    explanation: "斬新 (ざんしん - mới mẻ, độc đáo đột phá) hợp ngữ cảnh được thế giới đánh giá cao."
  },
  {
    id: "jlpt_n1_k1",
    level: "N1",
    type: "kanji",
    subFormat: "kanji_read",
    question: "この報告書は 【緻密】 なデータ分析に基づいている。Cách đọc của 【緻密】 là?",
    options: ["ちみつ", "せいみつ", "きみつ", "しんみつ"],
    correctIndex: 0,
    explanation: "緻密 đọc là ちみつ (tỉ mỉ, chặt chẽ, tinh vi)."
  },
  {
    id: "jlpt_n1_g1",
    level: "N1",
    type: "grammar",
    subFormat: "grammar_blank",
    question: "どれほど困難な課題で （　　　）、最後まで諦めずに取り組む姿勢が大切だ。",
    options: ["あれ", "こそ", "すら", "のみ"],
    correctIndex: 0,
    explanation: "Mẫu N1: どれほど〜であれ (Cho dù là... đến mức nào đi chăng nữa)."
  },
  {
    id: "jlpt_n1_g2",
    level: "N1",
    type: "grammar",
    subFormat: "star_order",
    question: "Chọn từ điền vào vị trí dấu ★: 彼女の功績は、＿＿ ＿＿ ★ ＿＿ 過言ではない。",
    options: ["業界全体の", "常識を", "覆したと", "言っても"],
    correctIndex: 2,
    explanation: "Thứ tự đúng: 業界全体の (1) 常識を (2) 覆したと (★) 言っても (4) 過言ではない (Không quá lời khi nói rằng thành tựu của cô ấy đã đảo ngược hoàn toàn chuẩn mực toàn ngành)."
  },
  {
    id: "jlpt_n1_r1",
    level: "N1",
    type: "reading",
    subFormat: "reading_comp",
    readingText: "AI技術の発展により、膨大な情報を瞬時に処理することが可能となった現代において、人間に求められるのは単なる知識の暗記ではない。断片的な事象の背後にある文脈を読み解き、新たな問いを立てる力こそが不可欠なのである。",
    readingTranslation: "Trong thời đại hiện nay khi công nghệ AI giúp xử lý lượng thông tin khổng lồ trong tích tắc, điều con người được đòi hỏi không còn là học thuộc lòng kiến thức đơn thuần. Chính năng lực giải mã bối cảnh phía sau các hiện tượng rời rạc và đặt ra những câu hỏi mới mới là điều không thể thiếu.",
    question: "筆者によると、AI時代に人間に不可欠な能力は何か。",
    options: ["誰よりも早く大量の知識を暗記する力", "背景にある文脈を理解し、自ら新しい問いを立てる力", "AIを使わずにすべての作業を人力で行う力", "情報を完全に遮断する力"],
    correctIndex: 1,
    explanation: "Câu cuối khẳng định: '文脈を読み解き、新たな問いを立てる力こそが不可欠なのである'."
  },
  {
    id: "jlpt_n1_l1",
    level: "N1",
    type: "listening",
    subFormat: "listening_qa",
    audioScript: "解説者：今回の改革案は、短期的なコスト削減には顕著な効果が見込まれるものの、長期的な人材育成の観点からは慎重な再検討が不可欠だと指摘されています。目先の利益に囚われず、持続可能な仕組みづくりが求められています。",
    audioTranslation: "Bình luận viên: Đề án cải cách lần này dù dự kiến mang lại hiệu quả rõ rệt về cắt giảm chi phí ngắn hạn, nhưng xét trên góc độ đào tạo nhân lực dài hạn thì cần thiết phải xem xét lại thận trọng. Cần xây dựng cơ chế bền vững thay vì chỉ chạy theo lợi ích trước mắt.",
    question: "解説者は今回の改革案についてどう述べているか。",
    options: ["長期的な視点からも完璧な案である", "短期効果はあるが、長期の人材育成の面で再検討が必要だ", "コスト削減の効果は全く期待できない", "即座に全面廃止すべきだ"],
    correctIndex: 1,
    explanation: "Bình luận viên thừa nhận hiệu quả ngắn hạn nhưng nhấn mạnh cần xem xét lại về mặt đào tạo nhân lực dài hạn."
  }
];

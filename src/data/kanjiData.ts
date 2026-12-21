/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Kanji } from "../types";
import { KANJI_N3_TNDG } from "./kanjiN3Data";

type CompactKanjiTuple = [
  kanji: string,
  onyomi: string[],
  kunyomi: string[],
  meaning_vi: string,
  meaning_en: string,
  stroke_count: number,
  jlpt_level: "N5" | "N4" | "N3" | "N2" | "N1",
  radicals: string,
  examples: [string, string, string][]
];

function buildKanjis(levelPrefix: string, tuples: CompactKanjiTuple[], startIndex: number): Kanji[] {
  return tuples.map((t, idx) => ({
    id: `k_${levelPrefix}_${startIndex + idx}`,
    kanji: t[0],
    onyomi: t[1],
    kunyomi: t[2],
    meaning_vi: t[3],
    meaning_en: t[4],
    stroke_count: t[5],
    jlpt_level: t[6],
    radicals: t[7],
    examples: t[8].map(([word, reading, meaning]) => ({ word, reading, meaning })),
  }));
}

const coreAnimatedKanjis: Kanji[] = [
  {
    id: "k_n5_1",
    kanji: "食",
    onyomi: ["ショク", "ジキ"],
    kunyomi: ["た.べる", "く.う"],
    meaning_vi: "Thực (ăn / thức ăn)",
    meaning_en: "eat / food",
    stroke_count: 9,
    jlpt_level: "N5",
    radicals: "飠 (Thực)",
    examples: [
      { word: "食べる", reading: "たべる", meaning: "Ăn" },
      { word: "食堂", reading: "しょくどう", meaning: "Nhà ăn / Căng tin" },
      { word: "朝食", reading: "ちょうしょく", meaning: "Bữa sáng" }
    ],
    strokes_path: [
      "M20,30 Q50,15 80,30",
      "M50,15 L50,45",
      "M35,45 L65,45",
      "M30,55 L70,55",
      "M30,55 L30,85",
      "M30,85 L70,85",
      "M70,55 L70,85",
      "M45,65 L55,75",
      "M25,95 Q50,90 75,95"
    ]
  },
  {
    id: "k_n5_2",
    kanji: "水",
    onyomi: ["スイ"],
    kunyomi: ["みず"],
    meaning_vi: "Thủy (nước)",
    meaning_en: "water",
    stroke_count: 4,
    jlpt_level: "N5",
    radicals: "水 (Thủy)",
    examples: [
      { word: "水", reading: "みず", meaning: "Nước uống" },
      { word: "水曜日", reading: "すいようび", meaning: "Thứ tư" },
      { word: "水道", reading: "すいどう", meaning: "Nước máy" }
    ],
    strokes_path: [
      "M50,10 L50,80 Q50,90 40,85",
      "M20,40 Q35,35 45,45",
      "M15,80 Q35,70 48,55",
      "M55,35 L80,75"
    ]
  },
  {
    id: "k_n5_3",
    kanji: "山",
    onyomi: ["サン", "ザン"],
    kunyomi: ["やま"],
    meaning_vi: "Sơn (núi)",
    meaning_en: "mountain",
    stroke_count: 3,
    jlpt_level: "N5",
    radicals: "山 (Sơn)",
    examples: [
      { word: "山", reading: "やま", meaning: "Ngọn núi" },
      { word: "富士山", reading: "ふじさん", meaning: "Núi Phú Sĩ" },
      { word: "火山", reading: "かざん", meaning: "Núi lửa" }
    ],
    strokes_path: [
      "M50,15 L50,85",
      "M25,45 L25,85 L75,85",
      "M75,45 L75,85"
    ]
  },
  {
    id: "k_n4_1",
    kanji: "会",
    onyomi: ["カイ", "エ"],
    kunyomi: ["あ.う"],
    meaning_vi: "Hội (gặp gỡ / hiệp hội)",
    meaning_en: "meet / society",
    stroke_count: 6,
    jlpt_level: "N4",
    radicals: "人 (Nhân)",
    examples: [
      { word: "会う", reading: "あう", meaning: "Gặp gỡ" },
      { word: "会社", reading: "かいしゃ", meaning: "Công ty" },
      { word: "会話", reading: "かいわ", meaning: "Hội thoại" }
    ],
    strokes_path: [
      "M50,10 Q30,25 15,45",
      "M52,10 Q70,25 85,45",
      "M35,50 L65,50",
      "M25,65 L75,65",
      "M35,65 Q30,85 20,95",
      "M65,65 Q70,85 80,95"
    ]
  },
  {
    id: "k_n4_2",
    kanji: "電",
    onyomi: ["デン"],
    kunyomi: ["いなずま"],
    meaning_vi: "Điện (điện lực / tia chớp)",
    meaning_en: "electricity",
    stroke_count: 13,
    jlpt_level: "N4",
    radicals: "雨 (Vũ)",
    examples: [
      { word: "電気", reading: "でんき", meaning: "Điện năng / Ánh sáng" },
      { word: "電車", reading: "でんしゃ", meaning: "Tàu điện" },
      { word: "電話", reading: "でんわ", meaning: "Điện thoại" }
    ]
  },
  {
    id: "k_n3_1",
    kanji: "経",
    onyomi: ["ケイ", "キョウ"],
    kunyomi: ["へ.る", "た.つ"],
    meaning_vi: "Kinh (trải qua / kinh tế)",
    meaning_en: "pass through / economy",
    stroke_count: 11,
    jlpt_level: "N3",
    radicals: "糸 (Mịch)",
    examples: [
      { word: "経済", reading: "けいざい", meaning: "Kinh tế" },
      { word: "経験", reading: "けいけん", meaning: "Kinh nghiệm" },
      { word: "経営", reading: "けいえい", meaning: "Kinh doanh / Quản trị" }
    ]
  },
  {
    id: "k_n2_1",
    kanji: "議",
    onyomi: ["ギ"],
    kunyomi: [],
    meaning_vi: "Nghị (bàn luận / nghị sự)",
    meaning_en: "deliberation / discussion",
    stroke_count: 20,
    jlpt_level: "N2",
    radicals: "言 (Ngôn)",
    examples: [
      { word: "会議", reading: "かいぎ", meaning: "Cuộc họp" },
      { word: "議論", reading: "ぎろん", meaning: "Tranh luận" },
      { word: "議員", reading: "ぎいん", meaning: "Nghị sĩ" }
    ]
  },
  {
    id: "k_n1_1",
    kanji: "曖",
    onyomi: ["アイ"],
    kunyomi: ["くら.い"],
    meaning_vi: "Ái (mơ hồ / không rõ ràng)",
    meaning_en: "vague / ambiguous",
    stroke_count: 17,
    jlpt_level: "N1",
    radicals: "日 (Nhật)",
    examples: [
      { word: "曖昧", reading: "あいまい", meaning: "Mơ hồ / Mập mờ" },
      { word: "曖昧な返事", reading: "あいまいなへんじ", meaning: "Câu trả lời mập mờ" }
    ]
  }
];

const n5ExtraTuples: CompactKanjiTuple[] = [
  ["一", ["イチ", "イツ"], ["ひと.つ"], "Nhất (một)", "one", 1, "N5", "一 (Nhất)", [["一つ", "ひとつ", "Một cái"], ["一月", "いちがつ", "Tháng Một"]]],
  ["二", ["ニ"], ["ふた.つ"], "Nhị (hai)", "two", 2, "N5", "二 (Nhị)", [["二つ", "ふたつ", "Hai cái"], ["二人", "ふたり", "Hai người"]]],
  ["三", ["サン"], ["みっ.つ"], "Tam (ba)", "three", 3, "N5", "一 (Nhất)", [["三つ", "みっつ", "Ba cái"], ["三月", "さんがつ", "Tháng Ba"]]],
  ["四", ["シ"], ["よっ.つ", "よん"], "Tứ (bốn)", "four", 5, "N5", "囗 (Vi)", [["四つ", "よっつ", "Bốn cái"], ["四月", "しがつ", "Tháng Tư"]]],
  ["五", ["ゴ"], ["いつ.つ"], "Ngũ (năm)", "five", 4, "N5", "二 (Nhị)", [["五つ", "いつつ", "Năm cái"], ["五月", "ごがつ", "Tháng Năm"]]],
  ["六", ["ロク"], ["むっ.つ"], "Lục (sáu)", "six", 4, "N5", "八 (Bát)", [["六つ", "むっつ", "Sáu cái"], ["六月", "ろくがつ", "Tháng Sáu"]]],
  ["七", ["シチ"], ["なな.つ"], "Thất (bảy)", "seven", 2, "N5", "一 (Nhất)", [["七つ", "ななつ", "Bảy cái"], ["七月", "しちがつ", "Tháng Bảy"]]],
  ["八", ["ハチ"], ["やっ.つ"], "Bát (tám)", "eight", 2, "N5", "八 (Bát)", [["八つ", "やっつ", "Tám cái"], ["八月", "はちがつ", "Tháng Tám"]]],
  ["九", ["キュウ", "ク"], ["ここの.つ"], "Cửu (chín)", "nine", 2, "N5", "乙 (Ất)", [["九つ", "ここのつ", "Chín cái"], ["九月", "くがつ", "Tháng Chín"]]],
  ["十", ["ジュウ"], ["とお"], "Thập (mười)", "ten", 2, "N5", "十 (Thập)", [["十分", "じゅうぶん", "Đầy đủ"], ["十月", "じゅうがつ", "Tháng Mười"]]],
  ["百", ["ヒャク"], [], "Bách (trăm)", "hundred", 6, "N5", "白 (Bạch)", [["百円", "ひゃくえん", "100 Yên"], ["三百", "さんびゃく", "Ba trăm"]]],
  ["千", ["セン"], ["ち"], "Thiên (nghìn)", "thousand", 3, "N5", "十 (Thập)", [["千円", "せんえん", "1000 Yên"], ["三千", "さんぜん", "Ba nghìn"]]],
  ["万", ["マン", "バン"], [], "Vạn (mười nghìn)", "ten thousand", 3, "N5", "一 (Nhất)", [["一万円", "いちまんえん", "10.000 Yên"], ["万年筆", "まんねんひつ", "Bút máy"]]],
  ["円", ["エン"], ["まる.い"], "Viên (yên Nhật / tròn)", "yen / circle", 4, "N5", "冂 (Quynh)", [["円高", "えんだか", "Đồng yên tăng giá"], ["五百円", "ごひゃくえん", "500 Yên"]]],
  ["日", ["ニチ", "ジツ"], ["ひ", "か"], "Nhật (ngày / mặt trời)", "day / sun", 4, "N5", "日 (Nhật)", [["日本", "にほん", "Nhật Bản"], ["毎日", "まいにち", "Mỗi ngày"], ["日曜日", "にちようび", "Chủ Nhật"]]],
  ["月", ["ゲツ", "ガツ"], ["つき"], "Nguyệt (tháng / mặt trăng)", "month / moon", 4, "N5", "月 (Nguyệt)", [["月曜日", "げつようび", "Thứ Hai"], ["今月", "こんげつ", "Tháng này"]]],
  ["火", ["カ"], ["ひ"], "Hỏa (lửa)", "fire", 4, "N5", "火 (Hỏa)", [["火曜日", "かようび", "Thứ Ba"], ["花火", "はなび", "Pháo hoa"]]],
  ["木", ["モク", "ボク"], ["き"], "Mộc (cây / gỗ)", "tree / wood", 4, "N5", "木 (Mộc)", [["木曜日", "もくようび", "Thứ Năm"], ["大木", "たいぼく", "Cây đại thụ"]]],
  ["金", ["キン", "コン"], ["かね"], "Kim (vàng / tiền)", "gold / money", 8, "N5", "金 (Kim)", [["お金", "おかね", "Tiền bạc"], ["金曜日", "きんようび", "Thứ Sáu"]]],
  ["土", ["ド", "ト"], ["つち"], "Thổ (đất)", "earth / soil", 3, "N5", "土 (Thổ)", [["土曜日", "どようび", "Thứ Bảy"], ["土地", "とち", "Đất đai"]]],
  ["年", ["ネン"], ["とし"], "Niên (năm / tuổi)", "year", 6, "N5", "干 (Can)", [["今年", "ことし", "Năm nay"], ["去年", "きょねん", "Năm ngoái"], ["来年", "らいねん", "Năm sau"]]],
  ["時", ["ジ"], ["とき"], "Thời (giờ / thời gian)", "time / hour", 10, "N5", "日 (Nhật)", [["時間", "じかん", "Thời gian"], ["時計", "とけい", "Đồng hồ"]]],
  ["分", ["ブン", "フン"], ["わ.ける", "わ.かる"], "Phân (phút / hiểu / chia)", "minute / understand", 4, "N5", "刀 (Đao)", [["五分", "ごふん", "5 phút"], ["分かる", "わかる", "Hiểu"], ["自分", "じぶん", "Bản thân"]]],
  ["半", ["ハン"], ["なか.ば"], "Bán (một nửa)", "half", 5, "N5", "十 (Thập)", [["三時半", "さんじはん", "3 giờ rưỡi"], ["半分", "はんぶん", "Một nửa"]]],
  ["今", ["コン", "キン"], ["いま"], "Kim (bây giờ / hiện nay)", "now", 4, "N5", "人 (Nhân)", [["今日", "きょう", "Hôm nay"], ["今朝", "けさ", "Sáng nay"], ["今週", "こんしゅう", "Tuần này"]]],
  ["先", ["セン"], ["さき"], "Tiên (trước / thầy)", "previous / ahead", 6, "N5", "儿 (Nhân đi)", [["先生", "せんせい", "Giáo viên"], ["先週", "せんしゅう", "Tuần trước"]]],
  ["来", ["ライ"], ["く.る"], "Lai (đến / tới)", "come / next", 7, "N5", "木 (Mộc)", [["来る", "くる", "Đến"], ["来月", "らいげつ", "Tháng tới"]]],
  ["毎", ["マイ"], ["ごと"], "Mỗi (mỗi / hằng)", "every", 6, "N5", "毋 (Vô)", [["毎朝", "まいあさ", "Mỗi sáng"], ["毎週", "まいしゅう", "Mỗi tuần"]]],
  ["週", ["シュウ"], [], "Chu (tuần lễ)", "week", 11, "N5", "辶 (Sước)", [["週末", "しゅうまつ", "Cuối tuần"], ["一週間", "いっしゅうかん", "Một tuần"]]],
  ["午", ["ゴ"], [], "Ngọ (buổi trưa)", "noon", 4, "N5", "十 (Thập)", [["午前", "ごぜん", "Buổi sáng (AM)"], ["午後", "ごご", "Buổi chiều (PM)"]]],
  ["前", ["ゼン"], ["まえ"], "Tiền (trước)", "before / front", 9, "N5", "刂 (Đao)", [["名前", "なまえ", "Tên"], ["駅前", "えきまえ", "Trước nhà ga"]]],
  ["後", ["ゴ", "コウ"], ["うし.ろ", "あと"], "Hậu (sau)", "after / behind", 9, "N5", "彳 (Xích)", [["後ろ", "うしろ", "Phía sau"], ["後で", "あとで", "Để sau"]]],
  ["朝", ["チョウ"], ["あさ"], "Triều (buổi sáng)", "morning", 12, "N5", "月 (Nguyệt)", [["朝ご飯", "あさごはん", "Bữa sáng"], ["今朝", "けさ", "Sáng nay"]]],
  ["昼", ["チュウ"], ["ひる"], "Trú (buổi trưa)", "daytime / noon", 9, "N5", "日 (Nhật)", [["昼休み", "ひるやすみ", "Nghỉ trưa"], ["昼ご飯", "ひるごはん", "Bữa trưa"]]],
  ["夜", ["ヤ"], ["よる", "よ"], "Dạ (ban đêm)", "night", 8, "N5", "夕 (Tịch)", [["夜", "よる", "Buổi tối"], ["今夜", "こんや", "Tối nay"]]],
  ["川", ["セン"], ["かわ"], "Xuyên (sông)", "river", 3, "N5", "川 (Xuyên)", [["川", "かわ", "Dòng sông"], ["山川", "やまかわ", "Sông núi"]]],
  ["天", ["テン"], ["あま"], "Thiên (trời)", "heaven / sky", 4, "N5", "大 (Đại)", [["天気", "てんき", "Thời tiết"], ["天国", "てんごく", "Thiên đường"]]],
  ["気", ["キ", "ケ"], [], "Khí (khí / tinh thần)", "spirit / air", 6, "N5", "气 (Khí)", [["元気", "げんき", "Khỏe mạnh"], ["人気", "にんき", "Được ưa chuộng"]]],
  ["雨", ["ウ"], ["あめ"], "Vũ (mưa)", "rain", 8, "N5", "雨 (Vũ)", [["雨", "あめ", "Mưa"], ["大雨", "おおあめ", "Mưa to"]]],
  ["花", ["カ"], ["はな"], "Hoa (bông hoa)", "flower", 7, "N5", "艹 (Thảo)", [["花見", "はなみ", "Ngắm hoa anh đào"], ["花屋", "はなや", "Tiệm hoa"]]],
  ["空", ["クウ"], ["そら", "あ.く"], "Không (bầu trời / trống)", "sky / empty", 8, "N5", "穴 (Huyệt)", [["青空", "あおぞら", "Bầu trời xanh"], ["空港", "くうこう", "Sân bay"]]],
  ["海", ["カイ"], ["うみ"], "Hải (biển)", "sea / ocean", 9, "N5", "氵 (Thủy)", [["海", "うみ", "Biển"], ["海外", "かいがい", "Nước ngoài"]]],
  ["人", ["ジン", "ニン"], ["ひと"], "Nhân (người)", "person", 2, "N5", "人 (Nhân)", [["日本人", "にほんじん", "Người Nhật"], ["大人", "おとな", "Người lớn"]]],
  ["男", ["ダン", "ナン"], ["おとこ"], "Nam (đàn ông)", "male / man", 7, "N5", "田 (Điền)", [["男の人", "おとこのひと", "Người đàn ông"], ["男性", "だんせい", "Nam giới"]]],
  ["女", ["ジョ", "ニョ"], ["おんな"], "Nữ (phụ nữ)", "female / woman", 3, "N5", "女 (Nữ)", [["女の人", "おんなのひと", "Người phụ nữ"], ["彼女", "かのじょ", "Bạn gái / Cô ấy"]]],
  ["子", ["シ", "ス"], ["こ"], "Tử (trẻ con)", "child", 3, "N5", "子 (Tử)", [["子ども", "こども", "Trẻ em"], ["お菓子", "おかし", "Bánh kẹo"]]],
  ["父", ["フ"], ["ちち"], "Phụ (cha)", "father", 4, "N5", "父 (Phụ)", [["お父さん", "おとうさん", "Bố"], ["父母", "ふぼ", "Cha mẹ"]]],
  ["母", ["ボ"], ["はは"], "Mẫu (mẹ)", "mother", 5, "N5", "毋 (Vô)", [["お母さん", "おかあさん", "Mẹ"], ["母国", "ぼこく", "Quê hương / Tổ quốc"]]],
  ["友", ["ユウ"], ["とも"], "Hữu (bạn bè)", "friend", 4, "N5", "又 (Hựu)", [["友達", "ともだち", "Bạn bè"], ["親友", "しんゆう", "Bạn thân"]]],
  ["生", ["セイ", "ショウ"], ["い.きる", "う.まれる"], "Sinh (sống / học sinh)", "life / birth", 5, "N5", "生 (Sinh)", [["学生", "がくせい", "Học sinh"], ["生活", "せいかつ", "Cuộc sống"]]],
  ["学", ["ガク"], ["まな.ぶ"], "Học (học tập)", "study / learning", 8, "N5", "子 (Tử)", [["大学", "だいがく", "Đại học"], ["留学", "りゅうがく", "Du học"]]],
  ["校", ["コウ"], [], "Hiệu (trường học)", "school", 10, "N5", "木 (Mộc)", [["学校", "がっこう", "Trường học"], ["高校", "こうこう", "Trường cấp 3"]]],
  ["名", ["メイ", "ミョウ"], ["な"], "Danh (tên / nổi tiếng)", "name / famous", 6, "N5", "口 (Khẩu)", [["有名", "ゆうめい", "Nổi tiếng"], ["氏名", "しめい", "Họ và tên"]]],
  ["見", ["ケン"], ["み.る"], "Kiến (nhìn / xem)", "see / look", 7, "N5", "見 (Kiến)", [["見る", "みる", "Xem"], ["見学", "けんがく", "Tham quan học tập"]]],
  ["聞", ["ブン", "モン"], ["き.く"], "Văn (nghe / hỏi)", "hear / ask", 14, "N5", "耳 (Nhĩ)", [["聞く", "きく", "Nghe / Hỏi"], ["新聞", "しんぶん", "Báo chí"]]],
  ["話", ["ワ"], ["はな.す", "はなし"], "Thoại (nói chuyện)", "speak / story", 13, "N5", "言 (Ngôn)", [["話す", "はなす", "Nói chuyện"], ["会話", "かいわ", "Hội thoại"]]],
  ["読", ["ドク"], ["よ.む"], "Độc (đọc sách)", "read", 14, "N5", "言 (Ngôn)", [["読む", "よむ", "Đọc"], ["読書", "どくしょ", "Việc đọc sách"]]],
  ["書", ["ショ"], ["か.く"], "Thư (viết / sách)", "write / book", 10, "N5", "曰 (Viết)", [["書く", "かく", "Viết"], ["図書館", "としょかん", "Thư viện"]]],
  ["飲", ["イン"], ["の.む"], "Ẩm (uống)", "drink", 12, "N5", "飠 (Thực)", [["飲む", "のむ", "Uống"], ["飲み物", "のみもの", "Đồ uống"]]],
  ["行", ["コウ", "ギョウ"], ["い.く", "おこな.う"], "Hành (đi / tổ chức)", "go / carry out", 6, "N5", "行 (Hành)", [["行く", "いく", "Đi"], ["銀行", "ぎんこう", "Ngân hàng"], ["旅行", "りょこう", "Du lịch"]]],
  ["帰", ["キ"], ["かえ.る"], "Quy (trở về)", "return home", 10, "N5", "止 (Chỉ)", [["帰る", "かえる", "Về nhà"], ["帰国", "きこく", "Về nước"]]],
  ["買", ["バイ"], ["か.う"], "Mãi (mua)", "buy", 12, "N5", "貝 (Bối)", [["買う", "かう", "Mua"], ["買い物", "かいもの", "Mua sắm"]]],
  ["休", ["キュウ"], ["やす.む"], "Hưu (nghỉ ngơi)", "rest / holiday", 6, "N5", "亻 (Nhân đứng)", [["休む", "やすむ", "Nghỉ"], ["夏休み", "なつやすみ", "Nghỉ hè"]]],
  ["立", ["リツ"], ["た.つ"], "Lập (đứng / thành lập)", "stand", 5, "N5", "立 (Lập)", [["立つ", "たつ", "Đứng"], ["国立", "こくりつ", "Quốc lập"]]],
  ["入", ["ニュウ"], ["はい.る", "い.れる"], "Nhập (vào / cho vào)", "enter / put in", 2, "N5", "入 (Nhập)", [["入口", "いりぐち", "Lối vào"], ["入学", "にゅうがく", "Nhập học"]]],
  ["出", ["シュツ"], ["で.る", "だ.す"], "Xuất (ra ngoài / nộp)", "exit / take out", 5, "N5", "凵 (Khảm)", [["出口", "でぐち", "Lối ra"], ["出発", "しゅっぱつ", "Xuất phát"]]],
  ["大", ["ダイ", "タイ"], ["おお.きい"], "Đại (to lớn)", "big / large", 3, "N5", "大 (Đại)", [["大きい", "おおきい", "To lớn"], ["大切", "たいせつ", "Quan trọng"]]],
  ["小", ["ショウ"], ["ちい.さい"], "Tiểu (nhỏ bé)", "small", 3, "N5", "小 (Tiểu)", [["小さい", "ちいさい", "Nhỏ"], ["小学校", "しょうがっこう", "Trường tiểu học"]]],
  ["高", ["コウ"], ["たか.い"], "Cao (cao / đắt)", "high / expensive", 10, "N5", "高 (Cao)", [["高い", "たかい", "Cao / Đắt"], ["高速", "こうそく", "Cao tốc"]]],
  ["安", ["アン"], ["やす.い"], "An (rẻ / bình an)", "cheap / peaceful", 6, "N5", "宀 (Miên)", [["安い", "やすい", "Rẻ"], ["安心", "あんしん", "An tâm"]]],
  ["新", ["シン"], ["あたら.しい"], "Tân (mới)", "new", 13, "N5", "斤 (Cân)", [["新しい", "あたらしい", "Mới"], ["新幹線", "しんかんせん", "Tàu siêu tốc Shinkansen"]]],
  ["古", ["コ"], ["ふる.い"], "Cổ (cũ / xưa)", "old", 5, "N5", "口 (Khẩu)", [["古い", "ふるい", "Cũ"], ["中古", "ちゅうこ", "Đồ đã qua sử dụng"]]],
  ["長", ["チョウ"], ["なが.い"], "Trường (dài / trưởng)", "long / leader", 8, "N5", "長 (Trường)", [["長い", "ながい", "Dài"], ["社長", "しゃちょう", "Giám đốc công ty"]]],
  ["白", ["ハク", "ビャク"], ["しろ", "しろ.い"], "Bạch (trắng)", "white", 5, "N5", "白 (Bạch)", [["白い", "しろい", "Màu trắng"], ["面白い", "おもしろい", "Thú vị"]]],
  ["多", ["タ"], ["おお.い"], "Đa (nhiều)", "many / much", 6, "N5", "夕 (Tịch)", [["多い", "おおい", "Nhiều"], ["多分", "たぶん", "Có lẽ"]]],
  ["少", ["ショウ"], ["すく.ない", "すこ.し"], "Thiểu (ít / một chút)", "few / little", 4, "N5", "小 (Tiểu)", [["少し", "すこし", "Một chút"], ["少年", "しょうねん", "Thiếu niên"]]],
  ["早", ["ソウ"], ["はや.い"], "Tảo (sớm)", "early", 6, "N5", "日 (Nhật)", [["早い", "はやい", "Sớm"], ["早朝", "そうちょう", "Sáng sớm"]]],
  ["国", ["コク"], ["くに"], "Quốc (đất nước)", "country", 8, "N5", "囗 (Vi)", [["外国", "がいこく", "Nước ngoài"], ["国際", "こくさい", "Quốc tế"]]],
  ["外", ["ガイ", "ゲ"], ["そと", "ほか"], "Ngoại (bên ngoài)", "outside", 5, "N5", "夕 (Tịch)", [["外", "そと", "Bên ngoài"], ["外国人", "がいこくじん", "Người nước ngoài"]]],
  ["中", ["チュウ"], ["なか"], "Trung (ở giữa / bên trong)", "inside / middle", 4, "N5", "丨 (Cổn)", [["中心", "ちゅうしん", "Trung tâm"], ["中学校", "ちゅうがっこう", "Trường cấp 2"]]],
  ["上", ["ジョウ"], ["うえ", "あ.がる"], "Thượng (trên / tăng lên)", "up / above", 3, "N5", "一 (Nhất)", [["上手", "じょうず", "Giỏi giang"], ["上がる", "あがる", "Tăng lên"]]],
  ["下", ["カ", "ゲ"], ["した", "さ.がる"], "Hạ (dưới / giảm xuống)", "down / below", 3, "N5", "一 (Nhất)", [["地下鉄", "ちかてつ", "Tàu điện ngầm"], ["下手", "へた", "Kém"]]],
  ["左", ["サ"], ["ひだり"], "Tả (bên trái)", "left", 5, "N5", "工 (Công)", [["左側", "ひだりがわ", "Phía bên trái"], ["左右", "さゆう", "Trái phải"]]],
  ["右", ["ウ", "ユウ"], ["みぎ"], "Hữu (bên phải)", "right", 5, "N5", "口 (Khẩu)", [["右側", "みぎがわ", "Phía bên phải"], ["右手", "みぎて", "Tay phải"]]],
  ["北", ["ホク"], ["きた"], "Bắc (hướng Bắc)", "north", 5, "N5", "匕 (Chủy)", [["北海道", "ほっかいどう", "Hokkaido"], ["北口", "きたぐち", "Cửa Bắc"]]],
  ["南", ["ナン"], ["みなみ"], "Nam (hướng Nam)", "south", 9, "N5", "十 (Thập)", [["東南アジア", "とうなんアジア", "Đông Nam Á"], ["南口", "みなみぐち", "Cửa Nam"]]],
  ["東", ["トウ"], ["ひがし"], "Đông (hướng Đông)", "east", 8, "N5", "木 (Mộc)", [["東京", "とうきょう", "Tokyo"], ["東口", "ひがしぐち", "Cửa Đông"]]],
  ["西", ["セイ", "サイ"], ["にし"], "Tây (hướng Tây)", "west", 6, "N5", "西 (Tây)", [["関西", "かんさい", "Vùng Kansai"], ["西口", "にしぐち", "Cửa Tây"]]],
  ["駅", ["エキ"], [], "Dịch (nhà ga)", "station", 14, "N5", "馬 (Mã)", [["駅員", "えきいん", "Nhân viên nhà ga"], ["東京駅", "とうきょうえき", "Ga Tokyo"]]],
  ["店", ["テン"], ["みせ"], "Điếm (cửa hàng)", "shop / store", 8, "N5", "广 (Nghiễm)", [["店員", "てんいん", "Nhân viên cửa hàng"], ["喫茶店", "きっさてん", "Quán cà phê"]]],
  ["道", ["ドウ"], ["みち"], "Đạo (con đường)", "road / way", 12, "N5", "辶 (Sước)", [["道", "みち", "Con đường"], ["柔道", "じゅうどう", "Võ Judo"]]],
  ["車", ["シャ"], ["くるま"], "Xa (xe cộ)", "car / vehicle", 7, "N5", "車 (Xa)", [["自転車", "じてんしゃ", "Xe đạp"], ["駐車場", "ちゅうしゃじょう", "Bãi đỗ xe"]]],
  ["社", ["シャ"], ["やしろ"], "Xã (công ty / xã hội)", "company / shrine", 7, "N5", "礻 (Thị)", [["会社", "かいしゃ", "Công ty"], ["社会", "しゃかい", "Xã hội"]]],
  ["語", ["ゴ"], ["かた.る"], "Ngữ (ngôn ngữ)", "language", 14, "N5", "言 (Ngôn)", [["日本語", "にほんご", "Tiếng Nhật"], ["英語", "えいご", "Tiếng Anh"]]],
  ["本", ["ホン"], ["もと"], "Bản (sách / gốc)", "book / origin", 5, "N5", "木 (Mộc)", [["本屋", "ほんや", "Hiệu sách"], ["日本", "にほん", "Nhật Bản"]]],
];

const n4ExtraTuples: CompactKanjiTuple[] = [
  ["働", ["ドウ"], ["はたら.く"], "Động (làm việc)", "work", 13, "N4", "亻 (Nhân)", [["働く", "はたらく", "Làm việc"], ["労働", "ろうどう", "Lao động"]]],
  ["勉", ["ベン"], ["つと.める"], "Miễn (cố gắng / học)", "exertion", 10, "N4", "力 (Lực)", [["勉強", "べんきょう", "Học tập"], ["勤勉", "きんべん", "Cần cù"]]],
  ["強", ["キョウ", "ゴウ"], ["つよ.い"], "Cường (mạnh mẽ)", "strong", 11, "N4", "弓 (Cung)", [["強い", "つよい", "Mạnh"], ["勉強", "べんきょう", "Học tập"]]],
  ["教", ["キョウ"], ["おし.える"], "Giáo (dạy học)", "teach", 11, "N4", "攵 (Phộc)", [["教える", "おしえる", "Dạy / Chỉ bảo"], ["教室", "きょうしつ", "Phòng học"]]],
  ["室", ["シツ"], ["むろ"], "Thất (căn phòng)", "room", 9, "N4", "宀 (Miên)", [["会議室", "かいぎしつ", "Phòng họp"], ["図書室", "としょしつ", "Phòng đọc sách"]]],
  ["試", ["シ"], ["ため.す", "こころ.みる"], "Thí (thử / thi cử)", "try / test", 13, "N4", "言 (Ngôn)", [["試験", "しけん", "Kỳ thi"], ["試合", "しあい", "Trận đấu"]]],
  ["験", ["ケン"], [], "Nghiệm (kiểm nghiệm)", "verify / exam", 18, "N4", "馬 (Mã)", [["試験", "しけん", "Kỳ thi"], ["経験", "けいけん", "Kinh nghiệm"]]],
  ["質", ["シツ", "シチ"], [], "Chất (chất lượng / câu hỏi)", "quality / question", 15, "N4", "貝 (Bối)", [["質問", "しつもん", "Câu hỏi"], ["品質", "ひんしつ", "Chất lượng sản phẩm"]]],
  ["問", ["モン"], ["と.う"], "Vấn (hỏi / vấn đề)", "question / problem", 11, "N4", "口 (Khẩu)", [["問題", "もんだい", "Vấn đề / Đề bài"], ["質問", "しつもん", "Câu hỏi"]]],
  ["意", ["イ"], [], "Ý (ý nghĩa / ý kiến)", "idea / mind", 13, "N4", "心 (Tâm)", [["意味", "いみ", "Ý nghĩa"], ["意見", "いけん", "Ý kiến"], ["注意", "ちゅうい", "Chú ý"]]],
  ["味", ["ミ"], ["あじ"], "Vị (hương vị / ý vị)", "taste / flavor", 8, "N4", "口 (Khẩu)", [["意味", "いみ", "Ý nghĩa"], ["趣味", "しゅみ", "Sở thích"]]],
  ["旅", ["リョ"], ["たび"], "Lữ (du lịch / chuyến đi)", "trip / travel", 10, "N4", "方 (Phương)", [["旅行", "りょこう", "Du lịch"], ["旅館", "りょかん", "Nhà trọ kiểu Nhật"]]],
  ["病", ["ビョウ"], ["や.む"], "Bệnh (ốm đau)", "ill / sick", 10, "N4", "疒 (Nạch)", [["病院", "びょういん", "Bệnh viện"], ["病気", "びょうき", "Bệnh tật"]]],
  ["院", ["イン"], [], "Viện (học viện / bệnh viện)", "institution", 10, "N4", "阝 (Phụ)", [["入院", "にゅういん", "Nhập viện"], ["大学院", "だいがくいん", "Cao học"]]],
  ["薬", ["ヤク"], ["くすり"], "Dược (thuốc)", "medicine", 16, "N4", "艹 (Thảo)", [["薬局", "やっきょく", "Hiệu thuốc"], ["目薬", "めぐすり", "Thuốc nhỏ mắt"]]],
  ["料", ["リョウ"], [], "Liệu (nguyên liệu / phí)", "fee / materials", 10, "N4", "斗 (Đẩu)", [["料理", "りょうり", "Nấu ăn / Món ăn"], ["無料", "むりょう", "Miễn phí"]]],
  ["理", ["リ"], [], "Lý (lý do / quản lý)", "reason / logic", 11, "N4", "王 (Ngọc)", [["理由", "りゆう", "Lý do"], ["無理", "むり", "Vô lý / Quá sức"]]],
  ["運", ["ウン"], ["はこ.ぶ"], "Vận (vận chuyển / vận may)", "carry / luck", 12, "N4", "辶 (Sước)", [["運動", "うんどう", "Vận động"], ["運転", "うんてん", "Lái xe"]]],
  ["転", ["テン"], ["ころ.ぶ"], "Chuyển (xoay / chuyển)", "revolve / turn", 11, "N4", "車 (Xa)", [["自転車", "じてんしゃ", "Xe đạp"], ["運転手", "うんてんしゅ", "Tài xế"]]],
  ["世", ["セイ", "セ"], ["よ"], "Thế (thế giới / đời)", "world / generation", 5, "N4", "一 (Nhất)", [["世界", "せかい", "Thế giới"], ["お世話", "おせわ", "Sự chăm sóc"]]],
  ["界", ["カイ"], [], "Giới (ranh giới / thế giới)", "world / boundary", 9, "N4", "田 (Điền)", [["世界", "せかい", "Thế giới"], ["業界", "ぎょうかい", "Ngành nghề"]]],
  ["音", ["オン", "イン"], ["おと", "ね"], "Âm (âm thanh)", "sound", 9, "N4", "音 (Âm)", [["音楽", "おんがく", "Âm nhạc"], ["発音", "はつおん", "Phát âm"]]],
  ["楽", ["ガク", "ラク"], ["たの.しい"], "Nhạc / Lạc (vui vẻ / âm nhạc)", "music / fun", 13, "N4", "木 (Mộc)", [["楽しい", "たのしい", "Vui vẻ"], ["音楽", "おんがく", "Âm nhạc"]]],
  ["映", ["エイ"], ["うつ.る"], "Ánh (chiếu / phản chiếu)", "reflect / project", 9, "N4", "日 (Nhật)", [["映画", "えいが", "Phim ảnh"], ["映画館", "えいがかん", "Rạp chiếu phim"]]],
  ["画", ["ガ", "カク"], [], "Họa (bức tranh / kế hoạch)", "picture / plan", 8, "N4", "田 (Điền)", [["計画", "けいかく", "Kế hoạch"], ["漫画", "まんが", "Truyện tranh Manga"]]],
  ["集", ["シュウ"], ["あつ.める", "あつ.まる"], "Tập (tập hợp / sưu tầm)", "gather / collect", 12, "N4", "隹 (Chuy)", [["集める", "あつめる", "Sưu tầm"], ["集合", "しゅうごう", "Tập trung"]]],
  ["始", ["シ"], ["はじ.める", "はじ.まる"], "Thủy (bắt đầu)", "begin / start", 8, "N4", "女 (Nữ)", [["始まる", "はじまる", "Bắt đầu"], ["開始", "かいし", "Khởi đầu"]]],
  ["終", ["シュウ"], ["お.わる"], "Chung (kết thúc)", "end / finish", 11, "N4", "糸 (Mịch)", [["終わる", "おわる", "Kết thúc"], ["最終", "さいしゅう", "Cuối cùng"]]],
];

const n3ExtraTuples: CompactKanjiTuple[] = [
  ["済", ["サイ"], ["す.む"], "Tế (kinh tế / xong xuôi)", "finish / economy", 11, "N3", "氵 (Thủy)", [["経済", "けいざい", "Kinh tế"], ["返済", "へんさい", "Trả nợ"]]],
  ["政", ["セイ"], ["まつりごと"], "Chính (chính trị / chính phủ)", "politics / government", 9, "N3", "攵 (Phộc)", [["政治", "せいじ", "Chính trị"], ["政府", "せいふ", "Chính phủ"]]],
  ["治", ["ジ", "チ"], ["なお.る", "おさ.める"], "Trị (chữa trị / cai trị)", "heal / govern", 8, "N3", "氵 (Thủy)", [["治る", "なおる", "Khỏi bệnh"], ["政治", "せいじ", "Chính trị"]]],
  ["際", ["サイ"], ["きわ"], "Tế (dịp / quốc tế)", "occasion / edge", 14, "N3", "阝 (Phụ)", [["国際", "こくさい", "Quốc tế"], ["実際", "じっさい", "Thực tế"]]],
  ["環", ["カン"], [], "Hoàn (vòng tròn / môi trường)", "ring / circle", 17, "N3", "王 (Ngọc)", [["環境", "かんきょう", "Môi trường"], ["循環", "じゅんかん", "Tuần hoàn"]]],
  ["境", ["キョウ"], ["さかい"], "Cảnh (biên giới / hoàn cảnh)", "boundary / environment", 14, "N3", "土 (Thổ)", [["環境", "かんきょう", "Môi trường"], ["国境", "こっきょう", "Biên giới"]]],
  ["関", ["カン"], ["せき", "かか.わる"], "Quan (liên quan / quan hệ)", "connection / barrier", 14, "N3", "門 (Môn)", [["関係", "かんけい", "Quan hệ"], ["関心", "かんしん", "Mối quan tâm"]]],
  ["係", ["ケイ"], ["かかり"], "Hệ (người phụ trách / liên hệ)", "person in charge / link", 9, "N3", "亻 (Nhân)", [["関係", "かんけい", "Quan hệ"], ["係員", "かかりいん", "Nhân viên phụ trách"]]],
  ["説", ["セツ"], ["と.く"], "Thuyết (giải thích / học thuyết)", "explain / theory", 14, "N3", "言 (Ngôn)", [["説明", "せつめい", "Giải thích"], ["小説", "しょうせつ", "Tiểu thuyết"]]],
  ["決", ["ケツ"], ["き.める", "き.まる"], "Quyết (quyết định)", "decide", 7, "N3", "氵 (Thủy)", [["決定", "けってい", "Quyết định"], ["解決", "かいけつ", "Giải quyết"]]],
  ["定", ["テイ", "ジョウ"], ["さだ.める"], "Định (ổn định / quy định)", "determine / fix", 8, "N3", "宀 (Miên)", [["予定", "よてい", "Dự định"], ["安定", "あんてい", "Ổn định"]]],
  ["変", ["ヘン"], ["か.わる", "か.える"], "Biến (thay đổi / kỳ lạ)", "change / unusual", 9, "N3", "夂 (Truy)", [["変化", "へんか", "Sự biến đổi"], ["大変", "たいへん", "Vất vả / Nghiêm trọng"]]],
  ["準", ["ジュン"], [], "Chuẩn (chuẩn bị / tiêu chuẩn)", "standard / prepare", 13, "N3", "氵 (Thủy)", [["準備", "じゅんび", "Chuẩn bị"], ["基準", "きじゅん", "Tiêu chuẩn"]]],
  ["備", ["ビ"], ["そな.える"], "Bị (trang bị / phòng bị)", "equip / provide", 12, "N3", "亻 (Nhân)", [["準備", "じゅんび", "Chuẩn bị"], ["設備", "せつび", "Thiết bị"]]],
  ["連", ["レン"], ["つ.れる", "つら.なる"], "Liên (liên lạc / dẫn theo)", "connect / take along", 10, "N3", "辶 (Sước)", [["連絡", "れんらく", "Liên lạc"], ["連続", "れんぞく", "Liên tục"]]],
  ["絡", ["ラク"], ["から.む"], "Lạc (kết nối / quấn lấy)", "entwine / connect", 12, "N3", "糸 (Mịch)", [["連絡", "れんらく", "Liên lạc"], ["連絡先", "れんらくさき", "Thông tin liên hệ"]]],
  ["努", ["ド"], ["つと.める"], "Nỗ (nỗ lực)", "toil / diligent", 7, "N3", "力 (Lực)", [["努力", "どりょく", "Nỗ lực"]]],
  ["希", ["キ"], ["まれ"], "Hi (hi vọng / hiếm)", "hope / rare", 7, "N3", "巾 (Cân)", [["希望", "きぼう", "Hi vọng / Nguyện vọng"]]],
  ["望", ["ボウ"], ["のぞ.む"], "Vọng (mong muốn / ước vọng)", "wish / expect", 11, "N3", "月 (Nguyệt)", [["希望", "きぼう", "Hi vọng"], ["要望", "ようぼう", "Yêu cầu / Đề nghị"]]],
  ["感", ["カン"], [], "Cảm (cảm giác / cảm động)", "feeling / emotion", 13, "N3", "心 (Tâm)", [["感謝", "かんしゃ", "Cảm tạ"], ["感動", "かんどう", "Cảm động"], ["感想", "かんそう", "Cảm tưởng"]]],
  ["厳", ["ゲン"], ["きび.しい"], "Nghiêm (nghiêm khắc)", "strict / severe", 17, "N3", "口 (Khẩu)", [["厳しい", "きびしい", "Nghiêm khắc"], ["厳守", "げんしゅ", "Tuân thủ nghiêm ngặt"]]],
  ["習", ["シュウ"], ["なら.う"], "Tập (học tập / thói quen)", "learn / habit", 11, "N3", "羽 (Vũ)", [["習慣", "しゅうかん", "Thói quen"], ["練習", "れんしゅう", "Luyện tập"]]],
];

const n2ExtraTuples: CompactKanjiTuple[] = [
  ["論", ["ロン"], [], "Luận (lý luận / bài luận)", "theory / argument", 15, "N2", "言 (Ngôn)", [["議論", "ぎろん", "Tranh luận"], ["論文", "ろんぶん", "Luận văn"], ["結論", "けつろん", "Kết luận"]]],
  ["確", ["カク"], ["たし.か"], "Xác (xác nhận / chắc chắn)", "certain / confirm", 15, "N2", "石 (Thạch)", [["確認", "かくにん", "Xác nhận"], ["確実", "かくじつ", "Chắc chắn"]]],
  ["認", ["ニン"], ["みと.める"], "Nhận (công nhận / xác nhận)", "recognize / approve", 14, "N2", "言 (Ngôn)", [["確認", "かくにん", "Xác nhận"], ["認める", "みとめる", "Thừa nhận"]]],
  ["影", ["エイ"], ["かげ"], "Ảnh (bóng / ảnh hưởng)", "shadow / influence", 15, "N2", "彡 (Sam)", [["影響", "えいきょう", "Ảnh hưởng"], ["撮影", "さつえい", "Chụp ảnh / Quay phim"]]],
  ["響", ["キョウ"], ["ひび.く"], "Hưởng (vang vọng / ảnh hưởng)", "echo / resound", 20, "N2", "音 (Âm)", [["影響", "えいきょう", "Ảnh hưởng"], ["響く", "ひびく", "Vang vọng"]]],
  ["改", ["カイ"], ["あらた.める"], "Cải (cải thiện / sửa đổi)", "reform / improve", 7, "N2", "攵 (Phộc)", [["改善", "かいぜん", "Cải thiện"], ["改正", "かいせい", "Sửa đổi (luật)"]]],
  ["善", ["ゼン"], ["よ.い"], "Thiện (tốt đẹp / cải thiện)", "virtuous / good", 12, "N2", "口 (Khẩu)", [["改善", "かいぜん", "Cải thiện"], ["最善", "さいぜん", "Tốt nhất có thể"]]],
  ["傾", ["ケイ"], ["かたむ.く"], "Khuynh (nghiêng / xu hướng)", "lean / incline", 13, "N2", "亻 (Nhân)", [["傾向", "けいこう", "Khuynh hướng"], ["傾ける", "かたむける", "Nghiêng / Dồn tâm trí"]]],
  ["批", ["ヒ"], [], "Phê (phê bình / phê phán)", "criticize", 7, "N2", "扌 (Thủ)", [["批判", "ひはん", "Phê phán"], ["批評", "ひひょう", "Phê bình"]]],
  ["判", ["ハン"], [], "Phán (phán đoán)", "judge / distinguish", 7, "N2", "刂 (Đao)", [["判断", "はんだん", "Phán đoán"], ["評判", "ひょうばん", "Tiếng tăm / Đánh giá"]]],
  ["維", ["イ"], [], "Duy (duy trì)", "maintain / fiber", 14, "N2", "糸 (Mịch)", [["維持", "いじ", "Duy trì"], ["繊維", "せんい", "Sợi vải"]]],
  ["拡", ["カク"], ["ひろ.がる"], "Khuếch (mở rộng)", "broaden / expand", 8, "N2", "扌 (Thủ)", [["拡大", "かくだい", "Mở rộng / Phóng to"], ["拡張", "かくちょう", "Mở rộng quy mô"]]],
  ["達", ["タツ"], [], "Đạt (đạt được / thành thạo)", "accomplish / reach", 12, "N2", "辶 (Sước)", [["達成", "たっせい", "Hoàn thành mục tiêu"], ["上達", "じょうたつ", "Tiến bộ"]]],
  ["責", ["セキ"], ["せ.める"], "Trách (trách nhiệm / trách móc)", "blame / responsibility", 11, "N2", "貝 (Bối)", [["責任", "せきにん", "Trách nhiệm"], ["責任感", "せきにんかん", "Tinh thần trách nhiệm"]]],
  ["任", ["ニン"], ["まか.せる"], "Nhiệm (nhiệm vụ / giao phó)", "duty / entrust", 6, "N2", "亻 (Nhân)", [["責任", "せきにん", "Trách nhiệm"], ["任せる", "まかせる", "Giao phó"]]],
  ["証", ["ショウ"], ["あかし"], "Chứng (chứng minh / bằng chứng)", "evidence / proof", 12, "N2", "言 (Ngôn)", [["証明", "しょうめい", "Chứng minh"], ["保証", "ほしょう", "Bảo đảm"]]],
  ["拠", ["キョ", "コ"], [], "Cứ (căn cứ / chứng cứ)", "foothold / basis", 8, "N2", "扌 (Thủ)", [["根拠", "こんきょ", "Căn cứ"], ["証拠", "しょうこ", "Chứng cứ"]]],
  ["効", ["コウ"], ["き.く"], "Hiệu (hiệu quả)", "effect / efficacy", 8, "N2", "力 (Lực)", [["効果", "こうか", "Hiệu quả"], ["有効", "ゆうこう", "Hữu hiệu"]]],
];

const n1ExtraTuples: CompactKanjiTuple[] = [
  ["昧", ["マイ"], ["くら.い"], "Muội (mờ mịt / mập mờ)", "obscure / dark", 9, "N1", "日 (Nhật)", [["曖昧", "あいまい", "Mơ hồ / Không rõ ràng"], ["三昧", "ざんまい", "Đắm chìm trong..."]]],
  ["顕", ["ケン"], ["あきらか"], "Hiển (rõ rệt / biểu hiện)", "appear / manifest", 18, "N1", "頁 (Hiệt)", [["顕著", "けんちょ", "Rõ rệt / Nổi bật"], ["顕微鏡", "けんびきょう", "Kính hiển vi"]]],
  ["著", ["チョ"], ["あらわ.す", "いちじる.しい"], "Trứ (nổi bật / tác phẩm)", "renowned / remarkable", 11, "N1", "艹 (Thảo)", [["顕著", "けんちょ", "Rõ rệt"], ["著者", "ちょしゃ", "Tác giả"]]],
  ["網", ["モウ"], ["あみ"], "Võng (mạng lưới / bao quát)", "net / network", 14, "N1", "糸 (Mịch)", [["網羅", "もうら", "Bao quát toàn bộ"], ["通信網", "つうしんもう", "Mạng lưới viễn thông"]]],
  ["羅", ["ラ"], [], "La (bày ra / bao quát)", "arrange / spread out", 19, "N1", "罒 (Võng)", [["網羅", "もうら", "Bao trùm tất cả"], ["羅列", "られつ", "Liệt kê hàng loạt"]]],
  ["緻", ["チ"], ["こま.かい"], "Trí (tỉ mỉ / tinh vi)", "fine / minute", 16, "N1", "糸 (Mịch)", [["緻密", "ちみつ", "Tỉ mỉ / Chi tiết tinh vi"]]],
  ["密", ["ミツ"], [], "Mật (bí mật / dày đặc)", "secret / dense", 11, "N1", "宀 (Miên)", [["緻密", "ちみつ", "Tỉ mỉ"], ["精密", "せいみつ", "Chính xác cao"]]],
  ["妥", ["ダ"], [], "Thỏa (thỏa hiệp / thỏa đáng)", "gentle / compromise", 7, "N1", "女 (Nữ)", [["妥協", "だきょう", "Thỏa hiệp"], ["妥当", "だとう", "Thỏa đáng / Hợp lý"]]],
  ["徹", ["テツ"], [], "Triệt (triệt để / suốt đêm)", "penetrate / thorough", 15, "N1", "彳 (Xích)", [["徹底", "てってい", "Triệt để"], ["徹夜", "てつや", "Thức trắng đêm"]]],
  ["擁", ["ヨウ"], [], "Ủng (ủng hộ / bảo vệ)", "embrace / protect", 16, "N1", "扌 (Thủ)", [["擁護", "ようご", "Bảo vệ / Bênh vực"], ["人権擁護", "じんけんようご", "Bảo vệ nhân quyền"]]],
  ["挑", ["チョウ"], ["いど.む"], "Khiêu (thách thức)", "challenge", 9, "N1", "扌 (Thủ)", [["挑戦", "ちょうせん", "Thử thách"], ["挑発", "ちょうはつ", "Khiêu khích"]]],
  ["葛", ["カツ"], ["くず"], "Cát (dây sắn / mâu thuẫn nội tâm)", "kudzu / conflict", 12, "N1", "艹 (Thảo)", [["葛藤", "かっとう", "Sự giằng xé / Mâu thuẫn"]]],
  ["藤", ["トウ"], ["ふじ"], "Đằng (hoa tử đằng)", "wisteria", 18, "N1", "艹 (Thảo)", [["葛藤", "かっとう", "Giằng xé nội tâm"], ["藤の花", "ふじのはな", "Hoa tử đằng"]]],
  ["凌", ["リョウ"], ["しの.ぐ"], "Lăng (vượt qua / chịu đựng)", "endure / surpass", 10, "N1", "冫 (Băng)", [["凌駕", "りょうが", "Vượt trội hơn hẳn"], ["凌ぐ", "しのぐ", "Vượt qua / Chịu đựng"]]],
  ["斬", ["ザン"], ["き.る"], "Trảm (mới mẻ / chém)", "behead / novel", 11, "N1", "斤 (Cân)", [["斬新", "ざんしん", "Độc đáo / Mới mẻ"]]],
  ["遂", ["スイ"], ["と.げる"], "Toại (hoàn thành / thực hiện)", "accomplish / execute", 12, "N1", "辶 (Sước)", [["遂行", "すいこう", "Thực thi hoàn tất"], ["成し遂げる", "なしとげる", "Đạt được thành tựu"]]],
];

const _rawMockKanjis: Kanji[] = [
  ...coreAnimatedKanjis,
  ...buildKanjis("n5", n5ExtraTuples, 4),
  ...buildKanjis("n4", n4ExtraTuples, 3),
  ...KANJI_N3_TNDG,
  ...buildKanjis("n3", n3ExtraTuples, 2),
  ...buildKanjis("n2", n2ExtraTuples, 2),
  ...buildKanjis("n1", n1ExtraTuples, 2),
];

const _seenKanjiChars = new Set<string>();
export const mockKanjis: Kanji[] = _rawMockKanjis.filter((k) => {
  if (_seenKanjiChars.has(k.kanji)) return false;
  _seenKanjiChars.add(k.kanji);
  return true;
});

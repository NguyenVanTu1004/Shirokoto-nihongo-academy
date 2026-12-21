/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Grammar } from "../types";

export const mockGrammars: Grammar[] = [
  // JLPT N5
  {
    id: "g_n5_1",
    grammar: "〜は〜です",
    meaning: "A là B",
    meaning_en: "A is B",
    usage: "N1 は N2 です",
    level: "N5",
    explanation: "Mẫu câu khẳng định cơ bản nhất trong tiếng Nhật, dùng để biểu thị danh từ N1 tương ứng hoặc là danh từ N2. Trợ từ は phát âm là 'wa'.",
    examples: [
      {
        japanese: "私は学生です。",
        reading: "わたし は がくせい です。",
        vietnamese: "Tôi là học sinh.",
        english: "I am a student."
      },
      {
        japanese: "これは日本語の本です。",
        reading: "これ は にほんご の ほん です。",
        vietnamese: "Đây là cuốn sách tiếng Nhật.",
        english: "This is a Japanese book."
      }
    ],
    comparisons: [
      {
        similarGrammar: "〜は〜じゃありません",
        difference: "Là thể phủ định của 'です'. Dùng để bác bỏ nhận định hoặc mối quan hệ."
      }
    ]
  },
  {
    id: "g_n5_2",
    grammar: "〜に〜があります / います",
    meaning: "Có cái gì / Có ai ở đâu",
    meaning_en: "There is / are something / someone in a place",
    usage: "Địa điểm に Vật が あります / Người・Mặt sống が います",
    level: "N5",
    explanation: "Dùng để diễn tả sự tồn tại tồn tại của đồ vật, cây cối (có tính đứng yên, vô tri - あります) hoặc người, động vật (có sự di chuyển tự thân - います) tại một địa điểm cụ thể.",
    examples: [
      {
        japanese: "机の上に本があります。",
        reading: "つくえ の うえ に ほん が あります。",
        vietnamese: "Trên bàn có quyển sách.",
        english: "There is a book on the desk."
      },
      {
        japanese: "教室に田中先生がいます。",
        reading: "きょうしつ に たなか せんせい が います。",
        vietnamese: "Trực tiếp có thầy Tanaka ở trong lớp học.",
        english: "Teacher Tanaka is in the classroom."
      }
    ]
  },

  // JLPT N4
  {
    id: "g_n4_1",
    grammar: "〜てしまう",
    meaning: "Lỡ / Nuối tiếc / Đã hoàn thành xong",
    meaning_en: "To do something accidentally / completed",
    usage: "Vて + しまう / Vちゃ・Vじゃ + う (Ngắn gọn nói thường)",
    level: "N4",
    explanation: "Biểu thị hai ý nghĩa chính: 1) Một hành động vô tình, ngoài ý muốn xảy ra dẫn tới sự tiếc nuối, bối rối. 2) Thực hiện xong hoàn toàn toàn bộ một công việc nào đó.",
    examples: [
      {
        japanese: "宿題を忘れてしまいました。",
        reading: "しゅくだい を わすれて しまいました。",
        vietnamese: "Tôi đã lỡ quên làm bài tập về nhà mất rồi (tiếc nuối, lỡ mất).",
        english: "I accidentally forgot my homework."
      },
      {
        japanese: "この本を全部読んでしまいました。",
        reading: "この ほん を ぜんぶ よんで しまいました。",
        vietnamese: "Tôi đã đọc xong hoàn toàn cuốn sách này rồi.",
        english: "I have finished reading this entire book."
      }
    ],
    comparisons: [
      {
        similarGrammar: "〜ておく",
        difference: "ておく có nghĩa chuẩn bị sẵn một hành động nào đó cho tương lai, ngược hẳn với sự lỡ làm trong vô tình hay xong việc của てしまう."
      }
    ]
  },

  // JLPT N3
  {
    id: "g_n3_1",
    grammar: "〜わけではない",
    meaning: "Không hẳn là / Không có nghĩa là",
    meaning_en: "It does not mean that / Not necessarily",
    usage: "Thể thông thường (Naーな / Nーの・である) + わけではない",
    level: "N3",
    explanation: "Phủ định một phần nhận định phủ định toàn bộ từ đối phương hoặc phủ định thói quen quy chụp thông thường. Thừa nhận có một phần đúng nhưng bác bỏ kết luận cực đoan.",
    examples: [
      {
        japanese: "日本人が全員納豆が好きなわけではない。",
        reading: "にほんじん が ぜんいん なっとう が すきな わけ ではない。",
        vietnamese: "Không phải tất cả người Nhật đều thích món đậu tương lên men Nattou.",
        english: "It is not true that all Japanese people like natto."
      }
    ]
  },

  // JLPT N2
  {
    id: "g_n2_1",
    grammar: "〜つつある",
    meaning: "Đang dần dần... (tiến triển)",
    meaning_en: "In the process of doing / gradually changing",
    usage: "Vます (bỏ ます) + つつある",
    level: "N2",
    explanation: "Diễn tả một trạng thái hay xu hướng nào đó đang liên tục tiến triển dần dần theo một hướng nhất định (thường dùng trong văn viết, tin tức nghị luận).",
    examples: [
      {
        japanese: "日本の人口は減少しつつある。",
        reading: "にほん の じんこう は げんしょう しつつあます。",
        vietnamese: "Dân số Nhật Bản đang dần dần sụt giảm.",
        english: "The population of Japan is gradually decreasing."
      }
    ]
  },

  // JLPT N1
  {
    id: "g_n1_1",
    grammar: "〜がてら",
    meaning: "Tiện thể... làm gì (vừa làm hành động chính vừa kết hợp)",
    meaning_en: "While doing A, doing B concurrently as well",
    usage: "Vます (bỏ ます) / N + がてら",
    level: "N1",
    explanation: "Nhân tiện làm một việc chính nào đó, thực hiện luôn một việc hữu ích khác ngay tại thời điểm đó.",
    examples: [
      {
        japanese: "散歩がてら、近くのポストに手紙を出してきます。",
        reading: "さんぽ がてら、ちかく の ポスト に てがみ を だして きます。",
        vietnamese: "Tiện thể đi dạo bộ, tôi sẽ gửi lá thư vào hòm thư gần đây.",
        english: "While taking a walk, I will drop letters in the post box nearby."
      }
    ],
    comparisons: [
      {
        similarGrammar: "〜ついでに",
        difference: "ついでに thường dùng cho hội thoại hằng ngày có tính tùy tiện, trong khi がてら mang sắc thái trang trọng, hoạt động đi lại rộng hơn."
      }
    ]
  }
];

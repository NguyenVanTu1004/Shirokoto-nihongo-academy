/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Vocabulary {
  id: string;
  word: string;
  hiragana: string;
  meaning_vi: string;
  meaning_en: string;
  audioUrl?: string;
  example_sentence: string;
  example_sentence_reading?: string;
  example_sentence_vi: string;
  example_sentence_en: string;
  jlpt_level: "N5" | "N4" | "N3" | "N2" | "N1";
  tags: string[];
  notes?: string;
  synonyms?: string[];
  antonyms?: string[];
  imageUrl?: string;
  lesson?: number;
}

export interface Kanji {
  id: string;
  kanji: string;
  onyomi: string[];
  kunyomi: string[];
  meaning_vi: string;
  meaning_en: string;
  stroke_count: number;
  jlpt_level: "N5" | "N4" | "N3" | "N2" | "N1";
  radicals?: string; // Bộ thủ
  examples?: { word: string; reading: string; meaning: string }[];
  strokes_path?: string[]; // Stroke paths for SVG animation
}

export interface Grammar {
  id: string;
  grammar: string;
  meaning: string;
  meaning_en?: string;
  usage: string;
  level: "N5" | "N4" | "N3" | "N2" | "N1";
  explanation: string;
  examples: {
    japanese: string;
    reading?: string;
    vietnamese: string;
    english?: string;
    caseLabel?: string;
  }[];
  comparisons?: {
    similarGrammar: string;
    difference: string;
  }[];
}

export interface SRSCard {
  id: string;
  type: "vocab" | "kanji" | "custom";
  front: string; // The word/kanji
  reading?: string; // Hiragana/Furigana
  back: string; // Meaning
  level: string; // JLPT level or Custom
  interval: number; // Days until next review
  repetition: number; // SM-2 counter
  efactor: number; // SM-2 easiness factor
  nextReviewDate: string; // ISO String
}

export interface ExamQuestion {
  id: string;
  type: "vocab" | "kanji" | "grammar" | "reading" | "listening";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  audioUrl?: string; // For listening
  readingText?: string; // For reading comprehension
}

export interface Exam {
  id: string;
  level: "N5" | "N4" | "N3" | "N2" | "N1";
  title: string;
  duration: number; // minutes
  questions: ExamQuestion[];
}

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  wordsLearned: number;
  kanjiLearned: number;
  grammarLearned: number;
  badges: Badge[];
  studyHistory: { date: string; mins: number; xp: number }[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlockedAt?: string;
}

export interface Post {
  id: string;
  author: string;
  avatarUrl?: string;
  title: string;
  content: string;
  tags: string[];
  likes: number;
  likedByUser?: boolean;
  comments: Comment[];
  createdAt: string;
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface SystemUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  password?: string;
  avatarUrl?: string;
  role: "admin" | "user";
  joinedDate: string;
  provider: "credentials" | "google" | "facebook";
  membership: "standard" | "plus" | "pro";
  status: "active" | "banned";
  xp?: number;
}

export interface FeedbackReport {
  id: string;
  senderName: string;
  email: string;
  type: "feedback" | "bug" | "contribution" | "security_question";
  subject: string;
  content: string;
  status: "received" | "in_progress" | "done";
  createdAt: string;
}

export interface SecurityReport {
  id: string;
  eventName: string;
  severity: "info" | "warning" | "critical";
  ipAddress: string;
  details: string;
  isRead: boolean;
  timestamp: string;
}

export interface MaintenanceLog {
  id: string;
  adminName: string;
  action: string;
  description: string;
  timestamp: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  type: "pdf" | "excel" | "word" | "audio" | "image" | "other";
  fileSize?: string;
  fileName: string;
  fileDataUrl?: string; // Base64 or objectUrl for real download compatibility
  description: string;
  jlptLevel: "ALL" | "N1" | "N2" | "N3" | "N4" | "N5";
  category: string;
  uploadedBy: string;
  uploadedAt: string;
  downloadCount: number;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  level: "N5" | "N4" | "N3" | "N2" | "N1";
  score: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  date: string;
  answers: { [questionId: string]: number };
  incorrectQuestions: {
    id: string;
    type: "vocab" | "kanji" | "grammar" | "reading" | "listening";
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    userSelectedIndex: number;
  }[];
}


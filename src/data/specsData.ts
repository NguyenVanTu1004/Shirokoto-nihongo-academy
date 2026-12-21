/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const prdContent = {
  title: "Product Requirement Document (PRD) - Tứ Nihongo Master",
  version: "1.0.0",
  author: "Senior Product Architect",
  executiveSummary: "Tứ Nihongo Master is an advanced SaaS learning platform aiming to provide a high-fidelity, comprehensive Japanese learning environment, covering Vocabulary, Kanji, and Grammar from JLPT N5 up to N1. The system incorporates Spaced Repetition Systems (SRS), AI-powered conversational tutors, real-time JLPT mock exams with instant analytics, gamification (XP, streaks, and achievements), and social community features.",
  keyFeatures: [
    {
      module: "Module 1: Vocabulary",
      requirements: "Support dictionary lookup and structured flashcard learning categorized by N5-N1 levels. Include native pronunciations, detailed definition lists, realistic offline audio synthesis, contextual examples, and customized notebook entries."
    },
    {
      module: "Module 2: Kanji Hub",
      requirements: "Detailed strokes visualization, brush simulations, radical analysis, Onyomi/Kunyomi filters, stroke order diagrams, write testing canvas, and Leitner SRS algorithm."
    },
    {
      module: "Module 3: Grammar Hub",
      requirements: "Authoritative grammar rules with deep-dives on usages, comparisons, structure formulas, bookmarks, and cross-reference analysis between similar syntaxes."
    },
    {
      module: "Module 4: Spaced Repetition System (SRS)",
      requirements: "Implement the SM-2 algorithm. Calculate user recall grades (Again, Hard, Good, Easy) adjusting next review dates and intervals scientifically for optimized brain retention."
    },
    {
      module: "Module 5 & 6: Quizzes & JLPT Mock Exams",
      requirements: "Realistic 3-section simulated mock exams (Language Knowledge, Reading, Listening) with countdown timers, persistent scoring log, and visual heatmaps of performance."
    },
    {
      module: "Module 7 & 9: Analytics & Gamification",
      requirements: "Continuous study streaks, leveling thresholds, XP allocations for finishing lessons, and unlocking special achievement badges."
    },
    {
      module: "Module 8: AI Sensei Tutor",
      requirements: "Natural language conversations in Vietnamese proxying to the Google Gemini API. Ask grammar disambiguations, sentence reviews, and real-time explanation with structured responses."
    },
    {
      module: "Module 10: Community Forum",
      requirements: "Enable student discussions, question postings, answer categories, deck sharing, and real-time comment capabilities."
    }
  ]
};

export const architectureContent = {
  frontendStack: "Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion, Zustand for client state, SVG brushes.",
  backendStack: "NestJS / Express server, Node.js, Prisma ORM, JSON format schemas.",
  dataArch: "PostgreSQL for persistent state, Redis for session cache and rate limits, Elasticsearch for full-text lookup.",
  dockerConfig: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["npm", "start"]`,
  k8sYaml: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: nihongomaster-web
  labels:
    app: nihongomaster
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nihongomaster
  template:
    metadata:
      labels:
        app: nihongomaster
    spec:
      containers:
      - name: web
        image: gcr.io/nihongomaster/web:latest
        ports:
        - containerPort: 3000
        envFrom:
        - secretRef:
            name: app-secrets
        resources:
          limits:
            cpu: "1"
            memory: 1024Mi
          requests:
            cpu: 500m
            memory: 512Mi`
};

export const databaseSchema = `
-- Table: Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  streak INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table: Vocabulary
CREATE TABLE vocabulary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  word VARCHAR(100) NOT NULL,
  hiragana VARCHAR(100) NOT NULL,
  meaning_vi TEXT NOT NULL,
  meaning_en TEXT NOT NULL,
  jlpt_level VARCHAR(5) NOT NULL,
  example_sentence TEXT NOT NULL,
  example_sentence_vi TEXT NOT NULL,
  tags TEXT[],
  synonyms TEXT[],
  antonyms TEXT[]
);

-- Table: Kanji
CREATE TABLE kanji (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kanji CHAR(5) UNIQUE NOT NULL,
  onyomi TEXT[] DEFAULT '{}',
  kunyomi TEXT[] DEFAULT '{}',
  meaning_vi TEXT NOT NULL,
  meaning_en TEXT NOT NULL,
  stroke_count INTEGER NOT NULL,
  jlpt_level VARCHAR(5) NOT NULL,
  radicals VARCHAR(50)
);

-- Table: Grammar
CREATE TABLE grammar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grammar_pattern VARCHAR(100) NOT NULL,
  usage TEXT NOT NULL,
  explanation TEXT NOT NULL,
  jlpt_level VARCHAR(5) NOT NULL,
  examples JSONB NOT NULL
);

-- Table: SRSReviews (SM-2 Tracking)
CREATE TABLE srs_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  item_type VARCHAR(20) NOT NULL, -- 'vocab' or 'kanji'
  item_id UUID NOT NULL,
  interval INTEGER DEFAULT 1,
  repetition INTEGER DEFAULT 0,
  efactor NUMERIC(5,2) DEFAULT 2.50,
  next_review_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, item_type, item_id)
);

-- Table: ExamResults
CREATE TABLE exam_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  exam_title VARCHAR(150) NOT NULL,
  jlpt_level VARCHAR(5) NOT NULL,
  score INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  time_spent_seconds INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`;

export const apiDocs = [
  {
    method: "POST",
    path: "/api/auth/login",
    desc: "Authenticate user and issue JWT token.",
    payload: "{ email, password }",
    response: "{ user: { id, email, displayName, xp }, token: 'JWT_STRING' }"
  },
  {
    method: "GET",
    path: "/api/vocab?level=N5",
    desc: "Retrieve vocabulary filtered by JLPT level.",
    payload: "None (Query parameters)",
    response: "Vocabulary[]"
  },
  {
    method: "GET",
    path: "/api/kanji?level=N5",
    desc: "Retrieve Kanji characters filtered by JLPT level.",
    payload: "None (Query parameters)",
    response: "Kanji[]"
  },
  {
    method: "POST",
    path: "/api/srs/review",
    desc: "Update review stats for a Vocab/Kanji item using the SM-2 spaced repetition formula.",
    payload: "{ reviewId, score: 1 | 2 | 3 | 4 (Again, Hard, Good, Easy) }",
    response: "{ nextReviewDate, interval, repetition, efactor }"
  },
  {
    method: "POST",
    path: "/api/ai/sensei",
    desc: "Direct conversation query proxied server-side to deep learning model Gemini 3.5 Flash.",
    payload: "{ prompt, conversationHistory[] }",
    response: "{ text: 'Response from AI Tutor with clear grammar details and translations.' }"
  }
];

export const srsAlgorithmDocumentation = `
### SM-2 Algorithm Implementation (Spaced Repetition)

For each review, the student evaluates their vocabulary/kanji recall on a scale of 1 to 4:
1. **Again:** Blackout / complete forgetfulness.
2. **Hard:** Incorrect response, but remembered upon hint.
3. **Good:** Correct response, requiring substantial thinking.
4. **Easy:** Instantaneous perfect response.

Mathematical recalculation of Interval ($I$), Repetitions ($R$), and Easiness Factor ($EF$):
- If grade is 1 (Again / Forgot), reset $R = 0$ and $I = 1$ day. Keep $EF$ unchanged (or slightly decremented).
- If grade is 2, 3, or 4 (Correct):
  - If $R = 0$, $I = 1$ day
  - If $R = 1$, $I = 6$ days
  - If $R > 1$, $I = \\lceil I \\times EF \\rceil$
  - Increment repetitions $R = R + 1$.

Adjustment formula for the Easiness Factor ($EF$):
$$EF_{new} = EF_{old} + (0.1 - (5 - q) \\times (0.08 + (5 - q) \\times 0.02))$$
where $q$ is mapped from our 1-4 scale onto a standard 0-5 response scope:
- Easy (4) $\\to$ Score 5
- Good (3) $\\to$ Score 4
- Hard (2) $\\to$ Score 3
- Again (1) $\\to$ Score 1

The new $EF$ is strictly bounded below at $1.3$.
`;

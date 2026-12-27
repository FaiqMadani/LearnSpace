export type CategoryId =
  | 'teknologi-digital'
  | 'pengembangan-diri'
  | 'bahasa-komunikasi'
  | 'bisnis-kewirausahaan'
  | 'pengetahuan-umum';

export type DifficultyLevel = 'Pemula' | 'Menengah' | 'Lanjutan';

export type SortOption = 'rekomendasi' | 'terpendek' | 'terbaru';

export type UserRole = 'USER' | 'ADMIN';

export type PublishStatus = 'draft' | 'published';

export type PageView =
  | 'beranda'
  | 'katalog'
  | 'detail'
  | 'baca'
  | 'login'
  | 'register'
  | 'riwayat'
  | 'admin';

export interface Category {
  id: string;
  name: string;
  shortName: string;
  description: string;
  coverImage: string;
  plateTone: string;
}

export type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'callout'; title: string; text: string }
  | { type: 'quote'; text: string; author?: string }
  | { type: 'code'; caption?: string; code: string }
  | { type: 'example'; label: string; text: string };

export interface Chapter {
  id: string;
  order: number;
  title: string;
  summary: string;
  durationMinutes: number;
  blocks: ContentBlock[];
}

export interface LearningCourse {
  id: string;
  title: string;
  subtitle: string;
  categoryId: string;
  level: DifficultyLevel;
  author: string;
  authorRole: string;
  updatedAt: string;
  updatedOrder: number;
  featured: boolean;
  featuredRank?: number;
  coverImage?: string;
  plateVariant?: 'grid' | 'orbit' | 'lines' | 'steps' | 'compass';
  plateCaption: string;
  description: string[];
  outcomes: string[];
  audience: string;
  chapters: Chapter[];
  source?: 'static' | 'firestore';
  estimatedDurationOverride?: number;
  status?: PublishStatus;
}

export interface RouteState {
  page: PageView;
  category?: string;
  courseId?: string;
  chapterId?: string;
  scrollTo?: 'kategori' | 'tentang';
}

export interface ReadingProgress {
  completedChapterIds: Record<string, string[]>;
  lastChapterByCourse: Record<string, string>;
  savedCourseIds: string[];
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface ManagedCategory {
  categoryId: string;
  name: string;
  description: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface ManagedMaterial {
  materialId: string;
  title: string;
  description: string;
  categoryId: string;
  thumbnail: string;
  content: string;
  estimatedDuration: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface ManagedQuiz {
  quizId: string;
  title: string;
  description: string;
  materialId: string;
  category?: string;
  duration: number;
  totalQuestions: number;
  status: PublishStatus;
  isPublished: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface ManagedQuestion {
  questionId: string;
  quizId: string;
  order: number;
  topic: string;
  questionText: string;
  options: Record<QuizOptionKey, string>;
  score: number;
  isPublished: boolean;
  createdAt: string;
  correctAnswer?: QuizOptionKey;
  explanation?: string;
}

export type QuizOptionKey = 'A' | 'B' | 'C' | 'D';

export interface QuizOption {
  key: QuizOptionKey;
  text: string;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: [QuizOption, QuizOption, QuizOption, QuizOption];
  correctKey: QuizOptionKey;
  explanation: string;
  score?: number;
}

export interface QuizCheckResult {
  isCorrect: boolean;
  pointsEarned: number;
  correctKey: QuizOptionKey;
}

export interface QuizResultSummary {
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  score: number;
  maxScore: number;
  evaluationTitle: string;
  evaluationMessage: string;
}



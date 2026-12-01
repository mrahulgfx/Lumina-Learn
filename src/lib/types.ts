export type ID = string;

export type Exam = {
  id: ID;
  name: string;
  emoji: string;
  color: string;
  targetDate?: number;
  createdAt: number;
};

export type Topic = {
  id: ID;
  name: string;
  subjectId: ID;
  chapterId?: ID;
  description?: string;
  createdAt: number;
};

export type Subject = {
  id: ID;
  name: string;
  examId: ID;
  emoji: string;
  color: string;
  topics: Topic[];
  createdAt: number;
};

export type Chapter = {
  id: ID;
  name: string;
  subjectId: ID;
  topics: Topic[];
  createdAt: number;
};

export type StudySession = {
  id: ID;
  topicId: ID;
  subjectId: ID;
  date: number;
  durationMin: number;
  focus: "low" | "medium" | "excellent";
  confidence: number; // 1-5
  difficulty: number; // 1-5
  note?: string;
  stages: { learn: boolean; practice: boolean; review: boolean };
};

export type Revision = {
  id: ID;
  topicId: ID;
  dueDate: number;
  lastStudied: number;
  confidence: number; // 1-5
  interval: number; // days
  history: number[];
};

export type Task = {
  id: ID;
  title: string;
  subjectId?: ID;
  done: boolean;
  priority: "high" | "medium" | "low";
  date: number;
};

export type PaperStatus = "unread" | "reading" | "read" | "revisit";

export type Paper = {
  id: ID;
  title: string;
  authors: string;
  year: number;
  abstract: string;
  tags: string[];
  status: PaperStatus;
  rating: number;
  projectId: ID;
  readingMin?: number;
  addedAt: number;
  priority: "high" | "medium" | "low";
  analysis?: PaperAnalysis;
};

export type PaperAnalysis = {
  tldr: string;
  problem: string;
  approach: string;
  contributions: string[];
  results: string;
  limitations: string;
  userNote?: string;
};

export type ResearchProject = {
  id: ID;
  title: string;
  description: string;
  papers: Paper[];
  createdAt: number;
};

export type KnowledgeItem = {
  id: ID;
  type: "note" | "concept" | "bookmark" | "question" | "reference";
  title: string;
  content: string;
  tags: string[];
  relatedPapers: string[];
  createdAt: number;
  updatedAt: number;
};

export type GameSession = {
  id: ID;
  game: string;
  playedAt: number;
  durationMin: number;
  score: number;
};

export type PlanItem = {
  id: ID;
  title: string;
  detail: string;
  durationMin: number;
  category: "study" | "research" | "revision" | "optional";
  priority: number;
};

export type Preferences = {
  theme: "dark" | "light" | "system";
  accent: "violet" | "cyan" | "green" | "orange" | "pink" | "blue";
  density: "comfortable" | "compact";
  animations: boolean;
  background: "gradient" | "solid" | "grid";
  dailyRecreationMin: number;
  cooldownHours: number;
  recreationMode: "strict" | "flexible";
  userName: string;
  dailyGoalMin: number;
};

export type FocusSession = {
  id: ID;
  durationMin: number;
  type: "focus" | "deep";
  startedAt: number;
  completed: boolean;
};

export type AppState = {
  exams: Exam[];
  subjects: Subject[];
  chapters: Chapter[];
  sessions: StudySession[];
  revisions: Revision[];
  tasks: Task[];
  projects: ResearchProject[];
  knowledge: KnowledgeItem[];
  gameSessions: GameSession[];
  plan: PlanItem[];
  preferences: Preferences;
  focusSessions: FocusSession[];
};

export function uid(): ID {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

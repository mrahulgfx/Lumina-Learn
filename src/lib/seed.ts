import type { AppState, Preferences } from "./types";

export const defaultPreferences: Preferences = {
  theme: "light",
  accent: "violet",
  density: "comfortable",
  animations: true,
  background: "gradient",
  dailyRecreationMin: 60,
  cooldownHours: 3,
  recreationMode: "strict",
  userName: "Rahul",
  dailyGoalMin: 180,
};

function daysAgo(n: number): number {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(9, 0, 0, 0);
  return d.getTime();
}

export const seedState: AppState = {
  exams: [
    {
      id: "exam-gate",
      name: "GATE CSE",
      emoji: "🎓",
      color: "#8b5cf6",
      targetDate: new Date("2027-02-14").getTime(),
      createdAt: daysAgo(60),
    },
  ],
  subjects: [
    {
      id: "subj-os",
      name: "Operating Systems",
      examId: "exam-gate",
      emoji: "⚙️",
      color: "#8b5cf6",
      topics: [
        { id: "topic-proc", name: "Processes", subjectId: "subj-os", createdAt: daysAgo(55) },
        { id: "topic-threads", name: "Threads", subjectId: "subj-os", createdAt: daysAgo(52) },
        { id: "topic-cpu", name: "CPU Scheduling", subjectId: "subj-os", createdAt: daysAgo(40) },
        { id: "topic-sync", name: "Process Synchronization", subjectId: "subj-os", createdAt: daysAgo(28) },
        { id: "topic-deadlock", name: "Deadlocks", subjectId: "subj-os", createdAt: daysAgo(18) },
        { id: "topic-memory", name: "Memory Management", subjectId: "subj-os", createdAt: daysAgo(8) },
      ],
      createdAt: daysAgo(58),
    },
    {
      id: "subj-dbms",
      name: "DBMS",
      examId: "exam-gate",
      emoji: "🗄️",
      color: "#22d3ee",
      topics: [
        { id: "topic-sql", name: "SQL", subjectId: "subj-dbms", createdAt: daysAgo(50) },
        { id: "topic-norm", name: "Normalization", subjectId: "subj-dbms", createdAt: daysAgo(30) },
        { id: "topic-txn", name: "Transactions", subjectId: "subj-dbms", createdAt: daysAgo(12) },
        { id: "topic-indexing", name: "Indexing", subjectId: "subj-dbms", createdAt: daysAgo(6) },
      ],
      createdAt: daysAgo(52),
    },
    {
      id: "subj-net",
      name: "Computer Networks",
      examId: "exam-gate",
      emoji: "🌐",
      color: "#f59e0b",
      topics: [
        { id: "topic-tcp", name: "TCP Congestion", subjectId: "subj-net", createdAt: daysAgo(22) },
        { id: "topic-ip", name: "IP Addressing", subjectId: "subj-net", createdAt: daysAgo(15) },
      ],
      createdAt: daysAgo(40),
    },
    {
      id: "subj-algo",
      name: "Algorithms",
      examId: "exam-gate",
      emoji: "🧮",
      color: "#34d399",
      topics: [
        { id: "topic-dp", name: "Dynamic Programming", subjectId: "subj-algo", createdAt: daysAgo(45) },
        { id: "topic-sort", name: "Sorting", subjectId: "subj-algo", createdAt: daysAgo(35) },
      ],
      createdAt: daysAgo(46),
    },
  ],
  chapters: [],
  sessions: [
    { id: "s1", topicId: "topic-cpu", subjectId: "subj-os", date: daysAgo(1), durationMin: 47, focus: "excellent", confidence: 3, difficulty: 3, note: "Covered FCFS, SJF, Round Robin. Need more practice on priority scheduling.", stages: { learn: true, practice: true, review: true } },
    { id: "s2", topicId: "topic-sync", subjectId: "subj-os", date: daysAgo(2), durationMin: 52, focus: "excellent", confidence: 4, difficulty: 3, note: "Semaphores and monitors clicked. Solved 8 problems.", stages: { learn: true, practice: true, review: false } },
    { id: "s3", topicId: "topic-norm", subjectId: "subj-dbms", date: daysAgo(1), durationMin: 34, focus: "medium", confidence: 2, difficulty: 4, note: "3NF and BCNF still fuzzy. Need to review functional dependencies.", stages: { learn: true, practice: false, review: false } },
    { id: "s4", topicId: "topic-txn", subjectId: "subj-dbms", date: daysAgo(3), durationMin: 40, focus: "excellent", confidence: 3, difficulty: 3, note: "ACID properties clear. Two-phase locking practice questions done.", stages: { learn: true, practice: true, review: false } },
    { id: "s5", topicId: "topic-tcp", subjectId: "subj-net", date: daysAgo(2), durationMin: 28, focus: "medium", confidence: 2, difficulty: 4, note: "Slow start and congestion avoidance are tricky.", stages: { learn: true, practice: false, review: false } },
    { id: "s6", topicId: "topic-memory", subjectId: "subj-os", date: daysAgo(1), durationMin: 45, focus: "excellent", confidence: 3, difficulty: 3, note: "Paging and segmentation. Need page replacement revision.", stages: { learn: true, practice: true, review: false } },
    { id: "s7", topicId: "topic-dp", subjectId: "subj-algo", date: daysAgo(4), durationMin: 60, focus: "excellent", confidence: 4, difficulty: 3, note: "Knapsack and LCS are solid now.", stages: { learn: true, practice: true, review: true } },
  ],
  revisions: [
    { id: "r1", topicId: "topic-cpu", dueDate: daysAgo(0), lastStudied: daysAgo(4), confidence: 3, interval: 5, history: [3, 3, 2] },
    { id: "r2", topicId: "topic-norm", dueDate: daysAgo(-1), lastStudied: daysAgo(7), confidence: 2, interval: 3, history: [2, 2, 1] },
    { id: "r3", topicId: "topic-deadlock", dueDate: daysAgo(0), lastStudied: daysAgo(9), confidence: 2, interval: 4, history: [2] },
    { id: "r4", topicId: "topic-tcp", dueDate: daysAgo(1), lastStudied: daysAgo(6), confidence: 2, interval: 4, history: [2, 3] },
    { id: "r5", topicId: "topic-sql", dueDate: daysAgo(2), lastStudied: daysAgo(3), confidence: 4, interval: 7, history: [4, 4, 3] },
  ],
  tasks: [
    { id: "t1", title: "Solve 10 GATE questions — OS", subjectId: "subj-os", priority: "high", date: daysAgo(0.5), done: false },
    { id: "t2", title: "Revise Normalization 3NF/BCNF", subjectId: "subj-dbms", priority: "high", date: daysAgo(0.5), done: false },
    { id: "t3", title: "Read RAG Survey paper", priority: "medium", date: daysAgo(0.5), done: false },
  ],
  projects: [
    {
      id: "proj-llm",
      title: "LLM Code Generation",
      description: "Exploring retrieval-augmented generation and self-reflective models for code generation.",
      createdAt: daysAgo(20),
      papers: [
        { id: "p1", title: "Attention Is All You Need", authors: "Vaswani et al.", year: 2017, abstract: "Introduces the Transformer architecture using self-attention mechanisms for sequence transduction.", tags: ["Transformers", "NLP"], status: "read", rating: 4.5, projectId: "proj-llm", addedAt: daysAgo(19), priority: "high", analysis: { tldr: "Fundamental architecture paper replacing recurrence with pure attention.", problem: "Recurrent models process tokens sequentially, hindering parallelization and long-range dependencies.", approach: "Multi-head self-attention with positional encodings, no recurrence or convolution.", contributions: ["Self-attention mechanism", "Multi-head attention", "Positional encoding"], results: "SOTA on WMT translation with faster training.", limitations: "Quadratic attention cost with sequence length." } },
        { id: "p2", title: "Retrieval-Augmented Generation", authors: "Lewis et al.", year: 2020, abstract: "Augments parametric models with a non-parametric memory of documents for knowledge-intensive tasks.", tags: ["RAG", "NLP"], status: "unread", rating: 4.5, projectId: "proj-llm", addedAt: daysAgo(18), priority: "high", readingMin: 35 },
        { id: "p3", title: "Self-RAG: Learning to Retrieve, Generate and Critique", authors: "Asai et al.", year: 2023, abstract: "Model learns to retrieve on demand and self-reflect on output quality.", tags: ["RAG", "Self-reflection"], status: "unread", rating: 4.3, projectId: "proj-llm", addedAt: daysAgo(17), priority: "high", readingMin: 28 },
        { id: "p4", title: "ReAct: Synergizing Reasoning and Acting in Language Models", authors: "Yao et al.", year: 2022, abstract: "Interleaves reasoning traces with acting for improved task performance.", tags: ["Reasoning", "Agents"], status: "unread", rating: 4.4, projectId: "proj-llm", addedAt: daysAgo(15), priority: "medium", readingMin: 22 },
        { id: "p5", title: "CodeT5: Identifier-aware Unified Pre-trained Encoder-Decoder Models", authors: "Wang et al.", year: 2021, abstract: "Pre-trained model for code understanding and generation.", tags: ["Code", "Pretraining"], status: "reading", rating: 4.0, projectId: "proj-llm", addedAt: daysAgo(10), priority: "medium", readingMin: 30 },
      ],
    },
    {
      id: "proj-graph",
      title: "Knowledge Graphs",
      description: "Graph structure understanding for grounding and retrieval.",
      createdAt: daysAgo(8),
      papers: [
        { id: "p6", title: "Graph Neural Networks: A Review", authors: "Zhou et al.", year: 2020, abstract: "Review of GNN architectures and applications.", tags: ["GNN", "Graphs"], status: "unread", rating: 4.1, projectId: "proj-graph", addedAt: daysAgo(7), priority: "low", readingMin: 40 },
      ],
    },
  ],
  knowledge: [
    { id: "k1", type: "concept", title: "Retrieval-Augmented Generation", content: "RAG combines parametric memory (weights) with non-parametric memory (retrieval). Query → retrieve relevant documents → condition generation on them. Reduces hallucination and enables updating knowledge without retraining.", tags: ["RAG", "NLP"], relatedPapers: ["p2"], createdAt: daysAgo(12), updatedAt: daysAgo(5) },
    { id: "k2", type: "note", title: "Normalization intuition", content: "3NF removes transitive dependencies. BCNF requires every determinant to be a candidate key. Rule of thumb: every attribute depends on the key, the whole key, and nothing but the key.", tags: ["DBMS"], relatedPapers: [], createdAt: daysAgo(6), updatedAt: daysAgo(2) },
    { id: "k3", type: "bookmark", title: "Great explanation of self-attention", content: "https://jalammar.github.io/illustrated-transformer/", tags: ["Transformers"], relatedPapers: ["p1"], createdAt: daysAgo(15), updatedAt: daysAgo(15) },
  ],
  gameSessions: [
    { id: "g1", game: "memory", playedAt: daysAgo(1), durationMin: 15, score: 84 },
    { id: "g2", game: "memory", playedAt: daysAgo(2), durationMin: 12, score: 92 },
  ],
  plan: [
    { id: "pl1", title: "OS — Deadlocks", detail: "Banker's algorithm + deadlock prevention", durationMin: 45, category: "study", priority: 1 },
    { id: "pl2", title: "DBMS — Normalization", detail: "3NF / BCNF focused revision", durationMin: 40, category: "study", priority: 2 },
    { id: "pl3", title: "Read RAG Survey", detail: "Research paper for LLM Code Gen", durationMin: 30, category: "research", priority: 3 },
    { id: "pl4", title: "CPU Scheduling", detail: "Revision queue item", durationMin: 20, category: "revision", priority: 4 },
    { id: "pl5", title: "GATE practice questions", detail: "Mixed subject MCQs", durationMin: 30, category: "optional", priority: 5 },
  ],
  focusSessions: [
    { id: "f1", durationMin: 25, type: "focus", startedAt: daysAgo(0), completed: true },
    { id: "f2", durationMin: 25, type: "focus", startedAt: daysAgo(0.3), completed: true },
  ],
  preferences: { ...defaultPreferences },
};

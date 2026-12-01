import type { AppState, Subject, Topic } from "./types";
import { startOfToday, dayKey, daysBetween } from "./format";

export function allTopics(state: AppState): (Topic & { subject?: Subject })[] {
  const out: (Topic & { subject?: Subject })[] = [];
  state.subjects.forEach((s) =>
    s.topics.forEach((t) => out.push({ ...t, subject: s }))
  );
  return out;
}

export function findTopic(state: AppState, topicId: string) {
  return allTopics(state).find((t) => t.id === topicId);
}

export function topicSessions(state: AppState, topicId: string) {
  return state.sessions.filter((s) => s.topicId === topicId);
}

export function studyTodayMin(state: AppState): number {
  const today = startOfToday();
  return state.sessions
    .filter((s) => s.date >= today)
    .reduce((acc, s) => acc + s.durationMin, 0);
}

export function totalStudyMin(state: AppState): number {
  return state.sessions.reduce((acc, s) => acc + s.durationMin, 0);
}

export function sessionsThisWeek(state: AppState): number {
  const now = Date.now();
  return state.sessions.filter(
    (s) => now - s.date < 7 * 86400000
  ).length;
}

export function studyMinByDate(state: AppState): Map<string, number> {
  const map = new Map<string, number>();
  state.sessions.forEach((s) => {
    const k = dayKey(s.date);
    map.set(k, (map.get(k) || 0) + s.durationMin);
  });
  return map;
}

export function consistencyScore(state: AppState): number {
  // consistency = fraction of last 7 days with at least some study
  const map = studyMinByDate(state);
  let days = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    if ((map.get(dayKey(d.getTime())) || 0) > 0) days++;
  }
  return Math.round((days / 7) * 100);
}

export function revisionRate(state: AppState): number {
  if (state.revisions.length === 0) return 100;
  const onTime = state.revisions.filter((r) => {
    const intervalDays = r.interval;
    const dueAge = daysBetween(r.lastStudied, r.dueDate);
    return dueAge <= intervalDays;
  }).length;
  return Math.round((onTime / state.revisions.length) * 100);
}

export function weakTopics(state: AppState): { topic: Topic; score: number }[] {
  const scored = allTopics(state).map((t) => {
    const sessions = topicSessions(state, t.id);
    if (sessions.length === 0) return { topic: t, score: 0, n: 0 };
    let totalScore = 0;
    sessions.forEach(
      (s) => (totalScore += (s.confidence / 5) * 0.6 + (1 - s.difficulty / 5) * 0.4)
    );
    // weight by recency
    const avg = totalScore / sessions.length;
    const avgConfidence =
      sessions.reduce((a, s) => a + s.confidence, 0) / sessions.length;
    return { topic: t, score: avg * (0.5 + avgConfidence / 5), n: sessions.length };
  });

  const withStudy = scored.filter((s) => s.n > 0);
  const weakest = withStudy.sort((a, b) => a.score - b.score).slice(0, 5);
  return weakest.map((w) => ({ topic: w.topic, score: w.score }));
}

export function dueRevisions(state: AppState) {
  const now = Date.now();
  return state.revisions
    .filter((r) => r.dueDate <= now)
    .sort((a, b) => a.dueDate - b.dueDate)
    .map((r) => {
      const topic = findTopic(state, r.topicId);
      return { revision: r, topic };
    })
    .filter((x) => x.topic);
}

export function revisionUpcoming(state: AppState, days = 7) {
  const now = Date.now();
  const horizon = now + days * 86400000;
  return state.revisions
    .filter((r) => r.dueDate > now && r.dueDate <= horizon)
    .sort((a, b) => a.dueDate - b.dueDate)
    .map((r) => {
      const topic = findTopic(state, r.topicId);
      return { revision: r, topic };
    })
    .filter((x) => x.topic);
}

export function perSubjectMinutes(state: AppState) {
  const map = new Map<string, number>();
  state.subjects.forEach((s) => map.set(s.id, 0));
  state.sessions.forEach((s) => {
    map.set(s.subjectId, (map.get(s.subjectId) || 0) + s.durationMin);
  });
  return [...map.entries()].map(([id, min]) => {
    const subject = state.subjects.find((s) => s.id === id);
    return { subject, min };
  });
}

export function unreadPapers(state: AppState): number {
  return state.projects
    .flatMap((p) => p.papers)
    .filter((p) => p.status === "unread").length;
}

export function nextBestAction(
  state: AppState
): { title: string; reason: string; topicId: string; durationMin: number } | null {
  const due = dueRevisions(state);
  if (due.length > 0 && due[0].topic) {
    return {
      title: `Study ${due[0].topic.subject?.name} — ${due[0].topic.name}`,
      reason: "Revision due + weak performance.",
      topicId: due[0].topic.id,
      durationMin: 30,
    };
  }

  const weak = weakTopics(state);
  if (weak.length > 0 && weak[0].topic) {
    const subject = state.subjects.find((s) =>
      s.topics.some((t) => t.id === weak[0].topic.id)
    );
    return {
      title: `Reinforce ${subject?.name || ""} — ${weak[0].topic.name}`,
      reason: "Weakest topic based on recent sessions.",
      topicId: weak[0].topic.id,
      durationMin: 35,
    };
  }

  const unread = state.projects.flatMap((p) => p.papers);
  if (unread.some((p) => p.status === "unread")) {
    return {
      title: "Read next research paper",
      reason: "Unread papers waiting in your queue.",
      topicId: "",
      durationMin: 30,
    };
  }
  return null;
}

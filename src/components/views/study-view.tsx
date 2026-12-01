import React, { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/types";
import { allTopics, dueRevisions, topicSessions } from "@/lib/selectors";
import { timeAgo, formatDuration } from "@/lib/format";
import { PageHeader, Section, EmptyState } from "@/components/shared/ui";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SessionModal } from "@/components/shared/session-modal";
import {
  Plus,
  ChevronRight,
  BookOpen,
  Clock,
  GraduationCap,
  RefreshCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function StudyView() {
  const { state, setState } = useStore();
  const [examFilter, setExamFilter] = useState<string>("all");
  const [adding, setAdding] = useState<null | "subject" | "topic">(null);
  const [newName, setNewName] = useState("");
  const [targetSubject, setTargetSubject] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [sessionTopic, setSessionTopic] = useState<{
    id: string;
    name: string;
    subject?: string;
  } | null>(null);

  const stats = useMemo(() => {
    const topics = allTopics(state);
    const sessionsToday = state.sessions.filter(
      (s) => s.date >= new Date().setHours(0, 0, 0, 0)
    );
    return {
      totalSubjects: state.subjects.length,
      totalTopics: topics.length,
      totalSessions: state.sessions.length,
      todaySessions: sessionsToday.length,
      totalMin: state.sessions.reduce((a, s) => a + s.durationMin, 0),
    };
  }, [state]);

  const due = useMemo(() => dueRevisions(state), [state]);

  const subjectStats = useMemo(() => {
    const map = new Map<
      string,
      { count: number; min: number; confidence: Record<string, number> }
    >();
    state.sessions.forEach((s) => {
      const cur = map.get(s.subjectId) || { count: 0, min: 0, confidence: {} };
      cur.count += 1;
      cur.min += s.durationMin;
      map.set(s.subjectId, cur);
    });
    return map;
  }, [state.sessions]);

  const addSubject = () => {
    if (!newName.trim()) return;
    const examId = examFilter === "all" ? state.exams[0]?.id : examFilter;
    setState((s) => ({
      ...s,
      subjects: [
        ...s.subjects,
        {
          id: uid(),
          name: newName.trim(),
          examId: examId || "",
          emoji: "📘",
          color: "#8b5cf6",
          topics: [],
          createdAt: Date.now(),
        },
      ],
    }));
    setNewName("");
    setAdding(null);
  };

  const addTopic = (subjectId: string) => {
    if (!newName.trim()) return;
    setState((s) => ({
      ...s,
      subjects: s.subjects.map((sub) =>
        sub.id === subjectId
          ? {
              ...sub,
              topics: [
                ...sub.topics,
                {
                  id: uid(),
                  name: newName.trim(),
                  subjectId,
                  createdAt: Date.now(),
                },
              ],
            }
          : sub
      ),
    }));
    setNewName("");
    setAdding(null);
  };

  const subjects = state.subjects.filter((s) =>
    examFilter === "all" ? true : s.examId === examFilter
  );

  return (
    <div>
      <PageHeader
        eyebrow="Study"
        title="Your study system"
        description="Exams → Subjects → Topics. Track sessions and build your revision rhythm."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              className="h-9 rounded-md border border-border bg-background/50 px-3 text-sm outline-none"
            >
              <option value="all">All exams</option>
              {state.exams.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.emoji} {e.name}
                </option>
              ))}
            </select>
            <Button onClick={() => setAdding("subject")}>
              <Plus className="h-4 w-4" /> Subject
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        <StatBox label="Subjects" value={stats.totalSubjects} />
        <StatBox label="Topics" value={stats.totalTopics} />
        <StatBox label="Sessions" value={stats.totalSessions} />
        <StatBox label="Today" value={stats.todaySessions} />
        <StatBox label="Study time" value={formatDuration(stats.totalMin)} />
      </div>

      {adding === "subject" && (
        <Card className="mb-6 p-4">
          <div className="flex items-center gap-2">
            <Input
              autoFocus
              placeholder="New subject name (e.g. Computer Networks)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSubject()}
            />
            <Button onClick={addSubject}>Add</Button>
            <Button variant="ghost" onClick={() => setAdding(null)}>
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Revision queue */}
      {due.length > 0 && (
        <Section
          title="REVISION QUEUE"
          className="mb-8"
          action={
            <Badge variant="warning">{due.length} due</Badge>
          }
        >
          <Card className="divide-y divide-border/60">
            {due.slice(0, 4).map(({ topic, revision }) => (
              <div key={revision.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300">
                  <RefreshCcw className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    {topic?.name}
                    <Badge variant="secondary" className="text-[10px]">
                      Confidence {revision.confidence}/5
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Last studied {timeAgo(revision.lastStudied)}
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() =>
                    setSessionTopic({
                      id: revision.topicId,
                      name: topic?.name || "",
                      subject: topic?.subject?.name,
                    })
                  }
                >
                  Review
                </Button>
              </div>
            ))}
          </Card>
        </Section>
      )}

      {/* Subjects */}
      {subjects.length === 0 && (
        <EmptyState
          icon={<GraduationCap className="h-8 w-8 text-muted-foreground" />}
          title="No subjects yet"
          description="Create your first subject to start building your study hierarchy."
          action={
            <Button onClick={() => setAdding("subject")}>
              <Plus className="h-4 w-4" /> Add subject
            </Button>
          }
        />
      )}

      <div className="space-y-4">
        {subjects.map((subject) => {
          const isExpanded = expanded[subject.id] ?? true;
          const subStats = subjectStats.get(subject.id) || { count: 0, min: 0 };

          return (
            <Card key={subject.id} className="overflow-hidden">
              <div
                className="flex cursor-pointer items-center gap-4 p-5 transition-colors hover:bg-secondary/40"
                onClick={() =>
                  setExpanded((e) => ({ ...e, [subject.id]: !isExpanded }))
                }
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-lg"
                  style={{ backgroundColor: subject.color + "22" }}
                >
                  {subject.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-semibold">
                    {subject.name}
                    <Badge variant="secondary" className="text-[10px]">
                      {subject.topics.length} topics
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {subStats.count} sessions · {formatDuration(subStats.min)} studied
                  </div>
                </div>
                <ChevronRight
                  className={cn(
                    "h-5 w-5 text-muted-foreground transition-transform",
                    isExpanded && "rotate-90"
                  )}
                />
              </div>

              {isExpanded && (
                <div className="border-t border-border/60 p-4">
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {subject.topics.map((topic) => {
                      const ts = topicSessions(state, topic.id);
                      const conf =
                        ts.length > 0
                          ? ts.reduce((a, s) => a + s.confidence, 0) / ts.length
                          : 0;
                      return (
                        <div
                          key={topic.id}
                          className="group rounded-lg border border-border/60 p-3.5 transition-colors hover:border-primary/40 hover:bg-secondary/30"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-medium">
                              {topic.name}
                            </span>
                            {ts.length > 0 && (
                              <Badge
                                variant={
                                  conf >= 3.5
                                    ? "success"
                                    : conf >= 2.5
                                    ? "warning"
                                    : "destructive"
                                }
                                className="text-[10px]"
                              >
                                {conf.toFixed(1)}
                              </Badge>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {ts.length
                              ? `${formatDuration(ts.reduce((a, s) => a + s.durationMin, 0))} · ${ts.length} sessions`
                              : "Not studied yet"}
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="mt-2 w-full opacity-0 transition-opacity group-hover:opacity-100"
                            onClick={() =>
                              setSessionTopic({
                                id: topic.id,
                                name: topic.name,
                                subject: subject.name,
                              })
                            }
                          >
                            <BookOpen className="h-3.5 w-3.5" /> Study
                          </Button>
                        </div>
                      );
                    })}
                    <button
                      onClick={() => {
                        setAdding("topic");
                        setTargetSubject(subject.id);
                        setNewName("");
                      }}
                      className="flex min-h-[84px] items-center justify-center gap-2 rounded-lg border border-dashed border-border text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      <Plus className="h-4 w-4" /> Add topic
                    </button>
                  </div>

                  {adding === "topic" && targetSubject === subject.id && (
                    <div className="mt-3 flex items-center gap-2">
                      <Input
                        autoFocus
                        placeholder="New topic name"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && addTopic(subject.id)
                        }
                      />
                      <Button size="sm" onClick={() => addTopic(subject.id)}>
                        Add
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <SessionModal
        topicId={sessionTopic?.id || ""}
        topicName={sessionTopic?.name || ""}
        subjectName={sessionTopic?.subject}
        open={!!sessionTopic}
        onClose={() => setSessionTopic(null)}
      />
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-3.5">
      <div className="text-xl font-semibold tracking-tight">{value}</div>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
    </Card>
  );
}

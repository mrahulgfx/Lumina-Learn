"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";

// Returns `false` on the server and during hydration, then `true` on the
// client. Used to defer locale/time-dependent rendering so the server and
// client never produce mismatched text.
const emptySubscribe = () => () => {};
function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
import { useStore } from "@/lib/store";
import { greeting, formatDuration } from "@/lib/format";
import {
  studyTodayMin,
  nextBestAction,
  unreadPapers,
  perSubjectMinutes,
} from "@/lib/selectors";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/shared/ui";
import { SessionModal } from "@/components/shared/session-modal";
import {
  ArrowRight,
  Play,
  FlaskConical,
  CalendarClock,
} from "lucide-react";
import type { ViewId } from "@/components/layout/shell";

export function DashboardView({
  onNavigate,
}: {
  onNavigate: (v: ViewId) => void;
}) {
  const { state } = useStore();
  const prefs = state.preferences;
  const today = new Date();
  const mounted = useMounted();

  const todayMin = useMemo(() => studyTodayMin(state), [state]);
  const goal = prefs.dailyGoalMin;
  const pct = Math.min(100, Math.round((todayMin / goal) * 100));
  const next = useMemo(() => nextBestAction(state), [state]);
  const unread = useMemo(() => unreadPapers(state), [state]);

  const [sessionTopic, setSessionTopic] = useState<{
    id: string;
    name: string;
    subject?: string;
  } | null>(null);

  const distribution = useMemo(() => perSubjectMinutes(state), [state]);
  const totalDist = distribution.reduce((a, d) => a + d.min, 0);

  const recoveryAvailable = dailyRecreationAvailable(state);

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div>
        <p className="text-sm text-muted-foreground">
          {mounted
            ? today.toLocaleDateString([], {
                weekday: "long",
                month: "long",
                day: "numeric",
              })
            : "\u00A0"}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight md:text-4xl">
          {mounted ? `${greeting()}, ${prefs.userName}.` : "\u00A0"}
        </h1>
      </div>

      {/* Focus card */}
      <Card className="relative overflow-hidden p-6 neon-glow">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(600px 220px at 90% -20%, hsl(var(--primary) / 0.25), transparent 60%)",
          }}
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Your focus today
            </p>
            <div className="mt-2 flex items-end gap-3">
              <span className="font-display text-5xl font-semibold tracki">
                {pct}%
              </span>
              <div className="pb-1.5 text-sm text-muted-foreground">
                <div className="text-lg font-semibold text-foreground">
                  {formatDuration(todayMin)}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    studied
                  </span>
                </div>
                <div className="text-xs">
                  {todayMin >= goal
                    ? "Goal reached — great work."
                    : `${formatDuration(goal - todayMin)} to go`}
                </div>
              </div>
            </div>
            <div className="mt-4 w-full max-w-sm">
              <Progress value={pct} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Badge variant={todayMin >= goal ? "success" : "default"} className="self-start">
              {todayMin >= goal ? "On track" : "In progress"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              Today&apos;s goal: {formatDuration(goal)}
            </span>
          </div>
        </div>
      </Card>

      {/* Next up */}
      <Section title="NEXT UP">
        {next ? (
          <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary neon-glow">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Recommended
                </p>
                <h3 className="mt-0.5 font-display text-lg font-semibold">
                  {next.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {next.reason} · {next.durationMin} min estimated
                </p>
              </div>
            </div>
            <Button
              size="lg"
              onClick={() =>
                next.topicId &&
                setSessionTopic({
                  id: next.topicId,
                  name: next.title.split("— ")[1] || next.title,
                  subject: next.title.split("— ")[0]?.replace("Study ", ""),
                })
              }
            >
              <Play className="h-4 w-4" /> Start
            </Button>
          </Card>
        ) : (
          <Card className="p-5 text-sm text-muted-foreground">
            You&apos;re all caught up. Add study sessions or research to get a next action.
          </Card>
        )}
      </Section>

      {/* Today's plan */}
      <Section
        title="TODAY'S PLAN"
        action={
          <Button variant="ghost" size="sm" onClick={() => onNavigate("study")}>
            Change plan <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        }
      >
        <Card className="divide-y divide-border/60">
          {state.plan.map((p) => {
            const catColor =
              p.category === "study"
                ? "text-primary"
                : p.category === "research"
                ? "text-cyan-400"
                : p.category === "revision"
                ? "text-amber-400"
                : "text-muted-foreground";
            return (
              <div
                key={p.id}
                className="flex items-center gap-4 px-5 py-3"
              >
                <span className="w-5 text-center text-sm font-semibold text-muted-foreground">
                  {p.priority}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${catColor}`}>{p.title}</span>
                    <Badge variant="secondary" className="text-[10px]">
                      {p.category}
                    </Badge>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {p.detail}
                  </p>
                </div>
                <span className="shrink-0 text-sm text-muted-foreground">
                  {p.durationMin}m
                </span>
              </div>
            );
          })}
        </Card>
      </Section>

      {/* Two column: research + recovery */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="RESEARCH">
          <Card
            className="flex cursor-pointer flex-col justify-between gap-4 p-5 transition-colors hover:border-primary/40"
            onClick={() => onNavigate("research")}
          >
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
                  <FlaskConical className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold">
                    {unread > 0
                      ? `${unread} paper${unread > 1 ? "s" : ""} waiting`
                      : "Queue clear"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {state.projects.length} research project
                    {state.projects.length !== 1 ? "s" : ""}
                  </div>
                </div>
              </div>
            </div>
            <Button variant="outline" size="sm" className="self-start">
              Continue research <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Card>
        </Section>

        <Section title="RECOVERY">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">
                  {recoveryAvailable.min > 0
                    ? "Recreation available"
                    : "Recovery window complete"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {recoveryAvailable.min > 0
                    ? `${recoveryAvailable.min} min unlocked today`
                    : `Back in ${recoveryAvailable.cooldownText}`}
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate("games")}
                disabled={recoveryAvailable.min <= 0}
              >
                🎮 Play
              </Button>
            </div>
          </Card>
        </Section>
      </div>

      {/* Study distribution */}
      <Section title="Study distribution">
        <Card className="p-5">
          <div className="space-y-3">
            {distribution
              .filter((d) => d.subject && d.min > 0)
              .sort((a, b) => b.min - a.min)
              .map((d) => (
                <div key={d.subject!.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span>{d.subject!.emoji}</span>
                      {d.subject!.name}
                    </span>
                    <span className="text-muted-foreground">
                      {formatDuration(d.min)}
                    </span>
                  </div>
                  <Progress
                    value={totalDist ? (d.min / totalDist) * 100 : 0}
                    glow={false}
                    className="h-1.5"
                  />
                </div>
              ))}
          </div>
        </Card>
      </Section>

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

function dailyRecreationAvailable(state: ReturnType<typeof useStore>["state"]): {
  min: number;
  cooldownText: string;
} {
  const prefs = state.preferences;
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todaySessions = state.gameSessions.filter(
    (g) => new Date(g.playedAt) >= todayStart
  );
  const used = todaySessions.reduce((a, g) => a + g.durationMin, 0);
  const remaining = Math.max(0, prefs.dailyRecreationMin - used);
  if (remaining > 0)
    return {
      min: remaining,
      cooldownText: `${prefs.dailyRecreationMin}min daily`,
    };
  const last = todaySessions[todaySessions.length - 1];
  const cooldownMs = prefs.cooldownHours * 3600000;
  if (last) {
    const end = last.playedAt + cooldownMs;
    const waitMs = end - Date.now();
    if (waitMs > 0) {
      const h = Math.floor(waitMs / 3600000);
      const m = Math.ceil((waitMs % 3600000) / 60000);
      return { min: 0, cooldownText: `${h}h ${m}m` };
    }
  }
  return { min: 0, cooldownText: "available soon" };
}

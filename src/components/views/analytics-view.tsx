import React, { useMemo } from "react";
import { useStore } from "@/lib/store";
import {
  studyMinByDate,
  sessionsThisWeek,
  consistencyScore,
  revisionRate,
  weakTopics,
  perSubjectMinutes,
  totalStudyMin,
} from "@/lib/selectors";
import { PageHeader, Stat } from "@/components/shared/ui";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDuration, dayKey } from "@/lib/format";
import { TrendingUp, AlertTriangle } from "lucide-react";

export function AnalyticsView() {
  const { state } = useStore();

  const analysis = useMemo(() => {
    const byDate = studyMinByDate(state);
    const week = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      week.push({
        label: d.toLocaleDateString([], { weekday: "short" }),
        min: byDate.get(dayKey(d.getTime())) || 0,
      });
    }
    const maxWeek = Math.max(...week.map((w) => w.min), 1);
    const weak = weakTopics(state);
    const dist = perSubjectMinutes(state).filter(
      (d) => d.subject && d.min > 0
    );
    return {
      week,
      maxWeek,
      weak,
      dist,
      totalWeek: week.reduce((a, w) => a + w.min, 0),
    };
  }, [state]);

  const weakTopic = analysis.weak[0];

  return (
    <div>
      <PageHeader
        eyebrow="Analytics"
        title="Progress insights"
        description="Metrics that inform decisions — not just charts."
      />

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        <Stat label="This week" value={formatDuration(analysis.totalWeek)} hint="Study time" />
        <Stat label="Sessions" value={sessionsThisWeek(state)} hint="Last 7 days" />
        <Stat label="Consistency" value={`${consistencyScore(state)}%`} hint="Days studied" />
        <Stat label="Revision rate" value={`${revisionRate(state)}%`} hint="On-time reviews" />
        <Stat label="Total" value={formatDuration(totalStudyMin(state))} hint="All time" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Weekly trend */}
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h3 className="font-semibold">Weekly trend</h3>
          </div>
          <div className="flex h-40 items-end gap-2">
            {analysis.week.map((w, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="text-[10px] text-muted-foreground">
                  {w.min > 0 ? formatDuration(w.min) : ""}
                </div>
                <div
                  className="w-full rounded-md bg-primary/70 transition-all"
                  style={{ height: `${Math.max((w.min / analysis.maxWeek) * 120, 4)}px` }}
                />
                <div className="text-[11px] text-muted-foreground">{w.label}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Weak areas & recommendation */}
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-800 dark:text-amber-300" />
            <h3 className="font-semibold">Weak areas</h3>
          </div>
          {analysis.weak.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No weak areas detected yet. Complete study sessions to generate insights.
            </p>
          ) : (
            <div className="space-y-3">
              {analysis.weak.slice(0, 4).map((w, i) => (
                <div key={w.topic.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">#{i + 1}</span>
                      {w.topic.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {Math.round(w.score * 20)}% mastery
                    </span>
                  </div>
                  <Progress value={w.score * 20} glow={false} className="h-1.5" />
                </div>
              ))}
            </div>
          )}

          {weakTopic && (
            <div className="mt-5 rounded-lg border border-primary/30 bg-primary/10 p-4">
              <p className="text-sm">
                <span className="font-semibold text-primary">Recommendation:</span>{" "}
                <span className="text-muted-foreground">
                  <span className="font-medium text-foreground">{weakTopic.topic.name}</span>{" "}
                  has remained a weak area across recent sessions. Consider a focused
                  revision session soon.
                </span>
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* Distribution */}
      <Card className="mt-6 p-5">
        <h3 className="mb-4 font-semibold">Study distribution</h3>
        {analysis.dist.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No study data yet.
          </p>
        ) : (
          <div className="space-y-3">
            {analysis.dist
              .sort((a, b) => b.min - a.min)
              .map((d) => {
                const total = analysis.dist.reduce((a, x) => a + x.min, 0);
                return (
                  <div key={d.subject!.id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <span>{d.subject!.emoji}</span>
                        {d.subject!.name}
                      </span>
                      <span className="text-muted-foreground">{formatDuration(d.min)}</span>
                    </div>
                    <Progress value={(d.min / total) * 100} glow={false} className="h-2" />
                  </div>
                );
              })}
          </div>
        )}
      </Card>
    </div>
  );
}

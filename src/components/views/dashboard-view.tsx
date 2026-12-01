import { useState, type CSSProperties } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CircleDot,
  Clock3,
  FlaskConical,
  Gamepad2,
  Play,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { greeting, formatDuration } from "@/lib/format";
import {
  findTopic,
  studyTodayMin,
  nextBestAction,
  unreadPapers,
  perSubjectMinutes,
} from "@/lib/selectors";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SessionModal } from "@/components/shared/session-modal";
import { cn } from "@/lib/utils";

const planStyles = {
  study: { icon: BookOpen, tone: "violet" },
  research: { icon: FlaskConical, tone: "teal" },
  revision: { icon: RotateCcw, tone: "amber" },
  optional: { icon: CircleDot, tone: "blue" },
};

const subjectColors = ["var(--color-primary)", "#8272dc", "#48a59c", "#db9a4e"];

export function DashboardView() {
  const { state } = useStore();
  const [sessionOpen, setSessionOpen] = useState(false);
  const today = new Date();
  const todayMin = studyTodayMin(state);
  const goal = state.preferences.dailyGoalMin;
  const pct = goal > 0 ? Math.min(100, Math.round((todayMin / goal) * 100)) : 100;
  const next = nextBestAction(state);
  const nextTopic = next?.topicId ? findTopic(state, next.topicId) : undefined;
  const unread = unreadPapers(state);
  const recovery = dailyRecreationAvailable(state);
  const distribution = perSubjectMinutes(state);
  const totalDist = distribution.reduce((total, subject) => total + subject.min, 0);
  const studiedSubjects = distribution
    .filter((entry) => entry.subject && entry.min > 0)
    .sort((a, b) => b.min - a.min);
  const plan = [...state.plan].sort((a, b) => a.priority - b.priority);
  const planDuration = plan.reduce((total, item) => total + item.durationMin, 0);

  return (
    <div className="dashboard space-y-6">
      <div className="space-y-2.5">
        <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <CalendarDays className="size-4 text-primary" aria-hidden="true" />
          <time dateTime={today.toISOString()}>
            {today.toLocaleDateString(undefined, {
              weekday: "long", month: "long", day: "numeric",
            })}
          </time>
        </p>
        <h1 className="font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.045em] break-words">
          {greeting()}, {state.preferences.userName}.
        </h1>
      </div>

      <div className="dashboard-grid">
        <section className="dashboard-hero relative isolate flex min-h-60 flex-col items-start justify-center overflow-hidden rounded-2xl px-5 py-6 sm:px-7 sm:py-7" aria-labelledby="next-up">
          <div className="hero-art" aria-hidden="true">
            <span className="hero-orbit hero-orbit-outer" />
            <span className="hero-orbit hero-orbit-inner" />
            <span className="hero-book">
              <BookOpen className="size-12" strokeWidth={1.2} />
            </span>
            <Sparkles className="hero-sparkle size-6" strokeWidth={1.5} />
          </div>
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase">
            <Sparkles className="size-4" aria-hidden="true" />
            Next up
          </p>
          <div className="mt-4 max-w-sm sm:max-w-[66%]">
            <h2 id="next-up" className="font-display text-[clamp(1.5rem,2.9vw,2.25rem)] leading-tight font-semibold tracking-[-0.035em] break-words">
              {nextTopic?.name ?? next?.title ?? "You’re all caught up"}
            </h2>
            <p className="hero-detail mt-2 text-sm leading-relaxed">
              {nextTopic?.subject && <>{nextTopic.subject.name} · </>}
              {next?.reason || "Add a study topic or research paper to get a recommendation."}
            </p>
          </div>
          {next && (
            <div className="mt-5 flex flex-wrap items-center gap-3 sm:gap-4">
              {nextTopic ? (
                <Button className="hero-action" onClick={() => setSessionOpen(true)}>
                  <Play className="size-4" aria-hidden="true" />
                  Start session
                </Button>
              ) : (
                <Link to="/research" className={buttonVariants({ className: "hero-action" })}>
                  Open research <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
              <span className="hero-detail flex items-center gap-1.5 text-xs font-medium">
                <Clock3 className="size-3.5" aria-hidden="true" /> {next.durationMin} min
              </span>
            </div>
          )}
        </section>

        <Card className="flex flex-col justify-between gap-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Daily goal</h2>
              <p className="mt-1 text-sm text-muted-foreground">{formatDuration(goal)} study target</p>
            </div>
            <span className="dashboard-icon tone-violet">
              <Target className="size-5" aria-hidden="true" />
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div
              className="goal-ring text-lg font-semibold tabular-nums"
              style={{ "--goal-progress": `${pct}%` } as CSSProperties}
              role="progressbar"
              aria-label="Daily study goal"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span>{pct}%</span>
            </div>
            <div>
              <p className="text-xl font-semibold tracking-tight">{formatDuration(todayMin)} <span className="text-sm font-medium text-muted-foreground">studied</span></p>
              <p className="mt-1 text-sm text-muted-foreground">
                {todayMin >= goal ? "Goal reached" : `${formatDuration(goal - todayMin)} remaining`}
              </p>
            </div>
          </div>
          <Link to="/analytics" className="dashboard-link w-fit">
            View progress <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Card>
      </div>

      <div className="dashboard-grid">
        <Card className="min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-5 pb-3 sm:px-6">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Today’s plan</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {plan.length} {plan.length === 1 ? "activity" : "activities"} · {formatDuration(planDuration)}
              </p>
            </div>
            <Link to="/study" className="dashboard-link">
              Change plan <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {plan.length ? (
            <ol className="divide-y divide-border px-5 sm:px-6">
              {plan.map((item) => {
                const { icon: Icon, tone } = planStyles[item.category];
                return (
                  <li key={item.id} className="plan-row flex items-center gap-3 py-3">
                    <span className={cn("dashboard-icon", `tone-${tone}`)}>
                      <Icon className="size-[17px]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-snug font-semibold break-words">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed break-words text-muted-foreground">{item.detail}</p>
                    </div>
                    <span className="hidden rounded-md bg-secondary px-2 py-1 text-[11px] font-medium text-muted-foreground capitalize sm:inline">{item.category}</span>
                    <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">{formatDuration(item.durationMin)}</span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="px-5 pb-5 text-sm text-muted-foreground sm:px-6">Nothing planned for today.</p>
          )}
        </Card>

        <Card className="min-w-0 p-5 sm:p-6">
          <h2 className="text-lg font-semibold tracking-tight">Study breakdown</h2>
          <p className="mt-1 text-sm text-muted-foreground">{formatDuration(totalDist)} total study time</p>
          {studiedSubjects.length ? (
            <ul className="mt-6 space-y-4">
              {studiedSubjects.map(({ subject, min }, index) => (
                <li key={subject!.id}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium break-words">{subject!.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatDuration(min)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                    <div
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: subjectColors[index % subjectColors.length],
                        width: `${(min / totalDist) * 100}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">Log a session to see time by subject.</p>
          )}
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/research" className="dashboard-shortcut">
          <span className="dashboard-icon tone-teal"><FlaskConical className="size-5" aria-hidden="true" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">Research queue</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {unread ? `${unread} unread ${unread === 1 ? "paper" : "papers"}` : "No unread papers"} · {state.projects.length} {state.projects.length === 1 ? "project" : "projects"}
            </span>
          </span>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
        <Link to="/games" className="dashboard-shortcut">
          <span className="dashboard-icon tone-amber"><Gamepad2 className="size-5" aria-hidden="true" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">Recovery Room</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {recovery.min > 0 ? `${recovery.min} min available today` : `Daily limit reached · ${recovery.cooldownText}`}
            </span>
          </span>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
      </div>

      {nextTopic && (
        <SessionModal
          topicId={nextTopic.id}
          topicName={nextTopic.name}
          subjectName={nextTopic.subject?.name}
          open={sessionOpen}
          onClose={() => setSessionOpen(false)}
        />
      )}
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

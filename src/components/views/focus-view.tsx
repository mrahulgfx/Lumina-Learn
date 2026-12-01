import React, { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/types";
import { PageHeader } from "@/components/shared/ui";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatTimeClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Play, Pause, RotateCcw, Check } from "lucide-react";

type Step = 25 | 50 | 90;

export function FocusView() {
  const { state, setState } = useStore();
  const [step, setStep] = useState<Step>(25);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);

  const todaySessions = useMemo(
    () =>
      state.focusSessions.filter(
        (f) => f.startedAt >= new Date().setHours(0, 0, 0, 0)
      ),
    [state.focusSessions]
  );
  const todayMin = useMemo(
    () =>
      state.focusSessions
        .filter((f) => f.startedAt >= new Date().setHours(0, 0, 0, 0))
        .filter((f) => f.completed)
        .reduce((a, f) => a + f.durationMin, 0),
    [state.focusSessions]
  );

  useEffect(() => {
    if (!running) return;
    const iv = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false);
          setCompleted((c) => c + 1);
          setState((st) => ({
            ...st,
            focusSessions: [
              ...st.focusSessions,
              { id: uid(), durationMin: step, type: step >= 50 ? "deep" : "focus", startedAt: Date.now(), completed: true },
            ],
          }));
          return step * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [running, step]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectStep = (s: Step) => {
    setStep(s);
    setSeconds(s * 60);
    setRunning(false);
  };

  const progress = ((step * 60 - seconds) / (step * 60)) * 100;

  return (
    <div>
      <PageHeader
        eyebrow="Focus"
        title="Deep work"
        description="Focused sessions to enter a state of flow — no distractions."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="flex flex-col items-center p-8 lg:col-span-3">
          <div className="mb-4 flex gap-2">
            {([25, 50, 90] as Step[]).map((s) => (
              <button
                key={s}
                onClick={() => selectStep(s)}
                className={cn(
                  "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
                  step === s
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-secondary"
                )}
              >
                {s}m
              </button>
            ))}
          </div>

          <div className="relative my-6 flex h-56 w-56 items-center justify-center">
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(hsl(var(--primary)) ${progress * 3.6}deg, hsl(var(--secondary)) 0deg)`,
              }}
            />
            <div className="flex h-[calc(100%-8px)] w-[calc(100%-8px)] flex-col items-center justify-center rounded-full bg-popover">
              <span className={cn("font-display text-5xl font-semibold tabular-nums", running && "neon-text")}>
                {formatTimeClock(seconds)}
              </span>
              <span className="mt-1 text-xs text-muted-foreground">
                {step >= 50 ? "Deep session" : "Focus session"}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" size="lg" onClick={() => { setSeconds(step * 60); setRunning(false); }}>
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              size="lg"
              className="min-w-[120px]"
              onClick={() => setRunning((r) => !r)}
            >
              {running ? (
                <><Pause className="h-4 w-4" /> Pause</>
              ) : (
                <><Play className="h-4 w-4" /> Start</>
              )}
            </Button>
          </div>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card className="p-5">
            <h3 className="font-semibold">Today</h3>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-3xl font-semibold">
                {formatTimeClock(todayMin * 60)}
              </span>
              <span className="text-sm text-muted-foreground">deep focus</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <MiniStat label="Sessions" value={todaySessions.length} />
              <MiniStat label="Completed" value={todaySessions.filter((f) => f.completed).length} />
              <MiniStat label="Flow" value={`${completed}${completed > 1 ? " in row" : ""}`} />
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="mb-3 font-semibold">Recent sessions</h3>
            {state.focusSessions.slice(-4).reverse().map((f) => (
              <div key={f.id} className="flex items-center justify-between border-b border-border/60 py-2.5 last:border-0">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full",
                    f.completed ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300" : "bg-muted text-muted-foreground"
                  )}>
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-sm">{f.type === "deep" ? "Deep session" : "Focus"}</span>
                </div>
                <span className="text-sm text-muted-foreground">{f.durationMin}m</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border/60 p-2">
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}

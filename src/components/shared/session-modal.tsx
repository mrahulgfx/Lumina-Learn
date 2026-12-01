"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/types";
import type { StudySession } from "@/lib/types";
import { formatTimeClock } from "@/lib/format";
import { X, Pause, Play, Check, Flag } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Phase = "intro" | "running" | "complete";

export function SessionModal({
  topicId,
  topicName,
  subjectName,
  open,
  onClose,
}: {
  topicId: string;
  topicName: string;
  subjectName?: string;
  open: boolean;
  onClose: () => void;
}) {
  const { setState } = useStore();
  const [phase, setPhase] = useState<Phase>("intro");
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [stages, setStages] = useState({ learn: false, practice: false, review: false });
  const [confidence, setConfidence] = useState(3);
  const [difficulty, setDifficulty] = useState(3);
  const [note, setNote] = useState("");
  const [lastOpen, setLastOpen] = useState(open);
  const heldRef = useRef(0);

  // Reset the session when the modal closes so a new one starts fresh.
  // Adjusted during render (React's recommended pattern for prop-derived
  // resets) rather than from an effect.
  if (lastOpen !== open) {
    setLastOpen(open);
    if (!open) {
      setPhase("intro");
      setElapsed(0);
      setRunning(false);
      setStages({ learn: false, practice: false, review: false });
      setConfidence(3);
      setDifficulty(3);
      setNote("");
    }
  }

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - heldRef.current;
    const iv = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => {
      clearInterval(iv);
      heldRef.current = Date.now() - start;
    };
  }, [running]);

  if (!open) return null;

  const toggleStage = (k: keyof typeof stages) =>
    setStages((s) => ({ ...s, [k]: !s[k] }));

  const finish = (record: boolean) => {
    if (record && elapsed >= 60) {
      const session: StudySession = {
        id: uid(),
        topicId,
        subjectId: "",
        date: Date.now(),
        durationMin: Math.round(elapsed / 60),
        focus: elapsed > 10 * 60 ? "excellent" : elapsed > 5 * 60 ? "medium" : "low",
        confidence,
        difficulty,
        note: note || undefined,
        stages,
      };
      setState((s) => ({ ...s, sessions: [...s.sessions, session] }));
    } else if (record) {
      // include short sessions too in usually practice but keep
    }
    onClose();
  };

  const totalStages = 3;
  const doneStages = [stages.learn, stages.practice, stages.review].filter(
    Boolean
  ).length;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.96, y: 10, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ type: "spring", damping: 24, stiffness: 300 }}
          className={cn(
            "w-full max-w-md overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl",
            "neon-glow"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {phase === "intro" && (
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-primary">
                    {subjectName}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold">
                    {topicName}
                  </h2>
                </div>
                <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 space-y-2">
                <StageRow label="Learn" state={stages.learn} onClick={() => toggleStage("learn")} />
                <StageRow label="Practice" state={stages.practice} onClick={() => toggleStage("practice")} />
                <StageRow label="Review" state={stages.review} onClick={() => toggleStage("review")} />
              </div>

              <Button className="mt-6 w-full" size="lg" onClick={() => { heldRef.current = 0; setElapsed(0); setRunning(true); setPhase("running"); }}>
                <Play className="h-4 w-4" /> Start Session
              </Button>
            </div>
          )}

          {phase === "running" && (
            <div className="p-6 text-center">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {subjectName}
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold">{topicName}</h2>

              <div className="my-8 flex items-center justify-center">
                <div className="relative flex h-40 w-40 items-center justify-center rounded-full border-[3px] border-primary/30">
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: `conic-gradient(hsl(var(--primary)) ${(doneStages / totalStages) * 360}deg, transparent 0deg)`,
                    }}
                  />
                  <div className="flex h-[calc(100%-2px)] w-[calc(100%-2px)] flex-col items-center justify-center rounded-full bg-popover">
                    <span className="font-display text-3xl font-semibold tabular-nums neon-text">
                      {formatTimeClock(elapsed)}
                    </span>
                    <span className="text-xs text-muted-foreground">{doneStages}/{totalStages} stages</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-4">
                <StageRow label="Learn" state={stages.learn} onClick={() => toggleStage("learn")} compact />
                <StageRow label="Practice" state={stages.practice} onClick={() => toggleStage("practice")} compact />
                <StageRow label="Review" state={stages.review} onClick={() => toggleStage("review")} compact />
              </div>

              <div className="mt-7 flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setRunning((r) => !r)}
                >
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running ? "Pause" : "Resume"}
                </Button>
                <Button className="flex-1" onClick={() => setPhase("complete")}>
                  <Flag className="h-4 w-4" /> Finish
                </Button>
              </div>
            </div>
          )}

          {phase === "complete" && (
            <div className="p-6">
              <div className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary neon-glow">
                  <Check className="h-6 w-6" />
                </div>
                <h2 className="font-display text-2xl font-semibold">Session complete</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {subjectName} · {topicName}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                <ResultStat label="Duration" value={formatTimeClock(elapsed)} />
                <ResultStat
                  label="Focus"
                  value={elapsed > 10 * 60 ? "Great" : "Good"}
                />
                <ResultStat label="Confidence" value={`${confidence}/5`} />
              </div>

              <div className="mt-5">
                <label className="text-xs font-medium text-muted-foreground">
                  What did you accomplish?
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="Add a note…"
                  className="mt-1.5 w-full resize-none rounded-md border border-input bg-background/50 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="mt-4">
                <label className="text-xs font-medium text-muted-foreground">
                  How difficult was this?
                </label>
                <div className="mt-1.5 flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setDifficulty(n)}
                      className={cn(
                        "h-9 flex-1 rounded-md border text-sm font-medium transition-colors",
                        difficulty >= n
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border text-muted-foreground hover:border-primary/40"
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setPhase("running")}>
                  Resume
                </Button>
                <Button className="flex-1" onClick={() => finish(true)}>
                  Save session
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function StageRow({
  label,
  state,
  onClick,
  compact,
}: {
  label: string;
  state: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-1.5 text-sm transition-colors",
        compact ? "text-xs" : "py-1",
        state ? "text-primary" : "text-muted-foreground hover:text-foreground"
      )}
    >
      <span
        className={cn(
          "flex h-4 w-4 items-center justify-center rounded-full border transition-colors",
          state ? "border-primary bg-primary text-primary-foreground" : "border-border"
        )}
      >
        {state && <Check className="h-3 w-3" />}
      </span>
      {label}
    </button>
  );
}

function ResultStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/40 p-2.5">
      <div className="text-base font-semibold">{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}

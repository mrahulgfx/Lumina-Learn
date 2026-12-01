"use client";

import React, { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/types";
import { PageHeader } from "@/components/shared/ui";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { launcher } from "@/lib/games";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Lock, Play, Timer, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MemoryGame } from "@/components/recovery/memory";
import { WordGame } from "@/components/recovery/word-game";
import { QuizGame } from "@/components/recovery/quiz";
import { Game2048 } from "@/components/recovery/game2048";

export function RecoveryView() {
  const { state, setState } = useStore();
  const prefs = state.preferences;
  const [activeGame, setActiveGame] = useState<string | null>(null);

  // Tick the clock so the cooldown countdown stays live. `now` is a state
  // value updated asynchronously in an effect (rather than Date.now() during
  // render), keeping the render phase pure.
  const [now, setNow] = useState<number>(() => Date.now());
  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(iv);
  }, []);

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const today = state.gameSessions.filter(
    (g) => new Date(g.playedAt) >= todayStart
  );
  const used = today.reduce((a, g) => a + g.durationMin, 0);
  const remaining = Math.max(0, prefs.dailyRecreationMin - used);

  let cooldownMs = 0;
  if (remaining <= 0 && today.length > 0) {
    const last = today[today.length - 1];
    const end = last.playedAt + prefs.cooldownHours * 3600000;
    cooldownMs = Math.max(0, end - now);
  }

  const locked = remaining <= 0 && cooldownMs > 0;

  const endGame = (score: number) => {
    setState((s) => ({
      ...s,
      gameSessions: [
        ...s.gameSessions,
        { id: uid(), game: activeGame || "unknown", playedAt: Date.now(), durationMin: 5, score },
      ],
    }));
    setActiveGame(null);
  };

  const cooldownText = () => {
    const ms = cooldownMs;
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div>
      <PageHeader
        eyebrow="Recovery Room"
        title="Controlled recreation"
        description="A deliberate break — mentally stimulating, never an endless distraction. You stay in control."
      />

      {/* Status banner */}
      <Card
        className={cn(
          "mb-8 overflow-hidden p-6",
          locked ? "" : "border-primary/40"
        )}
      >
        <div className="flex flex-col items-center gap-4 text-center">
          {locked ? (
            <>
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Lock className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold">Recovery complete</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  You&apos;ve used your daily recreation window. Games unlock again in:
                </p>
              </div>
              <div className="font-display text-4xl font-semibold tabular-nums neon-text">
                {cooldownText()}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setActiveGame("_return")}>
                  <Check className="h-4 w-4" /> Continue studying
                </Button>
              </div>
            </>
          ) : (
            <>
              <div
                className="relative flex h-36 w-36 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(hsl(var(--primary)) ${(remaining / prefs.dailyRecreationMin) * 360}deg, hsl(var(--secondary)) 0deg)`,
                }}
              >
                <div className="flex h-[calc(100%-12px)] w-[calc(100%-12px)] flex-col items-center justify-center rounded-full bg-popover">
                  <span className="flex items-center gap-1.5 text-2xl font-semibold">
                    <Timer className="h-5 w-5 text-primary" />
                    {formatDuration(remaining)}
                  </span>
                  <span className="text-xs text-muted-foreground">available</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  {formatDuration(prefs.dailyRecreationMin)} daily window ·{" "}
                  {formatDuration(used)} used
                </p>
              </div>
            </>
          )}
        </div>
      </Card>

      {/* Game grid */}
      {!locked && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {launcher.map((g) => (
            <Card
              key={g.id}
              className="group cursor-pointer p-5 transition-all hover:border-primary/40 hover:neon-glow"
            >
              <button
                className="w-full text-left"
                onClick={() => setActiveGame(g.id)}
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/12 text-2xl">
                  {g.emoji}
                </div>
                <h3 className="font-semibold">{g.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{g.desc}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{g.tag}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Play className="h-4 w-4" />
                  </span>
                </div>
              </button>
            </Card>
          ))}
        </div>
      )}

      {/* Game modal */}
      <AnimatePresence>
        {activeGame && activeGame !== "_return" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setActiveGame(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-xl rounded-2xl border border-border bg-popover p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">
                  {launcher.find((g) => g.id === activeGame)?.name}
                </h2>
                <button
                  onClick={() => setActiveGame(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </div>
              <GameShell id={activeGame} onEnd={endGame} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function GameShell({ id, onEnd }: { id: string; onEnd: (score: number) => void }) {
  switch (id) {
    case "memory":
      return <MemoryGame onEnd={onEnd} />;
    case "words":
      return <WordGame onEnd={onEnd} />;
    case "quiz":
      return <QuizGame onEnd={onEnd} />;
    case "2048":
      return <Game2048 onEnd={onEnd} />;
    default:
      return null;
  }
}

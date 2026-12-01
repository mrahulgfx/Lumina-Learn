import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type GameProps = { onEnd: (score: number) => void };

const QUESTIONS = [
  {
    prompt: `const x = [1, 2, 3]\nconsole.log(x.map(n => n * 2))`,
    options: ["[1,2,3]", "[2,4,6]", "6", "Error"],
    answer: 1,
  },
  {
    prompt: `let a = 10, b = 20\na = a + b; b = a - b; a = a - b;\nconsole.log(a, b)`,
    options: ["20 10", "30 10", "10 20", "10 30"],
    answer: 0,
  },
  {
    prompt: `console.log(typeof null)`,
    options: ["null", "object", "undefined", "number"],
    answer: 1,
  },
  {
    prompt: `console.log([3,1,2].sort())`,
    options: ["[1,2,3]", "[3,1,2]", "[1,2,3] as strings", "Error"],
    answer: 2,
  },
  {
    prompt: `const f = (n) => n <= 1 ? n : f(n-1) + f(n-2)\nconsole.log(f(7))`,
    options: ["13", "21", "10", "8"],
    answer: 0,
  },
];

export function QuizGame({ onEnd }: GameProps) {
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const q = QUESTIONS[qi];
  const isLast = qi === QUESTIONS.length - 1;

  const choose = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    const correct = i === q.answer;
    const ns = score + (correct ? 20 : 0);
    setScore(ns);
    setTimeout(() => {
      if (isLast) {
        setDone(true);
        onEnd(ns);
      } else {
        setQi((x) => x + 1);
        setSelected(null);
      }
    }, 700);
  };

  if (done) {
    return (
      <div className="text-center py-10">
        <p className="font-display text-2xl font-semibold">Quiz complete</p>
        <p className="mt-1 text-muted-foreground">Score: {score}</p>
        <Button className="mt-4" variant="outline" onClick={() => { setQi(0); setScore(0); setSelected(null); setDone(false); }}>
          Play again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex w-full max-w-md items-center justify-between text-sm text-muted-foreground">
        <span>Question {qi + 1}/{QUESTIONS.length}</span>
        <span>Score: {score}</span>
      </div>
      <pre className="mb-5 w-full max-w-md overflow-x-auto rounded-lg border border-border bg-background/60 p-4 font-mono text-sm">
        {q.prompt}
      </pre>
      <div className="grid w-full max-w-md grid-cols-2 gap-2.5">
        {q.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => choose(i)}
            className={cn(
              "rounded-lg border p-3 text-sm font-medium transition-colors",
              selected === null
                ? "border-border bg-secondary hover:border-primary/40"
                : selected === i
                ? i === q.answer
                  ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                  : "border-destructive/50 bg-destructive/10 text-destructive"
                : i === q.answer && selected !== null
                ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                : "border-border opacity-50"
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

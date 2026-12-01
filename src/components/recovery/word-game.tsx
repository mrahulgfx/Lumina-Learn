import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type GameProps = { onEnd: (score: number) => void };

const WORDS = [
  { word: "PARSING", hint: "Converting tokens into a syntax tree" },
  { word: "RETRIEVAL", hint: "Fetching relevant documents for generation" },
  { word: "SEMAPHORE", hint: "A synchronization primitive" },
  { word: "NORMALIZE", hint: "Remove redundancy in relational data" },
  { word: "ENCODER", hint: "Maps input to a latent representation" },
  { word: "TOPOLOGY", hint: "Structure of a network" },
];

function shuffle(w: string) {
  return w.split("").sort(() => Math.random() - 0.5);
}

export function WordGame({ onEnd }: GameProps) {
  const [round, setRound] = useState(0);
  const [shuffled, setShuffled] = useState<string[]>(() =>
    shuffle(WORDS[0].word)
  );
  const [picked, setPicked] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [guessed, setGuessed] = useState(false);

  const current = WORDS[round % WORDS.length];

  const loadWord = (word: string) => {
    setShuffled(shuffle(word));
    setPicked([]);
    setGuessed(false);
  };

  const advanceRound = (onScore: number) => {
    const nextWord = WORDS[round + 1];
    if (!nextWord) {
      onEnd(onScore);
    } else {
      loadWord(nextWord.word);
      setRound(round + 1);
    }
  };

  const removeIndex = (i: number) => {
    if (guessed) return;
    const ch = shuffled[i];
    setShuffled((s) => s.filter((_, idx) => idx !== i));
    const newPicked = [...picked, ch];
    setPicked(newPicked);
    const word = newPicked.join("");
    if (word === current.word) {
      setGuessed(true);
      const ns = score + 10;
      setScore(ns);
      setTimeout(() => advanceRound(ns), 800);
    } else if (!current.word.startsWith(word)) {
      setLives((l) => {
        const nl = l - 1;
        if (nl <= 0) onEnd(score);
        return nl;
      });
      setTimeout(() => loadWord(current.word), 500);
    }
  };

  const pickPicked = (word: string) => {
    const idx = picked.lastIndexOf(word);
    if (idx >= 0) {
      setPicked((p) => p.filter((_, i) => i !== idx));
      setShuffled((s) => [...s, word]);
    }
  };

  if (lives <= 0) return <div className="text-center py-8 text-muted-foreground">Game over — {score} pts</div>;

  return (
    <div className="flex flex-col items-center">
      <div className="mb-2 flex items-center gap-6 text-sm text-muted-foreground">
        <span>Score: {score}</span>
        <span className="flex gap-1 text-amber-800 dark:text-amber-300">
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} className={i < lives ? "" : "opacity-25"}>❤</span>
          ))}
        </span>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">Hint: {current.hint}</p>

      <div className="mb-6 flex min-h-12 flex-wrap items-center justify-center gap-2 rounded-lg border border-border bg-background/40 px-4 py-2">
        {picked.map((ch, i) => (
          <button
            key={i}
            onClick={() => pickPicked(ch)}
            className={cn(
              "flex h-9 w-8 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-lg font-semibold",
              guessed && "text-emerald-800 dark:text-emerald-300"
            )}
          >
            {ch}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {shuffled.map((ch, i) => (
          <button
            key={i}
            onClick={() => removeIndex(i)}
            className="flex h-10 w-9 items-center justify-center rounded-md border border-border bg-secondary text-lg font-semibold transition-colors hover:border-primary/40 hover:text-primary"
          >
            {ch}
          </button>
        ))}
      </div>

      <Button variant="outline" size="sm" className="mt-6" onClick={() => onEnd(score)}>
        End game
      </Button>
    </div>
  );
}

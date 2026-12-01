"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type GameProps = {
  onEnd: (score: number) => void;
};

const EMOJIS = ["🍎", "🚀", "🌿", "🔮", "🎯", "⚡", "🌊", "🍋"];

function makeDeck() {
  return [...EMOJIS, ...EMOJIS]
    .map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }))
    .sort(() => Math.random() - 0.5);
}

export function MemoryGame({ onEnd }: GameProps) {
  const [cards, setCards] = useState<{
    id: number;
    emoji: string;
    flipped: boolean;
    matched: boolean;
  }[]>(makeDeck);
  const [first, setFirst] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);

  const flip = (idx: number) => {
    if (cards[idx].flipped || cards[idx].matched) return;
    if (first === null) {
      setCards((c) => c.map((cc, i) => (i === idx ? { ...cc, flipped: true } : cc)));
      setFirst(idx);
      return;
    }
    // second card
    setMoves((m) => m + 1);
    setCards((c) => c.map((cc, i) => (i === idx ? { ...cc, flipped: true } : cc)));
    const a = cards[first];
    const b = cards[idx];
    if (a.emoji === b.emoji) {
      setTimeout(() => {
        setCards((c) =>
          c.map((cc, i) => (i === first || i === idx ? { ...cc, matched: true } : cc))
        );
        setFirst(null);
      }, 300);
    } else {
      setTimeout(() => {
        setCards((c) =>
          c.map((cc, i) => (i === first || i === idx ? { ...cc, flipped: false } : cc))
        );
        setFirst(null);
      }, 550);
    }
  };

  const allMatched = cards.length > 0 && cards.every((c) => c.matched);

  useEffect(() => {
    if (allMatched) {
      const score = Math.max(50, 100 - moves * 4);
      setTimeout(() => onEnd(score), 700);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allMatched]);

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex items-center justify-between gap-8 text-sm text-muted-foreground">
        <span>Moves: {moves}</span>
        <span>Score: {Math.max(0, 100 - moves * 4)}</span>
      </div>
      <div className="grid max-w-md grid-cols-4 gap-2.5 sm:grid-cols-4">
        {cards.map((card, i) => (
          <button
            key={card.id}
            onClick={() => flip(i)}
            className={cn(
              "flex h-16 w-16 items-center justify-center rounded-xl border text-2xl transition-all duration-200 sm:h-20 sm:w-20",
              card.flipped || card.matched
                ? card.matched
                  ? "border-emerald-500/40 bg-emerald-500/10"
                  : "border-primary/40 bg-primary/10"
                : "border-border bg-secondary hover:border-primary/40"
            )}
          >
            {card.flipped || card.matched ? card.emoji : "?"}
          </button>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Match the pairs</p>
    </div>
  );
}

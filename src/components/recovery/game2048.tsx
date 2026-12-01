import React, { useCallback, useEffect, useState } from "react";

type GameProps = { onEnd: (score: number) => void };

const SIZE = 4;

function emptyBoard(): number[] {
  return Array(SIZE * SIZE).fill(0);
}

function addRandom(board: number[]): number[] {
  const b = [...board];
  const empty = b.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
  if (empty.length === 0) return b;
  const idx = empty[Math.floor(Math.random() * empty.length)];
  b[idx] = Math.random() < 0.9 ? 2 : 4;
  return b;
}

function moveRow(row: number[]): { row: number[]; gained: number } {
  const filtered = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
      out.push(filtered[i] * 2);
      gained += filtered[i] * 2;
      i++;
    } else {
      out.push(filtered[i]);
    }
  }
  while (out.length < SIZE) out.push(0);
  return { row: out, gained };
}

export function Game2048({ onEnd }: GameProps) {
  const [board, setBoard] = useState<number[]>(() => addRandom(addRandom(emptyBoard())));
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);

  const move = useCallback(
    (dir: "left" | "right" | "up" | "down") => {
      setBoard((prev) => {
        let grid: number[][];
        if (dir === "left" || dir === "right") {
          grid = Array.from({ length: SIZE }, (_, r) =>
            prev.slice(r * SIZE, r * SIZE + SIZE)
          );
        } else {
          grid = Array.from({ length: SIZE }, (_, r) =>
            prev.filter((_, i) => i % SIZE === r)
          );
        }
        let gained = 0;
        const newGrid = grid.map((row) => {
          const processed =
            dir === "right" || dir === "down"
              ? moveRow([...row].reverse())
              : moveRow(row);
          const out = dir === "right" || dir === "down" ? processed.row.reverse() : processed.row;
          gained += processed.gained;
          return out;
        });
        let flat: number[];
        if (dir === "left" || dir === "right") {
          flat = newGrid.flat();
        } else {
          flat = Array.from({ length: SIZE }, (_, c) =>
            newGrid.map((row) => row[c])
          ).flat();
        }
        if (JSON.stringify(flat) === JSON.stringify(prev)) return prev;
        const next = addRandom(flat);
        setScore((s) => s + gained);
        if (countMax(next) >= 2048) setWon(true);
        setOver(isGameOver(next));
        return next;
      });
    },
    []
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      const map: Record<string, "up" | "down" | "left" | "right"> = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
      };
      if (map[e.key]) move(map[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  if (over) {
    setTimeout(() => onEnd(score), 10);
    return <div className="text-center py-10 text-muted-foreground">Game over — {score}</div>;
  }

  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 flex w-full max-w-[280px] items-center justify-between text-sm text-muted-foreground">
        <span>Score: {score}</span>
        {won && <span className="text-emerald-800 dark:text-emerald-300 font-medium">2048!</span>}
      </div>
      <div className="grid grid-cols-4 gap-1.5 rounded-lg bg-secondary p-1.5" style={{ width: 280 }}>
        {board.map((v, i) => (
          <div
            key={i}
            className="flex h-16 w-16 items-center justify-center rounded-md text-lg font-bold transition-all"
            style={{ backgroundColor: tileColor(v) }}
          >
            {v !== 0 && <span style={{ color: v > 4 ? "#fff" : "#333" }}>{v}</span>}
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Use arrow keys to move</p>
    </div>
  );
}

function countMax(board: number[]) {
  return Math.max(...board);
}

function isGameOver(board: number[]): boolean {
  if (board.some((v) => v === 0)) return false;
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++) {
      const v = board[r * SIZE + c];
      if (c + 1 < SIZE && board[r * SIZE + c + 1] === v) return false;
      if (r + 1 < SIZE && board[(r + 1) * SIZE + c] === v) return false;
    }
  return true;
}

function tileColor(v: number): string {
  const map: Record<number, string> = {
    0: "hsl(var(--secondary))",
    2: "#eee4da",
    4: "#ede0c8",
    8: "#f2b179",
    16: "#f59563",
    32: "#f67c5f",
    64: "#f65e3b",
    128: "#edcf72",
    256: "#edcc61",
    512: "#edc850",
    1024: "#edc53f",
    2048: "#edc22e",
  };
  return map[v] || "#3c3a32";
}

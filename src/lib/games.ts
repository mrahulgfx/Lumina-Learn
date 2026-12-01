export type GameDef = {
  id: string;
  name: string;
  desc: string;
  emoji: string;
  tag: string;
};

export const launcher: GameDef[] = [
  {
    id: "memory",
    name: "Memory",
    desc: "Match pairs and keep your recall sharp.",
    emoji: "🧠",
    tag: "Pairs",
  },
  {
    id: "words",
    name: "Word Puzzle",
    desc: "Unscramble technical terms from a hint.",
    emoji: "🔤",
    tag: "Vocabulary",
  },
  {
    id: "2048",
    name: "2048",
    desc: "Merge tiles in a quick mental workout.",
    emoji: "🔢",
    tag: "Logic",
  },
  {
    id: "quiz",
    name: "Code Quiz",
    desc: "Answer short programming questions.",
    emoji: "💻",
    tag: "Mini-game",
  },
];

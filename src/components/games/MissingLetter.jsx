import { useMemo } from "react";
import { WORDS } from "@/data/curriculum";
import { pickRandom, sample } from "@/lib/random";
import GameShell from "@/components/games/GameShell";
import { useGame } from "@/components/games/useGame";

export default function MissingLetter({ onFinish }) {
  const game = useGame({ gameId: "missing", rounds: 6, onFinish });

  const { word, missingIndex, options } = useMemo(() => {
    const w = pickRandom(WORDS);
    const idx = Math.floor(Math.random() * w.parts.length);
    const correct = w.parts[idx];
    const pool = WORDS.filter((x) => x.id !== w.id).flatMap((x) => x.parts).filter((p) => p !== correct);
    return {
      word: w,
      missingIndex: idx,
      options: sample([correct, ...sample(pool, 2)], 3),
    };
  }, [game.round]);

  return (
    <GameShell
      emoji="❓"
      title="الكلمة الناقصة"
      hint="اختر الحرف المفقود"
      round={game.round}
      rounds={game.rounds}
      score={game.score}
      feedback={game.feedback}
    >
      <div className="kid-card p-6 text-center">
        <p className="text-5xl">{word.emoji}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1">
          {word.parts.map((part, i) => (
            <span
              key={i}
              className={`arabic-letter rounded-xl px-2 py-1 text-4xl ${
                i === missingIndex ? "bg-[#FFF6DC] text-[#8A5A00]" : "text-[#1E3A5F]"
              }`}
            >
              {i === missingIndex ? "؟" : part}
            </span>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => game.answer(option === word.parts[missingIndex])}
              className="arabic-letter min-h-16 min-w-16 rounded-2xl border-2 border-[#DCEBF7] bg-white px-5 text-3xl text-[#1E3A5F] transition hover:-translate-y-1 hover:border-[#7FC8F8] active:scale-95"
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
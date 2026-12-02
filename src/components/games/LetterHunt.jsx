import { useMemo } from "react";
import { LETTERS } from "@/data/curriculum";
import { pickRandom, sample } from "@/lib/random";
import GameShell from "@/components/games/GameShell";
import { useGame } from "@/components/games/useGame";

export default function LetterHunt({ onFinish }) {
  const game = useGame({ gameId: "hunt", rounds: 6, onFinish });

  const { target, options } = useMemo(() => {
    const t = pickRandom(LETTERS);
    const distractors = sample(LETTERS.filter((l) => l.id !== t.id), 5);
    return { target: t, options: sample([t, ...distractors], 6) };
  }, [game.round]);

  return (
    <GameShell
      emoji="🎯"
      title="صيد الحروف"
      hint={`اصطد حرف ${target.name}`}
      round={game.round}
      rounds={game.rounds}
      score={game.score}
      feedback={game.feedback}
    >
      <div className="kid-card p-5">
        <p className="mb-4 text-center text-sm font-bold text-[#5B7794]">
          أي حرف هو <span className="arabic-letter text-lg text-[#1E3A5F]">{target.name}</span>؟
        </p>
        <div className="grid grid-cols-3 gap-3">
          {options.map((letter) => (
            <button
              key={letter.id}
              type="button"
              onClick={() => game.answer(letter.id === target.id)}
              className="aspect-square rounded-3xl border-2 border-[#DCEBF7] bg-[linear-gradient(135deg,#F7FCFF,#EAF6FF)] text-4xl text-[#1E3A5F] transition hover:-translate-y-1 hover:border-[#7FC8F8] active:scale-95"
            >
              <span className="arabic-letter">{letter.char}</span>
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
import { useMemo } from "react";
import { LETTERS, WORDS } from "@/data/curriculum";
import { pickRandom, sample } from "@/lib/random";
import GameShell from "@/components/games/GameShell";
import { useGame } from "@/components/games/useGame";

export default function LetterPicture({ onFinish }) {
  const game = useGame({ gameId: "match", rounds: 6, onFinish });

  const { letter, options } = useMemo(() => {
    const l = pickRandom(LETTERS);
    const others = sample(WORDS.filter((w) => w.emoji !== l.emoji), 2);
    return {
      letter: l,
      options: sample(
        [{ value: l.emoji, label: l.emoji, word: l.word }, ...others.map((w) => ({ value: w.emoji, label: w.emoji, word: w.text }))],
        3,
      ),
    };
  }, [game.round]);

  return (
    <GameShell
      emoji="🖼️"
      title="الحرف والصورة"
      hint="اختر الصورة التي تبدأ بالحرف"
      round={game.round}
      rounds={game.rounds}
      score={game.score}
      feedback={game.feedback}
    >
      <div className="kid-card p-6 text-center">
        <div className="arabic-letter text-7xl text-[#1E3A5F]">{letter.char}</div>
        <p className="mt-1 text-sm font-bold text-[#5B7794]">أي صورة تبدأ بحرف {letter.name}؟</p>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => game.answer(option.value === letter.emoji)}
              className="rounded-3xl border-2 border-[#DCEBF7] bg-[#F7FCFF] py-4 transition hover:-translate-y-1 hover:border-[#7FC8F8] active:scale-95"
            >
              <span className="block text-4xl">{option.label}</span>
              <span className="mt-1 block text-[11px] font-bold text-[#5B7794]">{option.word}</span>
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
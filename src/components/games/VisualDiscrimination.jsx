import { useMemo } from "react";
import { LETTERS } from "@/data/curriculum";
import { pickRandom, sample } from "@/lib/random";
import GameShell from "@/components/games/GameShell";
import { useGame } from "@/components/games/useGame";

export default function VisualDiscrimination({ onFinish }) {
  const game = useGame({ gameId: "visual", rounds: 6, onFinish });

  const { target, options } = useMemo(() => {
    const t = pickRandom(LETTERS.filter((l) => l.similar.length > 0));
    const similar = t.similar.map((ch) => LETTERS.find((l) => l.char === ch)).filter(Boolean);
    const extra = sample(LETTERS.filter((l) => l.id !== t.id && !similar.some((s) => s.id === l.id)), 1);
    return { target: t, options: sample([t, ...similar, ...extra], 4) };
  }, [game.round]);

  return (
    <GameShell
      emoji="👀"
      title="التمييز البصري"
      hint="ميّز الحرف بين الحروف المتشابهة"
      round={game.round}
      rounds={game.rounds}
      score={game.score}
      feedback={game.feedback}
    >
      <div className="kid-card p-6 text-center">
        <div className="arabic-letter text-8xl leading-tight text-[#1E3A5F]">{target.char}</div>
        <p className="mt-2 text-sm font-bold text-[#5B7794]">أي حرف يطابق هذا الحرف تماما؟</p>
        <div className="mt-5 grid grid-cols-4 gap-2.5">
          {options.map((letter) => (
            <button
              key={letter.id}
              type="button"
              onClick={() => game.answer(letter.id === target.id)}
              className="arabic-letter aspect-square rounded-2xl border-2 border-[#DCEBF7] bg-white text-3xl text-[#1E3A5F] transition hover:-translate-y-1 hover:border-[#7FC8F8] active:scale-95"
            >
              {letter.char}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
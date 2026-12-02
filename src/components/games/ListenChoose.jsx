import { useEffect, useMemo } from "react";
import { Volume2 } from "lucide-react";
import { LETTERS } from "@/data/curriculum";
import { pickRandom, sample } from "@/lib/random";
import GameShell from "@/components/games/GameShell";
import { useGame } from "@/components/games/useGame";
import { speak } from "@/lib/speech";
import { useApp } from "@/lib/AppStore";

export default function ListenChoose({ onFinish }) {
  const game = useGame({ gameId: "listen", rounds: 6, onFinish });
  const { settings } = useApp();

  const { target, options } = useMemo(() => {
    const t = pickRandom(LETTERS);
    return { target: t, options: sample([t, ...sample(LETTERS.filter((l) => l.id !== t.id), 3)], 4) };
  }, [game.round]);

  useEffect(() => {
    if (settings.sound) {
      const timer = setTimeout(() => speak(target.sound), 250);
      return () => clearTimeout(timer);
    }
  }, [game.round, target.sound, settings.sound]);

  return (
    <GameShell
      emoji="👂"
      title="استمع واختر"
      hint="اسمع الصوت ثم اختر الحرف"
      round={game.round}
      rounds={game.rounds}
      score={game.score}
      feedback={game.feedback}
    >
      <div className="kid-card p-6 text-center">
        <button
          type="button"
          onClick={() => speak(target.sound)}
          className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-[linear-gradient(135deg,#7FC8F8,#B9A7F0)] text-white shadow-lg transition hover:scale-105 active:scale-95"
        >
          <Volume2 className="h-11 w-11" />
        </button>
        <p className="mt-3 text-sm font-bold text-[#5B7794]">اضغط لسماع الحرف مرة أخرى</p>
        <div className="mt-5 grid grid-cols-4 gap-2.5">
          {options.map((letter) => (
            <button
              key={letter.id}
              type="button"
              onClick={() => game.answer(letter.id === target.id)}
              className="arabic-letter aspect-square rounded-2xl border-2 border-[#DCEBF7] bg-[#F7FCFF] text-3xl text-[#1E3A5F] transition hover:-translate-y-1 hover:border-[#7FC8F8] active:scale-95"
            >
              {letter.char}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
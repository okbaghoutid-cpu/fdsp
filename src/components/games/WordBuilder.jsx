import { useEffect, useMemo, useState } from "react";
import { WORDS } from "@/data/curriculum";
import { pickRandom, shuffle } from "@/lib/random";
import GameShell from "@/components/games/GameShell";
import { useGame } from "@/components/games/useGame";

export default function WordBuilder({ onFinish }) {
  const game = useGame({ gameId: "build", rounds: 5, onFinish });
  const word = useMemo(() => pickRandom(WORDS.filter((w) => w.size <= 4)), [game.round]);
  const pieces = useMemo(
    () => shuffle(word.parts.map((part, i) => ({ part, i }))),
    [word.id],
  );
  const [picked, setPicked] = useState([]);

  useEffect(() => {
    setPicked([]);
  }, [game.round]);

  const place = (item) => {
    if (picked.includes(item.i) || picked.length >= word.parts.length) return;
    const next = [...picked, item.i];
    setPicked(next);
    if (next.length === word.parts.length) {
      const built = next.map((i) => word.parts[i]).join("");
      setTimeout(() => game.answer(built === word.text), 300);
    }
  };

  return (
    <GameShell
      emoji="🧩"
      title="تركيب الكلمات"
      hint="رتب الحروف لتكوين الكلمة"
      round={game.round}
      rounds={game.rounds}
      score={game.score}
      feedback={game.feedback}
    >
      <div className="kid-card p-6">
        <p className="text-center text-5xl">{word.emoji}</p>
        <div className="mt-4 flex min-h-[76px] flex-wrap items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-[#BFDCF2] bg-[#F7FCFF] p-3">
          {picked.length === 0 && <span className="text-xs font-bold text-[#9AAFC4]">اضغط الحروف بالترتيب</span>}
          {picked.map((i) => (
            <span key={i} className="arabic-letter rounded-2xl bg-white px-3 py-2 text-3xl text-[#1E3A5F] shadow-sm">
              {word.parts[i]}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {pieces.map((item) => (
            <button
              key={item.i}
              type="button"
              disabled={picked.includes(item.i)}
              onClick={() => place(item)}
              className={`arabic-letter min-h-14 min-w-14 rounded-2xl border-2 px-4 text-3xl transition active:scale-95 ${
                picked.includes(item.i)
                  ? "border-[#E3EDF6] bg-[#F1F5F9] text-[#C3D5E5]"
                  : "border-[#DCEBF7] bg-white text-[#1E3A5F] hover:border-[#7FC8F8] hover:bg-[#F7FCFF]"
              }`}
            >
              {item.part}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
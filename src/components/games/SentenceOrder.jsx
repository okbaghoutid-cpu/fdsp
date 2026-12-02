import { useEffect, useMemo, useState } from "react";
import { SENTENCES } from "@/data/curriculum";
import { pickRandom, shuffle } from "@/lib/random";
import GameShell from "@/components/games/GameShell";
import { useGame } from "@/components/games/useGame";

export default function SentenceOrder({ onFinish }) {
  const game = useGame({ gameId: "order", rounds: 4, onFinish });
  const sentence = useMemo(() => pickRandom(SENTENCES), [game.round]);
  const words = useMemo(() => sentence.text.split(" "), [sentence.id]);
  const shuffled = useMemo(
    () => shuffle(words.map((w, i) => ({ w, i }))),
    [sentence.id],
  );
  const [picked, setPicked] = useState([]);

  useEffect(() => {
    setPicked([]);
  }, [game.round]);

  const place = (item) => {
    if (picked.includes(item.i) || picked.length >= words.length) return;
    const next = [...picked, item.i];
    setPicked(next);
    if (next.length === words.length) {
      const built = next.map((i) => words[i]).join(" ");
      setTimeout(() => game.answer(built === sentence.text), 300);
    }
  };

  return (
    <GameShell
      emoji="🔤"
      title="ترتيب الجمل"
      hint="رتب الكلمات لتكوين جملة صحيحة"
      round={game.round}
      rounds={game.rounds}
      score={game.score}
      feedback={game.feedback}
    >
      <div className="kid-card p-6">
        <p className="text-center text-5xl">{sentence.emoji}</p>
        <div className="mt-4 flex min-h-[76px] flex-wrap items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-[#BFDCF2] bg-[#F7FCFF] p-3">
          {picked.length === 0 && <span className="text-xs font-bold text-[#9AAFC4]">اضغط الكلمات بالترتيب</span>}
          {picked.map((i) => (
            <span key={i} className="rounded-xl bg-white px-3 py-1.5 text-base font-bold text-[#1E3A5F] shadow-sm">
              {words[i]}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {shuffled.map((item) => (
            <button
              key={item.i}
              type="button"
              disabled={picked.includes(item.i)}
              onClick={() => place(item)}
              className={`min-h-12 rounded-2xl border-2 px-4 text-base font-bold transition active:scale-95 ${
                picked.includes(item.i)
                  ? "border-[#E3EDF6] bg-[#F1F5F9] text-[#C3D5E5]"
                  : "border-[#DCEBF7] bg-white text-[#1E3A5F] hover:border-[#7FC8F8]"
              }`}
            >
              {item.w}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
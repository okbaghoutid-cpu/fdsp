import { useEffect, useMemo, useState } from "react";
import { WORDS } from "@/data/curriculum";
import { sample, shuffle } from "@/lib/random";
import GameShell from "@/components/games/GameShell";
import { useGameReward } from "@/components/games/useGame";

const ROUNDS = 4;

export default function Memory({ onFinish }) {
  const finish = useGameReward("memory", onFinish);
  const [attempt, setAttempt] = useState(0);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);

  const deck = useMemo(() => {
    const words = sample(WORDS, ROUNDS);
    return shuffle(words.flatMap((w, i) => [{ key: `${w.id}-a`, pair: i, emoji: w.emoji, text: w.text }, { key: `${w.id}-b`, pair: i, emoji: w.emoji, text: w.text }]));
  }, [attempt]);

  useEffect(() => {
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  }, [attempt]);

  useEffect(() => {
    if (flipped.length !== 2) return;
    const [a, b] = flipped;
    setMoves((m) => m + 1);
    if (deck[a].pair === deck[b].pair) {
      setMatched((prev) => [...prev, deck[a].pair]);
      setFlipped([]);
    } else {
      const timer = setTimeout(() => setFlipped([]), 850);
      return () => clearTimeout(timer);
    }
  }, [flipped, deck]);

  useEffect(() => {
    if (matched.length === ROUNDS && ROUNDS > 0) {
      const score = moves <= 7 ? ROUNDS : Math.max(1, ROUNDS - 1);
      const timer = setTimeout(() => finish(score, ROUNDS), 500);
      return () => clearTimeout(timer);
    }
  }, [matched.length, moves]);

  const flip = (index) => {
    if (flipped.length >= 2 || flipped.includes(index) || matched.includes(deck[index].pair)) return;
    setFlipped((prev) => [...prev, index]);
  };

  return (
    <GameShell
      emoji="🃏"
      title="الذاكرة"
      hint="اعثر على البطاقات المتشابهة"
      round={matched.length}
      rounds={ROUNDS}
      score={matched.length}
      feedback={null}
    >
      <div className="kid-card p-5">
        <p className="mb-4 text-center text-sm font-bold text-[#5B7794]">
          المحاولات: <span className="text-[#1E3A5F]">{moves}</span> — اقلب بطاقتين متشابهتين
        </p>
        <div className="grid grid-cols-4 gap-2.5">
          {deck.map((card, index) => {
            const isOpen = flipped.includes(index) || matched.includes(card.pair);
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => flip(index)}
                className={`grid aspect-square place-items-center rounded-2xl border-2 text-3xl transition-all duration-300 ${
                  isOpen
                    ? "border-[#8FE3C0] bg-[#F4FDF9]"
                    : "border-[#DCEBF7] bg-[linear-gradient(135deg,#EAF6FF,#F2EEFF)] text-transparent hover:border-[#7FC8F8]"
                }`}
                aria-label={isOpen ? card.text : "بطاقة مقلوبة"}
              >
                {isOpen ? card.emoji : "★"}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setAttempt((a) => a + 1)}
          className="mt-4 w-full rounded-full bg-[#F2F8FD] py-2 text-xs font-bold text-[#2B6E9B]"
        >
          خلط البطاقات من جديد
        </button>
      </div>
    </GameShell>
  );
}
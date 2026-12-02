import { useMemo } from "react";
import { LETTERS } from "@/data/curriculum";
import { pickRandom, sample } from "@/lib/random";
import GameShell from "@/components/games/GameShell";
import { useGame } from "@/components/games/useGame";

const COLORS = [
  "from-[#FFB3C1] to-[#FF8FA3]",
  "from-[#A8DADC] to-[#7FC8F8]",
  "from-[#FFE08A] to-[#F9C74F]",
  "from-[#C9BEF7] to-[#B9A7F0]",
  "from-[#A8E6CF] to-[#8FE3C0]",
];

export default function Balloons({ onFinish }) {
  const game = useGame({ gameId: "balloons", rounds: 6, onFinish });

  const { target, options } = useMemo(() => {
    const t = pickRandom(LETTERS);
    const distractors = sample(LETTERS.filter((l) => l.id !== t.id), 4);
    return { target: t, options: sample([t, ...distractors], 5) };
  }, [game.round]);

  return (
    <GameShell
      emoji="🎈"
      title="البالونات"
      hint={`افرقع بالون حرف ${target.name}`}
      round={game.round}
      rounds={game.rounds}
      score={game.score}
      feedback={game.feedback}
    >
      <div className="kid-card overflow-hidden p-5">
        <p className="mb-6 text-center text-sm font-bold text-[#5B7794]">
          اضغط على البالون الذي يحمل <span className="arabic-letter text-lg text-[#1E3A5F]">{target.char}</span>
        </p>
        <div className="grid grid-cols-3 items-end gap-3 sm:grid-cols-5">
          {options.map((letter, i) => (
            <button
              key={letter.id}
              type="button"
              onClick={() => game.answer(letter.id === target.id)}
              className="group flex flex-col items-center"
            >
              <span
                className={`grid h-24 w-20 place-items-center rounded-[50%_50%_48%_48%/55%_55%_45%_45%] bg-gradient-to-b ${COLORS[i % COLORS.length]} text-3xl text-white shadow-[inset_-6px_-8px_14px_rgba(0,0,0,0.12)] transition group-hover:-translate-y-1.5 group-active:scale-95`}
                style={{ animation: `float-soft ${4 + i * 0.4}s ease-in-out infinite` }}
              >
                <span className="arabic-letter drop-shadow">{letter.char}</span>
              </span>
              <span className="h-8 w-px bg-[#C3D5E5]" />
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
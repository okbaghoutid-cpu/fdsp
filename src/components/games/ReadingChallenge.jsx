import { useEffect, useMemo } from "react";
import { Volume2 } from "lucide-react";
import { WORDS } from "@/data/curriculum";
import { pickRandom } from "@/lib/random";
import GameShell from "@/components/games/GameShell";
import { useGame } from "@/components/games/useGame";
import VoiceRecorder from "@/components/VoiceRecorder";
import { speak } from "@/lib/speech";
import { useApp } from "@/lib/AppStore";

export default function ReadingChallenge({ onFinish }) {
  const game = useGame({ gameId: "reading", rounds: 5, onFinish });
  const { settings } = useApp();
  const word = useMemo(() => pickRandom(WORDS), [game.round]);

  useEffect(() => {
    if (settings.sound) {
      const timer = setTimeout(() => speak(word.text), 300);
      return () => clearTimeout(timer);
    }
  }, [game.round, word.text, settings.sound]);

  return (
    <GameShell
      emoji="📣"
      title="تحدي القراءة"
      hint="اقرأ الكلمة بصوتك"
      round={game.round}
      rounds={game.rounds}
      score={game.score}
      feedback={game.feedback}
    >
      <div className="kid-card p-6 text-center">
        <p className="text-5xl">{word.emoji}</p>
        <p className="arabic-letter mt-3 text-5xl text-[#1E3A5F]">{word.text}</p>
        <button
          type="button"
          onClick={() => speak(word.text)}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#EAF6FF] px-4 py-2 text-sm font-bold text-[#1E5B85]"
        >
          <Volume2 className="h-4 w-4" /> اسمع النطق النموذجي
        </button>

        <div className="mt-4 text-right">
          <VoiceRecorder />
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => game.answer(true)}
            className="kid-btn min-h-12 bg-[#8FE3C0] px-4 text-[#0F4A38] hover:bg-[#7BD9B0]"
          >
            قرأتها بشكل صحيح
          </button>
          <button
            type="button"
            onClick={() => speak(word.text)}
            className="kid-btn min-h-12 bg-[#FFF6DC] px-4 text-[#8A5A00] hover:bg-[#FFEFC2]"
          >
            أحتاج إلى الاستماع مرة أخرى
          </button>
        </div>
      </div>
    </GameShell>
  );
}
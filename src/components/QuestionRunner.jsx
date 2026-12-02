import { useEffect, useState } from "react";
import { ArrowLeft, Volume2 } from "lucide-react";
import Mascot from "@/components/Mascot";
import { speak } from "@/lib/speech";
import { useApp } from "@/lib/AppStore";

export default function QuestionRunner({ questions = [], onFinish, title, autoSpeak = true }) {
  const { settings } = useApp();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);

  const q = questions[index];
  const answered = chosen !== null;
  const isRight = answered && chosen === q?.answer;

  useEffect(() => {
    setChosen(null);
  }, [index]);

  useEffect(() => {
    if (autoSpeak && settings.sound && q?.speak) speak(q.speak);
  }, [index, q?.id]);

  if (!q) return null;

  const choose = (value) => {
    if (answered) return;
    setChosen(value);
    if (value === q.answer) {
      setCorrectCount((c) => c + 1);
      if (settings.sound) speak("أحسنت");
    }
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      onFinish?.(correctCount);
    } else {
      setIndex(index + 1);
    }
  };

  return (
    <div className="kid-card p-5 sm:p-7">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          {title && <p className="text-[11px] font-bold uppercase tracking-wide text-[#7A93AC]">{title}</p>}
          <p className="text-xs font-bold text-[#5B7794]">
            سؤال {index + 1} من {questions.length}
          </p>
        </div>
        <div className="flex gap-1">
          {questions.map((_, i) => (
            <span
              key={i}
              className={`h-2 w-6 rounded-full transition ${
                i < index ? "bg-[#8FE3C0]" : i === index ? "bg-[#7FC8F8]" : "bg-[#E3EDF6]"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="text-center">
        <h3 className="text-lg font-extrabold leading-relaxed text-[#1E3A5F] sm:text-xl">{q.prompt}</h3>
        {q.speak && (
          <button
            type="button"
            onClick={() => speak(q.speak)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#EAF6FF] px-3 py-1.5 text-xs font-bold text-[#1E5B85]"
          >
            <Volume2 className="h-4 w-4" /> أعد الاستماع
          </button>
        )}
        {q.display && (
          <div className="arabic-letter mt-3 text-6xl leading-tight text-[#1E3A5F] sm:text-7xl">
            {q.display}
          </div>
        )}
      </div>

      <div className={`mt-5 grid gap-3 ${q.big ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-1 sm:grid-cols-3"}`}>
        {q.options.map((option) => {
          const isAnswer = option.value === q.answer;
          const isChosen = option.value === chosen;
          let stateClass = "border-[#DCEBF7] bg-white hover:border-[#7FC8F8] hover:bg-[#F7FCFF]";
          if (answered && isAnswer) stateClass = "border-[#57B894] bg-[#E9FBF3] text-[#1E7A57]";
          else if (answered && isChosen) stateClass = "border-[#E85D75] bg-[#FDEDF0] text-[#B23A50]";
          else if (answered) stateClass = "border-[#E3EDF6] bg-white/60 text-[#93A9BF]";

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => choose(option.value)}
              className={`min-h-[68px] rounded-2xl border-2 px-3 py-3 font-bold transition-all duration-200 active:scale-[0.98] ${stateClass} ${
                q.big ? "arabic-letter text-3xl" : "text-lg"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className={`mt-5 flex items-center gap-3 rounded-2xl p-3 ${
            isRight ? "bg-[#E9FBF3]" : "bg-[#FFF6E5]"
          }`}
        >
          <Mascot className="h-12 w-12 shrink-0" mood={isRight ? "cheer" : "happy"} />
          <p className={`flex-1 text-sm font-bold ${isRight ? "text-[#1E7A57]" : "text-[#8A5A00]"}`}>
            {isRight ? "أَحْسَنْت! إِجَابَةٌ صَحِيحَة 🌟" : "لَا بَأْس، حَاوِلْ مَرَّةً أُخْرَى 💪"}
          </p>
          <button
            type="button"
            onClick={next}
            className="kid-btn gap-1.5 bg-[#1E3A5F] px-4 py-2.5 text-sm text-white hover:bg-[#2B4A6F]"
          >
            {index + 1 >= questions.length ? "إنهاء" : "التالي"}
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
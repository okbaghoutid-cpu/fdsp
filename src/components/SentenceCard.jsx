import { useState } from "react";
import { Volume2, CheckCircle2 } from "lucide-react";
import { speak } from "@/lib/speech";
import { useApp } from "@/lib/AppStore";

export default function SentenceCard({ sentence }) {
  const { currentChild, progress, completeLesson } = useApp();
  const [chosen, setChosen] = useState(null);
  const done = progress?.lessons?.[`sentence:${sentence.id}`]?.done;

  const choose = (index) => {
    if (chosen !== null) return;
    setChosen(index);
    if (index === sentence.answer && currentChild) {
      completeLesson(currentChild.id, `sentence:${sentence.id}`, 1);
    }
  };

  return (
    <div className="kid-card p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#F2EEFF] text-2xl">
          {sentence.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="arabic-letter text-xl leading-relaxed text-[#1E3A5F]">{sentence.text}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speak(sentence.text)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6FF] px-3 py-1.5 text-xs font-bold text-[#1E5B85]"
            >
              <Volume2 className="h-3.5 w-3.5" /> اسمع الجملة
            </button>
            {done && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E7A57]">
                <CheckCircle2 className="h-4 w-4" /> تم
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-[#F7FCFF] p-4">
        <p className="text-sm font-bold text-[#2B4A6F]">{sentence.question}</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {sentence.options.map((option, index) => {
            const isAnswer = index === sentence.answer;
            let cls = "border-[#DCEBF7] bg-white hover:border-[#7FC8F8]";
            if (chosen !== null && isAnswer) cls = "border-[#57B894] bg-[#E9FBF3] text-[#1E7A57]";
            else if (chosen === index && !isAnswer) cls = "border-[#E85D75] bg-[#FDEDF0] text-[#B23A50]";
            else if (chosen !== null) cls = "border-[#E3EDF6] bg-white/60 text-[#93A9BF]";
            return (
              <button
                key={option}
                type="button"
                onClick={() => choose(index)}
                className={`rounded-xl border-2 px-3 py-2 text-sm font-bold transition ${cls}`}
              >
                {option}
              </button>
            );
          })}
        </div>
        {chosen !== null && (
          <p className={`mt-2 text-xs font-bold ${chosen === sentence.answer ? "text-[#1E7A57]" : "text-[#8A5A00]"}`}>
            {chosen === sentence.answer ? "أحسنت! فهمت الجملة." : "اقرأ الجملة مرة أخرى ثم اختر من جديد."}
          </p>
        )}
      </div>
    </div>
  );
}
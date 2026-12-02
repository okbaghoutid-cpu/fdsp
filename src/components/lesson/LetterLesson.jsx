import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Volume2, CheckCircle2 } from "lucide-react";
import { FORM_LABELS } from "@/data/curriculum";
import { letterPractice, letterQuiz, nextLetterId } from "@/lib/lessonBuilder";
import { useApp } from "@/lib/AppStore";
import QuestionRunner from "@/components/QuestionRunner";
import SpeakButton from "@/components/SpeakButton";
import VoicePractice from "@/components/VoicePractice";
import Celebration from "@/components/Celebration";
import Mascot from "@/components/Mascot";
import { speak } from "@/lib/speech";

const STAGES = ["تعلّم", "تدرّب", "اقرأ", "اختبر"];

export default function LetterLesson({ letter }) {
  const { currentChild, recordLetter, completeLesson, recordSpeech } = useApp();
  const navigate = useNavigate();
  const [stage, setStage] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [readTarget, setReadTarget] = useState("word");

  const practice = useMemo(() => letterPractice(letter).slice(0, 3), [letter.id]);
  const quiz = useMemo(() => letterQuiz(letter), [letter.id]);
  const nextId = nextLetterId(letter.id);

  const finishQuiz = (score) => {
    setQuizScore(score);
    if (currentChild) {
      [0, 1, 2].forEach((i) => recordLetter(currentChild.id, letter.id, i < score, i < score ? 1 : 0));
      completeLesson(currentChild.id, `letter:${letter.id}`, Math.max(1, score));
    }
    setCelebrate(true);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-2">
        <Link to="/letters" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2B6E9B]">
          <ArrowRight className="h-4 w-4" /> كل الحروف
        </Link>
        <div className="flex items-center gap-1">
          {STAGES.map((label, i) => (
            <span
              key={label}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                i === stage
                  ? "bg-[#1E3A5F] text-white"
                  : i < stage
                    ? "bg-[#E9FBF3] text-[#1E7A57]"
                    : "bg-[#F1F5F9] text-[#94A9BE]"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {stage === 0 && (
        <div className="space-y-4">
          <div className="kid-card relative overflow-hidden p-6 text-center">
            <div className="absolute inset-x-0 top-0 h-32 bg-[linear-gradient(180deg,#EAF6FF,transparent)]" />
            <div className="relative">
              <p className="text-xs font-bold text-[#7A93AC]">حرف اليوم</p>
              <div className="arabic-letter mt-1 text-[7rem] leading-none text-[#1E3A5F] sm:text-[9rem]">{letter.char}</div>
              <h1 className="mt-1 text-2xl text-[#1E3A5F]">{letter.name}</h1>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <SpeakButton text={letter.name} label="اسم الحرف" />
                <button
                  type="button"
                  onClick={() => speak(letter.sound)}
                  className="kid-btn gap-2 rounded-full bg-[#FFF6DC] px-4 py-2 text-sm text-[#8A5A00] hover:bg-[#FFEFC2]"
                >
                  <Volume2 className="h-4 w-4" /> صوت الحرف
                </button>
              </div>
            </div>
          </div>

          <div className="kid-card p-5">
            <h2 className="text-sm font-extrabold text-[#1E3A5F]">أشكال الحرف في الكلمة</h2>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {FORM_LABELS.map((form) => (
                <button
                  key={form.key}
                  type="button"
                  onClick={() => speak(letter.forms[form.key])}
                  className="rounded-2xl border border-[#DCEBF7] bg-[#F7FCFF] py-3 text-center transition hover:border-[#7FC8F8]"
                >
                  <span className="arabic-letter block text-3xl text-[#1E3A5F]">{letter.forms[form.key]}</span>
                  <span className="mt-1 block text-[11px] font-bold text-[#7A93AC]">{form.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="kid-card flex items-center gap-4 p-5">
            <span className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-[#F2EEFF] text-4xl">
              {letter.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#7A93AC]">كلمة تبدأ بالحرف</p>
              <p className="arabic-letter text-3xl text-[#1E3A5F]">{letter.word}</p>
            </div>
            <SpeakButton text={letter.word} label="اسمع" />
          </div>

          <button
            type="button"
            onClick={() => setStage(1)}
            className="kid-btn min-h-14 w-full bg-[#1E3A5F] text-white hover:bg-[#2B4A6F]"
          >
            هيا نتدرب <ArrowLeft className="h-5 w-5" />
          </button>
        </div>
      )}

      {stage === 1 && (
        <div className="space-y-4">
          <QuestionRunner questions={practice} title="تدريب على الحرف" onFinish={() => setStage(2)} />
          <div className="flex items-center justify-center gap-2 text-xs text-[#7A93AC]">
            <Mascot className="h-8 w-8" /> لا تقلق من الخطأ، المحاولة هي التي تعلّم.
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="space-y-4">
          <div className="kid-card p-6 text-center">
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setReadTarget("letter")}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${
                  readTarget === "letter" ? "bg-[#1E3A5F] text-white" : "bg-[#F1F5F9] text-[#5B7794]"
                }`}
              >
                صوت الحرف
              </button>
              <button
                type="button"
                onClick={() => setReadTarget("word")}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${
                  readTarget === "word" ? "bg-[#1E3A5F] text-white" : "bg-[#F1F5F9] text-[#5B7794]"
                }`}
              >
                الكلمة
              </button>
            </div>
            <p className="text-xs font-bold text-[#7A93AC]">
              {readTarget === "word" ? "اقرأ الكلمة بصوتك" : "اقرأ صوت الحرف بصوتك"}
            </p>
            <p className="mt-2 text-5xl">{readTarget === "word" ? letter.emoji : "🔤"}</p>
            <p className="arabic-letter mt-2 text-5xl text-[#1E3A5F]">
              {readTarget === "word" ? letter.word : letter.sound}
            </p>
            <div className="mt-4 flex justify-center">
              <SpeakButton text={readTarget === "word" ? letter.word : letter.sound} label="النطق النموذجي" />
            </div>
          </div>

          <VoicePractice
            key={readTarget}
            target={readTarget === "word" ? letter.word : letter.sound}
            label={readTarget === "word" ? "سجّل قراءتك للكلمة" : "سجّل قراءتك للحرف"}
            onAssess={(good) => currentChild && recordSpeech(currentChild.id, good)}
          />

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setStage(3)}
              className="kid-btn min-h-12 bg-[#8FE3C0] px-4 text-[#0F4A38] hover:bg-[#7BD9B0]"
            >
              <CheckCircle2 className="h-5 w-5" /> قرأتها، لنختبر
            </button>
            <button
              type="button"
              onClick={() => speak(letter.word)}
              className="kid-btn min-h-12 bg-[#FFF6DC] px-4 text-[#8A5A00] hover:bg-[#FFEFC2]"
            >
              أستمع مرة أخرى
            </button>
          </div>
        </div>
      )}

      {stage === 3 && (
        <QuestionRunner questions={quiz} title="اختبار قصير" onFinish={finishQuiz} autoSpeak={false} />
      )}

      <Celebration
        open={celebrate}
        title={`أَحْسَنْت! تعلّمت حرف ${letter.name}`}
        subtitle={quizScore >= 2 ? "حصلت على نجوم جديدة وأصبح الحرف أقرب للإتقان." : "أعد الدرس لتجمع نجوما أكثر، كل محاولة تجعلك أفضل."}
        stars={Math.max(1, quizScore)}
        actionLabel={nextId ? "الحرف التالي" : "العودة للحروف"}
        onClose={() => {
          setCelebrate(false);
          if (nextId) navigate({ to: "/lesson/$letterId", params: { letterId: nextId } });
          else navigate({ to: "/letters" });
        }}
      />
    </div>
  );
}
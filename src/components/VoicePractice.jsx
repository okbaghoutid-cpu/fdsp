import { useEffect, useRef, useState } from "react";
import { Mic, Square, Trash2, Volume2, ArrowLeftRight, Check, RefreshCw } from "lucide-react";
import { speak, getSpeechPrefs } from "@/lib/speech";

export default function VoicePractice({ target, label = "اقرأ بصوتك", onAssess }) {
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [verdict, setVerdict] = useState(null);

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const audioRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      recorderRef.current?.stream?.getTracks?.().forEach((t) => t.stop());
    };
  }, []);

  const stopTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const start = async () => {
    setError("");
    setVerdict(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("تسجيل الصوت غير مدعوم في هذا المتصفح.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setSeconds(0);
      stopTimer();
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError("لم نتمكن من الوصول إلى الميكروفون. اسمح للتطبيق باستخدامه ثم أعد المحاولة.");
    }
  };

  const stop = () => {
    recorderRef.current?.stop();
    setRecording(false);
    stopTimer();
  };

  const clear = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setVerdict(null);
    setSeconds(0);
  };

  const playMine = () => {
    if (!audioRef.current) return;
    audioRef.current.volume = getSpeechPrefs().volume;
    audioRef.current.currentTime = 0;
    audioRef.current.play();
  };

  const compare = () => {
    const started = speak(target, { onEnd: () => setTimeout(playMine, 350) });
    if (!started) playMine();
  };

  const assess = (good) => {
    setVerdict(good ? "good" : "again");
    onAssess?.(good);
  };

  return (
    <div className="rounded-3xl border border-[#DCEBF7] bg-[#F7FCFF] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-[#2B4A6F]">{label}</p>
        <button
          type="button"
          onClick={() => speak(target)}
          className="kid-btn gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] text-[#1E5B85] ring-1 ring-[#DCEBF7]"
        >
          <Volume2 className="h-3.5 w-3.5" /> النطق الصحيح
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!recording ? (
          <button
            type="button"
            onClick={start}
            className="kid-btn gap-2 bg-[#E85D75] px-4 py-2.5 text-sm text-white hover:bg-[#D94B64]"
          >
            <Mic className="h-4 w-4" /> {audioUrl ? "تسجيل جديد" : "سجّل صوتك"}
          </button>
        ) : (
          <button type="button" onClick={stop} className="kid-btn gap-2 bg-[#1E3A5F] px-4 py-2.5 text-sm text-white">
            <Square className="h-4 w-4" /> إيقاف ({seconds} ث)
          </button>
        )}

        {audioUrl && !recording && (
          <>
            <button
              type="button"
              onClick={playMine}
              className="kid-btn gap-2 bg-[#FFF6DC] px-4 py-2.5 text-sm text-[#8A5A00] hover:bg-[#FFEFC2]"
            >
              <Volume2 className="h-4 w-4" /> اسمع صوتي
            </button>
            <button
              type="button"
              onClick={compare}
              className="kid-btn gap-2 bg-[#8FE3C0] px-4 py-2.5 text-sm text-[#0F4A38] hover:bg-[#7BD9B0]"
            >
              <ArrowLeftRight className="h-4 w-4" /> قارن بينهما
            </button>
            <button
              type="button"
              onClick={clear}
              className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#8A5A00] ring-1 ring-[#E7DCC2]"
              title="حذف التسجيل"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {recording && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-[#E85D75]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#E85D75]" /> جارٍ التسجيل... اضغط إيقاف عند الانتهاء
        </p>
      )}

      {audioUrl && !recording && (
        <div className="mt-3 rounded-2xl bg-white p-3">
          <p className="text-[11px] font-bold text-[#7A93AC]">
            اسمع النموذج أولا ثم صوتك: هل مخارج الحروف واضحة؟ أعد المحاولة حتى تقترب من النطق الصحيح.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => assess(true)}
              className={`kid-btn px-3 py-2 text-xs ${verdict === "good" ? "bg-[#57B894] text-white" : "bg-[#E9FBF3] text-[#1E7A57]"}`}
            >
              <Check className="h-3.5 w-3.5" /> قريب من الصحيح
            </button>
            <button
              type="button"
              onClick={() => assess(false)}
              className={`kid-btn px-3 py-2 text-xs ${verdict === "again" ? "bg-[#F7B733] text-[#4A3200]" : "bg-[#FFF6DC] text-[#8A5A00]"}`}
            >
              <RefreshCw className="h-3.5 w-3.5" /> أحتاج تحسينا
            </button>
          </div>
          {verdict && (
            <p className="mt-2 text-[11px] font-bold text-[#1E7A57]">
              {verdict === "good"
                ? "رائع! أعد المحاولة مرة أخرى لتثبيت النطق."
                : "لا بأس، استمع للنموذج ثم أعد التسجيل، كل محاولة تجعلك أفضل."}
            </p>
          )}
        </div>
      )}

      {error && <p className="mt-2 text-xs font-semibold text-[#B45309]">{error}</p>}
      <audio ref={audioRef} src={audioUrl || undefined} className="hidden" />
      <p className="mt-2 text-[11px] leading-relaxed text-[#7A93AC]">التسجيل يبقى على جهازك فقط ولا يُرسل إلى أي خدمة.</p>
    </div>
  );
}
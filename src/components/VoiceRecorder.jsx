import { useEffect, useRef, useState } from "react";
import { Mic, Square, Trash2 } from "lucide-react";

export default function VoiceRecorder() {
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [error, setError] = useState("");
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      recorderRef.current?.stream?.getTracks?.().forEach((t) => t.stop());
    };
  }, [audioUrl]);

  const start = async () => {
    setError("");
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
    } catch {
      setError("لم نتمكن من الوصول إلى الميكروفون. يمكنك الاستماع للنطق النموذجي بدلا منه.");
    }
  };

  const stop = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const clear = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
  };

  return (
    <div className="rounded-3xl border border-[#DCEBF7] bg-[#F7FCFF] p-4">
      <p className="mb-3 text-sm font-bold text-[#2B4A6F]">اقرأ بصوتك ثم استمع لنفسك</p>
      <div className="flex flex-wrap items-center gap-2">
        {!recording ? (
          <button
            type="button"
            onClick={start}
            className="kid-btn gap-2 bg-[#E85D75] px-4 py-2.5 text-sm text-white hover:bg-[#D94B64]"
          >
            <Mic className="h-4 w-4" /> {audioUrl ? "تسجيل جديد" : "ابدأ التسجيل"}
          </button>
        ) : (
          <button
            type="button"
            onClick={stop}
            className="kid-btn gap-2 bg-[#1E3A5F] px-4 py-2.5 text-sm text-white"
          >
            <Square className="h-4 w-4" /> إيقاف
          </button>
        )}
        {audioUrl && (
          <>
            <audio src={audioUrl} controls className="h-10 max-w-full" />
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
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#E85D75]" /> جارٍ التسجيل...
        </p>
      )}
      {error && <p className="mt-2 text-xs font-semibold text-[#B45309]">{error}</p>}
      <p className="mt-2 text-[11px] leading-relaxed text-[#7A93AC]">
        التسجيل يبقى على جهازك فقط ولا يُرسل إلى أي خدمة. قارن قراءتك بالنطق النموذجي ثم قيّم نفسك.
      </p>
    </div>
  );
}
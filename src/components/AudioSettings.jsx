import { useEffect, useState } from "react";
import { Volume2, VolumeX, Gauge, PlayCircle } from "lucide-react";
import { speak, voiceStatus } from "@/lib/speech";

const SPEEDS = [
  { key: "slow", label: "بطيء" },
  { key: "normal", label: "عادي" },
  { key: "fast", label: "سريع" },
];

export default function AudioSettings({ settings, updateSettings }) {
  const [status, setStatus] = useState({ supported: true, voices: 0, arabic: true });
  const volume = Number(settings.soundVolume ?? 100);
  const speed = settings.speechSpeed || "normal";

  useEffect(() => {
    const timer = setTimeout(() => setStatus(voiceStatus()), 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="kid-card space-y-3 p-4">
      <h2 className="text-sm font-extrabold text-[#1E3A5F]">الصوت والنطق</h2>

      <div className="flex items-center gap-3 rounded-2xl bg-[#F7FCFF] p-3.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-[#2B6E9B]">
          {settings.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#1E3A5F]">تشغيل الصوت</p>
          <p className="text-[11px] text-[#7A93AC]">أوقف الصوت في الفصل أو وقت النوم</p>
        </div>
        <button
          type="button"
          onClick={() => updateSettings({ sound: !settings.sound })}
          className={`relative h-7 w-12 shrink-0 rounded-full transition ${settings.sound ? "bg-[#57B894]" : "bg-[#D6E4F0]"}`}
          aria-pressed={settings.sound}
          aria-label="تشغيل الصوت"
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${settings.sound ? "right-1" : "right-6"}`}
          />
        </button>
      </div>

      <div className="rounded-2xl bg-[#F7FCFF] p-3.5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-[#1E3A5F]">مستوى الصوت</p>
          <span className="text-xs font-bold text-[#2B6E9B]">{volume}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={volume}
          onChange={(e) => updateSettings({ soundVolume: Number(e.target.value) })}
          className="mt-2 w-full accent-[#7FC8F8]"
          aria-label="مستوى الصوت"
        />
      </div>

      <div className="rounded-2xl bg-[#F7FCFF] p-3.5">
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-[#2B6E9B]" />
          <p className="text-sm font-bold text-[#1E3A5F]">سرعة النطق</p>
        </div>
        <div className="mt-2 flex gap-2">
          {SPEEDS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => updateSettings({ speechSpeed: item.key })}
              className={`kid-btn flex-1 px-3 py-2 text-xs ${
                speed === item.key ? "bg-[#1E3A5F] text-white" : "bg-white text-[#2B6E9B] ring-1 ring-[#DCEBF7]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => speak("مرحبا، أنا نجم، لنقرأ معا", { force: true })}
        className="kid-btn w-full gap-2 bg-[#FFF6DC] px-4 py-2.5 text-sm text-[#8A5A00]"
      >
        <PlayCircle className="h-4 w-4" /> جرّب الصوت الآن
      </button>

      {status.supported && status.voices === 0 && (
        <p className="rounded-2xl bg-[#FDEDF0] p-3 text-[11px] font-semibold text-[#B23A50]">
          لم يعثر المتصفح على أي صوت مثبت على هذا الجهاز. ثبّت صوتا عربيا من إعدادات الجهاز (أو استخدم متصفح
          Chrome) ليسمع طفلك النطق.
        </p>
      )}
      {status.supported && status.voices > 0 && !status.arabic && (
        <p className="rounded-2xl bg-[#FFF6DC] p-3 text-[11px] font-semibold text-[#8A5A00]">
          لا يوجد صوت عربي مثبت، وسيُقرأ النص بأقرب صوت متاح. أضف صوتا عربيا من إعدادات الجهاز لنطق أوضح.
        </p>
      )}
      {!status.supported && (
        <p className="rounded-2xl bg-[#FDEDF0] p-3 text-[11px] font-semibold text-[#B23A50]">
          هذا المتصفح لا يدعم النطق الصوتي. جرّب Chrome أو Safari حديثا.
        </p>
      )}
    </section>
  );
}
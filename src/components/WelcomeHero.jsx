import { Link, useNavigate } from "@tanstack/react-router";
import { WifiOff, Sparkles, ShieldCheck } from "lucide-react";
import Mascot from "@/components/Mascot";
import { useApp } from "@/lib/AppStore";

const STAGES = [
  { label: "الحروف", hint: "أ ب ت" },
  { label: "الحركات", hint: "َ ُ ِ" },
  { label: "المقاطع", hint: "با بو بي" },
  { label: "الكلمات", hint: "بابا" },
  { label: "القصص", hint: "حكاية" },
];

export default function WelcomeHero() {
  const navigate = useNavigate();
  const { currentChild } = useApp();

  const start = () => {
    if (currentChild) navigate({ to: "/learn" });
    else navigate({ to: "/children/new" });
  };

  return (
    <section className="relative isolate w-full overflow-hidden bg-[linear-gradient(180deg,#F5FBFF_0%,#EAF6FF_38%,#DFF0FE_66%,#CFE8FD_100%)]">
      {/* حلقات ضوئية ناعمة في الخلفية */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-[58%] h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2 opacity-70"
          style={{
            background:
              "repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,0) 0 15px, rgba(255,255,255,0.85) 16px 17px, rgba(255,255,255,0) 18px 19px)",
            maskImage: "radial-gradient(closest-side, #000 45%, rgba(0,0,0,0) 92%)",
            WebkitMaskImage: "radial-gradient(closest-side, #000 45%, rgba(0,0,0,0) 92%)",
            animation: "ripple-breathe 9s ease-in-out infinite",
          }}
        />
        <div className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[#FFE9A8]/50 blur-3xl" />
        <div className="absolute top-24 -left-20 h-64 w-64 rounded-full bg-[#C9BEF7]/40 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-7 px-5 pb-16 pt-10 text-center sm:pt-14">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-4 py-1.5 text-[13px] font-semibold text-[#2B4A6F] backdrop-blur">
          <Sparkles className="h-4 w-4 text-[#F7B733]" />
          تعليم مجاني للأطفال · يعمل دون إنترنت
        </span>

        <div className="animate-float-soft">
          <Mascot className="h-28 w-28 sm:h-36 sm:w-36 drop-shadow-[0_12px_24px_rgba(247,183,51,0.25)]" />
        </div>

        <div className="space-y-3">
          <h1 className="text-[2.4rem] leading-[1.15] text-[#1E3A5F] sm:text-6xl lg:text-7xl">
            حروف عبد المهيمن
          </h1>
          <p className="inline-block rounded-full bg-white/80 px-5 py-2 text-lg font-bold text-[#2B4A6F] shadow-[0_6px_18px_-12px_rgba(34,58,94,0.6)] sm:text-2xl">
            رحلتي الأولى نحو القراءة
          </p>
        </div>

        <p className="max-w-2xl text-base leading-relaxed text-[#3D5A7A] sm:text-lg">
          تعلّم الحروف العربية والحركات والمقاطع والكلمات والقصص خطوة بخطوة، مع صديقك نجم
          الذي يشجّعك في كل إجابة. كل شيء محفوظ على جهازك، بلا حساب ولا اشتراك.
        </p>

        <div className="flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={start}
            className="kid-btn min-h-14 w-full max-w-xs bg-[#1E3A5F] px-8 text-lg text-white shadow-[0_14px_30px_-16px_rgba(30,58,95,0.9)] hover:bg-[#2B4A6F] sm:w-auto"
          >
            ابدأ الرحلة
          </button>
          <Link
            to="/parent"
            className="kid-btn min-h-14 w-full max-w-xs border-2 border-[#1E3A5F]/25 bg-white/70 px-8 text-lg text-[#1E3A5F] backdrop-blur transition hover:border-[#1E3A5F]/60 hover:bg-white sm:w-auto"
          >
            لوحة الوالدين
          </Link>
        </div>

        <div className="mt-6 grid w-full max-w-3xl grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3">
          {STAGES.map((stage) => (
            <div
              key={stage.label}
              className="rounded-2xl border border-white/90 bg-white/70 px-2 py-3 backdrop-blur"
            >
              <p className="arabic-letter text-lg font-bold text-[#2B4A6F]">{stage.hint}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-[#5B7794] sm:text-xs">{stage.label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] font-medium text-[#4A6B8A]">
          <span className="inline-flex items-center gap-1.5">
            <WifiOff className="h-4 w-4" /> الدروس تعمل بلا إنترنت
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" /> بيانات أطفالك تبقى على جهازك
          </span>
        </div>
      </div>
    </section>
  );
}
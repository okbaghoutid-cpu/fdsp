import { Target, Star, BookOpen, Mic } from "lucide-react";
import { todayActivity, weekLessons } from "@/lib/progress";

export default function GoalsPanel({ progress, settings, updateSettings }) {
  const today = todayActivity(progress);
  const week = weekLessons(progress);
  const speech = progress?.speech || { attempts: 0, good: 0 };

  const goals = [
    {
      key: "dailyGoal",
      label: "دقائق التعلم اليومية",
      icon: Target,
      min: 5,
      max: 60,
      step: 5,
      unit: "دقيقة",
      current: today.minutes || 0,
      color: "bg-[#EAF6FF] text-[#1E5B85]",
      bar: "bg-[linear-gradient(90deg,#7FC8F8,#9AA8F0)]",
    },
    {
      key: "dailyStars",
      label: "نجوم اليوم",
      icon: Star,
      min: 5,
      max: 100,
      step: 5,
      unit: "نجمة",
      current: today.stars || 0,
      color: "bg-[#FFF6DC] text-[#8A5A00]",
      bar: "bg-[linear-gradient(90deg,#F7B733,#FFD166)]",
    },
    {
      key: "weeklyLessons",
      label: "دروس الأسبوع",
      icon: BookOpen,
      min: 1,
      max: 28,
      step: 1,
      unit: "درس",
      current: week,
      color: "bg-[#E9FBF3] text-[#1E7A57]",
      bar: "bg-[linear-gradient(90deg,#8FE3C0,#57B894)]",
    },
  ];

  return (
    <section className="no-print kid-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-[#1E3A5F]">أهداف التعلم</h2>
        <span className="text-[11px] font-bold text-[#7A93AC]">عدّل الهدف ويُحفظ فورا</span>
      </div>

      <div className="mt-3 space-y-2.5">
        {goals.map((goal) => {
          const value = Number(settings?.[goal.key]) || goal.min;
          const percent = Math.min(100, Math.round((goal.current / Math.max(1, value)) * 100));
          const Icon = goal.icon;
          return (
            <div key={goal.key} className="rounded-2xl bg-[#F7FCFF] p-3">
              <div className="flex items-center gap-3">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${goal.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="flex-1 text-sm font-bold text-[#1E3A5F]">{goal.label}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateSettings({ [goal.key]: Math.max(goal.min, value - goal.step) })}
                    className="grid h-8 w-8 place-items-center rounded-full bg-white text-lg font-bold text-[#2B6E9B] ring-1 ring-[#DCEBF7]"
                    aria-label="تقليل الهدف"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={goal.min}
                    max={goal.max}
                    value={value}
                    onChange={(e) => {
                      const next = Number(e.target.value) || goal.min;
                      updateSettings({ [goal.key]: Math.max(goal.min, Math.min(goal.max, next)) });
                    }}
                    className="w-16 rounded-xl border border-[#D5E7F5] px-1 py-1.5 text-center text-sm font-bold text-[#1E3A5F]"
                  />
                  <button
                    type="button"
                    onClick={() => updateSettings({ [goal.key]: Math.min(goal.max, value + goal.step) })}
                    className="grid h-8 w-8 place-items-center rounded-full bg-white text-lg font-bold text-[#2B6E9B] ring-1 ring-[#DCEBF7]"
                    aria-label="زيادة الهدف"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#EDF4FA]">
                  <div className={`h-full rounded-full ${goal.bar} transition-all duration-500`} style={{ width: `${Math.max(percent, 2)}%` }} />
                </div>
                <span className="w-24 shrink-0 text-left text-[11px] font-bold text-[#5B7794]">
                  {goal.current} / {value} {goal.unit}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-2xl bg-[#F2EEFF] p-3 text-[11px] font-bold text-[#5B3FA0]">
        <Mic className="h-4 w-4 shrink-0" />
        <span>
          تدريبات القراءة بصوت مرتفع: {speech.attempts || 0} محاولة · {speech.good || 0} تقييم «قريب من الصحيح»
        </span>
      </div>
    </section>
  );
}
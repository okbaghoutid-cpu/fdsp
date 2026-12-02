export default function GameShell({ emoji, title, hint, round, rounds, score, feedback, children }) {
  return (
    <div className="space-y-4">
      <div className="kid-card flex items-center gap-3 p-4">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#EAF6FF] text-xl">{emoji}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold text-[#1E3A5F]">{title}</p>
          <p className="text-[11px] text-[#7A93AC]">{hint}</p>
        </div>
        <span className="rounded-full bg-[#FFF6DC] px-3 py-1 text-xs font-bold text-[#8A5A00]">
          {score} / {rounds}
        </span>
      </div>

      <div className="flex gap-1">
        {Array.from({ length: rounds }).map((_, i) => (
          <span
            key={i}
            className={`h-2 flex-1 rounded-full ${i < round ? "bg-[#8FE3C0]" : i === round ? "bg-[#7FC8F8]" : "bg-[#E3EDF6]"}`}
          />
        ))}
      </div>

      {children}

      <div className="h-12">
        {feedback && (
          <div
            className={`animate-pop-in flex items-center justify-center rounded-2xl py-3 text-sm font-extrabold ${
              feedback === "right" ? "bg-[#E9FBF3] text-[#1E7A57]" : "bg-[#FFF6E5] text-[#8A5A00]"
            }`}
          >
            {feedback === "right" ? "أَحْسَنْت! 🌟" : "لَا بَأْس، جَرِّبْ مَرَّةً أُخْرَى 💪"}
          </div>
        )}
      </div>
    </div>
  );
}
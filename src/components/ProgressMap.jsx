import { Link } from "@tanstack/react-router";
import { LETTERS } from "@/data/curriculum";
import { letterStatus } from "@/lib/progress";

const STATUS_STYLE = {
  new: "bg-[#F1F5F9] text-[#94A9BE] border-[#E3EDF6]",
  learning: "bg-[#FFF6DC] text-[#8A5A00] border-[#F3D98A]",
  mastered: "bg-[#E9FBF3] text-[#1E7A57] border-[#8FE3C0]",
};

export default function ProgressMap({ progress, compact = false }) {
  return (
    <div className={`grid gap-2 ${compact ? "grid-cols-7 sm:grid-cols-10" : "grid-cols-5 sm:grid-cols-7 lg:grid-cols-10"}`}>
      {LETTERS.map((letter) => {
        const status = letterStatus(progress, letter.id);
        return (
          <Link
            key={letter.id}
            to="/lesson/$letterId"
            params={{ letterId: letter.id }}
            className={`group flex flex-col items-center justify-center rounded-2xl border-2 py-2 transition hover:-translate-y-0.5 hover:shadow-md ${STATUS_STYLE[status]}`}
            title={`${letter.name} — ${status === "mastered" ? "متقن" : status === "learning" ? "قيد التعلم" : "لم يُدرس"}`}
          >
            <span className={`arabic-letter leading-none ${compact ? "text-xl" : "text-3xl"}`}>{letter.char}</span>
            {!compact && <span className="mt-1 text-[10px] font-bold opacity-80">{letter.name}</span>}
          </Link>
        );
      })}
    </div>
  );
}
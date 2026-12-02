import { Link } from "@tanstack/react-router";
import { Star, CheckCircle2 } from "lucide-react";
import { letterStatus } from "@/lib/progress";

const RING = {
  new: "border-[#E3EDF6] bg-white",
  learning: "border-[#F3D98A] bg-[#FFFBF0]",
  mastered: "border-[#8FE3C0] bg-[#F4FDF9]",
};

const LABEL = {
  new: { text: "لم يُدرس", className: "bg-[#F1F5F9] text-[#7A93AC]" },
  learning: { text: "قيد التعلم", className: "bg-[#FFF6DC] text-[#8A5A00]" },
  mastered: { text: "متقن", className: "bg-[#E9FBF3] text-[#1E7A57]" },
};

export default function LetterCard({ letter, progress }) {
  const status = letterStatus(progress, letter.id);
  const entry = progress?.letters?.[letter.id];

  return (
    <Link
      to="/lesson/$letterId"
      params={{ letterId: letter.id }}
      className={`kid-card block p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_-24px_rgba(34,58,94,0.5)] border-2 ${RING[status]}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,#EAF6FF,#F2EEFF)]">
          <span className="arabic-letter text-3xl text-[#1E3A5F]">{letter.char}</span>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${LABEL[status].className}`}>
          {LABEL[status].text}
        </span>
      </div>
      <p className="mt-3 text-sm font-extrabold text-[#1E3A5F]">{letter.name}</p>
      <p className="mt-0.5 text-xs text-[#5B7794]">
        {letter.emoji} {letter.word}
      </p>
      <div className="mt-2 flex items-center gap-2 text-[11px] font-bold text-[#7A93AC]">
        <span className="inline-flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-[#F9C74F] text-[#F9C74F]" />
          {entry?.stars || 0}
        </span>
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#57B894]" />
          {entry?.correct || 0}
        </span>
      </div>
    </Link>
  );
}
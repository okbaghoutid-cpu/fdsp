import { Star, CheckCircle2 } from "lucide-react";
import { avatarEmoji } from "@/lib/avatars";
import { emptyProgress } from "@/lib/storage";

export default function ChildCard({ child, progress, onSelect }) {
  const p = progress || emptyProgress();
  const mastered = Object.values(p.letters || {}).filter((l) => l.mastered).length;
  const percent = Math.round((mastered / 28) * 100);

  return (
    <button
      type="button"
      onClick={() => onSelect(child.id)}
      className="kid-card group w-full p-5 text-right transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgba(34,58,94,0.55)]"
    >
      <div className="flex items-center gap-3">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,#EAF6FF,#F2EEFF)] text-3xl">
          {avatarEmoji(child.avatar)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-extrabold text-[#1E3A5F]">{child.name}</p>
          <p className="text-xs text-[#5B7794]">{child.age} سنوات</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF6DC] px-2.5 py-1 text-xs font-bold text-[#8A5A00]">
          <Star className="h-3.5 w-3.5 fill-[#F9C74F] text-[#F9C74F]" />
          {p.stars || 0}
        </span>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#5B7794]">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#57B894]" /> {mastered} من 28 حرفا
          </span>
          <span>{percent}%</span>
        </div>
        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF4FA]">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#8FE3C0,#7FC8F8)] transition-all duration-500"
            style={{ width: `${Math.max(percent, 3)}%` }}
          />
        </div>
      </div>

      <span className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#1E3A5F] px-4 py-2.5 text-sm font-bold text-white transition group-hover:bg-[#2B4A6F]">
        تابع الرحلة
      </span>
    </button>
  );
}
import { useEffect } from "react";
import confetti from "canvas-confetti";
import { Star } from "lucide-react";
import Mascot from "@/components/Mascot";

export default function Celebration({ open, title, subtitle, stars = 0, actionLabel = "متابعة", onClose }) {
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.65 },
        colors: ["#7FC8F8", "#F9C74F", "#8FE3C0", "#B9A7F0", "#FFFFFF"],
      });
    }, 120);
    return () => clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#0F2A44]/45 p-4 backdrop-blur-sm">
      <div className="animate-pop-in w-full max-w-sm rounded-[2rem] bg-white p-7 text-center shadow-2xl">
        <Mascot className="mx-auto h-24 w-24" mood="cheer" />
        <h3 className="mt-3 text-2xl text-[#1E3A5F]">{title}</h3>
        {subtitle && <p className="mt-1 text-sm text-[#5B7794]">{subtitle}</p>}
        {stars > 0 && (
          <div className="mt-4 flex items-center justify-center gap-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <Star
                key={i}
                className={`h-9 w-9 ${i < stars ? "fill-[#F9C74F] text-[#F9C74F]" : "text-[#E3EDF6]"}`}
              />
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={onClose}
          className="kid-btn mt-6 min-h-12 w-full bg-[#1E3A5F] text-white hover:bg-[#2B4A6F]"
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
}
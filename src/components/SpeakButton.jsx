import { Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";

export default function SpeakButton({ text, label = "اسمع النطق", className = "" }) {
  return (
    <button
      type="button"
      onClick={() => speak(text)}
      className={`kid-btn gap-2 rounded-full bg-[#EAF6FF] px-4 py-2 text-sm text-[#1E5B85] transition hover:bg-[#D9EEFF] ${className}`}
    >
      <Volume2 className="h-4 w-4" />
      {label}
    </button>
  );
}
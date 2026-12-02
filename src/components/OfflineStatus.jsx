import { useEffect, useState } from "react";
import { Wifi, WifiOff, CheckCircle2 } from "lucide-react";

export default function OfflineStatus({ compact = false }) {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const update = () => setOnline(window.navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
          online ? "bg-[#E9FBF3] text-[#1E7A57]" : "bg-[#FFF3E0] text-[#8A5A00]"
        }`}
      >
        {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
        {online ? "متصل" : "غير متصل"}
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
          online ? "bg-[#E9FBF3] text-[#1E7A57]" : "bg-[#FFF3E0] text-[#8A5A00]"
        }`}
      >
        {online ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
        {online ? "متصل بالإنترنت" : "غير متصل — التطبيق يعمل"}
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6FF] px-3 py-1.5 text-xs font-bold text-[#2B6E9B]">
        <CheckCircle2 className="h-4 w-4" /> المحتوى جاهز دون إنترنت
      </span>
    </div>
  );
}
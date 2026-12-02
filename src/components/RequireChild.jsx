import { Link } from "@tanstack/react-router";
import Mascot from "@/components/Mascot";
import { useApp } from "@/lib/AppStore";

export default function RequireChild({ children }) {
  const { currentChild, ready } = useApp();

  if (!ready) {
    return <div className="h-64 w-full animate-pulse rounded-[1.75rem] bg-white/70" />;
  }

  if (!currentChild) {
    return (
      <div className="kid-card mx-auto flex max-w-lg flex-col items-center gap-4 p-8 text-center">
        <Mascot className="h-24 w-24" />
        <h2 className="text-xl text-[#1E3A5F]">اختر ملف طفلك أولا</h2>
        <p className="text-sm text-[#5B7794]">
          لتحفظ النجوم والتقدم لكل طفل على حدة، ابدأ باختيار ملف أو إنشاء ملف جديد.
        </p>
        <Link to="/" className="kid-btn min-h-12 bg-[#1E3A5F] px-6 text-white hover:bg-[#2B4A6F]">
          الذهاب إلى ملفات الأطفال
        </Link>
      </div>
    );
  }

  return children;
}
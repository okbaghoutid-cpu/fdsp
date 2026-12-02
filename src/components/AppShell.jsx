import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Type, Gamepad2, BookOpen, BarChart3, Star, Settings, Trophy, Volume2, VolumeX } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import OfflineStatus from "@/components/OfflineStatus";
import { avatarEmoji } from "@/lib/avatars";
import { useApp } from "@/lib/AppStore";

const NAV = [
  { to: "/learn", label: "الرئيسية", icon: Home },
  { to: "/letters", label: "الحروف", icon: Type },
  { to: "/games", label: "الألعاب", icon: Gamepad2 },
  { to: "/stories", label: "القصص", icon: BookOpen },
  { to: "/progress", label: "تقدمي", icon: BarChart3 },
];

const TOP_LINKS = [
  { to: "/letters", label: "الحروف" },
  { to: "/harakat", label: "الحركات" },
  { to: "/syllables", label: "المقاطع" },
  { to: "/words", label: "الكلمات" },
  { to: "/sentences", label: "الجمل" },
  { to: "/games", label: "الألعاب" },
  { to: "/tests", label: "الاختبارات" },
];

export default function AppShell({ children }) {
  const { currentChild, progress, settings, updateSettings } = useApp();
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-[#F7FCFF]">
      <header className="sticky top-0 z-40 border-b border-[#E1EFFA] bg-white/85 backdrop-blur-md no-print">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Link to="/" className="flex items-center gap-2">
            <LogoMark className="h-9 w-9" />
            <span className="hidden text-sm font-extrabold text-[#1E3A5F] sm:block" style={{ fontFamily: "var(--font-heading)" }}>
              حروف عبد المهيمن
            </span>
          </Link>

          <nav className="hidden flex-1 items-center gap-1 lg:flex">
            {TOP_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-full px-3 py-1.5 text-[13px] font-bold transition ${
                  path.startsWith(link.to)
                    ? "bg-[#EAF6FF] text-[#1E5B85]"
                    : "text-[#5B7794] hover:bg-[#F2F8FD]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-1 items-center justify-end gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF6DC] px-2.5 py-1 text-xs font-bold text-[#8A5A00]">
              <Star className="h-3.5 w-3.5 fill-[#F9C74F] text-[#F9C74F]" />
              {progress?.stars || 0}
            </span>
            <span className="hidden sm:block">
              <OfflineStatus compact />
            </span>
            {currentChild && (
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F2EEFF] px-2.5 py-1 text-xs font-bold text-[#5B3FA0]"
                title="تبديل الطفل"
              >
                <span>{avatarEmoji(currentChild.avatar)}</span>
                <span className="max-w-[72px] truncate">{currentChild.name}</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => updateSettings({ sound: !settings.sound })}
              className={`grid h-9 w-9 place-items-center rounded-full ${
                settings.sound ? "bg-[#E9FBF3] text-[#1E7A57]" : "bg-[#FDEDF0] text-[#B23A50]"
              }`}
              title={settings.sound ? "إيقاف الصوت" : "تشغيل الصوت"}
              aria-pressed={settings.sound}
            >
              {settings.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <Link
              to="/rewards"
              className="grid h-9 w-9 place-items-center rounded-full bg-[#F2F8FD] text-[#2B6E9B]"
              title="المكافآت"
            >
              <Trophy className="h-4 w-4" />
            </Link>
            <Link
              to="/settings"
              className="grid h-9 w-9 place-items-center rounded-full bg-[#F2F8FD] text-[#2B6E9B]"
              title="الإعدادات"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-28 lg:pb-10">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E1EFFA] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden no-print">
        <div className="mx-auto flex max-w-lg items-stretch justify-between px-2 py-1.5">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = path.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-bold transition ${
                  active ? "bg-[#EAF6FF] text-[#1E5B85]" : "text-[#6B87A3]"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
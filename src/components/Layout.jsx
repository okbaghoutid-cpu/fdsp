import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Building2,
  BookOpenCheck,
  Table2,
  BarChart3,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { clearSession } from "@/lib/authGate";

const NAV = [
  { to: "/", label: "لوحة التحكم", icon: LayoutDashboard },
  { to: "/days", label: "الأيام والفترات", icon: CalendarDays },
  { to: "/professors", label: "الأساتذة", icon: Users },
  { to: "/spaces", label: "القاعات والمدرجات", icon: Building2 },
  { to: "/subjects", label: "المقاييس الممتحنة", icon: BookOpenCheck },
  { to: "/schedule", label: "جدول الحراسة", icon: Table2 },
  { to: "/reports", label: "التقارير والإحصائيات", icon: BarChart3 },
];

function NavItems({ path, onNavigate }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {NAV.map((item) => {
        const Icon = item.icon;
        const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
              active
                ? "bg-sidebar-accent text-sidebar-foreground shadow-sm"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-5 py-5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-sidebar-primary/15 text-sidebar-primary">
        <ShieldCheck className="h-6 w-6" />
      </span>
      <div className="leading-tight">
        <p className="text-base font-extrabold text-sidebar-foreground">Exam Guard</p>
        <p className="text-[11px] text-sidebar-foreground/60">تسيير حراسة الامتحانات</p>
      </div>
    </div>
  );
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  const logout = () => {
    clearSession();
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 right-0 z-40 hidden w-72 flex-col bg-sidebar lg:flex">
        <Brand />
        <NavItems path={path} />
        <div className="border-t border-sidebar-border px-5 py-4 text-[11px] leading-relaxed text-sidebar-foreground/55">
          <p className="font-bold text-sidebar-foreground/80">جامعة أم البواقي</p>
          <p>كلية الحقوق والعلوم السياسية</p>
          <p className="mt-2">© Ghouti Okba — جميع الحقوق محفوظة</p>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="إغلاق"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-foreground/40"
          />
          <aside className="absolute inset-y-0 right-0 flex w-72 flex-col bg-sidebar shadow-2xl">
            <div className="flex items-center justify-between pl-2">
              <Brand />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-2 grid h-9 w-9 place-items-center rounded-lg text-sidebar-foreground/70"
                aria-label="إغلاق القائمة"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavItems path={path} onNavigate={() => setOpen(false)} />
            <div className="border-t border-sidebar-border px-5 py-4 text-[11px] text-sidebar-foreground/55">
              © Ghouti Okba — جميع الحقوق محفوظة
            </div>
          </aside>
        </div>
      )}

      <div className="lg:pr-72">
        <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur no-print">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-border text-foreground lg:hidden"
              aria-label="القائمة"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-foreground sm:text-base">
                نظام تسيير وتوزيع حراسة الامتحانات
              </p>
              <p className="hidden text-[11px] text-muted-foreground sm:block">
                كلية الحقوق والعلوم السياسية — جامعة أم البواقي
              </p>
            </div>
            <span className="hidden items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground sm:inline-flex">
              الحساب: okba
            </span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground transition hover:bg-muted"
            >
              <LogOut className="h-4 w-4" />
              خروج
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
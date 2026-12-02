import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ShieldCheck, Lock, User, Loader2 } from "lucide-react";
import { verifyLogin } from "@/lib/server-fns";
import { grantSession, isLoggedIn } from "@/lib/authGate";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({ meta: [{ title: "الدخول | Exam Guard" }] }),
  component: LoginPage,
});

function LoginPage() {
  const verify = useServerFn(verifyLogin);
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isLoggedIn()) window.location.replace("/");
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await verify({ data: form });
      if (result?.ok) {
        grantSession();
        window.location.href = "/";
      } else {
        setError("اسم المستخدم أو كلمة المرور غير صحيحة");
      }
    } catch {
      setError("تعذر الاتصال بالخادم، أعد المحاولة");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-sidebar p-10 lg:flex">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-sidebar-primary/20 text-sidebar-primary">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <div>
            <p className="text-lg font-extrabold text-sidebar-foreground">Exam Guard</p>
            <p className="text-xs text-sidebar-foreground/60">نظام تسيير حراسة الامتحانات</p>
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl font-extrabold leading-snug text-sidebar-foreground">
            توزيع حراسة الامتحانات بطريقة آلية وذكية
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-sidebar-foreground/70">
            إدخال توقيت الامتحانات، قائمة الأساتذة المتاحين، القاعات والمدرجات، ثم توليد جدول حراسة
            متوازن بثلاثة حراس لكل فضاء مع احترام كل الشروط الإدارية والبيداغوجية.
          </p>
        </div>

        <div className="text-[11px] leading-relaxed text-sidebar-foreground/50">
          <p className="font-bold text-sidebar-foreground/75">جامعة أم البواقي — كلية الحقوق والعلوم السياسية</p>
          <p>© Ghouti Okba — جميع الحقوق محفوظة</p>
        </div>
      </div>

      <div className="flex items-center justify-center p-5">
        <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-border bg-card p-7 shadow-sm">
          <div className="mb-6 text-center lg:text-right">
            <span className="mb-3 inline-grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary lg:hidden">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <h2 className="text-xl font-extrabold text-foreground">تسجيل الدخول</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              الدخول مخصص لإدارة الكلية فقط. لا يسمح بإنشاء حساب جديد.
            </p>
          </div>

          <label className="mb-3 block">
            <span className="mb-1.5 block text-xs font-bold text-foreground">اسم المستخدم</span>
            <div className="flex items-center gap-2 rounded-lg border border-input bg-background px-3">
              <User className="h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={form.username}
                onChange={(event) => setForm({ ...form, username: event.target.value })}
                autoComplete="username"
                className="w-full bg-transparent py-2.5 text-sm text-foreground outline-none"
                placeholder="okba"
                required
              />
            </div>
          </label>

          <label className="mb-4 block">
            <span className="mb-1.5 block text-xs font-bold text-foreground">كلمة المرور</span>
            <div className="flex items-center gap-2 rounded-lg border border-input bg-background px-3">
              <Lock className="h-4 w-4 text-muted-foreground" />
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                autoComplete="current-password"
                className="w-full bg-transparent py-2.5 text-sm text-foreground outline-none"
                placeholder="••••••••"
                required
              />
            </div>
          </label>

          {error && (
            <p className="mb-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-bold text-destructive">{error}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-extrabold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            دخول
          </button>

          <p className="mt-5 text-center text-[10px] leading-relaxed text-muted-foreground">
            جامعة أم البواقي — كلية الحقوق والعلوم السياسية
            <br />© Ghouti Okba — جميع الحقوق محفوظة
          </p>
        </form>
      </div>
    </div>
  );
}
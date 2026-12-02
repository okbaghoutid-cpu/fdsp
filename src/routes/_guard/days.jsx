import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Plus, Trash2, Clock, Building2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import useExamData from "@/hooks/useExamData";
import FileImport from "@/components/FileImport";
import { formatDate } from "@/lib/exports";

export const Route = createFileRoute("/_guard/days")({
  ssr: false,
  head: () => ({ meta: [{ title: "الأيام والفترات | Exam Guard" }] }),
  component: DaysPage,
});

function normalizeTime(value) {
  const text = String(value || "").trim();
  const match = text.match(/(\d{1,2})\s*[:hH.]\s*(\d{2})/);
  if (match) return `${match[1].padStart(2, "0")}:${match[2]}`;
  const hour = text.match(/^(\d{1,2})$/);
  if (hour) return `${hour[1].padStart(2, "0")}:00`;
  return "";
}

function normalizeDate(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  const iso = text.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  const dmy = text.match(/(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})/);
  if (dmy) {
    const year = dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3];
    return `${year}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  if (/^\d{5}$/.test(text)) {
    const date = new Date(Date.UTC(1899, 11, 30) + Number(text) * 86400000);
    return date.toISOString().slice(0, 10);
  }
  return "";
}

function DaysPage() {
  const { sessions, days, periods, spaces, reload, loading } = useExamData([
    "sessions",
    "days",
    "periods",
    "spaces",
  ]);
  const [sessionId, setSessionId] = useState("");
  const [sessionForm, setSessionForm] = useState({ name: "", start_date: "", end_date: "" });
  const [dayForm, setDayForm] = useState({ date: "", label: "" });
  const [busy, setBusy] = useState(false);

  const activeSpaces = spaces.filter((space) => space.active !== false);
  const activeSession = sessions.find((item) => item.id === sessionId) || sessions[0];
  const sessionDays = useMemo(
    () => days.filter((day) => !activeSession || !day.session_id || day.session_id === activeSession.id),
    [days, activeSession],
  );

  useEffect(() => {
    if (!sessionId && sessions.length) setSessionId(sessions[0].id);
  }, [sessions, sessionId]);

  const createSession = async (event) => {
    event.preventDefault();
    if (!sessionForm.name.trim()) {
      toast.error("أدخل اسم الدورة");
      return;
    }
    const created = await base44.entities.ExamSession.create({ ...sessionForm, status: "active" });
    setSessionForm({ name: "", start_date: "", end_date: "" });
    await reload(["sessions"]);
    setSessionId(created.id);
    toast.success("تم إنشاء دورة الامتحانات");
  };

  const addDay = async (event) => {
    event.preventDefault();
    if (!dayForm.date) {
      toast.error("اختر تاريخ الامتحان");
      return;
    }
    await base44.entities.ExamDay.create({
      session_id: activeSession?.id || "",
      date: dayForm.date,
      label: dayForm.label,
      space_ids: activeSpaces.map((space) => space.id),
    });
    setDayForm({ date: "", label: "" });
    await reload(["days"]);
    toast.success("تمت إضافة يوم الامتحان");
  };

  const updateDay = async (id, patch) => {
    await base44.entities.ExamDay.update(id, patch);
    await reload(["days"]);
  };

  const toggleSpace = async (day, spaceId) => {
    const current = day.space_ids || [];
    const next = current.includes(spaceId) ? current.filter((id) => id !== spaceId) : [...current, spaceId];
    await updateDay(day.id, { space_ids: next });
  };

  const deleteDay = async (day) => {
    if (!window.confirm(`حذف يوم ${formatDate(day.date)} وكل فتراته وتوزيعه؟`)) return;
    await base44.entities.Assignment.deleteMany({ day_id: day.id });
    await base44.entities.Period.deleteMany({ day_id: day.id });
    await base44.entities.ExamSubject.deleteMany({ day_id: day.id });
    await base44.entities.ExamDay.delete(day.id);
    await reload(["days", "periods", "subjects"]);
    toast.success("تم حذف اليوم");
  };

  const addPeriod = async (day) => {
    const existing = periods.filter((period) => period.day_id === day.id);
    const order = existing.length + 1;
    const lastTime = existing.length ? existing[existing.length - 1].time : "07:00";
    const [hours, minutes] = (lastTime || "07:00").split(":").map(Number);
    const next = `${String(Math.min(23, (hours || 7) + 2)).padStart(2, "0")}:${String(minutes || 0).padStart(2, "0")}`;
    await base44.entities.Period.create({ day_id: day.id, order, time: next, label: `الفترة ${order}` });
    await reload(["periods"]);
  };

  const updatePeriod = async (id, patch) => {
    await base44.entities.Period.update(id, patch);
    await reload(["periods"]);
  };

  const deletePeriod = async (period) => {
    await base44.entities.Period.delete(period.id);
    await base44.entities.Assignment.deleteMany({ period_id: period.id });
    await reload(["periods"]);
  };

  const importSchedule = async (rows) => {
    setBusy(true);
    try {
      const orders = {};
      periods.forEach((period) => {
        orders[period.day_id] = Math.max(orders[period.day_id] || 0, period.order || 0);
      });
      let createdDays = 0;
      for (const row of rows) {
        const date = row.map(normalizeDate).find(Boolean);
        if (!date) continue;
        const times = [...new Set(row.map(normalizeTime).filter(Boolean))];
        let day = days.find((item) => item.date === date && (!activeSession || item.session_id === activeSession.id));
        if (!day) {
          day = await base44.entities.ExamDay.create({
            session_id: activeSession?.id || "",
            date,
            label: "",
            space_ids: activeSpaces.map((space) => space.id),
          });
          createdDays += 1;
        }
        let order = orders[day.id] || 0;
        for (const time of times) {
          const exists = periods.some((period) => period.day_id === day.id && period.time === time);
          if (exists) continue;
          order += 1;
          await base44.entities.Period.create({ day_id: day.id, order, time, label: `الفترة ${order}` });
        }
        orders[day.id] = order;
      }
      await reload(["days", "periods"]);
      toast.success(`تم استيراد ${createdDays} يوم امتحان مع فتراته`);
    } catch (error) {
      toast.error(error.message || "تعذر استيراد الجدول");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-muted" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-foreground">أيام الامتحانات والفترات الزمنية</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            حدد دورة الامتحانات، أيامها، توقيت كل فترة، والفضاءات المستعملة في كل يوم.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FileImport
            label="استيراد الجدول (Excel / Word)"
            hint="كل سطر: التاريخ ثم التوقيتات."
            onRows={importSchedule}
          />
          {busy && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        </div>
      </div>

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="text-sm font-extrabold text-foreground">دورة الامتحانات</h2>
        {sessions.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select
              value={activeSession?.id || ""}
              onChange={(event) => setSessionId(event.target.value)}
              className="rounded-lg border border-input bg-background px-3 py-2 text-xs font-bold text-foreground"
            >
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.name}
                </option>
              ))}
            </select>
            <span className="text-[11px] text-muted-foreground">
              {activeSession?.start_date || "—"} ← {activeSession?.end_date || "—"}
            </span>
          </div>
        )}
        <form onSubmit={createSession} className="mt-3 grid gap-2 sm:grid-cols-4">
          <input
            value={sessionForm.name}
            onChange={(event) => setSessionForm({ ...sessionForm, name: event.target.value })}
            placeholder="اسم الدورة (مثال: دورة ماي 2026)"
            className="rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring sm:col-span-2"
          />
          <input
            type="date"
            value={sessionForm.start_date}
            onChange={(event) => setSessionForm({ ...sessionForm, start_date: event.target.value })}
            className="rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
          />
          <input
            type="date"
            value={sessionForm.end_date}
            onChange={(event) => setSessionForm({ ...sessionForm, end_date: event.target.value })}
            className="rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground sm:col-span-4 sm:w-fit"
          >
            <Plus className="h-4 w-4" /> إنشاء دورة جديدة
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="flex items-center gap-2 text-sm font-extrabold text-foreground">
          <CalendarDays className="h-4 w-4 text-primary" /> إضافة يوم امتحان
        </h2>
        <form onSubmit={addDay} className="mt-3 grid gap-2 sm:grid-cols-4">
          <input
            type="date"
            value={dayForm.date}
            onChange={(event) => setDayForm({ ...dayForm, date: event.target.value })}
            className="rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
          />
          <input
            value={dayForm.label}
            onChange={(event) => setDayForm({ ...dayForm, label: event.target.value })}
            placeholder="وصف اليوم (اختياري)"
            className="rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> إضافة اليوم
          </button>
        </form>
      </section>

      {sessionDays.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          لا توجد أيام امتحانات في هذه الدورة بعد.
        </div>
      ) : (
        <div className="space-y-4">
          {sessionDays.map((day) => {
            const dayPeriods = periods
              .filter((period) => period.day_id === day.id)
              .sort((a, b) => (a.order || 0) - (b.order || 0));
            const selectedSpaces = day.space_ids || [];
            return (
              <section key={day.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="date"
                      defaultValue={day.date}
                      onBlur={(event) => event.target.value !== day.date && updateDay(day.id, { date: event.target.value })}
                      className="rounded-lg border border-input bg-background px-2 py-1.5 text-xs font-bold text-foreground"
                    />
                    <input
                      defaultValue={day.label}
                      placeholder="وصف اليوم"
                      onBlur={(event) => event.target.value !== (day.label || "") && updateDay(day.id, { label: event.target.value })}
                      className="w-44 rounded-lg border border-input bg-background px-2 py-1.5 text-xs text-foreground"
                    />
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold text-secondary-foreground">
                      {formatDate(day.date)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteDay(day)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/40 px-3 py-1.5 text-[11px] font-bold text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> حذف اليوم
                  </button>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
                        <Clock className="h-3.5 w-3.5 text-primary" /> الفترات الزمنية
                      </h3>
                      <button
                        type="button"
                        onClick={() => addPeriod(day)}
                        className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-[10px] font-bold text-secondary-foreground"
                      >
                        <Plus className="h-3 w-3" /> فترة
                      </button>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {dayPeriods.length === 0 && (
                        <p className="rounded-lg bg-muted px-3 py-2 text-[11px] text-muted-foreground">
                          لا توجد فترات. أضف الفترة الأولى.
                        </p>
                      )}
                      {dayPeriods.map((period, index) => (
                        <div key={period.id} className="flex items-center gap-2 rounded-lg border border-border px-2 py-1.5">
                          <span className="grid h-6 w-6 place-items-center rounded-md bg-primary/10 text-[10px] font-extrabold text-primary">
                            {index + 1}
                          </span>
                          <input
                            type="time"
                            defaultValue={period.time}
                            onBlur={(event) =>
                              event.target.value !== period.time && updatePeriod(period.id, { time: event.target.value })
                            }
                            className="rounded-md border border-input bg-background px-2 py-1 text-xs font-bold text-foreground"
                          />
                          <input
                            defaultValue={period.label}
                            placeholder={`الفترة ${index + 1}`}
                            onBlur={(event) =>
                              event.target.value !== (period.label || "") && updatePeriod(period.id, { label: event.target.value })
                            }
                            className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-1 text-[11px] text-foreground"
                          />
                          <button
                            type="button"
                            onClick={() => deletePeriod(period)}
                            className="grid h-7 w-7 place-items-center rounded-md text-destructive hover:bg-destructive/10"
                            aria-label="حذف الفترة"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
                      <Building2 className="h-3.5 w-3.5 text-primary" /> الفضاءات المستعملة ({selectedSpaces.length})
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {spaces.length === 0 && (
                        <p className="text-[11px] text-muted-foreground">أضف القاعات والمدرجات أولا.</p>
                      )}
                      {spaces.map((space) => {
                        const active = selectedSpaces.includes(space.id);
                        return (
                          <button
                            key={space.id}
                            type="button"
                            onClick={() => toggleSpace(day, space.id)}
                            className={`rounded-md border px-2 py-1 text-[11px] font-bold transition ${
                              active
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-background text-muted-foreground"
                            }`}
                          >
                            {space.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
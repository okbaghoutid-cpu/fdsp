import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Users,
  UserCheck,
  DoorOpen,
  Building2,
  Clock,
  ShieldCheck,
  UserX,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";
import useExamData from "@/hooks/useExamData";
import StatCard from "@/components/StatCard";
import { sortPeriods, GUARDS_PER_SPACE } from "@/lib/scheduler";
import { fetchAssignments } from "@/lib/queries";
import { formatDate } from "@/lib/exports";

export const Route = createFileRoute("/_guard/")({
  ssr: false,
  head: () => ({ meta: [{ title: "لوحة التحكم | Exam Guard" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { professors, spaces, days, periods, loading } = useExamData([
    "professors",
    "spaces",
    "days",
    "periods",
  ]);
  const [dayId, setDayId] = useState("");
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    if (!dayId && days.length) setDayId(days[0].id);
  }, [days, dayId]);

  useEffect(() => {
    if (!dayId) {
      setAssignments([]);
      return undefined;
    }
    let alive = true;
    fetchAssignments(dayId).then((list) => {
      if (alive) setAssignments(list);
    });
    return () => {
      alive = false;
    };
  }, [dayId]);

  const day = days.find((item) => item.id === dayId);
  const dayPeriods = useMemo(() => sortPeriods(periods.filter((p) => p.day_id === dayId)), [periods, dayId]);
  const daySpaces = useMemo(
    () => spaces.filter((space) => (day?.space_ids || []).includes(space.id)),
    [spaces, day],
  );

  const required = daySpaces.length * dayPeriods.length * GUARDS_PER_SPACE;
  const assigned = assignments.length;
  const uncovered = Math.max(0, required - assigned);
  const assignedProfessors = new Set(assignments.map((item) => item.professor_id)).size;
  const availableProfessors = professors.filter((p) => p.available !== false).length;

  const perSpace = daySpaces.map((space) => ({
    ...space,
    assigned: assignments.filter((item) => item.space_id === space.id).length,
    required: dayPeriods.length * GUARDS_PER_SPACE,
  }));

  if (loading) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-foreground">لوحة التحكم الرئيسية</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            نظرة شاملة على الأساتذة والفضاءات وحالة تغطية الحراسة.
          </p>
        </div>
        {days.length > 0 && (
          <label className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
            يوم الامتحان:
            <select
              value={dayId}
              onChange={(event) => setDayId(event.target.value)}
              className="rounded-lg border border-input bg-card px-3 py-2 text-xs font-bold text-foreground outline-none"
            >
              {days.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label ? `${item.label} — ` : ""}
                  {formatDate(item.date)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon={Users} label="الأساتذة المسجلون" value={professors.length} />
        <StatCard icon={UserCheck} label="المتاحون للحراسة" value={availableProfessors} tone="success" />
        <StatCard icon={DoorOpen} label="قاعات الامتحان" value={spaces.filter((s) => s.type === "room").length} />
        <StatCard icon={Building2} label="المدرجات" value={spaces.filter((s) => s.type === "amphi").length} />
        <StatCard icon={Clock} label="الفترات الزمنية" value={periods.length} />
        <StatCard icon={ShieldCheck} label="الحراس المطلوبون (اليوم)" value={required} tone="neutral" />
        <StatCard icon={UserCheck} label="أساتذة تم توزيعهم" value={assignedProfessors} tone="success" />
        <StatCard
          icon={uncovered ? AlertTriangle : ShieldCheck}
          label="مناصب لم تُغطَّ"
          value={uncovered}
          tone={uncovered ? "danger" : "success"}
        />
      </div>

      {!days.length ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
          <p className="text-sm font-bold text-foreground">لم تضف أي يوم امتحان بعد</p>
          <p className="mt-1 text-xs text-muted-foreground">
            ابدأ بإضافة دورة الامتحانات وأيامها وفتراتها، ثم الأساتذة والقاعات.
          </p>
          <Link
            to="/days"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
          >
            إدارة الأيام والفترات <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <section className="rounded-xl border border-border bg-card p-4 lg:col-span-2">
            <h2 className="text-sm font-extrabold text-foreground">تغطية الحراسة حسب الفضاء — اليوم المحدد</h2>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {day ? formatDate(day.date) : "—"} · {dayPeriods.length} فترة · {daySpaces.length} فضاء
            </p>
            {perSpace.length === 0 ? (
              <p className="mt-4 rounded-lg bg-muted px-3 py-4 text-center text-xs text-muted-foreground">
                لم تحدد فضاءات هذا اليوم بعد.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {perSpace.map((space) => {
                  const percent = space.required ? Math.round((space.assigned / space.required) * 100) : 0;
                  return (
                    <div key={space.id}>
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-foreground">{space.name}</span>
                        <span className={percent >= 100 ? "text-emerald-700" : "text-muted-foreground"}>
                          {space.assigned} / {space.required}
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${percent >= 100 ? "bg-emerald-600" : percent > 0 ? "bg-amber-500" : "bg-destructive/60"}`}
                          style={{ width: `${Math.min(100, percent)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/schedule"
                search={{ day: dayId }}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
              >
                فتح جدول الحراسة <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                to="/reports"
                search={{ day: dayId }}
                className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-bold text-foreground"
              >
                التقارير والإحصائيات
              </Link>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-sm font-extrabold text-foreground">أيام الامتحانات</h2>
            <div className="mt-2 max-h-80 space-y-1.5 overflow-auto">
              {days.map((item) => {
                const itemSpaces = (item.space_ids || []).length;
                const itemPeriods = periods.filter((p) => p.day_id === item.id).length;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDayId(item.id)}
                    className={`w-full rounded-lg border px-3 py-2 text-right text-[11px] transition ${
                      item.id === dayId
                        ? "border-primary bg-primary/5"
                        : "border-border bg-background hover:bg-muted"
                    }`}
                  >
                    <span className="block font-bold text-foreground">
                      {item.label || formatDate(item.date)}
                    </span>
                    <span className="block text-[10px] text-muted-foreground">
                      {formatDate(item.date)} · {itemSpaces} فضاء · {itemPeriods} فترة
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {uncovered > 0 && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/5 p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p className="text-xs font-semibold leading-relaxed text-destructive">
            يوجد {uncovered} منصبا غير مغطى في اليوم المحدد. راجع عدد الأساتذة المتاحين أو قلل عدد الفضاءات،
            ثم أعد إنشاء التوزيع الآلي.
          </p>
        </div>
      )}
    </div>
  );
}
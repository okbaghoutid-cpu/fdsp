import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, FileSpreadsheet, Users, UserX, UserCheck, AlertTriangle } from "lucide-react";
import useExamData from "@/hooks/useExamData";
import { fetchAllAssignments, fetchAssignments } from "@/lib/queries";
import { sortPeriods, GUARDS_PER_SPACE } from "@/lib/scheduler";
import { exportExcel, formatDate } from "@/lib/exports";
import StatCard from "@/components/StatCard";

export const Route = createFileRoute("/_guard/reports")({
  ssr: false,
  validateSearch: (search) => ({ day: search.day }),
  head: () => ({ meta: [{ title: "التقارير | Exam Guard" }] }),
  component: ReportsPage,
});

function ReportsPage() {
  const search = Route.useSearch();
  const { professors, spaces, days, periods, loading } = useExamData([
    "professors",
    "spaces",
    "days",
    "periods",
  ]);
  const [scope, setScope] = useState("day");
  const [dayId, setDayId] = useState(search?.day || "");
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    if (!dayId && days.length) setDayId(days[0].id);
  }, [days, dayId]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (scope === "day") {
        if (!dayId) {
          setAssignments([]);
          return;
        }
        const list = await fetchAssignments(dayId);
        if (alive) setAssignments(list);
      } else {
        const list = await fetchAllAssignments();
        if (alive) setAssignments(list);
      }
    };
    load();
    return () => {
      alive = false;
    };
  }, [scope, dayId]);

  const counts = useMemo(() => {
    const map = {};
    professors.forEach((professor) => {
      map[professor.id] = 0;
    });
    assignments.forEach((item) => {
      map[item.professor_id] = (map[item.professor_id] || 0) + 1;
    });
    return map;
  }, [assignments, professors]);

  const rows = professors
    .map((professor) => ({ professor, count: counts[professor.id] || 0 }))
    .sort((a, b) => b.count - a.count || a.professor.full_name.localeCompare(b.professor.full_name));

  const unassigned = rows.filter((row) => row.count === 0);
  const once = rows.filter((row) => row.count === 1);
  const twice = rows.filter((row) => row.count >= 2);

  const day = days.find((item) => item.id === dayId);
  const daySpaces = spaces.filter((space) => (day?.space_ids || []).includes(space.id));
  const dayPeriods = sortPeriods(periods.filter((period) => period.day_id === dayId));

  const required =
    scope === "day"
      ? daySpaces.length * dayPeriods.length * GUARDS_PER_SPACE
      : days.reduce((total, item) => {
          const itemSpaces = (item.space_ids || []).length;
          const itemPeriods = periods.filter((period) => period.day_id === item.id).length;
          return total + itemSpaces * itemPeriods * GUARDS_PER_SPACE;
        }, 0);
  const missing = Math.max(0, required - assignments.length);

  const perSpace = useMemo(() => {
    const map = {};
    assignments.forEach((item) => {
      map[item.space_id] = (map[item.space_id] || 0) + 1;
    });
    const list = scope === "day" ? daySpaces : spaces;
    return list
      .map((space) => ({ space, count: map[space.id] || 0 }))
      .sort((a, b) => b.count - a.count);
  }, [assignments, scope, daySpaces, spaces]);

  const exportReport = () => {
    const headers = ["الأستاذ", "الرتبة", "القسم", "عدد الحراسات"];
    const data = rows.map((row) => [
      row.professor.full_name,
      row.professor.rank || "—",
      row.professor.department || "—",
      row.count,
    ]);
    exportExcel(
      `تقرير-الحراسة-${scope === "day" ? day?.date || "يوم" : "كل-الأيام"}.xls`,
      `تقرير توزيع الحراسة — ${scope === "day" && day ? formatDate(day.date) : "كل أيام الامتحانات"}`,
      headers,
      data,
    );
  };

  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-muted" />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-foreground">التقارير والإحصائيات</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            عدد الحراسات لكل أستاذ، غير المكلفين، وتغطية الفضاءات.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scope}
            onChange={(event) => setScope(event.target.value)}
            className="rounded-lg border border-input bg-card px-3 py-2 text-xs font-bold text-foreground"
          >
            <option value="day">يوم محدد</option>
            <option value="all">كل الأيام</option>
          </select>
          {scope === "day" && (
            <select
              value={dayId}
              onChange={(event) => setDayId(event.target.value)}
              className="rounded-lg border border-input bg-card px-3 py-2 text-xs font-bold text-foreground"
            >
              {days.map((item) => (
                <option key={item.id} value={item.id}>
                  {formatDate(item.date)}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={exportReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground"
          >
            <FileSpreadsheet className="h-4 w-4" /> تصدير Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon={BarChart3} label="الحراسات المسندة" value={assignments.length} />
        <StatCard icon={UserCheck} label="أساتذة مكلفون" value={rows.filter((row) => row.count > 0).length} tone="success" />
        <StatCard icon={UserX} label="لم يُكلفوا" value={unassigned.length} tone="warning" />
        <StatCard
          icon={AlertTriangle}
          label="مناصب غير مغطاة"
          value={missing}
          tone={missing ? "danger" : "success"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-border bg-card p-4">
          <h2 className="text-sm font-extrabold text-foreground">لم يُكلفوا بالحراسة ({unassigned.length})</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {unassigned.length === 0 && <p className="text-[11px] text-muted-foreground">لا يوجد.</p>}
            {unassigned.map((row) => (
              <span key={row.professor.id} className="rounded-md bg-amber-500/10 px-2 py-1 text-[10px] font-bold text-amber-800">
                {row.professor.full_name}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-4">
          <h2 className="text-sm font-extrabold text-foreground">مكلفون مرة واحدة ({once.length})</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {once.length === 0 && <p className="text-[11px] text-muted-foreground">لا يوجد.</p>}
            {once.map((row) => (
              <span key={row.professor.id} className="rounded-md bg-primary/10 px-2 py-1 text-[10px] font-bold text-primary">
                {row.professor.full_name}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-4">
          <h2 className="text-sm font-extrabold text-foreground">مكلفون مرتين ({twice.length})</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {twice.length === 0 && <p className="text-[11px] text-muted-foreground">لا يوجد.</p>}
            {twice.map((row) => (
              <span key={row.professor.id} className="rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-800">
                {row.professor.full_name}
              </span>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <h2 className="border-b border-border px-4 py-3 text-sm font-extrabold text-foreground">
            عدد الحراسات لكل أستاذ
          </h2>
          <div className="max-h-96 overflow-auto">
            <table className="w-full border-collapse text-xs">
              <thead className="sticky top-0 bg-secondary text-secondary-foreground">
                <tr>
                  <th className="px-3 py-2 text-right font-bold">الأستاذ</th>
                  <th className="px-3 py-2 text-right font-bold">القسم</th>
                  <th className="px-3 py-2 text-center font-bold">الحراسات</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.professor.id} className="border-t border-border">
                    <td className="px-3 py-1.5 font-bold text-foreground">{row.professor.full_name}</td>
                    <td className="px-3 py-1.5 text-muted-foreground">{row.professor.department || "—"}</td>
                    <td className="px-3 py-1.5 text-center">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          row.count === 0
                            ? "bg-muted text-muted-foreground"
                            : row.count >= 2
                              ? "bg-emerald-500/10 text-emerald-800"
                              : "bg-primary/10 text-primary"
                        }`}
                      >
                        {row.count}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <h2 className="border-b border-border px-4 py-3 text-sm font-extrabold text-foreground">
            توزيع الحراسة حسب الفضاء
          </h2>
          <div className="max-h-96 overflow-auto">
            <table className="w-full border-collapse text-xs">
              <thead className="sticky top-0 bg-secondary text-secondary-foreground">
                <tr>
                  <th className="px-3 py-2 text-right font-bold">الفضاء</th>
                  <th className="px-3 py-2 text-center font-bold">النوع</th>
                  <th className="px-3 py-2 text-center font-bold">الحراسات</th>
                </tr>
              </thead>
              <tbody>
                {perSpace.map((row) => (
                  <tr key={row.space.id} className="border-t border-border">
                    <td className="px-3 py-1.5 font-bold text-foreground">{row.space.name}</td>
                    <td className="px-3 py-1.5 text-center text-muted-foreground">
                      {row.space.type === "amphi" ? "مدرج" : "قاعة"}
                    </td>
                    <td className="px-3 py-1.5 text-center font-bold text-foreground">{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
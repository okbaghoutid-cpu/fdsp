import { useEffect, useMemo, useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Printer, ArrowRight } from "lucide-react";
import useExamData from "@/hooks/useExamData";
import { fetchAllAssignments } from "@/lib/queries";
import { sortPeriods, GUARDS_PER_SPACE } from "@/lib/scheduler";
import { formatDate } from "@/lib/exports";
import { isLoggedIn } from "@/lib/authGate";

export const Route = createFileRoute("/print")({
  ssr: false,
  beforeLoad: () => {
    if (!isLoggedIn()) throw redirect({ to: "/login" });
  },
  validateSearch: (search) => ({ dayId: search.dayId, scope: search.scope, size: search.size }),
  head: () => ({ meta: [{ title: "طباعة جدول الحراسة | Exam Guard" }] }),
  component: PrintPage,
});

function PrintPage() {
  const search = Route.useSearch();
  const { spaces, days, periods, professors, loading } = useExamData([
    "professors",
    "spaces",
    "days",
    "periods",
  ]);
  const [assignments, setAssignments] = useState([]);
  const [size, setSize] = useState(search?.size === "A3" ? "A3" : "A4");
  const scope = search?.scope === "all" ? "all" : "day";
  const dayId = search?.dayId || "";

  useEffect(() => {
    let alive = true;
    fetchAllAssignments().then((list) => {
      if (alive) setAssignments(list);
    });
    return () => {
      alive = false;
    };
  }, []);

  const professorsById = useMemo(() => {
    const map = {};
    professors.forEach((professor) => {
      map[professor.id] = professor;
    });
    return map;
  }, [professors]);

  const targetDays = useMemo(() => {
    if (scope === "all") return days;
    return days.filter((day) => day.id === dayId);
  }, [scope, days, dayId]);

  useEffect(() => {
    if (loading) return undefined;
    const timer = setTimeout(() => window.print(), 900);
    return () => clearTimeout(timer);
  }, [loading]);

  const renderDay = (day) => {
    const daySpaces = spaces.filter((space) => (day.space_ids || []).includes(space.id));
    const dayPeriods = sortPeriods(periods.filter((period) => period.day_id === day.id));
    const dayAssignments = assignments.filter((item) => item.day_id === day.id);

    return (
      <section key={day.id} className="mb-6 break-inside-avoid">
        <h2 className="mb-2 text-center text-sm font-bold text-black">
          {day.label ? `${day.label} — ` : ""}
          {formatDate(day.date)}
        </h2>
        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr>
              <th className="w-40 border border-black bg-[#e9efe9] px-2 py-1.5 text-center font-bold">
                القاعات والمدرجات
              </th>
              {dayPeriods.map((period) => (
                <th key={period.id} className="border border-black bg-[#e9efe9] px-2 py-1.5 text-center font-bold">
                  حراسة الساعة {period.time}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {daySpaces.map((space) => (
              <tr key={space.id}>
                <th className="border border-black bg-[#f4f6f4] px-2 py-1.5 text-center font-bold">
                  {space.type === "amphi" ? space.name : `القاعة ${space.name}`}
                </th>
                {dayPeriods.map((period) => {
                  const names = dayAssignments
                    .filter((item) => item.period_id === period.id && item.space_id === space.id)
                    .map((item) => professorsById[item.professor_id]?.full_name || "")
                    .filter(Boolean);
                  return (
                    <td key={period.id} className="border border-black px-2 py-1.5 text-center leading-snug">
                      {names.length ? names.join(" / ") : "—"}
                      {names.length < GUARDS_PER_SPACE && names.length > 0 && (
                        <span className="block text-[9px] font-bold">(ناقص {GUARDS_PER_SPACE - names.length})</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            {daySpaces.length === 0 && (
              <tr>
                <td colSpan={dayPeriods.length + 1} className="border border-black px-2 py-3 text-center">
                  لا توجد فضاءات محددة لهذا اليوم
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-white text-black" dir="rtl">
      <style>{`@page { size: ${size} landscape; margin: 8mm; }`}</style>

      <div className="no-print sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-gray-300 bg-white px-4 py-2">
        <button
          type="button"
          onClick={() => window.close()}
          className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-xs font-bold text-gray-800"
        >
          <ArrowRight className="h-4 w-4" /> رجوع
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0f5132] px-3 py-1.5 text-xs font-bold text-white"
        >
          <Printer className="h-4 w-4" /> طباعة / حفظ PDF
        </button>
        <select
          value={size}
          onChange={(event) => setSize(event.target.value)}
          className="rounded-md border border-gray-300 px-2 py-1.5 text-xs font-bold text-gray-800"
        >
          <option value="A4">حجم A4</option>
          <option value="A3">حجم A3</option>
        </select>
        <span className="text-[11px] text-gray-500">اختر «حفظ كـ PDF» في نافذة الطباعة لتصدير الملف.</span>
      </div>

      <div className="mx-auto max-w-[1150px] px-4 py-6">
        <header className="mb-4 text-center leading-relaxed">
          <p className="text-[11px]">الجمهورية الجزائرية الديمقراطية الشعبية</p>
          <p className="text-[11px]">وزارة التعليم العالي والبحث العلمي</p>
          <p className="text-[11px]">جامعة أم البواقي — كلية الحقوق والعلوم السياسية</p>
          <h1 className="mt-2 text-base font-extrabold">جدول حراسة الامتحانات</h1>
          <p className="text-[11px]">
            {scope === "all" ? "كل أيام الامتحانات" : targetDays[0] ? formatDate(targetDays[0].date) : ""}
          </p>
        </header>

        {targetDays.length === 0 ? (
          <p className="py-10 text-center text-sm">لا توجد بيانات للطباعة.</p>
        ) : (
          targetDays.map(renderDay)
        )}

        <footer className="mt-6 flex justify-between gap-8 text-[11px]">
          <div className="w-1/2 text-center">
            <p className="font-bold">رئيس مصلحة الامتحانات</p>
            <div className="mt-8 border-t border-black" />
          </div>
          <div className="w-1/2 text-center">
            <p className="font-bold">عميد الكلية</p>
            <div className="mt-8 border-t border-black" />
          </div>
        </footer>

        <p className="mt-6 text-center text-[9px] text-gray-500">
          Exam Guard — جميع الحقوق محفوظة للمصمم Ghouti Okba
        </p>
      </div>
    </div>
  );
}
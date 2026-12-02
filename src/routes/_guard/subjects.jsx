import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BookOpenCheck, Plus, Trash2, Info } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import useExamData from "@/hooks/useExamData";
import { sortPeriods } from "@/lib/scheduler";
import { formatDate } from "@/lib/exports";

export const Route = createFileRoute("/_guard/subjects")({
  ssr: false,
  head: () => ({ meta: [{ title: "المقاييس الممتحنة | Exam Guard" }] }),
  component: SubjectsPage,
});

const EMPTY = { subject_name: "", professor_id: "", period_id: "", space_id: "", notes: "" };

function SubjectsPage() {
  const { days, periods, spaces, subjects, professors, reload, loading } = useExamData([
    "days",
    "periods",
    "spaces",
    "subjects",
    "professors",
  ]);
  const [dayId, setDayId] = useState("");
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (!dayId && days.length) setDayId(days[0].id);
  }, [days, dayId]);

  const day = days.find((item) => item.id === dayId);
  const dayPeriods = useMemo(() => sortPeriods(periods.filter((p) => p.day_id === dayId)), [periods, dayId]);
  const daySpaces = spaces.filter((space) => (day?.space_ids || []).includes(space.id));
  const daySubjects = subjects.filter((subject) => subject.day_id === dayId);

  useEffect(() => {
    setForm(EMPTY);
  }, [dayId]);

  const add = async (event) => {
    event.preventDefault();
    if (!form.subject_name.trim()) {
      toast.error("أدخل اسم المقياس");
      return;
    }
    if (!form.professor_id) {
      toast.error("اختر الأستاذ المسؤول عن المقياس");
      return;
    }
    const professor = professors.find((item) => item.id === form.professor_id);
    const period = dayPeriods.find((item) => item.id === form.period_id);
    await base44.entities.ExamSubject.create({
      day_id: dayId,
      subject_name: form.subject_name.trim(),
      professor_id: form.professor_id,
      professor_name: professor?.full_name || "",
      period_id: form.period_id,
      time: period?.time || "",
      space_id: form.space_id,
      notes: form.notes,
    });
    setForm(EMPTY);
    await reload(["subjects"]);
    toast.success("تمت إضافة المقياس الممتحن");
  };

  const remove = async (subject) => {
    await base44.entities.ExamSubject.delete(subject.id);
    await reload(["subjects"]);
  };

  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-muted" />;

  if (!days.length) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
        أضف أيام الامتحانات أولا من صفحة «الأيام والفترات».
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-foreground">المقاييس الممتحنة وأساتذتها</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            الأستاذ المسؤول عن مقياس ممتحن يُدرج تلقائيا في حراسة ذلك اليوم، ولا يُكلف في فترة امتحانه.
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
          يوم الامتحان:
          <select
            value={dayId}
            onChange={(event) => setDayId(event.target.value)}
            className="rounded-lg border border-input bg-card px-3 py-2 text-xs font-bold text-foreground"
          >
            {days.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label ? `${item.label} — ` : ""}
                {formatDate(item.date)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-border bg-secondary/60 p-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-[11px] leading-relaxed text-secondary-foreground">
          عند تشغيل التوزيع الآلي يُمنع تكليف أستاذ المقياس في نفس توقيت امتحانه، ويُمنح أولوية ليُكلف في
          حراسة نفس اليوم.
        </p>
      </div>

      <form onSubmit={add} className="grid gap-2 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          value={form.subject_name}
          onChange={(event) => setForm({ ...form, subject_name: event.target.value })}
          placeholder="اسم المقياس"
          className="rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring lg:col-span-2"
        />
        <select
          value={form.professor_id}
          onChange={(event) => setForm({ ...form, professor_id: event.target.value })}
          className="rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
        >
          <option value="">الأستاذ المسؤول</option>
          {professors.map((professor) => (
            <option key={professor.id} value={professor.id}>
              {professor.full_name}
            </option>
          ))}
        </select>
        <select
          value={form.period_id}
          onChange={(event) => setForm({ ...form, period_id: event.target.value })}
          className="rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
        >
          <option value="">توقيت الامتحان</option>
          {dayPeriods.map((period) => (
            <option key={period.id} value={period.id}>
              {period.time}
            </option>
          ))}
        </select>
        <select
          value={form.space_id}
          onChange={(event) => setForm({ ...form, space_id: event.target.value })}
          className="rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
        >
          <option value="">الفضاء (اختياري)</option>
          {daySpaces.map((space) => (
            <option key={space.id} value={space.id}>
              {space.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground lg:col-span-5 lg:w-fit"
        >
          <Plus className="h-4 w-4" /> إضافة المقياس
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-secondary text-secondary-foreground">
              <th className="px-3 py-2.5 text-right font-bold">المقياس</th>
              <th className="px-3 py-2.5 text-right font-bold">الأستاذ المسؤول</th>
              <th className="px-3 py-2.5 text-center font-bold">التوقيت</th>
              <th className="px-3 py-2.5 text-center font-bold">الفضاء</th>
              <th className="px-3 py-2.5 text-center font-bold">حذف</th>
            </tr>
          </thead>
          <tbody>
            {daySubjects.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                  <BookOpenCheck className="mx-auto mb-2 h-6 w-6 opacity-40" />
                  لا توجد مقاييس ممتحنة مسجلة في هذا اليوم.
                </td>
              </tr>
            )}
            {daySubjects.map((subject) => (
              <tr key={subject.id} className="border-t border-border">
                <td className="px-3 py-2 font-bold text-foreground">{subject.subject_name}</td>
                <td className="px-3 py-2 text-muted-foreground">
                  {subject.professor_name ||
                    professors.find((item) => item.id === subject.professor_id)?.full_name ||
                    "—"}
                </td>
                <td className="px-3 py-2 text-center font-bold text-foreground">
                  {subject.time || dayPeriods.find((p) => p.id === subject.period_id)?.time || "—"}
                </td>
                <td className="px-3 py-2 text-center text-muted-foreground">
                  {spaces.find((item) => item.id === subject.space_id)?.name || "—"}
                </td>
                <td className="px-3 py-2 text-center">
                  <button
                    type="button"
                    onClick={() => remove(subject)}
                    className="grid h-7 w-7 place-items-center rounded-md text-destructive hover:bg-destructive/10 mx-auto"
                    aria-label="حذف"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
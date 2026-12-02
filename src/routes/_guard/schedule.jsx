import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Wand2,
  Save,
  Printer,
  FileSpreadsheet,
  Pencil,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import useExamData from "@/hooks/useExamData";
import ScheduleTable from "@/components/ScheduleTable";
import { fetchAllAssignments, fetchAssignments, replaceDayAssignments } from "@/lib/queries";
import {
  buildDistribution,
  cellsToAssignments,
  assignmentsToCells,
  sortPeriods,
  validateCells,
  GUARDS_PER_SPACE,
} from "@/lib/scheduler";
import { exportExcel, formatDate } from "@/lib/exports";

export const Route = createFileRoute("/_guard/schedule")({
  ssr: false,
  validateSearch: (search) => ({ day: search.day }),
  head: () => ({ meta: [{ title: "جدول الحراسة | Exam Guard" }] }),
  component: SchedulePage,
});

function SchedulePage() {
  const search = Route.useSearch();
  const { professors, spaces, days, periods, subjects, loading, reload } = useExamData([
    "professors",
    "spaces",
    "days",
    "periods",
    "subjects",
  ]);
  const [dayId, setDayId] = useState(search?.day || "");
  const [excluded, setExcluded] = useState([]);
  const [showExcluded, setShowExcluded] = useState(false);
  const [cells, setCells] = useState({});
  const [editable, setEditable] = useState(false);
  const [uncovered, setUncovered] = useState([]);
  const [missingSubjectProfessors, setMissingSubjectProfessors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [paperSize, setPaperSize] = useState("A4");

  useEffect(() => {
    if (!dayId && days.length) setDayId(days[0].id);
  }, [days, dayId]);

  useEffect(() => {
    const current = days.find((item) => item.id === dayId);
    setExcluded(current?.excluded_professor_ids || []);
  }, [dayId, days]);

  const day = days.find((item) => item.id === dayId);
  const dayPeriods = useMemo(() => sortPeriods(periods.filter((p) => p.day_id === dayId)), [periods, dayId]);
  const daySpaces = useMemo(
    () => spaces.filter((space) => (day?.space_ids || []).includes(space.id)),
    [spaces, day],
  );
  const daySubjects = useMemo(() => subjects.filter((subject) => subject.day_id === dayId), [subjects, dayId]);
  const professorsById = useMemo(() => {
    const map = {};
    professors.forEach((professor) => {
      map[professor.id] = professor;
    });
    return map;
  }, [professors]);

  const loadSaved = useCallback(async () => {
    if (!dayId) return;
    const list = await fetchAssignments(dayId);
    setCells(assignmentsToCells(list));
    setUncovered([]);
    setMissingSubjectProfessors([]);
    setEditable(false);
  }, [dayId]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const issues = useMemo(
    () =>
      validateCells({
        cells,
        periods: dayPeriods,
        spaces: daySpaces,
        professors,
        subjects: daySubjects,
        day,
        excludedIds: excluded,
      }),
    [cells, dayPeriods, daySpaces, professors, daySubjects, day, excluded],
  );

  const required = daySpaces.length * dayPeriods.length * GUARDS_PER_SPACE;
  const assignedCount = Object.values(cells).reduce(
    (total, bySpace) => total + Object.values(bySpace || {}).reduce((sum, list) => sum + (list || []).filter(Boolean).length, 0),
    0,
  );
  const missingCount = Math.max(0, required - assignedCount);

  const runAuto = async () => {
    if (!day) {
      toast.error("اختر يوم الامتحان أولا");
      return;
    }
    if (!dayPeriods.length || !daySpaces.length) {
      toast.error("يجب تحديد الفترات والفضاءات لهذا اليوم");
      return;
    }
    setBusy(true);
    try {
      const all = await fetchAllAssignments();
      const baseLoad = {};
      all
        .filter((item) => item.day_id !== dayId)
        .forEach((item) => {
          baseLoad[item.professor_id] = (baseLoad[item.professor_id] || 0) + 1;
        });

      const result = buildDistribution({
        professors,
        periods: dayPeriods,
        spaces: daySpaces,
        subjects: daySubjects,
        day,
        baseLoad,
        excludedIds: excluded,
      });

      setCells(result.cells);
      setUncovered(result.uncovered);
      setMissingSubjectProfessors(result.missingSubjectProfessors || []);
      setEditable(true);

      if (result.uncovered.length) {
        toast.warning(
          `تم التوزيع مع ${result.uncovered.reduce((sum, item) => sum + item.missing, 0)} منصبا غير مغطى`,
        );
      } else {
        toast.success("تم إنشاء التوزيع الآلي بنجاح");
      }
    } catch (error) {
      toast.error(error.message || "تعذر إنشاء التوزيع");
    } finally {
      setBusy(false);
    }
  };

  const changeCell = (periodId, spaceId, slot, professorId) => {
    setCells((previous) => {
      const next = { ...previous };
      const bySpace = { ...(next[periodId] || {}) };
      const list = [...(bySpace[spaceId] || [])];
      while (list.length < GUARDS_PER_SPACE) list.push("");
      list[slot] = professorId;
      while (list.length && !list[list.length - 1]) list.pop();
      bySpace[spaceId] = list;
      next[periodId] = bySpace;
      return next;
    });
  };

  const save = async () => {
    if (!dayId) return;
    if (issues.length) {
      toast.error("لا يمكن حفظ التوزيع: توجد مخالفات للشروط الإلزامية");
      return;
    }
    setSaving(true);
    try {
      await replaceDayAssignments(dayId, cellsToAssignments(cells, dayId));
      await loadSaved();
      toast.success("تم حفظ التوزيع بنجاح");
    } catch (error) {
      toast.error(error.message || "تعذر حفظ التوزيع");
    } finally {
      setSaving(false);
    }
  };

  const exportSheet = () => {
    if (!day) return;
    const headers = ["الفضاء", ...dayPeriods.map((period) => `حراسة ${period.time}`)];
    const rows = daySpaces.map((space) => [
      space.name,
      ...dayPeriods.map((period) => {
        const list = (cells[period.id] && cells[period.id][space.id]) || [];
        return list.filter(Boolean).map((id) => professorsById[id]?.full_name || "").join(" / ") || "غير مغطى";
      }),
    ]);
    exportExcel(`جدول-الحراسة-${day.date}.xls`, `جدول حراسة الامتحانات — ${formatDate(day.date)}`, headers, rows);
  };

  const openPrint = (scope) => {
    const query = scope === "all" ? `scope=all&size=${paperSize}` : `dayId=${dayId}&size=${paperSize}`;
    window.open(`/print?${query}`, "_blank");
  };

  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-muted" />;

  if (!days.length) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
        أضف أيام الامتحانات والفترات أولا من صفحة «الأيام والفترات».
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-foreground">جدول الحراسة</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            3 حراس لكل فضاء في كل فترة · حد أقصى حراستان لكل أستاذ يوميا.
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

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 no-print">
        <button
          type="button"
          onClick={runAuto}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
          إنشاء التوزيع الآلي
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving || issues.length > 0}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          حفظ التوزيع
        </button>
        <button
          type="button"
          onClick={() => setEditable((value) => !value)}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold ${
            editable ? "border-primary bg-primary/10 text-primary" : "border-border text-foreground"
          }`}
        >
          <Pencil className="h-4 w-4" />
          {editable ? "إيقاف التعديل اليدوي" : "تعديل يدوي"}
        </button>
        <button
          type="button"
          onClick={loadSaved}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-bold text-foreground"
        >
          <RotateCcw className="h-4 w-4" /> استرجاع المحفوظ
        </button>
        <span className="mx-1 hidden h-6 w-px bg-border sm:block" />
        <button
          type="button"
          onClick={exportSheet}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-bold text-foreground"
        >
          <FileSpreadsheet className="h-4 w-4" /> Excel
        </button>
        <button
          type="button"
          onClick={() => openPrint("day")}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-bold text-foreground"
        >
          <Printer className="h-4 w-4" /> PDF / طباعة اليوم
        </button>
        <button
          type="button"
          onClick={() => openPrint("all")}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-xs font-bold text-foreground"
        >
          <Printer className="h-4 w-4" /> كل الأيام
        </button>
        <select
          value={paperSize}
          onChange={(event) => setPaperSize(event.target.value)}
          className="rounded-lg border border-input bg-background px-2 py-2 text-xs font-bold text-foreground"
        >
          <option value="A4">A4</option>
          <option value="A3">A3</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-[10px] font-bold text-muted-foreground">الفضاءات</p>
          <p className="text-lg font-extrabold text-foreground">{daySpaces.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-[10px] font-bold text-muted-foreground">الفترات</p>
          <p className="text-lg font-extrabold text-foreground">{dayPeriods.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-[10px] font-bold text-muted-foreground">الحراسات المسندة</p>
          <p className="text-lg font-extrabold text-emerald-700">
            {assignedCount} / {required}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-[10px] font-bold text-muted-foreground">مناصب غير مغطاة</p>
          <p className={`text-lg font-extrabold ${missingCount ? "text-destructive" : "text-emerald-700"}`}>
            {missingCount}
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-border bg-card p-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-extrabold text-foreground">
            استبعاد أساتذة من توزيع هذا اليوم ({excluded.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowExcluded((value) => !value)}
            className="rounded-md bg-secondary px-2.5 py-1 text-[11px] font-bold text-secondary-foreground"
          >
            {showExcluded ? "إخفاء القائمة" : "تعديل الاستبعاد"}
          </button>
        </div>
        {showExcluded && (
          <div className="mt-2 grid max-h-56 gap-1 overflow-auto sm:grid-cols-2 lg:grid-cols-3">
            {professors.length === 0 && (
              <p className="text-[11px] text-muted-foreground">لا يوجد أساتذة مسجلون.</p>
            )}
            {professors.map((professor) => {
              const isExcluded = excluded.includes(professor.id);
              return (
                <label
                  key={professor.id}
                  className={`flex items-center gap-2 rounded-md border px-2 py-1 text-[11px] ${
                    isExcluded
                      ? "border-destructive/50 bg-destructive/5 text-destructive"
                      : "border-border bg-background text-foreground"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isExcluded}
                    onChange={async () => {
                      const next = isExcluded
                        ? excluded.filter((id) => id !== professor.id)
                        : [...excluded, professor.id];
                      setExcluded(next);
                      await base44.entities.ExamDay.update(dayId, { excluded_professor_ids: next });
                      await reload(["days"]);
                    }}
                    className="h-3.5 w-3.5 accent-[#0f5132]"
                  />
                  <span className="truncate">{professor.full_name}</span>
                </label>
              );
            })}
          </div>
        )}
      </section>

      {issues.length > 0 && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4">
          <p className="flex items-center gap-2 text-xs font-extrabold text-destructive">
            <AlertTriangle className="h-4 w-4" /> مخالفات تمنع الحفظ ({issues.length})
          </p>
          <ul className="mt-2 list-inside list-disc space-y-0.5 text-[11px] text-destructive">
            {issues.slice(0, 8).map((issue, index) => (
              <li key={index}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      {issues.length === 0 && assignedCount > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-500/5 p-3 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> كل الشروط الإلزامية محترمة في هذا التوزيع.
        </div>
      )}

      {uncovered.length > 0 && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-4">
          <p className="flex items-center gap-2 text-xs font-extrabold text-amber-800">
            <AlertTriangle className="h-4 w-4" /> مناصب لم تُغطَّ: {uncovered.reduce((sum, item) => sum + item.missing, 0)}
          </p>
          <ul className="mt-2 grid gap-1 text-[11px] text-amber-900 sm:grid-cols-2">
            {uncovered.map((item, index) => (
              <li key={index}>
                {spaces.find((space) => space.id === item.spaceId)?.name || "فضاء"} —{" "}
                {dayPeriods.find((period) => period.id === item.periodId)?.time || "فترة"}: ناقص {item.missing}
              </li>
            ))}
          </ul>
        </div>
      )}

      {missingSubjectProfessors.length > 0 && (
        <div className="rounded-xl border border-border bg-secondary/60 p-3 text-[11px] font-semibold text-secondary-foreground">
          لم يُكلف أساتذة مقاييس ممتحنة في هذا اليوم:{" "}
          {missingSubjectProfessors.map((id) => professorsById[id]?.full_name || "—").join(" · ")}
        </div>
      )}

      <ScheduleTable
        periods={dayPeriods}
        spaces={daySpaces}
        cells={cells}
        professors={professors}
        editable={editable}
        onChange={changeCell}
      />
    </div>
  );
}
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Users, Plus, Trash2, Pencil, Search, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import useExamData from "@/hooks/useExamData";
import FileImport from "@/components/FileImport";
import { isHeaderRow } from "@/lib/fileParse";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_guard/professors")({
  ssr: false,
  head: () => ({ meta: [{ title: "الأساتذة | Exam Guard" }] }),
  component: ProfessorsPage,
});

const EMPTY_FORM = {
  full_name: "",
  rank: "",
  department: "",
  available: true,
  unavailable_periods: [],
  unavailable_dates: [],
};

function ProfessorsPage() {
  const { professors, reload, loading } = useExamData(["professors"]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [dateDraft, setDateDraft] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim();
    if (!term) return professors;
    return professors.filter((professor) =>
      `${professor.full_name} ${professor.rank || ""} ${professor.department || ""}`.includes(term),
    );
  }, [professors, search]);

  const openNew = () => {
    setEditing({});
    setForm(EMPTY_FORM);
    setDateDraft("");
  };

  const openEdit = (professor) => {
    setEditing(professor);
    setForm({
      full_name: professor.full_name || "",
      rank: professor.rank || "",
      department: professor.department || "",
      available: professor.available !== false,
      unavailable_periods: professor.unavailable_periods || [],
      unavailable_dates: professor.unavailable_dates || [],
    });
    setDateDraft("");
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.full_name.trim()) {
      toast.error("أدخل الاسم واللقب");
      return;
    }
    if (editing?.id) {
      await base44.entities.Professor.update(editing.id, form);
      toast.success("تم تحديث بيانات الأستاذ");
    } else {
      await base44.entities.Professor.create(form);
      toast.success("تمت إضافة الأستاذ");
    }
    setEditing(null);
    await reload();
  };

  const remove = async (professor) => {
    if (!window.confirm(`حذف الأستاذ ${professor.full_name}؟`)) return;
    await base44.entities.Professor.delete(professor.id);
    await base44.entities.Assignment.deleteMany({ professor_id: professor.id });
    await reload();
    toast.success("تم حذف الأستاذ");
  };

  const toggleAvailability = async (professor) => {
    await base44.entities.Professor.update(professor.id, { available: professor.available === false });
    await reload();
  };

  const togglePeriod = (value) => {
    const current = form.unavailable_periods || [];
    setForm({
      ...form,
      unavailable_periods: current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    });
  };

  const addDate = () => {
    if (!dateDraft) return;
    if ((form.unavailable_dates || []).includes(dateDraft)) return;
    setForm({ ...form, unavailable_dates: [...(form.unavailable_dates || []), dateDraft] });
    setDateDraft("");
  };

  const importRows = async (rows) => {
    const records = rows
      .filter((row) => !isHeaderRow(row))
      .map((row) => ({
        full_name: (row[0] || "").replace(/^\d+\s*[-.)]?\s*/, "").trim(),
        rank: (row[1] || "").trim(),
        department: (row[2] || "").trim(),
        available: true,
      }))
      .filter((record) => record.full_name && record.full_name.length > 2);

    if (!records.length) {
      toast.error("لم يتم العثور على أسماء أساتذة في الملف");
      return;
    }
    await base44.entities.Professor.bulkCreate(records);
    await reload();
    toast.success(`تم استيراد ${records.length} أستاذا`);
  };

  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-muted" />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-foreground">إدارة الأساتذة</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {professors.length} أستاذا مسجلا · {professors.filter((p) => p.available !== false).length} متاحا للحراسة
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FileImport
            label="استيراد من Excel / Word"
            hint="الأعمدة: الاسم واللقب، الرتبة، القسم."
            onRows={importRows}
          />
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> أستاذ جديد
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-input bg-card px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="بحث بالاسم أو الرتبة أو القسم..."
          className="w-full bg-transparent text-xs text-foreground outline-none"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-secondary text-secondary-foreground">
              <th className="px-3 py-2.5 text-right font-bold">الاسم واللقب</th>
              <th className="px-3 py-2.5 text-right font-bold">الرتبة</th>
              <th className="px-3 py-2.5 text-right font-bold">القسم</th>
              <th className="px-3 py-2.5 text-center font-bold">الحالة</th>
              <th className="px-3 py-2.5 text-center font-bold">فترات غير متاحة</th>
              <th className="px-3 py-2.5 text-center font-bold">أيام عدم التوفر</th>
              <th className="px-3 py-2.5 text-center font-bold">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">
                  لا يوجد أساتذة مطابقون. أضف أستاذا أو استورد القائمة.
                </td>
              </tr>
            )}
            {filtered.map((professor) => (
              <tr key={professor.id} className="border-t border-border">
                <td className="px-3 py-2 font-bold text-foreground">{professor.full_name}</td>
                <td className="px-3 py-2 text-muted-foreground">{professor.rank || "—"}</td>
                <td className="px-3 py-2 text-muted-foreground">{professor.department || "—"}</td>
                <td className="px-3 py-2 text-center">
                  <button
                    type="button"
                    onClick={() => toggleAvailability(professor)}
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      professor.available === false
                        ? "bg-red-500/10 text-red-700"
                        : "bg-emerald-500/10 text-emerald-700"
                    }`}
                  >
                    {professor.available === false ? (
                      <XCircle className="h-3 w-3" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
                    {professor.available === false ? "غير متاح" : "متاح"}
                  </button>
                </td>
                <td className="px-3 py-2 text-center text-muted-foreground">
                  {(professor.unavailable_periods || []).length
                    ? professor.unavailable_periods.join(" · ")
                    : "—"}
                </td>
                <td className="px-3 py-2 text-center text-muted-foreground">
                  {(professor.unavailable_dates || []).length}
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(professor)}
                      className="grid h-7 w-7 place-items-center rounded-md text-primary hover:bg-primary/10"
                      aria-label="تعديل"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(professor)}
                      className="grid h-7 w-7 place-items-center rounded-md text-destructive hover:bg-destructive/10"
                      aria-label="حذف"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">
              {editing?.id ? "تعديل بيانات الأستاذ" : "إضافة أستاذ جديد"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={save} className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-foreground">الاسم واللقب</label>
              <input
                value={form.full_name}
                onChange={(event) => setForm({ ...form, full_name: event.target.value })}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
                required
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-foreground">الرتبة / الصفة</label>
                <input
                  value={form.rank}
                  onChange={(event) => setForm({ ...form, rank: event.target.value })}
                  placeholder="أستاذ محاضر أ..."
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-foreground">القسم / التخصص</label>
                <input
                  value={form.department}
                  onChange={(event) => setForm({ ...form, department: event.target.value })}
                  placeholder="الحقوق / العلوم السياسية"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(event) => setForm({ ...form, available: event.target.checked })}
                className="h-4 w-4 accent-[#0f5132]"
              />
              <span className="text-xs font-bold text-foreground">متاح للحراسة</span>
            </label>

            <div>
              <p className="mb-1 text-[11px] font-bold text-foreground">الفترات التي لا يستطيع الحراسة فيها</p>
              <div className="flex gap-2">
                {["1", "2", "3", "4"].map((value) => {
                  const active = (form.unavailable_periods || []).includes(value);
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => togglePeriod(value)}
                      className={`rounded-md border px-3 py-1.5 text-[11px] font-bold ${
                        active
                          ? "border-destructive bg-destructive/10 text-destructive"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      الفترة {value}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-1 text-[11px] font-bold text-foreground">أيام عدم التوفر</p>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={dateDraft}
                  onChange={(event) => setDateDraft(event.target.value)}
                  className="rounded-lg border border-input bg-background px-2 py-1.5 text-xs text-foreground"
                />
                <button
                  type="button"
                  onClick={addDate}
                  className="rounded-lg bg-secondary px-3 py-1.5 text-[11px] font-bold text-secondary-foreground"
                >
                  إضافة
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(form.unavailable_dates || []).map((date) => (
                  <span
                    key={date}
                    className="inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-1 text-[10px] font-bold text-destructive"
                  >
                    {date}
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          unavailable_dates: form.unavailable_dates.filter((item) => item !== date),
                        })
                      }
                      aria-label="حذف التاريخ"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-bold text-foreground"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
              >
                حفظ
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
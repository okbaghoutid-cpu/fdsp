import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, DoorOpen, Plus, Trash2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import useExamData from "@/hooks/useExamData";

export const Route = createFileRoute("/_guard/spaces")({
  ssr: false,
  head: () => ({ meta: [{ title: "القاعات والمدرجات | Exam Guard" }] }),
  component: SpacesPage,
});

const DEFAULTS = {
  amphi: ["مدرج 1", "مدرج 2", "مدرج 3", "مدرج 15", "مدرج 16", "مدرج 17", "مدرج 18"],
  room: ["A1", "A2", "A4", "A5", "A6", "B1", "B2", "B3", "B4"],
};

function SpaceList({ title, type, icon: Icon, items, onAdd, onRename, onDelete, onToggle }) {
  const [draft, setDraft] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    await onAdd(name, type);
    setDraft("");
  };

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="flex items-center gap-2 text-sm font-extrabold text-foreground">
        <Icon className="h-4 w-4 text-primary" /> {title}
        <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-secondary-foreground">
          {items.length}
        </span>
      </h2>

      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={type === "amphi" ? "اسم المدرج الجديد" : "اسم القاعة الجديدة"}
          className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground"
        >
          <Plus className="h-3.5 w-3.5" /> إضافة
        </button>
      </form>

      <div className="mt-3 space-y-1.5">
        {items.length === 0 && (
          <p className="rounded-lg bg-muted px-3 py-2 text-[11px] text-muted-foreground">لا توجد عناصر بعد.</p>
        )}
        {items.map((space) => (
          <div
            key={space.id}
            className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${
              space.active === false ? "border-dashed border-border bg-muted/50" : "border-border bg-background"
            }`}
          >
            <input
              defaultValue={space.name}
              onBlur={(event) =>
                event.target.value.trim() &&
                event.target.value !== space.name &&
                onRename(space, event.target.value.trim())
              }
              className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 text-xs font-bold text-foreground outline-none hover:border-input focus:border-ring"
            />
            <button
              type="button"
              onClick={() => onToggle(space)}
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                space.active === false
                  ? "bg-red-500/10 text-red-700"
                  : "bg-emerald-500/10 text-emerald-700"
              }`}
            >
              {space.active === false ? "معطل" : "مستعمل"}
            </button>
            <button
              type="button"
              onClick={() => onDelete(space)}
              className="grid h-7 w-7 place-items-center rounded-md text-destructive hover:bg-destructive/10"
              aria-label="حذف"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function SpacesPage() {
  const { spaces, reload, loading } = useExamData(["spaces"]);

  const amphis = spaces.filter((space) => space.type === "amphi");
  const rooms = spaces.filter((space) => space.type === "room");

  const add = async (name, type) => {
    await base44.entities.Space.create({ name, type, active: true, order: spaces.length + 1 });
    await reload();
    toast.success("تمت الإضافة");
  };

  const rename = async (space, name) => {
    await base44.entities.Space.update(space.id, { name });
    await reload();
  };

  const toggle = async (space) => {
    await base44.entities.Space.update(space.id, { active: space.active === false });
    await reload();
  };

  const remove = async (space) => {
    if (!window.confirm(`حذف ${space.name}؟ سيُحذف من كل الأيام والتوزيعات.`)) return;
    await base44.entities.Space.delete(space.id);
    await base44.entities.Assignment.deleteMany({ space_id: space.id });
    await reload();
    toast.success("تم الحذف");
  };

  const seedDefaults = async () => {
    const existing = new Set(spaces.map((space) => space.name));
    const records = [];
    DEFAULTS.amphi.forEach((name, index) => {
      if (!existing.has(name)) records.push({ name, type: "amphi", active: true, order: index + 1 });
    });
    DEFAULTS.room.forEach((name, index) => {
      if (!existing.has(name)) records.push({ name, type: "room", active: true, order: 100 + index });
    });
    if (!records.length) {
      toast.info("كل الفضاءات الافتراضية موجودة بالفعل");
      return;
    }
    await base44.entities.Space.bulkCreate(records);
    await reload();
    toast.success(`تمت إضافة ${records.length} فضاء`);
  };

  if (loading) return <div className="h-64 animate-pulse rounded-xl bg-muted" />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-foreground">قاعات ومدرجات الامتحان</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {amphis.length} مدرجا · {rooms.length} قاعة · كل فضاء يحتاج 3 حراس في كل فترة.
          </p>
        </div>
        <button
          type="button"
          onClick={seedDefaults}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-xs font-bold text-foreground"
        >
          <RotateCcw className="h-4 w-4" /> تحميل القاعات الافتراضية
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SpaceList
          title="المدرجات"
          type="amphi"
          icon={Building2}
          items={amphis}
          onAdd={add}
          onRename={rename}
          onDelete={remove}
          onToggle={toggle}
        />
        <SpaceList
          title="القاعات"
          type="room"
          icon={DoorOpen}
          items={rooms}
          onAdd={add}
          onRename={rename}
          onDelete={remove}
          onToggle={toggle}
        />
      </div>
    </div>
  );
}
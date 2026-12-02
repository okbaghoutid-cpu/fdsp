import { GUARDS_PER_SPACE } from "@/lib/scheduler";

export default function ScheduleTable({ periods = [], spaces = [], cells = {}, professors = [], editable = false, onChange }) {
  if (!periods.length || !spaces.length) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/40 p-8 text-center text-sm text-muted-foreground">
        لا توجد فترات أو فضاءات محددة لهذا اليوم. أضفها من صفحة «الأيام والفترات» أولا.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-primary text-primary-foreground">
            <th className="sticky right-0 z-10 min-w-[140px] bg-primary px-3 py-2.5 text-right text-xs font-bold">
              الفضاء
            </th>
            {periods.map((period) => (
              <th key={period.id} className="min-w-[190px] border-r border-primary-foreground/20 px-3 py-2 text-center text-xs font-bold">
                {period.time}
                <span className="mt-0.5 block text-[10px] font-normal opacity-80">
                  {period.label || `الفترة ${period.order}`}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {spaces.map((space, rowIndex) => (
            <tr key={space.id} className={rowIndex % 2 ? "bg-muted/30" : "bg-card"}>
              <th className="sticky right-0 z-10 border-t border-border bg-secondary px-3 py-2 text-right text-xs font-extrabold text-secondary-foreground">
                {space.name}
                <span className="mt-0.5 block text-[10px] font-normal opacity-70">
                  {space.type === "amphi" ? "مدرج" : "قاعة"}
                </span>
              </th>
              {periods.map((period) => {
                const list = (cells[period.id] && cells[period.id][space.id]) || [];
                const missing = GUARDS_PER_SPACE - list.length;

                if (editable) {
                  return (
                    <td key={period.id} className="border-r border-t border-border px-2 py-2 align-top">
                      <div className="space-y-1">
                        {Array.from({ length: GUARDS_PER_SPACE }).map((_, slot) => (
                          <select
                            key={slot}
                            value={list[slot] || ""}
                            onChange={(event) => onChange?.(period.id, space.id, slot, event.target.value)}
                            className="w-full rounded-md border border-input bg-card px-1.5 py-1 text-[11px] font-semibold text-foreground outline-none focus:border-ring"
                          >
                            <option value="">— فارغ —</option>
                            {professors.map((professor) => (
                              <option key={professor.id} value={professor.id}>
                                {professor.full_name}
                              </option>
                            ))}
                          </select>
                        ))}
                      </div>
                    </td>
                  );
                }

                return (
                  <td key={period.id} className="border-r border-t border-border px-2 py-2 align-top">
                    {list.length ? (
                      <ul className="space-y-1 text-center">
                        {list.map((professorId, index) => (
                          <li
                            key={`${professorId}-${index}`}
                            className="rounded-md bg-secondary px-1.5 py-1 text-[11px] font-semibold text-secondary-foreground"
                          >
                            {professors.find((p) => p.id === professorId)?.full_name || "—"}
                          </li>
                        ))}
                        {missing > 0 && (
                          <li className="rounded-md border border-dashed border-destructive/50 bg-destructive/5 px-1.5 py-1 text-[10px] font-bold text-destructive">
                            ناقص {missing}
                          </li>
                        )}
                      </ul>
                    ) : (
                      <div className="rounded-md border border-dashed border-destructive/60 bg-destructive/5 px-1.5 py-2 text-center text-[11px] font-bold text-destructive">
                        غير مغطى
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
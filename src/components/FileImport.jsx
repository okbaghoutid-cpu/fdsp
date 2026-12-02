import { useRef, useState } from "react";
import { Upload, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { parseFileToRows } from "@/lib/fileParse";

export default function FileImport({ label = "استيراد من ملف", hint, onRows }) {
  const inputRef = useRef(null);
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const parsed = await parseFileToRows(file);
      if (!parsed.length) {
        toast.error("الملف لا يحتوي على بيانات قابلة للقراءة");
        return;
      }
      setRows(parsed);
      setOpen(true);
    } catch (error) {
      toast.error(error.message || "تعذر قراءة الملف");
    } finally {
      setBusy(false);
    }
  };

  const confirm = () => {
    onRows?.(rows);
    setOpen(false);
    setRows([]);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground transition hover:bg-muted disabled:opacity-60"
      >
        <Upload className="h-4 w-4" />
        {busy ? "جارٍ القراءة..." : label}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.docx,.csv,.txt"
        onChange={handleFile}
        className="hidden"
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-right">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              معاينة الملف قبل الاستيراد
            </DialogTitle>
            <DialogDescription className="text-right">
              تم العثور على {rows.length} سطرا. راجع المعاينة ثم أكد الاستيراد.
              {hint ? ` ${hint}` : ""}
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-64 overflow-auto rounded-lg border border-border">
            <table className="w-full border-collapse text-xs">
              <tbody>
                {rows.slice(0, 10).map((row, index) => (
                  <tr key={index} className={index % 2 ? "bg-muted/40" : "bg-card"}>
                    <td className="w-8 border-b border-border px-2 py-1.5 text-center text-[10px] text-muted-foreground">
                      {index + 1}
                    </td>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="border-b border-border px-2 py-1.5 text-right">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border border-border px-4 py-2 text-xs font-bold text-foreground"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={confirm}
              className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              تأكيد الاستيراد
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
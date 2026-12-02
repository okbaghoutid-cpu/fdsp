import { useEffect, useState } from "react";
import { Lock, Delete } from "lucide-react";
import { useApp } from "@/lib/AppStore";

const SESSION_KEY = "horoof_parent_unlocked";

export default function PinGate({ children, title = "لوحة الوالدين" }) {
  const { settings } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      setUnlocked(window.sessionStorage.getItem(SESSION_KEY) === "1");
    } catch {
      setUnlocked(false);
    }
  }, []);

  const submit = (value) => {
    if (value === String(settings.pin)) {
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
      setUnlocked(true);
      setError("");
    } else {
      setError("الرمز غير صحيح، حاول مرة أخرى.");
      setPin("");
    }
  };

  const press = (digit) => {
    setError("");
    const next = (pin + digit).slice(0, 4);
    setPin(next);
    if (next.length === 4) setTimeout(() => submit(next), 120);
  };

  if (unlocked) return children;

  return (
    <div className="mx-auto max-w-sm">
      <div className="kid-card p-7 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#F2EEFF] text-[#5B3FA0]">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="mt-3 text-xl text-[#1E3A5F]">{title}</h2>
        <p className="mt-1 text-sm text-[#5B7794]">أدخل رمز PIN المكوّن من 4 أرقام</p>

        <div className="mt-5 flex justify-center gap-2.5" dir="ltr">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`grid h-12 w-10 place-items-center rounded-xl border-2 text-xl font-bold ${
                pin.length > i ? "border-[#7FC8F8] bg-[#EAF6FF] text-[#1E3A5F]" : "border-[#DCEBF7] bg-white text-[#C3D5E5]"
              }`}
            >
              {pin.length > i ? "•" : ""}
            </span>
          ))}
        </div>

        {error && <p className="mt-3 text-xs font-bold text-[#B23A50]">{error}</p>}

        <div className="mt-5 grid grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => press(d)}
              className="h-14 rounded-2xl border border-[#DCEBF7] bg-white text-xl font-bold text-[#1E3A5F] transition hover:bg-[#F2F8FD] active:scale-95"
            >
              {d}
            </button>
          ))}
          <span />
          <button
            type="button"
            onClick={() => press("0")}
            className="h-14 rounded-2xl border border-[#DCEBF7] bg-white text-xl font-bold text-[#1E3A5F] transition hover:bg-[#F2F8FD] active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setPin((p) => p.slice(0, -1))}
            className="grid h-14 place-items-center rounded-2xl border border-[#DCEBF7] bg-white text-[#5B7794] transition hover:bg-[#F2F8FD] active:scale-95"
            aria-label="حذف"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-[#7A93AC]">
          الرمز الافتراضي 1234 — يمكنك تغييره من الإعدادات داخل اللوحة.
        </p>
      </div>
    </div>
  );
}
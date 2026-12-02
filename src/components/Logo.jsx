export function LogoMark({ className = "w-12 h-12" }) {
  return (
    <svg viewBox="0 0 96 96" className={className} role="img" aria-label="شعار حروف عبد المهيمن">
      <defs>
        <linearGradient id="logoBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7FC8F8" />
          <stop offset="60%" stopColor="#9AA8F0" />
          <stop offset="100%" stopColor="#B9A7F0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="92" height="92" rx="28" fill="url(#logoBg)" />
      <rect x="2" y="2" width="92" height="92" rx="28" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="3" />
      <text
        x="48"
        y="70"
        textAnchor="middle"
        fontSize="54"
        fontWeight="700"
        fill="#FFFFFF"
        fontFamily="'Baloo Bhaijaan 2','Tajawal',sans-serif"
      >
        ح
      </text>
      <path
        d="M70 22l3.2 7.2 7.8 0.9-5.8 5.4 1.5 7.7-6.7-3.8-6.7 3.8 1.5-7.7-5.8-5.4 7.8-0.9z"
        fill="#FFD166"
      />
    </svg>
  );
}

export default function Logo({ markClass = "w-11 h-11", tagline = true, className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <LogoMark className={markClass} />
      <div className="leading-tight">
        <p className="text-[17px] font-extrabold text-[#22405E]" style={{ fontFamily: "var(--font-heading)" }}>
          حروف عبد المهيمن
        </p>
        {tagline && <p className="text-[11px] text-[#5B7794]">رحلتي الأولى نحو القراءة</p>}
      </div>
    </div>
  );
}
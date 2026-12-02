export default function Mascot({ className = "w-32 h-32", mood = "happy" }) {
  const cheer = mood === "cheer";

  return (
    <svg viewBox="0 0 220 220" className={className} role="img" aria-label="نجم، صديق الطفل المرشد">
      <defs>
        <linearGradient id="mascotBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFEDB4" />
          <stop offset="55%" stopColor="#FFD166" />
          <stop offset="100%" stopColor="#F7B733" />
        </linearGradient>
      </defs>

      <ellipse cx="110" cy="203" rx="56" ry="9" fill="#223A5E" opacity="0.1" />

      {cheer && (
        <g fill="#7FC8F8" opacity="0.9">
          <circle cx="26" cy="46" r="5" />
          <circle cx="196" cy="38" r="4" />
          <circle cx="204" cy="150" r="5" />
          <circle cx="18" cy="140" r="4" />
        </g>
      )}

      <path
        d="M44 134c-15-5-25-16-27-29"
        stroke="#F7B733"
        strokeWidth="11"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M176 134c15-5 25-16 27-29"
        stroke="#F7B733"
        strokeWidth="11"
        strokeLinecap="round"
        fill="none"
      />

      <path
        d="M110 18 L133 80 L199 83 L148 124 L165 188 L110 152 L55 188 L72 124 L21 83 L87 80 Z"
        fill="url(#mascotBody)"
        stroke="#EFAE2E"
        strokeWidth="5"
        strokeLinejoin="round"
      />

      <circle cx="70" cy="128" r="9" fill="#FF9FB2" opacity="0.5" />
      <circle cx="150" cy="128" r="9" fill="#FF9FB2" opacity="0.5" />

      <g fill="#223A5E">
        <ellipse cx="88" cy="106" rx="7" ry={cheer ? 7 : 8} />
        <ellipse cx="132" cy="106" rx="7" ry={cheer ? 7 : 8} />
      </g>
      <circle cx="90.5" cy="103" r="2.4" fill="#FFFFFF" />
      <circle cx="134.5" cy="103" r="2.4" fill="#FFFFFF" />

      {cheer ? (
        <path d="M96 120c5 9 12 13 14 13s9-4 14-13z" fill="#223A5E" />
      ) : (
        <path
          d="M97 121c4 6 9 9 13 9s9-3 13-9"
          stroke="#223A5E"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  );
}
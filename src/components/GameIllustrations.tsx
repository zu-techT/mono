import React from 'react';

export const PlayerAvatarIllustration: React.FC<{
  avatarId: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  borderColor?: string;
}> = ({ avatarId, size = 'md', borderColor = '#f59e0b' }) => {
  const dims =
    size === 'sm'
      ? 'w-9 h-9'
      : size === 'md'
        ? 'w-12 h-12'
        : size === 'lg'
          ? 'w-14 h-14'
          : 'w-24 h-24';

  const id = avatarId.toLowerCase();

  return (
    <div
      className={`${dims} rounded-full overflow-hidden shrink-0 relative flex items-center justify-center shadow-lg`}
      style={{
        border: `2.5px solid ${borderColor}`,
        background:
          id === 'neha'
            ? 'radial-gradient(circle at 50% 30%, #38bdf8, #1e3a8a)'
            : id === 'rahul'
              ? 'radial-gradient(circle at 50% 30%, #34d399, #065f46)'
              : id === 'priya'
                ? 'radial-gradient(circle at 50% 30%, #f472b6, #701a75)'
                : 'radial-gradient(circle at 50% 30%, #fbbf24, #78350f)',
      }}
    >
      {id === 'neha' ? (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Hijab / headscarf */}
          <path d="M20 95 C20 55 24 22 50 22 C76 22 80 55 80 95 Z" fill="#475569" />
          <path d="M26 95 C26 62 30 30 50 30 C70 30 74 62 74 95 Z" fill="#64748b" />
          {/* Face */}
          <ellipse cx="50" cy="52" rx="17" ry="20" fill="#f3c6a5" />
          {/* Eyes & Smile */}
          <circle cx="43" cy="49" r="2.3" fill="#1e293b" />
          <circle cx="57" cy="49" r="2.3" fill="#1e293b" />
          <path d="M44 60 Q50 65 56 60" stroke="#be123c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      ) : id === 'rahul' ? (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Shoulders */}
          <path d="M18 98 C22 74 78 74 82 98 Z" fill="#0284c7" />
          {/* Neck & Face */}
          <rect x="43" y="64" width="14" height="14" fill="#eab68c" />
          <ellipse cx="50" cy="50" rx="19" ry="22" fill="#f1c29b" />
          {/* Stylish Wavy Hair */}
          <path d="M29 44 C28 24 44 16 56 20 C70 22 73 34 70 45 C65 34 55 30 35 34 Z" fill="#1e1b18" />
          {/* Sunglasses */}
          <rect x="34" y="43" width="14" height="10" rx="3" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="52" y="43" width="14" height="10" rx="3" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
          <line x1="48" y1="47" x2="52" y2="47" stroke="#fbbf24" strokeWidth="2" />
          {/* Confident grin */}
          <path d="M44 60 Q50 65 57 59" stroke="#7c2d12" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </svg>
      ) : id === 'priya' ? (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Long Hair back */}
          <path d="M24 96 C22 50 28 20 50 20 C72 20 78 50 76 96 Z" fill="#27171c" />
          {/* Shoulders */}
          <path d="M22 98 C26 76 74 76 78 98 Z" fill="#ec4899" />
          {/* Face */}
          <ellipse cx="50" cy="51" rx="17.5" ry="20.5" fill="#f4c7a5" />
          {/* Hair bangs */}
          <path d="M31 46 C34 28 50 26 69 44 C64 25 36 24 31 46 Z" fill="#1f1216" />
          {/* Eyes & Lips */}
          <circle cx="43" cy="49" r="2.3" fill="#1e293b" />
          <circle cx="57" cy="49" r="2.3" fill="#1e293b" />
          <path d="M45 60 Q50 65 55 60" stroke="#e11d48" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      ) : (
        /* Default Sma Avatar (Bearded charismatic champion in golden jacket) */
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Golden Jacket */}
          <path d="M16 98 C22 73 78 73 84 98 Z" fill="#d97706" />
          <path d="M36 78 L50 96 L64 78 Z" fill="#fef3c7" />
          {/* Neck & Face */}
          <rect x="43" y="64" width="14" height="14" fill="#d99f76" />
          <ellipse cx="50" cy="50" rx="19" ry="22" fill="#ebB58f" />
          {/* Hair */}
          <path d="M29 45 C27 22 47 15 62 21 C72 25 73 36 70 46 C66 33 52 29 31 37 Z" fill="#1c1917" />
          {/* Trimmed Beard & Mustache */}
          <path
            d="M32 54 C33 67 42 73 50 73 C58 73 67 67 68 54 C65 62 59 66 50 66 C41 66 35 62 32 54 Z"
            fill="#1c1917"
          />
          <path d="M41 59 Q50 55 59 59" stroke="#1c1917" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          {/* Eyes & Smile */}
          <circle cx="42" cy="47" r="2.4" fill="#1c1917" />
          <circle cx="58" cy="47" r="2.4" fill="#1c1917" />
          <path d="M45 61 Q50 65 55 61" stroke="#ffffff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

export const PropertyMansionIllustration: React.FC<{ colorHex?: string; houses?: number }> = ({
  colorHex = '#22c55e',
}) => (
  <svg viewBox="0 0 280 200" className="w-full h-full rounded-xl overflow-hidden">
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="65%" stopColor="#bae6fd" />
        <stop offset="100%" stopColor="#fef3c7" />
      </linearGradient>
      <linearGradient id="wallGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="100%" stopColor="#fde68a" />
      </linearGradient>
    </defs>
    {/* Sky */}
    <rect width="280" height="200" fill="url(#skyGrad)" />
    {/* Soft clouds */}
    <circle cx="65" cy="45" r="22" fill="rgba(255,255,255,0.75)" />
    <circle cx="90" cy="48" r="18" fill="rgba(255,255,255,0.75)" />
    <circle cx="215" cy="38" r="20" fill="rgba(255,255,255,0.7)" />

    {/* Lawn & Driveway */}
    <rect x="0" y="145" width="280" height="55" fill="#16a34a" />
    <path d="M95 200 L125 148 L165 148 L195 200 Z" fill="#cbd5e1" />

    {/* Palm Tree Left */}
    <path d="M34 155 Q40 115 32 82" stroke="#78350f" strokeWidth="6" fill="none" />
    <path d="M32 82 Q10 75 6 92" stroke="#15803d" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M32 82 Q22 60 45 64" stroke="#16a34a" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M32 82 Q55 72 60 88" stroke="#15803d" strokeWidth="5" fill="none" strokeLinecap="round" />

    {/* Luxury Mansion Wings */}
    <rect x="55" y="88" width="175" height="62" rx="3" fill="url(#wallGrad)" stroke="#d97706" strokeWidth="2" />
    {/* Mansion Roof */}
    <polygon points="48,88 142,46 238,88" fill={colorHex} stroke="#78350f" strokeWidth="2.5" />
    {/* Center Grand Portico */}
    <rect x="108" y="72" width="68" height="78" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
    <polygon points="102,72 142,42 182,72" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />

    {/* Glowing Windows & Grand Arch Door */}
    <rect x="70" y="102" width="22" height="26" rx="3" fill="#fbbf24" stroke="#92400e" strokeWidth="1.5" />
    <rect x="192" y="102" width="22" height="26" rx="3" fill="#fbbf24" stroke="#92400e" strokeWidth="1.5" />
    <rect x="128" y="82" width="28" height="20" rx="3" fill="#38bdf8" stroke="#92400e" strokeWidth="1.5" />
    <path d="M128 150 L128 118 A14 14 0 0 1 156 118 L156 150 Z" fill="#b45309" />
  </svg>
);

export const MonopolyLogoEmblem: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const scale = size === 'sm' ? 'scale-75' : size === 'lg' ? 'scale-110' : 'scale-100';
  return (
    <div className={`inline-flex flex-col items-center select-none ${scale}`}>
      {/* Golden Crown */}
      <svg viewBox="0 0 120 50" className="w-20 h-9 -mb-2 drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">
        <polygon
          points="15,45 8,15 36,30 60,6 84,30 112,15 105,45"
          fill="#fbbf24"
          stroke="#92400e"
          strokeWidth="3"
        />
        <circle cx="8" cy="13" r="4" fill="#fde047" />
        <circle cx="60" cy="5" r="5" fill="#fde047" />
        <circle cx="112" cy="13" r="4" fill="#fde047" />
      </svg>
      {/* Red & Gold Beveled Banner */}
      <div className="px-6 py-2 rounded-2xl bg-gradient-to-b from-red-500 via-red-600 to-red-800 border-[3px] border-amber-400 shadow-[0_8px_20px_rgba(0,0,0,0.65)]">
        <span className="font-['Outfit'] font-black text-2xl md:text-3xl tracking-wider text-white drop-shadow-[0_3px_2px_rgba(0,0,0,0.8)]">
          MONOPOLY
        </span>
      </div>
      {/* DELUXE Sub-banner */}
      <div className="-mt-2 px-5 py-0.5 rounded-lg bg-gradient-to-b from-amber-900 to-stone-950 border-2 border-amber-400 shadow-md">
        <span className="font-['Outfit'] font-extrabold text-xs md:text-sm tracking-[0.22em] text-amber-300">
          DELUXE
        </span>
      </div>
    </div>
  );
};

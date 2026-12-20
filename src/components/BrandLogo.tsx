import React from 'react';

interface BrandLogoProps {
  customLogoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark' | 'mark-only';
  className?: string;
}

const SIZE_MAP = {
  sm: { emblem: 'w-10 h-10', title: 'text-base', hindi: 'text-[11px]' },
  md: { emblem: 'w-11 h-11', title: 'text-lg', hindi: 'text-xs' },
  lg: { emblem: 'w-20 h-20', title: 'text-2xl', hindi: 'text-sm' },
  xl: { emblem: 'w-28 h-28', title: 'text-3xl', hindi: 'text-base' },
};

export const BrandEmblem: React.FC<{ customLogoUrl?: string | null; className?: string }> = ({
  customLogoUrl,
  className = 'w-11 h-11',
}) => {
  if (customLogoUrl) {
    return (
      <img
        src={customLogoUrl}
        alt="Rajveer Momos logo"
        referrerPolicy="no-referrer"
        className={`${className} rounded-full object-cover ring-2 ring-[#F7C928] shrink-0 bg-white`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      className={`${className} shrink-0`}
      role="img"
      aria-label="Rajveer Momos Royal Emblem"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="rajveerGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE97D" />
          <stop offset="50%" stopColor="#F7C928" />
          <stop offset="100%" stopColor="#D49B06" />
        </linearGradient>
        <radialGradient id="rajveerRed" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#D10D18" />
          <stop offset="72%" stopColor="#B50912" />
          <stop offset="100%" stopColor="#7C050C" />
        </radialGradient>
      </defs>

      {/* Outer dark & gold crest rings */}
      <circle cx="60" cy="60" r="58" fill="#171313" />
      <circle cx="60" cy="60" r="54.5" fill="none" stroke="url(#rajveerGold)" strokeWidth="2.8" />
      <circle cx="60" cy="60" r="50" fill="url(#rajveerRed)" />
      <circle cx="60" cy="60" r="46.5" fill="none" stroke="url(#rajveerGold)" strokeWidth="0.9" strokeOpacity="0.65" />

      {/* Royal crown */}
      <path
        d="M36 42 L40 27 L50 36 L60 22 L70 36 L80 27 L84 42 Z"
        fill="url(#rajveerGold)"
      />
      <rect x="37" y="43.5" width="46" height="3.8" rx="1.9" fill="url(#rajveerGold)" />
      <circle cx="40" cy="25.5" r="2.1" fill="#FFE97D" />
      <circle cx="60" cy="20.5" r="2.6" fill="#FFE97D" />
      <circle cx="80" cy="25.5" r="2.1" fill="#FFE97D" />

      {/* Subtle steam curls */}
      <path
        d="M49 59 C47 55, 51 53, 49 49.5"
        fill="none"
        stroke="#FFE97D"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeOpacity="0.88"
      />
      <path
        d="M60 57.5 C58 53, 62 51, 60 47.5"
        fill="none"
        stroke="#FFE97D"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M71 59 C69 55, 73 53, 71 49.5"
        fill="none"
        stroke="#FFE97D"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeOpacity="0.88"
      />

      {/* Steaming pleated momo dumpling */}
      <path
        d="M31 82 C31 67, 45 61, 60 59.5 C75 61, 89 67, 89 82 C89 88.5, 76 92, 60 92 C44 92, 31 88.5, 31 82 Z"
        fill="#FFFFFF"
        stroke="url(#rajveerGold)"
        strokeWidth="2.2"
      />
      {/* Pleat ridges */}
      <path d="M60 60.5 L60 79" stroke="#B50912" strokeWidth="1.7" strokeLinecap="round" strokeOpacity="0.72" />
      <path d="M60 61.5 Q50 67 45 81" fill="none" stroke="#B50912" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M60 61.5 Q70 67 75 81" fill="none" stroke="#B50912" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M55 62 Q41 69 37 80" fill="none" stroke="#B50912" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.45" />
      <path d="M65 62 Q79 69 83 80" fill="none" stroke="#B50912" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.45" />
      {/* Base rim highlight */}
      <path
        d="M38 86.5 Q60 91.5 82 86.5"
        fill="none"
        stroke="url(#rajveerGold)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  customLogoUrl,
  size = 'md',
  variant = 'light',
  className = '',
}) => {
  const s = SIZE_MAP[size];

  if (variant === 'mark-only') {
    return <BrandEmblem customLogoUrl={customLogoUrl} className={`${s.emblem} ${className}`} />;
  }

  const titleColor = variant === 'dark' ? 'text-white' : 'text-[#B50912]';
  const hindiColor = variant === 'dark' ? 'text-[#F7C928]' : 'text-[#171313]';

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <BrandEmblem customLogoUrl={customLogoUrl} className={s.emblem} />
      <span className="flex flex-col leading-none text-left">
        <span
          className={`${s.title} font-extrabold tracking-tight whitespace-nowrap ${titleColor}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          Rajveer Momos
        </span>
        <span
          className={`${s.hindi} font-bold tracking-normal whitespace-nowrap mt-0.5 ${hindiColor}`}
          style={{ fontFamily: 'var(--font-hindi)' }}
        >
          राजवीर मोमोज
        </span>
      </span>
    </span>
  );
};

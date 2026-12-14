interface LogoMarkProps {
  className?: string;
}

export function LogoMark({ className = 'w-7 h-7' }: LogoMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="12" fill="currentColor" />
      <circle
        cx="32"
        cy="32"
        r="21"
        stroke="#F8F9F7"
        strokeOpacity="0.28"
        strokeWidth="2"
      />
      <path
        d="M17 40.5C21.5 35.8 26.5 33.4 32 33.4C37.5 33.4 42.5 35.8 47 40.5"
        stroke="#F8F9F7"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M22.5 46C25.5 43.3 28.7 42 32 42C35.3 42 38.5 43.3 41.5 46"
        stroke="#F8F9F7"
        strokeOpacity="0.7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M32 14.5L36.5 28L32 24.8L27.5 28L32 14.5Z" fill="#F8F9F7" />
    </svg>
  );
}

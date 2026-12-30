interface PandaLogoProps {
  className?: string;
}

export default function PandaLogo({ className }: PandaLogoProps) {
  return (
    <svg
      className={`panda-logo ${className ?? ''}`}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="13" cy="21" r="7.5" fill="#211b30" />
      <circle cx="35" cy="21" r="7.5" fill="#211b30" />
      <circle cx="13" cy="21" r="3.3" fill="#6a5364" />
      <circle cx="35" cy="21" r="3.3" fill="#6a5364" />
      <ellipse cx="24" cy="30" rx="16.5" ry="15" fill="#fffdf8" stroke="#e9e1d7" strokeWidth=".7" />
      <ellipse cx="18" cy="27.5" rx="4.3" ry="5.4" transform="rotate(18 18 27.5)" fill="#30283b" />
      <ellipse cx="30" cy="27.5" rx="4.3" ry="5.4" transform="rotate(-18 30 27.5)" fill="#30283b" />
      <circle className="panda-eye-open" cx="18" cy="27.5" r="1.35" fill="#fff" />
      <circle className="panda-eye-open panda-eye-open--right" cx="30" cy="27.5" r="1.35" fill="#fff" />
      <path className="panda-wink panda-wink--right" d="M27.2 28.1q2.8 2.2 5.6 0" fill="none" stroke="#fffdf8" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="15.2" cy="33.8" r="1.6" fill="#f3a5b4" opacity=".8" />
      <circle cx="32.8" cy="33.8" r="1.6" fill="#f3a5b4" opacity=".8" />
      <ellipse cx="24" cy="33" rx="2.4" ry="1.7" fill="#211b30" />
      <path d="M24 34.7c-1.5 2-3.3 2.2-4.8 1.1m4.8-1.1c1.5 2 3.3 2.2 4.8 1.1" fill="none" stroke="#211b30" strokeWidth="1" strokeLinecap="round" />
      <path d="m8 14 16-8 16 8-16 7z" fill="#4a348d" stroke="#f3c65e" strokeWidth=".8" strokeLinejoin="round" />
      <circle cx="24" cy="13.8" r=".9" fill="#f3c65e" />
      <path d="M14 17v3q10 6 20 0v-3" fill="#6048ad" stroke="#f3c65e" strokeWidth=".8" strokeLinejoin="round" />
      <g className="panda-tassel">
        <path d="M39.5 14v8" fill="none" stroke="#f3c65e" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="39.5" cy="23" r="1.6" fill="#f3c65e" />
      </g>
    </svg>
  );
}

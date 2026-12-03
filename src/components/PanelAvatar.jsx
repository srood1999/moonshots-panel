import { useId, useState } from 'react';
import { CHARACTERS } from '../data/panelists';

const CustomAvatar = ({ id }) => {
  const uid = useId();
  const bgId = `gemini-bg-${uid}`;
  const starId = `gemini-star-${uid}`;

  switch (id) {
    case 'alex':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full bg-violet-100 rounded-full">
          <rect x="15" y="70" width="70" height="40" fill="#1e3a8a" rx="20" />
          <polygon points="35,70 65,70 50,90" fill="#bae6fd" />
          <rect x="42" y="60" width="16" height="15" fill="#f5d0b5" />
          <ellipse cx="50" cy="42" rx="22" ry="26" fill="#f5d0b5" />
          <path d="M 28 35 Q 25 45 25 55 L 32 55 Q 32 45 30 35 Z" fill="#5a3b22" />
          <path d="M 72 35 Q 75 45 75 55 L 68 55 Q 68 45 70 35 Z" fill="#5a3b22" />
          <circle cx="42" cy="40" r="2.5" fill="#333" />
          <circle cx="58" cy="40" r="2.5" fill="#333" />
          <path d="M 41 51 Q 50 58 59 51" stroke="#333" strokeWidth="2.5" fill="none" />
          <path d="M 43 52 Q 50 56 57 52" stroke="#fff" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'dave':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full bg-emerald-100 rounded-full">
          <rect x="20" y="70" width="60" height="40" fill="#3b82f6" rx="20" />
          <path d="M 30 70 L 30 100 M 40 70 L 40 100 M 50 70 L 50 100 M 60 70 L 60 100 M 70 70 L 70 100" stroke="#ef4444" strokeWidth="2" opacity="0.5" />
          <path d="M 20 80 L 80 80 M 20 90 L 80 90" stroke="#ef4444" strokeWidth="2" opacity="0.5" />
          <rect x="42" y="60" width="16" height="15" fill="#e8b796" />
          <ellipse cx="50" cy="42" rx="23" ry="25" fill="#e8b796" />
          <path d="M 27 40 Q 25 15 50 15 Q 75 15 73 40 Q 65 25 50 25 Q 35 25 27 40 Z" fill="#9ca3af" />
          <circle cx="42" cy="40" r="2.5" fill="#333" />
          <circle cx="58" cy="40" r="2.5" fill="#333" />
          <path d="M 40 51 Q 50 60 60 51" stroke="#333" strokeWidth="2" fill="none" />
          <path d="M 42 53 Q 50 58 58 53" stroke="#fff" strokeWidth="3" fill="none" />
        </svg>
      );
    case 'salim':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full bg-orange-100 rounded-full">
          <rect x="15" y="70" width="70" height="40" fill="#7dd3fc" rx="20" />
          <polygon points="40,70 60,70 50,85" fill="#ffffff" />
          <rect x="40" y="60" width="20" height="15" fill="#d99c78" />
          <ellipse cx="50" cy="42" rx="24" ry="26" fill="#d99c78" />
          <circle cx="41" cy="40" r="2.5" fill="#333" />
          <circle cx="59" cy="40" r="2.5" fill="#333" />
          <path d="M 40 52 Q 50 62 60 52" stroke="#333" strokeWidth="2.5" fill="none" />
          <path d="M 43 53 Q 50 59 57 53" stroke="#fff" strokeWidth="2.5" fill="none" />
        </svg>
      );
    case 'peter':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full bg-blue-100 rounded-full">
          <rect x="20" y="70" width="60" height="40" fill="#111827" rx="20" />
          <rect x="42" y="60" width="16" height="15" fill="#e0ac86" />
          <ellipse cx="50" cy="42" rx="22" ry="25" fill="#e0ac86" />
          <path d="M 28 40 Q 25 15 50 18 Q 75 15 72 40 Q 65 20 50 25 Q 35 20 28 40 Z" fill="#1f2937" />
          <circle cx="42" cy="41" r="2.5" fill="#333" />
          <circle cx="58" cy="41" r="2.5" fill="#333" />
          <path d="M 42 53 Q 50 57 58 53" stroke="#333" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'emad':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full bg-rose-100 rounded-full">
          <rect x="18" y="70" width="64" height="40" fill="#4b5563" rx="20" />
          <polygon points="42,70 58,70 50,85" fill="#000000" />
          <rect x="42" y="60" width="16" height="15" fill="#b07b57" />
          <ellipse cx="50" cy="44" rx="24" ry="25" fill="#b07b57" />
          <path d="M 24 45 Q 25 15 50 12 Q 75 15 76 45 Q 65 25 50 25 Q 35 25 24 45 Z" fill="#111827" />
          <path d="M 35 20 Q 40 30 50 25 Q 60 30 65 20 Z" fill="#111827" />
          <rect x="30" y="38" width="16" height="10" fill="none" stroke="#e5e7eb" strokeWidth="2" rx="2" />
          <rect x="54" y="38" width="16" height="10" fill="none" stroke="#e5e7eb" strokeWidth="2" rx="2" />
          <line x1="46" y1="43" x2="54" y2="43" stroke="#e5e7eb" strokeWidth="2" />
          <circle cx="38" cy="43" r="2" fill="#333" />
          <circle cx="62" cy="43" r="2" fill="#333" />
          <path d="M 44 56 Q 50 60 56 56" stroke="#333" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'gemini':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full rounded-full">
          <defs>
            <radialGradient id={bgId} cx="30%" cy="25%" r="80%">
              <stop offset="0%" stopColor="#312e81" />
              <stop offset="55%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
            <linearGradient id={starId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="50" fill={`url(#${bgId})`} />
          <path
            d="M50 14 C52 36, 64 48, 86 50 C64 52, 52 64, 50 86 C48 64, 36 52, 14 50 C36 48, 48 36, 50 14 Z"
            fill={`url(#${starId})`}
          />
          <circle cx="73" cy="25" r="4" fill="#fde68a" />
        </svg>
      );
    default:
      return <div className="w-full h-full bg-slate-200 rounded-full" />;
  }
};

export const PanelAvatar = ({ id }) => {
  const [imgError, setImgError] = useState(false);
  const char = CHARACTERS.find((c) => c.id === id);

  if (char?.photo && !imgError) {
    return (
      <img
        src={char.photo}
        alt={char.name}
        onError={() => setImgError(true)}
        className="w-full h-full object-cover rounded-full"
      />
    );
  }
  return <CustomAvatar id={id} />;
};

export const PanelStackAvatar = ({ compact = false }) => {
  const sizeClass = compact ? 'w-7 h-7' : 'w-8 h-8';
  return (
    <div className="flex items-center -space-x-2" aria-hidden="true">
      {CHARACTERS.map((char) => (
        <div
          key={char.id}
          className={`${sizeClass} rounded-full overflow-hidden ring-2 ring-white bg-slate-100 shrink-0`}
        >
          <PanelAvatar id={char.id} />
        </div>
      ))}
    </div>
  );
};

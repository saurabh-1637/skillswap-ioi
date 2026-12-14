import { useState } from 'react';
import type { SkillCategory } from '../../types/skillswap.ts';

interface SkillVisualProps {
  title: string;
  category: SkillCategory;
  imageUrl: string | null;
  className?: string;
}

function CategoryArtSvg({ category }: { category: SkillCategory }) {
  switch (category) {
    case 'Design Systems':
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="dsGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#DCD7FF" />
              <stop offset="100%" stopColor="#9A88F5" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="#EAE6FF" />
          <circle cx="245" cy="52" r="74" fill="#8878EF" fillOpacity="0.18" />
          <rect x="44" y="42" width="118" height="118" rx="18" fill="url(#dsGrad)" fillOpacity="0.72" stroke="#FFFFFF" strokeOpacity="0.85" />
          <rect x="112" y="64" width="144" height="92" rx="16" fill="#FFFFFF" fillOpacity="0.58" stroke="#FFFFFF" />
          <line x1="134" y1="94" x2="228" y2="94" stroke="#6B5BD6" strokeOpacity="0.45" strokeWidth="2" />
          <line x1="134" y1="114" x2="196" y2="114" stroke="#6B5BD6" strokeOpacity="0.28" strokeWidth="2" />
          <circle cx="222" cy="126" r="14" fill="#8878EF" fillOpacity="0.35" />
        </svg>
      );
    case 'Data & Strategy':
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#1C1233" />
          <circle cx="80" cy="145" r="78" fill="#8456D8" fillOpacity="0.24" />
          <path d="M40 142 C 95 142, 110 72, 162 84 C 212 96, 226 42, 282 54" fill="none" stroke="#B69BFF" strokeWidth="2.5" />
          <path d="M40 158 C 102 132, 134 114, 184 120 C 228 125, 245 84, 282 88" fill="none" stroke="#8456D8" strokeOpacity="0.7" strokeWidth="1.5" />
          <circle cx="162" cy="84" r="5" fill="#FFFFFF" />
          <circle cx="282" cy="54" r="5" fill="#B69BFF" />
          <rect x="52" y="34" width="76" height="44" rx="10" fill="#FFFFFF" fillOpacity="0.08" stroke="#FFFFFF" strokeOpacity="0.2" />
        </svg>
      );
    case 'Product Craft':
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#E6E8FC" />
          <circle cx="160" cy="100" r="68" fill="none" stroke="#8878EF" strokeOpacity="0.35" strokeWidth="1.5" />
          <circle cx="160" cy="100" r="44" fill="#FFFFFF" fillOpacity="0.65" stroke="#FFFFFF" />
          <path d="M160 32 L160 168 M92 100 L228 100" stroke="#8878EF" strokeOpacity="0.22" strokeWidth="1" />
          <rect x="132" y="72" width="56" height="56" rx="12" transform="rotate(15 160 100)" fill="#8878EF" fillOpacity="0.22" stroke="#8878EF" strokeOpacity="0.5" />
        </svg>
      );
    case 'Motion & Cinema':
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#18102C" />
          <ellipse cx="160" cy="100" rx="110" ry="44" transform="rotate(-14 160 100)" fill="none" stroke="#B69BFF" strokeOpacity="0.55" strokeWidth="2" />
          <ellipse cx="160" cy="100" rx="82" ry="30" transform="rotate(18 160 100)" fill="none" stroke="#8456D8" strokeOpacity="0.7" strokeWidth="2" />
          <circle cx="160" cy="100" r="24" fill="#B69BFF" fillOpacity="0.28" stroke="#FFFFFF" strokeOpacity="0.4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#19102E" />
          <polygon points="160,34 236,76 236,144 160,180 84,144 84,76" fill="#8456D8" fillOpacity="0.22" stroke="#B69BFF" strokeOpacity="0.55" strokeWidth="1.5" />
          <polygon points="160,60 208,86 208,132 160,156 112,132 112,86" fill="#FFFFFF" fillOpacity="0.08" stroke="#FFFFFF" strokeOpacity="0.28" />
        </svg>
      );
  }
}

export function SkillVisual({
  title,
  category,
  imageUrl,
  className = '',
}: SkillVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#1C1233] ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
        <CategoryArtSvg category={category} />
      </div>
    </div>
  );
}

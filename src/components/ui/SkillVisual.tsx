import { useState } from 'react';
import type { SkillCategory } from '../../types/skillswap.ts';

interface SkillVisualProps {
  title: string;
  category: SkillCategory;
  imageUrl: string | null;
  className?: string;
}

const LEGACY_TO_WISPR_IMAGE: Record<string, string> = {
  '/src/assets/images/skill_design_systems_1797239564201.jpg':
    '/src/assets/images/wispr_design_systems_1797241859459.jpg',
  '/src/assets/images/skill_fullstack_arch_1797239566276.jpg':
    '/src/assets/images/wispr_fullstack_arch_1797241859749.jpg',
  '/src/assets/images/skill_motion_cinema_1797239563800.jpg':
    '/src/assets/images/wispr_motion_cinema_1797241860890.jpg',
};

function CategoryArtSvg({ category }: { category: SkillCategory }) {
  switch (category) {
    case 'Design Systems':
      return (
        <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#DCEBE8" />
          <circle cx="248" cy="54" r="68" fill="#75A9AA" fillOpacity="0.22" />
          <rect x="44" y="42" width="114" height="114" rx="14" fill="#FFFFFF" stroke="#B7CECC" />
          <rect x="116" y="64" width="144" height="90" rx="14" fill="#075B68" fillOpacity="0.94" />
          <line x1="138" y1="94" x2="232" y2="94" stroke="#FEFFEB" strokeOpacity="0.7" strokeWidth="1.75" />
          <line x1="138" y1="114" x2="196" y2="114" stroke="#75A9AA" strokeWidth="1.75" />
          <circle cx="226" cy="128" r="12" fill="#FEFFEB" fillOpacity="0.2" stroke="#FEFFEB" strokeOpacity="0.5" />
        </svg>
      );
    case 'Data & Strategy':
      return (
        <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#E6F1EF" />
          <circle cx="82" cy="146" r="72" fill="#075B68" fillOpacity="0.1" />
          <path d="M36 144 C 95 144, 114 72, 162 84 C 212 96, 226 42, 284 54" fill="none" stroke="#075B68" strokeWidth="2.2" />
          <path d="M36 158 C 102 132, 134 114, 184 120 C 228 125, 245 84, 284 88" fill="none" stroke="#75A9AA" strokeWidth="1.6" />
          <circle cx="162" cy="84" r="5" fill="#075B68" />
          <circle cx="284" cy="54" r="5" fill="#75A9AA" />
          <rect x="48" y="34" width="76" height="44" rx="10" fill="#FFFFFF" stroke="#B7CECC" />
        </svg>
      );
    case 'Product Craft':
      return (
        <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#DCEBE8" />
          <circle cx="160" cy="100" r="66" fill="none" stroke="#75A9AA" strokeOpacity="0.5" strokeWidth="1.25" />
          <circle cx="160" cy="100" r="42" fill="#FFFFFF" stroke="#B7CECC" />
          <path d="M160 34 L160 166 M94 100 L226 100" stroke="#075B68" strokeOpacity="0.18" strokeWidth="1" />
          <rect x="134" y="74" width="52" height="52" rx="10" transform="rotate(14 160 100)" fill="#075B68" fillOpacity="0.14" stroke="#075B68" strokeOpacity="0.55" />
        </svg>
      );
    case 'Motion & Cinema':
      return (
        <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#E8F3F1" />
          <path d="M24 130 C 90 42, 150 158, 224 72 C 254 38, 282 54, 300 84" fill="none" stroke="#075B68" strokeWidth="2.1" />
          <path d="M24 148 C 102 72, 166 164, 240 94 C 266 70, 288 86, 302 108" fill="none" stroke="#75A9AA" strokeWidth="1.5" />
          <circle cx="160" cy="100" r="24" fill="#FFFFFF" stroke="#B7CECC" />
          <circle cx="160" cy="100" r="9" fill="#075B68" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#DCEBE8" />
          <polygon points="160,34 234,74 234,142 160,178 86,142 86,74" fill="#FFFFFF" stroke="#B7CECC" strokeWidth="1.25" />
          <polygon points="160,60 206,86 206,130 160,154 114,130 114,86" fill="#075B68" fillOpacity="0.12" stroke="#075B68" strokeOpacity="0.5" strokeWidth="1.25" />
          <circle cx="160" cy="106" r="10" fill="#075B68" />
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
  const resolvedUrl = imageUrl ? (LEGACY_TO_WISPR_IMAGE[imageUrl] ?? imageUrl) : null;

  if (resolvedUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#DCEBE8] border border-[#BFD5D3]/80 ${className}`}>
        <img
          src={resolvedUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden border border-[#BFD5D3]/80 ${className}`}>
      <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]">
        <CategoryArtSvg category={category} />
      </div>
    </div>
  );
}

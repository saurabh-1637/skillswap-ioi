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
          <rect width="320" height="200" fill="#F5F6E4" />
          <circle cx="248" cy="54" r="68" fill="#639085" fillOpacity="0.14" />
          <rect x="44" y="42" width="114" height="114" rx="14" fill="#FFFFFF" stroke="#D8D8C7" />
          <rect x="116" y="64" width="144" height="90" rx="14" fill="#024F45" fillOpacity="0.92" />
          <line x1="138" y1="94" x2="232" y2="94" stroke="#FEFFEB" strokeOpacity="0.65" strokeWidth="1.75" />
          <line x1="138" y1="114" x2="196" y2="114" stroke="#639085" strokeWidth="1.75" />
          <circle cx="226" cy="128" r="12" fill="#FEFFEB" fillOpacity="0.18" stroke="#FEFFEB" strokeOpacity="0.45" />
        </svg>
      );
    case 'Data & Strategy':
      return (
        <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#FAFBE6" />
          <circle cx="82" cy="146" r="72" fill="#024F45" fillOpacity="0.08" />
          <path d="M36 144 C 95 144, 114 72, 162 84 C 212 96, 226 42, 284 54" fill="none" stroke="#024F45" strokeWidth="2.2" />
          <path d="M36 158 C 102 132, 134 114, 184 120 C 228 125, 245 84, 284 88" fill="none" stroke="#639085" strokeWidth="1.5" />
          <circle cx="162" cy="84" r="5" fill="#024F45" />
          <circle cx="284" cy="54" r="5" fill="#639085" />
          <rect x="48" y="34" width="76" height="44" rx="10" fill="#FFFFFF" stroke="#D8D8C7" />
        </svg>
      );
    case 'Product Craft':
      return (
        <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#F2F4E3" />
          <circle cx="160" cy="100" r="66" fill="none" stroke="#639085" strokeOpacity="0.4" strokeWidth="1.25" />
          <circle cx="160" cy="100" r="42" fill="#FFFFFF" stroke="#D8D8C7" />
          <path d="M160 34 L160 166 M94 100 L226 100" stroke="#024F45" strokeOpacity="0.16" strokeWidth="1" />
          <rect x="134" y="74" width="52" height="52" rx="10" transform="rotate(14 160 100)" fill="#024F45" fillOpacity="0.14" stroke="#024F45" strokeOpacity="0.55" />
        </svg>
      );
    case 'Motion & Cinema':
      return (
        <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#F7F8E8" />
          <path d="M24 130 C 90 42, 150 158, 224 72 C 254 38, 282 54, 300 84" fill="none" stroke="#024F45" strokeWidth="2" />
          <path d="M24 148 C 102 72, 166 164, 240 94 C 266 70, 288 86, 302 108" fill="none" stroke="#639085" strokeWidth="1.5" />
          <circle cx="160" cy="100" r="24" fill="#FFFFFF" stroke="#D8D8C7" />
          <circle cx="160" cy="100" r="9" fill="#024F45" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="200" fill="#F4F5E4" />
          <polygon points="160,34 234,74 234,142 160,178 86,142 86,74" fill="#FFFFFF" stroke="#D8D8C7" strokeWidth="1.25" />
          <polygon points="160,60 206,86 206,130 160,154 114,130 114,86" fill="#024F45" fillOpacity="0.1" stroke="#024F45" strokeOpacity="0.45" strokeWidth="1.25" />
          <circle cx="160" cy="106" r="10" fill="#024F45" />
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
      <div className={`relative overflow-hidden bg-[#FAFBE3] border border-[#D8D8C7]/70 ${className}`}>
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
    <div className={`relative overflow-hidden border border-[#D8D8C7]/70 ${className}`}>
      <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]">
        <CategoryArtSvg category={category} />
      </div>
    </div>
  );
}

import { useState } from 'react';

interface MemberAvatarProps {
  name: string;
  avatarUrl: string | null;
  size?: 'sm' | 'md' | 'lg';
  theme?: 'dark' | 'light';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function MemberAvatar({
  name,
  avatarUrl,
  size = 'md',
  theme = 'light',
}: MemberAvatarProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'lg'
        ? 'w-12 h-12 text-sm'
        : 'w-10 h-10 text-xs';

  const fallbackPalette =
    theme === 'dark'
      ? 'bg-[#251844] text-[#E6DCFF] border border-white/15'
      : 'bg-[#E5E2FB] text-[#352E6E] border border-white/80';

  if (avatarUrl && !failed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} rounded-full object-cover shrink-0 border ${
          theme === 'dark' ? 'border-white/20' : 'border-white/90'
        }`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${dims} rounded-full flex items-center justify-center font-medium tracking-wide shrink-0 ${fallbackPalette}`}
    >
      {getInitials(name)}
    </div>
  );
}

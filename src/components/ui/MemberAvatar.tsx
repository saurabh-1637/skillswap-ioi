import { useState } from 'react';

interface MemberAvatarProps {
  name: string;
  avatarUrl: string | null;
  size?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'forest';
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
    theme === 'forest'
      ? 'bg-[#75A9AA]/30 text-[#FEFFEB] border border-[#FEFFEB]/25'
      : 'bg-[#DCEBE8] text-[#075B68] border border-[#BFD5D3]';

  if (avatarUrl && !failed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} rounded-full object-cover shrink-0 border ${
          theme === 'forest' ? 'border-[#FEFFEB]/30' : 'border-[#BFD5D3]'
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

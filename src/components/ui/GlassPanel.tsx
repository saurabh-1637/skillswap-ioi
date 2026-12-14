import type { ReactNode } from 'react';

interface GlassPanelProps {
  children: ReactNode;
  variant?: 'ivory' | 'white' | 'forest';
  className?: string;
}

export function GlassPanel({
  children,
  variant = 'white',
  className = '',
}: GlassPanelProps) {
  const surfaceClass =
    variant === 'forest'
      ? 'wispr-forest-panel text-[#FEFFEB]'
      : variant === 'ivory'
        ? 'wispr-ivory-glass text-[#172B30]'
        : 'wispr-card text-[#172B30]';

  return (
    <div className={`rounded-[22px] ${surfaceClass} ${className}`}>
      {children}
    </div>
  );
}

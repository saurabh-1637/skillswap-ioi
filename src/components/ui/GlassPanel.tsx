import type { ReactNode } from 'react';

interface GlassPanelProps {
  children: ReactNode;
  variant?: 'dark' | 'light' | 'neu';
  className?: string;
}

export function GlassPanel({
  children,
  variant = 'dark',
  className = '',
}: GlassPanelProps) {
  const surfaceClass =
    variant === 'dark'
      ? 'liquid-glass-dark text-white'
      : variant === 'light'
        ? 'liquid-glass-light text-[#24233B]'
        : 'neu-surface text-[#24233B]';

  return (
    <div className={`rounded-[24px] ${surfaceClass} ${className}`}>
      {children}
    </div>
  );
}

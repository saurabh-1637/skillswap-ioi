import { useRef } from 'react';
import type { ReactNode } from 'react';
import type { MotionValue } from 'motion/react';
import { useReducedMotion, useScroll } from 'motion/react';

interface StickyStorySectionProps {
  id?: string;
  className?: string;
  stickyHeightClassName?: string;
  children: (progress: MotionValue<number>, reducedMotion: boolean) => ReactNode;
}

export function StickyStorySection({
  id,
  className = '',
  stickyHeightClassName = 'lg:min-h-[210vh]',
  children,
}: StickyStorySectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <section
      id={id}
      ref={containerRef}
      className={`relative ${stickyHeightClassName} ${className}`}
    >
      <div className="lg:sticky lg:top-0 lg:min-h-screen lg:flex lg:items-center lg:overflow-hidden">
        {children(scrollYProgress, prefersReduced)}
      </div>
    </section>
  );
}

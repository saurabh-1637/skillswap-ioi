import { useRef } from 'react';
import type { ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { EDITORIAL_EASE } from '../../lib/motionConfig.ts';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  clipReveal?: boolean;
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  yOffset = 24,
  clipReveal = false,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.14 });
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={
        clipReveal
          ? { opacity: 0, y: yOffset, clipPath: 'inset(0 0 12% 0 round 16px)' }
          : { opacity: 0, y: yOffset }
      }
      animate={
        inView
          ? clipReveal
            ? { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0 round 16px)' }
            : { opacity: 1, y: 0 }
          : undefined
      }
      transition={{
        duration: 0.72,
        delay,
        ease: EDITORIAL_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

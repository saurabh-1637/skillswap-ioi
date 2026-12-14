import { useRef } from 'react';
import type { ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

interface ParallaxLayerProps {
  children: ReactNode;
  className?: string;
  offset?: number;
  horizontalOffset?: number;
}

export function ParallaxLayer({
  children,
  className = '',
  offset = 48,
  horizontalOffset = 0,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.6,
  });

  const y = useTransform(smoothProgress, [0, 1], [-offset, offset]);
  const x = useTransform(smoothProgress, [0, 1], [-horizontalOffset, horizontalOffset]);

  if (prefersReduced) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{ y, x }}
        className="hidden md:block will-change-transform"
      >
        {children}
      </motion.div>
      <div className="md:hidden">{children}</div>
    </div>
  );
}

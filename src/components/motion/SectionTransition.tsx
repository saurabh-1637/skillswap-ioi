import { useRef } from 'react';
import type { ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

interface SectionTransitionProps {
  id?: string;
  children: ReactNode;
  className?: string;
}

export function SectionTransition({ id, children, className = '' }: SectionTransitionProps) {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 94%', 'start 32%'],
  });

  const opacity = useTransform(scrollYProgress, [0, 1], [0.85, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.985, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  if (prefersReduced) {
    return (
      <section id={id} ref={ref} className={className}>
        {children}
      </section>
    );
  }

  return (
    <section id={id} ref={ref} className={className}>
      <motion.div style={{ opacity, scale, y }} className="will-change-transform">
        {children}
      </motion.div>
    </section>
  );
}

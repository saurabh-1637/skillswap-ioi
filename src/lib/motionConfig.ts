import type { Transition, Variants } from 'motion/react';

export const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const SPRING_SMOOTH: Transition = {
  type: 'spring',
  stiffness: 180,
  damping: 26,
  mass: 0.85,
};

export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 30,
  mass: 0.7,
};

export const TIMING_FAST: Transition = {
  duration: 0.22,
  ease: EDITORIAL_EASE,
};

export const TIMING_REVEAL: Transition = {
  duration: 0.68,
  ease: EDITORIAL_EASE,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.16 as const,
};

export const STAGGER_CONTAINER: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.05,
    },
  },
};

export const STAGGER_ITEM: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: TIMING_REVEAL,
  },
};

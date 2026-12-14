import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { EDITORIAL_EASE } from '../../lib/motionConfig.ts';

interface AnimatedHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export function AnimatedHeading({
  text,
  as = 'h2',
  className = '',
  delay = 0,
  immediate = false,
}: AnimatedHeadingProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');
  const shouldAnimate = immediate || inView;

  const Tag = as;

  if (prefersReduced) {
    return (
      <Tag className={`font-display text-balance ${className}`}>
        {text}
      </Tag>
    );
  }

  return (
    <div ref={ref}>
      <Tag className={`font-display text-balance ${className}`} aria-label={text}>
        {words.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0"
          >
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: '108%', opacity: 0 }}
              animate={
                shouldAnimate
                  ? { y: '0%', opacity: 1 }
                  : { y: '108%', opacity: 0 }
              }
              transition={{
                duration: 0.72,
                delay: delay + index * 0.055,
                ease: EDITORIAL_EASE,
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}

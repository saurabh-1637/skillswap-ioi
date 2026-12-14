import { useEffect, useState } from 'react';
import { useReducedMotion, useSpring } from 'motion/react';

interface SmoothCounterProps {
  value: number;
  suffix?: string;
  className?: string;
}

export function SmoothCounter({ value, suffix = '', className = '' }: SmoothCounterProps) {
  const prefersReduced = useReducedMotion();
  const spring = useSpring(value, {
    stiffness: 120,
    damping: 22,
    mass: 0.7,
  });
  const [displayValue, setDisplayValue] = useState<number>(value);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }
    spring.set(value);
  }, [value, spring, prefersReduced]);

  useEffect(() => {
    if (prefersReduced) return;
    const unsubscribe = spring.on('change', (latest) => {
      setDisplayValue(Math.round(latest));
    });
    return () => unsubscribe();
  }, [spring, prefersReduced]);

  return (
    <span className={`font-mono-tabular ${className}`}>
      {displayValue}
      {suffix}
    </span>
  );
}

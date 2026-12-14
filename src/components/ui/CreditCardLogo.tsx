import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SPRING_SNAPPY } from '../../lib/motionConfig.ts';

interface CreditCardLogoProps {
  size?: number;
  className?: string;
}

/**
 * Custom SkillSwap credit-wallet card mark styled in the
 * Wispr Notetaker blue-teal (#075B68), mist-teal (#DCEBE8 / #75A9AA), and warm ivory (#FEFFEB) palette.
 */
export function CreditCardLogo({ size = 28, className = '' }: CreditCardLogoProps) {
  const uid = useId().replace(/:/g, '');
  const prefersReduced = useReducedMotion();

  const cardBg = `cc-bg-${uid}`;
  const chipGrad = `cc-chip-${uid}`;

  return (
    <motion.svg
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 36 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      whileHover={prefersReduced ? undefined : { rotate: -3, scale: 1.06 }}
      transition={SPRING_SNAPPY}
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={cardBg} x1="2" y1="2" x2="34" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#075B68" />
          <stop offset="100%" stopColor="#1A7582" />
        </linearGradient>
        <linearGradient id={chipGrad} x1="6" y1="10" x2="14" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEFFEB" />
          <stop offset="100%" stopColor="#DCEBE8" />
        </linearGradient>
      </defs>

      {/* Card frame */}
      <rect
        x="1"
        y="1"
        width="34"
        height="24"
        rx="5"
        fill={`url(#${cardBg})`}
        stroke="#75A9AA"
        strokeWidth="1.2"
      />

      {/* Top subtle mist-teal stripe */}
      <path d="M1.5 7.5 H34.5" stroke="#DCEBE8" strokeOpacity="0.28" strokeWidth="2.2" />

      {/* EMV credit chip */}
      <rect
        x="5.5"
        y="11"
        width="7.5"
        height="5.5"
        rx="1.4"
        fill={`url(#${chipGrad})`}
        stroke="#75A9AA"
        strokeWidth="0.7"
      />
      <path d="M9.25 11 V16.5 M5.5 13.75 H13" stroke="#075B68" strokeOpacity="0.45" strokeWidth="0.65" />

      {/* Twin overlapping SkillSwap credit rings */}
      <circle cx="24.5" cy="17.5" r="3.2" fill="#DCEBE8" fillOpacity="0.88" />
      <circle cx="28.2" cy="17.5" r="3.2" fill="#75A9AA" fillOpacity="0.85" />
    </motion.svg>
  );
}

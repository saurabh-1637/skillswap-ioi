import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SPRING_SNAPPY } from '../../lib/motionConfig.ts';

interface SkillSwapLogoProps {
  size?: number;
  className?: string;
}

/**
 * Interlocking ribbon-knot & dual exchange-pointer logo mark
 * styled in the Wispr Notetaker blue-teal, mist-teal, and warm-ivory palette.
 */
export function SkillSwapLogo({ size = 32, className = '' }: SkillSwapLogoProps) {
  const uid = useId().replace(/:/g, '');
  const prefersReduced = useReducedMotion();

  const tealGrad = `ss-teal-${uid}`;
  const mistGrad = `ss-mist-${uid}`;
  const surfaceGrad = `ss-surface-${uid}`;
  const ivoryGrad = `ss-ivory-${uid}`;

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      whileHover={prefersReduced ? undefined : { rotate: 6, scale: 1.06 }}
      whileTap={prefersReduced ? undefined : { scale: 0.95 }}
      transition={SPRING_SNAPPY}
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={tealGrad} x1="8" y1="12" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#075B68" />
          <stop offset="55%" stopColor="#1D7984" />
          <stop offset="100%" stopColor="#75A9AA" />
        </linearGradient>
        <linearGradient id={mistGrad} x1="12" y1="48" x2="50" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#75A9AA" />
          <stop offset="100%" stopColor="#075B68" />
        </linearGradient>
        <linearGradient id={surfaceGrad} x1="16" y1="10" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEFFEB" />
          <stop offset="50%" stopColor="#DCEBE8" />
          <stop offset="100%" stopColor="#9FC5C5" />
        </linearGradient>
        <linearGradient id={ivoryGrad} x1="20" y1="22" x2="48" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEFFEB" />
          <stop offset="100%" stopColor="#DCEBE8" />
        </linearGradient>
      </defs>

      {/* Bottom-left mist-teal/ivory return loop */}
      <path
        d="M27.5 47.5 C16.5 58.5, 4.5 46.5, 15.5 35.5 L23.5 27.5"
        stroke={`url(#${surfaceGrad})`}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27.5 47.5 C16.5 58.5, 4.5 46.5, 15.5 35.5 L23.5 27.5"
        stroke="#075B68"
        strokeOpacity="0.25"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Top-right mist-teal/ivory loop weaving over */}
      <path
        d="M22.5 28.5 L35.5 15.5 C46.5 4.5, 59.5 17.5, 48.5 28.5 L41.5 35.5"
        stroke={`url(#${surfaceGrad})`}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.5 28.5 L35.5 15.5 C46.5 4.5, 59.5 17.5, 48.5 28.5 L41.5 35.5"
        stroke="#075B68"
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Top-left to bottom-right deep blue-teal ribbon loop */}
      <path
        d="M36.5 16.5 C25.5 5.5, 12.5 18.5, 23.5 29.5 L39.5 45.5 C50.5 56.5, 62.5 43.5, 51.5 32.5 L45 26"
        stroke={`url(#${tealGrad})`}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Lower-left blue-teal cross-weave */}
      <path
        d="M15.5 35.5 L28.5 48.5 C35 55, 43 53, 47.5 47.5"
        stroke={`url(#${mistGrad})`}
        strokeWidth="7.2"
        strokeLinecap="round"
      />

      {/* Crisp inner highlight */}
      <path
        d="M21 24 C17.5 19.5, 21.5 13.5, 28 14.5"
        stroke="#FEFFEB"
        strokeOpacity="0.65"
        strokeWidth="1.35"
        strokeLinecap="round"
      />

      {/* Center dual exchange pointers */}
      <path
        d="M32 37.2 L23.2 28.4 L28.5 31.2 L32 34.4 Z"
        fill="#075B68"
        stroke="#FEFFEB"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <path
        d="M32 37.8 L44.2 25.6 L36.6 35.4 L32 38.4 Z"
        fill={`url(#${ivoryGrad})`}
        stroke="#075B68"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="36.6" r="2.2" fill="#075B68" stroke="#FEFFEB" strokeWidth="0.9" />
    </motion.svg>
  );
}

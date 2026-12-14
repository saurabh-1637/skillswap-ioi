import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SPRING_SNAPPY } from '../../lib/motionConfig.ts';

interface SkillSwapLogoProps {
  size?: number;
  className?: string;
}

/**
 * Interlocking ribbon-knot & dual exchange-pointer logo mark
 * recolored to match the SkillSwap ivory, forest-green, sage, and warm-stone palette.
 */
export function SkillSwapLogo({ size = 32, className = '' }: SkillSwapLogoProps) {
  const uid = useId().replace(/:/g, '');
  const prefersReduced = useReducedMotion();

  const forestGrad = `ss-forest-${uid}`;
  const sageGrad = `ss-sage-${uid}`;
  const stoneGrad = `ss-stone-${uid}`;
  const champagneGrad = `ss-champagne-${uid}`;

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
        <linearGradient id={forestGrad} x1="8" y1="12" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#024F45" />
          <stop offset="52%" stopColor="#1B6D60" />
          <stop offset="100%" stopColor="#639085" />
        </linearGradient>
        <linearGradient id={sageGrad} x1="12" y1="48" x2="50" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#639085" />
          <stop offset="100%" stopColor="#024F45" />
        </linearGradient>
        <linearGradient id={stoneGrad} x1="16" y1="10" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5F3DC" />
          <stop offset="55%" stopColor="#D8D8C7" />
          <stop offset="100%" stopColor="#A9AE97" />
        </linearGradient>
        <linearGradient id={champagneGrad} x1="20" y1="22" x2="48" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ECEAD1" />
          <stop offset="100%" stopColor="#B8BC9F" />
        </linearGradient>
      </defs>

      {/* Bottom-left champagne/stone return loop (back layer) */}
      <path
        d="M27.5 47.5 C16.5 58.5, 4.5 46.5, 15.5 35.5 L23.5 27.5"
        stroke={`url(#${stoneGrad})`}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27.5 47.5 C16.5 58.5, 4.5 46.5, 15.5 35.5 L23.5 27.5"
        stroke="#024F45"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Top-right warm champagne/stone loop weaving over */}
      <path
        d="M22.5 28.5 L35.5 15.5 C46.5 4.5, 59.5 17.5, 48.5 28.5 L41.5 35.5"
        stroke={`url(#${stoneGrad})`}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.5 28.5 L35.5 15.5 C46.5 4.5, 59.5 17.5, 48.5 28.5 L41.5 35.5"
        stroke="#024F45"
        strokeOpacity="0.25"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Top-left to bottom-right forest emerald ribbon loop */}
      <path
        d="M36.5 16.5 C25.5 5.5, 12.5 18.5, 23.5 29.5 L39.5 45.5 C50.5 56.5, 62.5 43.5, 51.5 32.5 L45 26"
        stroke={`url(#${forestGrad})`}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Lower-left emerald cross-weave completing the infinity knot */}
      <path
        d="M15.5 35.5 L28.5 48.5 C35 55, 43 53, 47.5 47.5"
        stroke={`url(#${sageGrad})`}
        strokeWidth="7.2"
        strokeLinecap="round"
      />

      {/* Crisp inner highlight edge on the emerald weave */}
      <path
        d="M21 24 C17.5 19.5, 21.5 13.5, 28 14.5"
        stroke="#FEFFEB"
        strokeOpacity="0.55"
        strokeWidth="1.35"
        strokeLinecap="round"
      />

      {/* Center dual exchange / time-value hands */}
      <path
        d="M32 37.2 L23.2 28.4 L28.5 31.2 L32 34.4 Z"
        fill="#024F45"
        stroke="#FEFFEB"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <path
        d="M32 37.8 L44.2 25.6 L36.6 35.4 L32 38.4 Z"
        fill={`url(#${champagneGrad})`}
        stroke="#024F45"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="36.6" r="2.2" fill="#024F45" stroke="#FEFFEB" strokeWidth="0.9" />
    </motion.svg>
  );
}

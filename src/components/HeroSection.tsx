import { useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { ArrowDownRight, ArrowRight, CheckCircle2, Clock, FileText, Mic, Star } from 'lucide-react';
import { AnimatedHeading } from './motion/AnimatedHeading.tsx';
import { StickyStorySection } from './motion/StickyStorySection.tsx';
import { GlassPanel } from './ui/GlassPanel.tsx';
import { EDITORIAL_EASE, SPRING_SNAPPY } from '../lib/motionConfig.ts';
import type { SkillOffer } from '../types/skillswap.ts';

interface HeroSectionProps {
  featuredOffers: SkillOffer[];
  onExploreSkills: () => void;
  onHowItWorks: () => void;
  onSelectOffer: (offer: SkillOffer) => void;
}

const STORY_PILLARS = [
  {
    index: '01.',
    title: 'Teach what you know',
    description:
      'Publish focused 1-on-1 mentoring sessions with transparent credit rates (1–5 CR) and future calendar slots.',
  },
  {
    index: '02.',
    title: 'Earn verified credits',
    description:
      'Every completed session posts atomically to your ledger starting from 10 credits with zero monetary fees.',
  },
  {
    index: '03.',
    title: 'Learn from peers',
    description:
      'Reserve design critiques, architecture reviews, and motion clinics from vetted community mentors.',
  },
];

const TRANSCRIPT_LINES = [
  {
    time: '00:14',
    speaker: 'Elena · Mentor',
    note: 'Replace heavy drop shadows with 1px mist-teal hairlines and balanced scale.',
  },
  {
    time: '00:48',
    speaker: 'Aarav · Learner',
    note: 'Updated token contrast to #075B68 on #FEFFEB — AA ratio verified across cards.',
  },
  {
    time: '01:22',
    speaker: 'Session Summary',
    note: 'Action takeaway logged · 3 CR settled cleanly upon completion.',
  },
];

function OrganicLineArtwork({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 820"
      className="pointer-events-none absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <motion.path
        d="M-80 650 C 260 520, 480 710, 860 440 C 1140 245, 1340 290, 1520 175"
        fill="none"
        stroke="#75A9AA"
        strokeOpacity="0.34"
        strokeWidth="1.25"
        initial={reducedMotion ? undefined : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.6, ease: EDITORIAL_EASE }}
      />
      <motion.path
        d="M-60 220 C 310 340, 690 140, 1080 390 C 1270 510, 1410 450, 1520 400"
        fill="none"
        stroke="#075B68"
        strokeOpacity="0.16"
        strokeWidth="1"
        initial={reducedMotion ? undefined : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.9, delay: 0.2, ease: EDITORIAL_EASE }}
      />
      <motion.path
        d="M160 790 C 360 660, 520 640, 720 710 C 920 780, 1180 650, 1360 560"
        fill="none"
        stroke="#DCEBE8"
        strokeWidth="1.5"
        initial={reducedMotion ? undefined : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.8, delay: 0.3, ease: EDITORIAL_EASE }}
      />
      {!reducedMotion && (
        <>
          <motion.circle
            cx="860"
            cy="440"
            r="4.5"
            fill="#075B68"
            animate={{ r: [4, 7, 4], opacity: [0.35, 0.72, 0.35] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="1080"
            cy="390"
            r="3.5"
            fill="#75A9AA"
            animate={{ r: [3, 6, 3], opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 5.5, delay: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}
    </svg>
  );
}

function SessionTranscriptPanel({
  reducedMotion,
  className = '',
}: {
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl bg-[#DCEBE8]/65 border border-[#BFD5D3] p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#BFD5D3]">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#075B68]">
          <Mic className="w-3.5 h-3.5 text-[#075B68]" />
          <span>Session Note Capture</span>
        </div>
        <div className="flex items-center gap-1" aria-hidden="true">
          {[10, 16, 12, 18, 11].map((h, i) => (
            <motion.span
              key={i}
              animate={
                reducedMotion
                  ? undefined
                  : { scaleY: [0.45, 1, 0.55, 0.9, 0.45] }
              }
              transition={{
                duration: 1.8,
                delay: i * 0.14,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{ height: `${h}px` }}
              className="w-0.5 rounded-full bg-[#075B68]/70 origin-center"
            />
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-2.5">
        {TRANSCRIPT_LINES.map((line, idx) => (
          <motion.div
            key={line.time}
            initial={reducedMotion ? undefined : { opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.42,
              delay: idx * 0.12,
              ease: EDITORIAL_EASE,
            }}
            className="flex items-start gap-2.5 text-xs"
          >
            <span className="font-mono-tabular text-[11px] font-medium text-[#075B68] shrink-0 pt-0.5">
              {line.time}
            </span>
            <div className="min-w-0">
              <span className="font-semibold text-[#172B30]">{line.speaker}: </span>
              <span className="text-[#425F65] leading-relaxed">{line.note}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function DesktopHeroStage({
  progress,
  reducedMotion,
  featuredOffers,
  onExploreSkills,
  onHowItWorks,
  onSelectOffer,
}: {
  progress: MotionValue<number>;
  reducedMotion: boolean;
  featuredOffers: SkillOffer[];
  onExploreSkills: () => void;
  onHowItWorks: () => void;
  onSelectOffer: (offer: SkillOffer) => void;
}) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const smooth = useSpring(progress, { stiffness: 130, damping: 26, mass: 0.65 });

  // Wispr Notetaker-inspired subtle parallax & horizontal glide
  const backdropY = useTransform(smooth, [0, 1], [0, -75]);
  const visualY = useTransform(smooth, [0, 0.55, 1], [0, -18, 0]);
  const visualScale = useTransform(smooth, [0, 0.55, 1], [1, 0.96, 0.93]);
  const visualX = useTransform(smooth, [0, 0.42, 0.72, 1], ['0%', '0%', '-104%', '-104%']);

  // Stage 1 headline moves cleanly out as Stage 2 glides in
  const heroTextY = useTransform(smooth, [0, 0.36], [0, -72]);
  const heroTextOpacity = useTransform(smooth, [0, 0.34], [1, 0]);

  // Floating glass UI cards
  const card1Y = useTransform(smooth, [0, 0.45, 0.85], [0, -44, -90]);
  const card1Opacity = useTransform(smooth, [0, 0.36, 0.52], [1, 0.9, 0]);

  const card2Y = useTransform(smooth, [0, 0.45, 0.85], [0, -64, -100]);
  const card2Opacity = useTransform(smooth, [0, 0.38, 0.54], [1, 0.9, 0]);

  // Stage 2: How It Works + Animated Transcript chapter
  const storyOpacity = useTransform(smooth, [0.46, 0.66, 1], [0, 1, 1]);
  const storyY = useTransform(smooth, [0.46, 0.68], [40, 0]);
  const leftNoteOpacity = useTransform(smooth, [0.56, 0.76, 1], [0, 1, 1]);
  const leftNoteY = useTransform(smooth, [0.56, 0.76], [24, 0]);

  const cardA = featuredOffers[0];
  const cardB = featuredOffers[1];

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center overflow-hidden bg-[#FEFFEB] pt-24 pb-12 px-6 lg:px-10">
      {/* Subtle mist-teal atmosphere + organic animated SVG lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 w-[620px] h-[520px] rounded-full bg-[#DCEBE8]/55 blur-3xl"
      />
      <motion.div
        style={reducedMotion ? undefined : { y: backdropY }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <OrganicLineArtwork reducedMotion={reducedMotion} />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-[1320px] w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
          {/* Left Editorial Serif Typography */}
          <motion.div
            style={
              reducedMotion
                ? undefined
                : { y: heroTextY, opacity: heroTextOpacity }
            }
            className="lg:col-span-6 relative z-20 will-change-transform"
          >
            <motion.div
              initial={reducedMotion ? undefined : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
              className="flex flex-wrap items-center gap-3 text-sm text-[#425F65] mb-5"
            >
              <span className="font-medium text-[#075B68]">Peer-to-Peer Skill Exchange</span>
              <span aria-hidden="true" className="text-[#BFD5D3]">·</span>
              <span className="font-mono-tabular text-xs font-medium text-[#075B68]">
                Enrolment ID: 2601040003
              </span>
            </motion.div>

            <AnimatedHeading
              as="h1"
              immediate
              text="Learn together. Grow beyond."
              className="text-[clamp(3.25rem,5.6vw,5.4rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#172B30]"
            />

            <motion.p
              initial={reducedMotion ? undefined : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: EDITORIAL_EASE }}
              className="mt-6 max-w-xl text-base sm:text-lg text-[#425F65] leading-[1.65]"
            >
              Share what you know. Discover what you don&apos;t. Exchange skills without exchanging money.
            </motion.p>

            <motion.div
              initial={reducedMotion ? undefined : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.36, ease: EDITORIAL_EASE }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <motion.button
                type="button"
                onClick={onExploreSkills}
                whileHover={reducedMotion ? undefined : { y: -2, scale: 1.02 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                transition={SPRING_SNAPPY}
                className="wispr-btn-sheen group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#075B68] hover:bg-[#054650] text-[#FEFFEB] text-sm font-medium shadow-[0_12px_26px_-10px_rgba(7,91,104,0.48)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Skills</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </motion.button>

              <motion.button
                type="button"
                onClick={onHowItWorks}
                whileHover={reducedMotion ? undefined : { y: -2, scale: 1.015 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                transition={SPRING_SNAPPY}
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#DCEBE8]/65 border border-[#BFD5D3] hover:border-[#75A9AA] text-[#172B30] text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>How It Works</span>
                <ArrowDownRight className="w-4 h-4 text-[#075B68] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Right Visual Frame + Floating Glass UI Cards */}
          <div className="lg:col-span-6 relative flex items-center justify-center min-h-[420px] lg:min-h-[520px]">
            <motion.div
              style={
                reducedMotion
                  ? undefined
                  : { y: visualY, scale: visualScale, x: visualX }
              }
              className="relative w-full max-w-[560px] will-change-transform"
            >
              <div className="aspect-[16/10] rounded-[28px] overflow-hidden wispr-card p-2.5">
                <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-[#DCEBE8]">
                  {!heroImgFailed ? (
                    <img
                      src="/src/assets/images/wispr_hero_editorial_1797241861597.jpg"
                      alt="Warm travertine and ceramic vessels representing balanced peer knowledge exchange"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#DCEBE8] flex items-center justify-center">
                      <div className="w-32 h-32 rounded-full border border-[#75A9AA]/50 bg-[#075B68]/10" />
                    </div>
                  )}
                </div>
              </div>

              {/* Stage 2 Left-Column Floating Transcript Callout */}
              <motion.div
                style={
                  reducedMotion
                    ? undefined
                    : { opacity: leftNoteOpacity, y: leftNoteY }
                }
                className="mt-4 rounded-2xl wispr-glass-card p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#DCEBE8] border border-[#BFD5D3] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-[#075B68]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#172B30] truncate">
                      1-on-1 Session Notes &amp; Credit Escrow
                    </div>
                    <div className="text-[11px] text-[#425F65] truncate">
                      Key takeaways archived · atomic ledger settlement
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono-tabular font-semibold text-[#075B68] shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified
                </span>
              </motion.div>
            </motion.div>

            {/* Floating Glass Skill Exchange Cards */}
            {cardA && (
              <motion.button
                type="button"
                onClick={() => onSelectOffer(cardA)}
                style={
                  reducedMotion
                    ? undefined
                    : { y: card1Y, opacity: card1Opacity }
                }
                initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: [0, -6, 0] }}
                whileHover={reducedMotion ? undefined : { scale: 1.03, y: -4 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{
                  opacity: { duration: 0.7, delay: 0.44, ease: EDITORIAL_EASE },
                  y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="hidden sm:block text-left absolute -top-2 left-0 lg:-left-4 w-[248px] rounded-2xl wispr-glass-card p-4 hover:border-[#075B68]/45 transition-colors cursor-pointer will-change-transform"
              >
                <div className="text-xs font-medium text-[#075B68] truncate">{cardA.category}</div>
                <div className="mt-1 text-sm font-medium text-[#172B30] line-clamp-1">
                  {cardA.title}
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-[#425F65]">
                  <span className="truncate">{cardA.mentorName}</span>
                  <span className="font-mono-tabular font-semibold text-[#075B68] shrink-0">
                    {cardA.creditPrice} CR
                  </span>
                </div>
              </motion.button>
            )}

            {cardB && (
              <motion.button
                type="button"
                onClick={() => onSelectOffer(cardB)}
                style={
                  reducedMotion
                    ? undefined
                    : { y: card2Y, opacity: card2Opacity }
                }
                initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: [0, 6, 0] }}
                whileHover={reducedMotion ? undefined : { scale: 1.03, y: -4 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{
                  opacity: { duration: 0.7, delay: 0.54, ease: EDITORIAL_EASE },
                  y: { duration: 6.2, delay: 0.6, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="hidden sm:block text-left absolute bottom-2 right-0 w-[256px] rounded-2xl wispr-glass-card p-4 hover:border-[#075B68]/45 transition-colors cursor-pointer will-change-transform"
              >
                <div className="flex items-center justify-between text-xs text-[#425F65]">
                  <span>{cardB.level}</span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular font-medium text-[#075B68]">
                    <Star className="w-3 h-3 fill-[#075B68] text-[#075B68]" />
                    {cardB.ratingAvg.toFixed(1)}
                  </span>
                </div>
                <div className="mt-1 text-sm font-medium text-[#172B30] line-clamp-1">
                  {cardB.title}
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-[#425F65]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#75A9AA]" />
                    {cardB.durationMinutes} min
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#075B68]">
                    {cardB.creditPrice} CR
                  </span>
                </div>
              </motion.button>
            )}
          </div>
        </div>

        {/* Stage 2: Sticky Scroll Chapter ("How SkillSwap Works" + Animated Transcript) */}
        <motion.div
          style={
            reducedMotion
              ? undefined
              : { opacity: storyOpacity, y: storyY }
          }
          className="hidden lg:block lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:w-[46%] z-30 pointer-events-auto will-change-transform"
        >
          <GlassPanel variant="white" className="p-7">
            <p className="text-xs font-medium tracking-wide text-[#075B68] mb-1.5">
              How SkillSwap Works
            </p>
            <h2 className="font-display text-3xl font-normal text-[#172B30] leading-tight text-balance">
              Focused mentoring with living session notes.
            </h2>

            <SessionTranscriptPanel reducedMotion={reducedMotion} className="mt-5" />

            <div className="mt-5 space-y-4">
              {STORY_PILLARS.map((pillar) => (
                <div
                  key={pillar.index}
                  className="pt-3.5 first:pt-0 border-t first:border-t-0 border-[#BFD5D3]"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono-tabular text-xs font-medium text-[#075B68]">
                      {pillar.index}
                    </span>
                    <h3 className="font-display text-lg font-medium text-[#172B30]">
                      {pillar.title}
                    </h3>
                  </div>
                  <p className="mt-1 pl-6 text-xs text-[#425F65] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-[#BFD5D3] flex items-center justify-between">
              <span className="text-xs text-[#425F65]">
                Every credit move reconciled to your ledger
              </span>
              <button
                type="button"
                onClick={onExploreSkills}
                className="text-sm font-medium text-[#075B68] hover:text-[#054650] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Browse Marketplace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </GlassPanel>
        </motion.div>
      </div>
    </div>
  );
}

export function HeroSection({
  featuredOffers,
  onExploreSkills,
  onHowItWorks,
  onSelectOffer,
}: HeroSectionProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const { scrollY } = useScroll();
  const mobileParallax = useTransform(scrollY, [0, 500], [0, 28]);

  return (
    <div id="top" className="bg-[#FEFFEB] border-b border-[#BFD5D3]">
      {/* Desktop Sticky Scroll Storytelling */}
      <div className="hidden lg:block">
        <StickyStorySection stickyHeightClassName="lg:min-h-[215vh]">
          {(progress, reduced) => (
            <DesktopHeroStage
              progress={progress}
              reducedMotion={reduced}
              featuredOffers={featuredOffers}
              onExploreSkills={onExploreSkills}
              onHowItWorks={onHowItWorks}
              onSelectOffer={onSelectOffer}
            />
          )}
        </StickyStorySection>
      </div>

      {/* Mobile & Tablet Clean Responsive Hero */}
      <div className="lg:hidden relative overflow-hidden px-4 sm:px-6 pt-28 pb-14 bg-[#FEFFEB]">
        <OrganicLineArtwork reducedMotion={prefersReduced} />
        <div className="relative z-10 mx-auto max-w-3xl">
          <p className="text-xs sm:text-sm font-medium text-[#075B68] mb-3">
            Peer-to-Peer Skill Exchange · Enrolment ID: 2601040003
          </p>
          <AnimatedHeading
            as="h1"
            immediate
            text="Learn together. Grow beyond."
            className="text-[clamp(2.5rem,9vw,4rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#172B30]"
          />
          <p className="mt-5 text-base text-[#425F65] leading-relaxed">
            Share what you know. Discover what you don&apos;t. Exchange skills without exchanging money.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              onClick={onExploreSkills}
              whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.02 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              transition={SPRING_SNAPPY}
              className="wispr-btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#075B68] hover:bg-[#054650] text-[#FEFFEB] text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Skills</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              type="button"
              onClick={onHowItWorks}
              whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.015 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              transition={SPRING_SNAPPY}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#BFD5D3] text-[#172B30] text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>How It Works</span>
            </motion.button>
          </div>

          <motion.div
            style={prefersReduced ? undefined : { y: mobileParallax }}
            className="mt-10 rounded-2xl overflow-hidden wispr-card p-1.5"
          >
            <img
              src="/src/assets/images/wispr_hero_editorial_1797241861597.jpg"
              alt="Warm travertine and ceramic vessels representing balanced peer knowledge exchange"
              referrerPolicy="no-referrer"
              className="w-full aspect-[16/9] object-cover rounded-xl"
            />
          </motion.div>
        </div>
      </div>

      {/* How It Works & Animated Session Transcript Mobile/Tablet Section */}
      <section
        id="how-it-works"
        className="lg:hidden bg-[#DCEBE8]/55 px-4 sm:px-6 py-12 border-t border-[#BFD5D3]"
      >
        <div className="mx-auto max-w-3xl space-y-5">
          <p className="text-xs font-medium text-[#075B68]">How SkillSwap Works</p>
          <h2 className="font-display text-3xl font-normal text-[#172B30] text-balance">
            Focused mentoring with living session notes.
          </h2>

          <SessionTranscriptPanel reducedMotion={prefersReduced} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {STORY_PILLARS.map((pillar) => (
              <GlassPanel key={pillar.index} variant="white" className="p-5">
                <div className="font-mono-tabular text-xs font-medium text-[#075B68]">
                  {pillar.index}
                </div>
                <h3 className="mt-2 font-display text-lg font-medium text-[#172B30]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-xs text-[#425F65] leading-relaxed">
                  {pillar.description}
                </p>
              </GlassPanel>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

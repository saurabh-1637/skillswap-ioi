import { useState } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { ArrowDownRight, ArrowRight, Clock, Star } from 'lucide-react';
import { AnimatedHeading } from './motion/AnimatedHeading.tsx';
import { StickyStorySection } from './motion/StickyStorySection.tsx';
import { GlassPanel } from './ui/GlassPanel.tsx';
import { EDITORIAL_EASE } from '../lib/motionConfig.ts';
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
    title: 'Teach What You Know',
    description:
      'Publish focused 1-on-1 mentoring sessions with transparent credit rates and open calendar slots.',
  },
  {
    index: '02.',
    title: 'Earn Verified Credits',
    description:
      'Every completed session posts atomically to your personal wallet ledger with zero monetary fees.',
  },
  {
    index: '03.',
    title: 'Learn From Peers',
    description:
      'Book architecture reviews, design critiques, and motion workshops from verified community mentors.',
  },
];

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
  const [prismFailed, setPrismFailed] = useState(false);

  const smooth = useSpring(progress, { stiffness: 130, damping: 26, mass: 0.65 });

  // Atmospheric gradient parallax
  const glowY = useTransform(smooth, [0, 1], [0, -110]);
  const prismY = useTransform(smooth, [0, 0.55, 1], [0, -20, 0]);
  const prismScale = useTransform(smooth, [0, 0.55, 1], [1, 0.94, 0.9]);
  const prismX = useTransform(smooth, [0, 0.42, 0.72, 1], ['0%', '0%', '-104%', '-104%']);

  // Stage 1: Hero headline moves upward and fades
  const heroTextY = useTransform(smooth, [0, 0.36], [0, -90]);
  const heroTextOpacity = useTransform(smooth, [0, 0.34], [1, 0]);

  // Floating skill cards rearrange across scroll
  const card1Y = useTransform(smooth, [0, 0.45, 0.85], [0, -56, -120]);
  const card1X = useTransform(smooth, [0, 0.45], [0, -24]);
  const card1Opacity = useTransform(smooth, [0, 0.36, 0.52], [1, 0.9, 0]);

  const card2Y = useTransform(smooth, [0, 0.45, 0.85], [0, -84, -140]);
  const card2X = useTransform(smooth, [0, 0.45], [0, 24]);
  const card2Opacity = useTransform(smooth, [0, 0.38, 0.54], [1, 0.9, 0]);

  const card3Y = useTransform(smooth, [0, 0.45, 0.85], [0, -40, -100]);
  const card3Opacity = useTransform(smooth, [0, 0.34, 0.5], [1, 0.85, 0]);

  // Stage 2: How It Works storytelling layer enters smoothly
  const storyOpacity = useTransform(smooth, [0.46, 0.66, 1], [0, 1, 1]);
  const storyY = useTransform(smooth, [0.46, 0.68], [48, 0]);

  const cardA = featuredOffers[0];
  const cardB = featuredOffers[1];
  const cardC = featuredOffers[2];

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center overflow-hidden bg-[#10091F] pt-20 pb-12 px-6 lg:px-10">
      {/* Background atmospheric lighting & orbital curves */}
      <motion.div
        aria-hidden="true"
        style={reducedMotion ? undefined : { y: glowY }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[920px] h-[540px] rounded-full bg-[#8456D8]/24 blur-[140px]" />
        <div className="absolute bottom-[-18%] right-[-8%] w-[640px] h-[460px] rounded-full bg-[#B69BFF]/14 blur-[130px]" />
        <svg
          viewBox="0 0 1440 820"
          className="absolute inset-0 w-full h-full opacity-35"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M-120 620 C 260 440, 560 720, 960 410 C 1220 205, 1380 280, 1560 160"
            fill="none"
            stroke="#B69BFF"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
          <path
            d="M-80 210 C 310 350, 720 120, 1120 380 C 1300 495, 1420 440, 1540 390"
            fill="none"
            stroke="#8456D8"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          <circle cx="310" cy="240" r="2" fill="#B69BFF" fillOpacity="0.65" />
          <circle cx="1115" cy="190" r="2.5" fill="#FFFFFF" fillOpacity="0.55" />
          <circle cx="960" cy="410" r="2" fill="#B69BFF" fillOpacity="0.7" />
          <circle cx="460" cy="610" r="1.5" fill="#FFFFFF" fillOpacity="0.45" />
        </svg>
      </motion.div>

      <div className="relative z-10 mx-auto max-w-[1320px] w-full">
        {/* Stage 1: Editorial Hero Headline + Central 3D Sculptural Prism + Floating Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-8">
          {/* Left Editorial Typography */}
          <motion.div
            style={
              reducedMotion
                ? undefined
                : { y: heroTextY, opacity: heroTextOpacity }
            }
            className="lg:col-span-6 relative z-20 will-change-transform"
          >
            <motion.p
              initial={reducedMotion ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
              className="text-sm text-[#B69BFF] tracking-wide mb-5"
            >
              Peer-to-Peer Knowledge Exchange
            </motion.p>

            <AnimatedHeading
              as="h1"
              immediate
              text="Learn Together. Grow Beyond."
              className="text-[clamp(2.9rem,5.4vw,5.15rem)] font-extralight leading-[1.03] tracking-[-0.025em] text-white"
            />

            <motion.p
              initial={reducedMotion ? undefined : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: EDITORIAL_EASE }}
              className="mt-6 max-w-lg text-base sm:text-lg text-white/74 leading-relaxed font-normal"
            >
              Your skills have value. Exchange knowledge, not money.
            </motion.p>

            <motion.div
              initial={reducedMotion ? undefined : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.38, ease: EDITORIAL_EASE }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={onExploreSkills}
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#8456D8] to-[#8878EF] text-white text-sm font-medium shadow-[0_14px_32px_-8px_rgba(132,86,216,0.65)] hover:brightness-110 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Skills</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={onHowItWorks}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl liquid-glass-dark text-white/90 hover:text-white text-sm font-medium active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>How It Works</span>
                <ArrowDownRight className="w-4 h-4 text-[#B69BFF]" />
              </button>
            </motion.div>
          </motion.div>

          {/* Right/Center Layered Visual + Floating Skill Cards */}
          <div className="lg:col-span-6 relative flex items-center justify-center min-h-[380px] lg:min-h-[500px]">
            <motion.div
              style={
                reducedMotion
                  ? undefined
                  : { y: prismY, scale: prismScale, x: prismX }
              }
              className="relative w-full max-w-[540px] aspect-[16/10] rounded-[28px] overflow-hidden liquid-glass-dark p-2 will-change-transform"
            >
              <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-[#1C1233]">
                {!prismFailed ? (
                  <img
                    src="/src/assets/images/hero_knowledge_prism_1797239564745.jpg"
                    alt="Sculptural glass prisms representing peer knowledge exchange"
                    referrerPolicy="no-referrer"
                    onError={() => setPrismFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#1C1233] via-[#2F1B57] to-[#10091F] flex items-center justify-center">
                    <div className="w-36 h-36 rounded-full border border-[#B69BFF]/40 bg-[#8456D8]/20 backdrop-blur-xl" />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10091F]/65 via-transparent to-transparent" />
              </div>
            </motion.div>

            {/* Floating Translucent Skill Cards */}
            {cardA && (
              <motion.button
                type="button"
                onClick={() => onSelectOffer(cardA)}
                style={
                  reducedMotion
                    ? undefined
                    : { y: card1Y, x: card1X, opacity: card1Opacity }
                }
                initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.45, ease: EDITORIAL_EASE }}
                className="hidden sm:block text-left absolute -top-4 left-0 lg:-left-4 w-[240px] rounded-2xl liquid-glass-dark p-4 hover:border-[#B69BFF]/45 transition-colors cursor-pointer will-change-transform"
              >
                <div className="text-xs text-[#B69BFF] truncate">{cardA.category}</div>
                <div className="mt-1 text-sm font-medium text-white line-clamp-1">{cardA.title}</div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-white/70">
                  <span className="truncate">{cardA.mentorName}</span>
                  <span className="font-mono-tabular text-white font-medium shrink-0">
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
                    : { y: card2Y, x: card2X, opacity: card2Opacity }
                }
                initial={reducedMotion ? undefined : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.56, ease: EDITORIAL_EASE }}
                className="hidden sm:block text-left absolute -bottom-5 right-0 w-[250px] rounded-2xl liquid-glass-dark p-4 hover:border-[#B69BFF]/45 transition-colors cursor-pointer will-change-transform"
              >
                <div className="flex items-center justify-between text-xs text-white/65">
                  <span>{cardB.level}</span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular text-[#D8C7FF]">
                    <Star className="w-3 h-3 fill-[#B69BFF] text-[#B69BFF]" />
                    {cardB.ratingAvg.toFixed(1)}
                  </span>
                </div>
                <div className="mt-1 text-sm font-medium text-white line-clamp-1">{cardB.title}</div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-white/70">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#B69BFF]" />
                    {cardB.durationMinutes} min
                  </span>
                  <span className="font-mono-tabular text-white font-medium">
                    {cardB.creditPrice} CR
                  </span>
                </div>
              </motion.button>
            )}

            {cardC && (
              <motion.button
                type="button"
                onClick={() => onSelectOffer(cardC)}
                style={
                  reducedMotion
                    ? undefined
                    : { y: card3Y, opacity: card3Opacity }
                }
                initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.65, ease: EDITORIAL_EASE }}
                className="hidden xl:block text-left absolute top-6 right-0 w-[210px] rounded-2xl liquid-glass-dark p-3.5 hover:border-[#B69BFF]/45 transition-colors cursor-pointer will-change-transform"
              >
                <div className="text-xs text-[#B69BFF] truncate">{cardC.category}</div>
                <div className="mt-1 text-xs font-medium text-white line-clamp-1">{cardC.title}</div>
                <div className="mt-2 font-mono-tabular text-xs text-white/75">
                  {cardC.availableSlots} slots open · {cardC.creditPrice} CR
                </div>
              </motion.button>
            )}
          </div>
        </div>

        {/* Stage 2: Sticky Scroll Storytelling Overlay ("How It Works") */}
        <motion.div
          style={
            reducedMotion
              ? undefined
              : { opacity: storyOpacity, y: storyY }
          }
          className="hidden lg:block lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:w-[46%] z-30 pointer-events-auto will-change-transform"
        >
          <GlassPanel variant="dark" className="p-8">
            <p className="text-sm text-[#B69BFF] mb-2">How SkillSwap Works</p>
            <h2 className="font-display text-3xl font-light text-white tracking-tight text-balance">
              A balanced credit economy built on shared mastery.
            </h2>

            <div className="mt-7 space-y-6">
              {STORY_PILLARS.map((pillar) => (
                <div
                  key={pillar.index}
                  className="pt-5 first:pt-0 border-t first:border-t-0 border-white/10"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-tabular text-xs text-[#B69BFF]">{pillar.index}</span>
                    <h3 className="font-display text-lg font-normal text-white">{pillar.title}</h3>
                  </div>
                  <p className="mt-1.5 pl-7 text-sm text-white/70 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 pt-5 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-white/60">
                Atomic SQLite ledger reconciliation on every session
              </span>
              <button
                type="button"
                onClick={onExploreSkills}
                className="text-sm font-medium text-[#B69BFF] hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const mobileParallax = useTransform(scrollY, [0, 500], [0, 36]);

  return (
    <div id="top" className="bg-[#10091F]">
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

      {/* Mobile & Tablet Clean Responsive Hero (no excessive sticky) */}
      <div className="lg:hidden relative overflow-hidden px-4 sm:px-6 pt-24 pb-14 bg-[#10091F]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[360px] rounded-full bg-[#8456D8]/24 blur-[110px]"
        />
        <div className="relative z-10 mx-auto max-w-3xl">
          <p className="text-xs sm:text-sm text-[#B69BFF] mb-4">
            Peer-to-Peer Knowledge Exchange
          </p>
          <AnimatedHeading
            as="h1"
            immediate
            text="Learn Together. Grow Beyond."
            className="text-[clamp(2.4rem,8vw,3.75rem)] font-extralight leading-[1.05] tracking-[-0.025em] text-white"
          />
          <p className="mt-5 text-base text-white/75 leading-relaxed">
            Your skills have value. Exchange knowledge, not money.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExploreSkills}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#8456D8] to-[#8878EF] text-white text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Skills</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onHowItWorks}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl liquid-glass-dark text-white/90 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>How It Works</span>
            </button>
          </div>

          <motion.div
            style={prefersReduced ? undefined : { y: mobileParallax }}
            className="mt-10 rounded-2xl overflow-hidden liquid-glass-dark p-1.5"
          >
            <img
              src="/src/assets/images/hero_knowledge_prism_1797239564745.jpg"
              alt="Sculptural glass prisms representing peer knowledge exchange"
              referrerPolicy="no-referrer"
              className="w-full aspect-[16/9] object-cover rounded-xl"
            />
          </motion.div>
        </div>
      </div>

      {/* How It Works Mobile/Tablet Anchor Section */}
      <section
        id="how-it-works"
        className="lg:hidden bg-[#160D2B] px-4 sm:px-6 py-12 border-t border-white/10"
      >
        <div className="mx-auto max-w-3xl space-y-5">
          <p className="text-xs text-[#B69BFF]">How SkillSwap Works</p>
          <h2 className="font-display text-2xl font-light text-white text-balance">
            A balanced credit economy built on shared mastery.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {STORY_PILLARS.map((pillar) => (
              <GlassPanel key={pillar.index} variant="dark" className="p-5">
                <div className="font-mono-tabular text-xs text-[#B69BFF]">{pillar.index}</div>
                <h3 className="mt-2 font-display text-base font-normal text-white">{pillar.title}</h3>
                <p className="mt-1.5 text-xs text-white/70 leading-relaxed">{pillar.description}</p>
              </GlassPanel>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  Rows2,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import type { Member, SkillCategory, SkillLevel, SkillOffer } from '../types/skillswap.ts';
import { AnimatedHeading } from './motion/AnimatedHeading.tsx';
import { ScrollReveal } from './motion/ScrollReveal.tsx';
import { SectionTransition } from './motion/SectionTransition.tsx';
import { SmoothCounter } from './motion/SmoothCounter.tsx';
import { FloatingCard } from './ui/FloatingCard.tsx';
import { MemberAvatar } from './ui/MemberAvatar.tsx';
import { SkillVisual } from './ui/SkillVisual.tsx';
import { EDITORIAL_EASE, SPRING_SNAPPY } from '../lib/motionConfig.ts';

interface MarketplaceSectionProps {
  offers: SkillOffer[];
  activeMember: Member | null;
  isLoading: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  search: string;
  category: string;
  level: string;
  sort: string;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onLevelChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onBookOffer: (offer: SkillOffer) => void;
}

const CATEGORIES: ('All' | SkillCategory)[] = [
  'All',
  'Design Systems',
  'Engineering',
  'Motion & Cinema',
  'Product Craft',
  'Data & Strategy',
];

const LEVELS: ('All' | SkillLevel)[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

function MarketplaceOfferCard({
  offer,
  index,
  activeMember,
  prefersReduced,
  onBookOffer,
}: {
  offer: SkillOffer;
  index: number;
  activeMember: Member | null;
  prefersReduced: boolean;
  onBookOffer: (offer: SkillOffer) => void;
}) {
  const isOwnOffer = activeMember?.id === offer.mentorId;
  const noSlots = offer.availableSlots <= 0;

  return (
    <motion.div
      layout={!prefersReduced}
      initial={prefersReduced ? undefined : { opacity: 0, y: 20, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.44,
        delay: Math.min((index % 6) * 0.05, 0.25),
        ease: EDITORIAL_EASE,
      }}
      className="w-[280px] sm:w-[344px] lg:w-[376px] shrink-0 snap-start"
    >
      <FloatingCard className="group h-full" magnetic={false}>
        <article className="h-full wispr-card rounded-[22px] p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:border-[#75A9AA] hover:shadow-[0_24px_46px_-22px_rgba(7,91,104,0.28)]">
          <div>
            <SkillVisual
              title={offer.title}
              category={offer.category}
              imageUrl={offer.imageUrl}
              className="h-44 w-full rounded-[16px]"
            />

            {/* Unboxed Metadata Row */}
            <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#425F65]">
              <div className="flex items-center gap-1.5 truncate">
                <span className="font-semibold text-[#075B68]">{offer.category}</span>
                <span aria-hidden="true">·</span>
                <span>{offer.level}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular">
                  <Clock className="w-3 h-3 text-[#75A9AA]" />
                  {offer.durationMinutes}m
                </span>
              </div>
              <div className="inline-flex items-center gap-1 font-mono-tabular text-[#172B30] shrink-0">
                <Star className="w-3.5 h-3.5 fill-[#075B68] text-[#075B68]" />
                <span>{offer.ratingCount > 0 ? offer.ratingAvg.toFixed(1) : 'New'}</span>
                {offer.ratingCount > 0 && (
                  <span className="text-[#425F65]">({offer.ratingCount})</span>
                )}
              </div>
            </div>

            <h3 className="mt-2.5 font-display text-2xl font-medium text-[#172B30] leading-snug line-clamp-2 group-hover:text-[#075B68] transition-colors">
              {offer.title}
            </h3>
            <p className="mt-2 text-sm text-[#425F65] leading-relaxed line-clamp-2">
              {offer.description}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#BFD5D3]">
            {/* Mentor Row */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <MemberAvatar
                  name={offer.mentorName}
                  avatarUrl={offer.mentorAvatarUrl}
                  size="sm"
                  theme="light"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#172B30] truncate">
                    {offer.mentorName}
                  </div>
                  <div className="text-[11px] text-[#425F65] truncate">{offer.mentorRole}</div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="font-mono-tabular text-lg font-semibold text-[#075B68]">
                  {offer.creditPrice} CR
                </div>
                <div
                  className={`font-mono-tabular text-[11px] ${
                    noSlots ? 'text-rose-700 font-medium' : 'text-[#425F65]'
                  }`}
                >
                  {noSlots
                    ? 'Fully Booked'
                    : `${offer.availableSlots} ${offer.availableSlots === 1 ? 'slot' : 'slots'} open`}
                </div>
              </div>
            </div>

            {/* Animated Book Action */}
            <div className="mt-4">
              <motion.button
                type="button"
                onClick={() => onBookOffer(offer)}
                disabled={noSlots}
                whileHover={prefersReduced || noSlots ? undefined : { y: -1.5, scale: 1.01 }}
                whileTap={prefersReduced || noSlots ? undefined : { scale: 0.975 }}
                transition={SPRING_SNAPPY}
                className={`group/btn w-full py-2.5 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors duration-200 whitespace-nowrap cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                  isOwnOffer
                    ? 'bg-[#DCEBE8]/65 hover:bg-[#DCEBE8] border border-[#BFD5D3] text-[#172B30]'
                    : 'wispr-btn-sheen bg-[#075B68] hover:bg-[#054650] text-[#FEFFEB] shadow-[0_10px_22px_-12px_rgba(7,91,104,0.55)]'
                }`}
              >
                <span>
                  {noSlots
                    ? 'Fully Booked'
                    : isOwnOffer
                      ? 'Your Offer (Inspect)'
                      : 'Book Session'}
                </span>
                {!noSlots && (
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                )}
              </motion.button>
            </div>
          </div>
        </article>
      </FloatingCard>
    </motion.div>
  );
}

export function MarketplaceSection({
  offers,
  activeMember,
  isLoading,
  errorMessage,
  onRetry,
  search,
  category,
  level,
  sort,
  onSearchChange,
  onCategoryChange,
  onLevelChange,
  onSortChange,
  onBookOffer,
}: MarketplaceSectionProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const hasFilters = search.trim() !== '' || category !== 'All' || level !== 'All';

  const [rowLayout, setRowLayout] = useState<'2-row' | '1-row'>('2-row');
  const galleryRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const trackX = useMotionValue(0);
  const [translateX, setTranslateX] = useState(0);
  const [maxOffset, setMaxOffset] = useState(0);

  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.7,
  });
  const row1ParallaxX = useTransform(smoothScroll, [0, 1], [18, -18]);
  const row2ParallaxX = useTransform(smoothScroll, [0, 1], [-18, 18]);

  const effectiveTwoRows = rowLayout === '2-row' && offers.length > 4;

  const { topRowOffers, bottomRowOffers } = useMemo(() => {
    if (!effectiveTwoRows) {
      return { topRowOffers: offers, bottomRowOffers: [] as SkillOffer[] };
    }
    const top: SkillOffer[] = [];
    const bottom: SkillOffer[] = [];
    offers.forEach((offer, idx) => {
      if (idx % 2 === 0) top.push(offer);
      else bottom.push(offer);
    });
    return { topRowOffers: top, bottomRowOffers: bottom };
  }, [offers, effectiveTwoRows]);

  useEffect(() => {
    setTranslateX(0);
  }, [search, category, level, sort, rowLayout]);

  useEffect(() => {
    const measure = () => {
      if (!viewportRef.current || !trackRef.current) return;
      const max = Math.max(0, trackRef.current.scrollWidth - viewportRef.current.clientWidth);
      setMaxOffset(max);
      setTranslateX((prev) => Math.min(prev, max));
    };
    measure();
    const raf = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [offers.length, rowLayout]);

  useEffect(() => {
    if (prefersReduced) {
      trackX.set(-translateX);
      return;
    }
    const ctrl = animate(trackX, -translateX, {
      duration: 0.5,
      ease: EDITORIAL_EASE,
    });
    return () => ctrl.stop();
  }, [translateX, prefersReduced, trackX]);

  const canScrollLeft = translateX > 4;
  const canScrollRight = translateX < maxOffset - 4;
  const scrollProgress = maxOffset > 0 ? translateX / maxOffset : 1;

  const scrollRailBy = (direction: 'left' | 'right') => {
    const viewportW = viewportRef.current?.clientWidth ?? 720;
    const step = Math.max(300, Math.round(viewportW * 0.72));
    setTranslateX((prev) =>
      direction === 'right'
        ? Math.min(maxOffset, prev + step)
        : Math.max(0, prev - step)
    );
  };

  return (
    <SectionTransition
      id="marketplace"
      className="relative bg-[#FEFFEB] text-[#172B30] py-20 sm:py-28 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-[1320px]">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <ScrollReveal yOffset={14}>
              <p className="text-sm font-medium text-[#075B68] mb-3">
                01. Curated Skill Marketplace
              </p>
            </ScrollReveal>
            <AnimatedHeading
              as="h2"
              text="Exchange focused sessions with verified peers."
              className="text-[clamp(2.2rem,4vw,3.45rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#172B30]"
            />
          </div>

          <ScrollReveal yOffset={14} className="flex items-center gap-6 shrink-0">
            <div className="wispr-card rounded-2xl px-4 sm:px-5 py-3.5 flex items-center gap-4 sm:gap-5">
              <div>
                <div className="text-xs text-[#425F65]">Available offers</div>
                <div className="text-2xl font-medium text-[#172B30]">
                  <SmoothCounter value={offers.length} />
                </div>
              </div>
              <span aria-hidden="true" className="h-8 w-px bg-[#BFD5D3]" />
              <div>
                <div className="text-xs text-[#425F65]">Your balance</div>
                <div className="text-2xl font-medium text-[#075B68]">
                  <SmoothCounter value={activeMember?.credits ?? 0} suffix=" CR" />
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Clean White Filter & Search Toolbar */}
        <ScrollReveal yOffset={16} className="mt-10">
          <div className="wispr-card rounded-[22px] p-4 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* Search Field */}
              <div className="lg:col-span-6">
                <label htmlFor="marketplace-search" className="sr-only">
                  Search skills, categories, or mentors
                </label>
                <div className="wispr-input rounded-xl px-4 py-2.5 flex items-center gap-3">
                  <Search className="w-4 h-4 text-[#75A9AA] shrink-0" />
                  <input
                    id="marketplace-search"
                    type="text"
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search skill title, mentor, or topic..."
                    className="w-full bg-transparent text-sm text-[#172B30] placeholder:text-[#425F65]/70 focus:outline-none"
                  />
                  {search && (
                    <motion.button
                      type="button"
                      whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                      onClick={() => onSearchChange('')}
                      aria-label="Clear search"
                      className="p-1 rounded-full hover:bg-[#DCEBE8]/65 text-[#425F65] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </motion.button>
                  )}
                </div>
              </div>

              {/* Level Segmented Control */}
              <div className="lg:col-span-4">
                <div className="bg-[#DCEBE8]/65 border border-[#BFD5D3] rounded-xl p-1 grid grid-cols-2 sm:flex sm:items-center gap-1">
                  {LEVELS.map((lvl) => {
                    const active = level === lvl;
                    return (
                      <motion.button
                        key={lvl}
                        type="button"
                        whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                        onClick={() => onLevelChange(lvl)}
                        className={`flex-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#075B68] text-[#FEFFEB] shadow-sm'
                            : 'text-[#425F65] hover:text-[#172B30]'
                        }`}
                      >
                        {lvl}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Sort Dropdown */}
              <div className="lg:col-span-2">
                <div className="wispr-input rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#075B68] shrink-0" />
                  <select
                    aria-label="Sort offers"
                    value={sort}
                    onChange={(e) => onSortChange(e.target.value)}
                    className="w-full bg-transparent text-xs font-medium text-[#172B30] focus:outline-none cursor-pointer"
                  >
                    <option value="newest">Newest</option>
                    <option value="rating_desc">Top Rated</option>
                    <option value="credits_asc">Credits: Low to High</option>
                    <option value="credits_desc">Credits: High to Low</option>
                    <option value="slots_desc">Most Slots Open</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Category Filter Tabs + Row Layout Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <motion.button
                      key={cat}
                      type="button"
                      whileHover={prefersReduced ? undefined : { y: -1 }}
                      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => onCategoryChange(cat)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#075B68] text-[#FEFFEB] shadow-sm'
                          : 'bg-[#DCEBE8]/55 border border-[#BFD5D3] text-[#425F65] hover:text-[#172B30] hover:border-[#75A9AA]'
                      }`}
                    >
                      {cat}
                    </motion.button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 ml-auto">
                {hasFilters && (
                  <motion.button
                    type="button"
                    whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                    onClick={() => {
                      onSearchChange('');
                      onCategoryChange('All');
                      onLevelChange('All');
                    }}
                    className="text-xs font-medium text-[#075B68] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Clear filters
                  </motion.button>
                )}

                <div
                  role="group"
                  aria-label="Row layout"
                  className="bg-[#DCEBE8]/65 border border-[#BFD5D3] rounded-xl p-1 inline-flex items-center gap-1"
                >
                  <button
                    type="button"
                    onClick={() => setRowLayout('1-row')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      rowLayout === '1-row'
                        ? 'bg-[#075B68] text-[#FEFFEB]'
                        : 'text-[#425F65] hover:text-[#172B30]'
                    }`}
                  >
                    <Rows2 className="w-3.5 h-3.5" />
                    <span>1 Row</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRowLayout('2-row')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      rowLayout === '2-row'
                        ? 'bg-[#075B68] text-[#FEFFEB]'
                        : 'text-[#425F65] hover:text-[#172B30]'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>2 Rows</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Horizontal 1-Row / 2-Row Scroll-Animated Gallery (Zero Nested Scroll Trap) */}
        <div ref={galleryRef} className="mt-10">
          {isLoading ? (
            <div className="flex gap-6 overflow-hidden">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="w-[280px] sm:w-[344px] lg:w-[376px] shrink-0 wispr-card rounded-[22px] p-5 space-y-4 animate-pulse"
                >
                  <div className="h-44 rounded-2xl bg-[#DCEBE8]" />
                  <div className="h-5 w-3/4 rounded bg-[#DCEBE8]" />
                  <div className="h-4 w-full rounded bg-[#DCEBE8]/60" />
                  <div className="h-10 w-full rounded-xl bg-[#DCEBE8]" />
                </div>
              ))}
            </div>
          ) : errorMessage && offers.length === 0 ? (
            <div className="wispr-card rounded-[22px] p-12 text-center">
              <p className="font-display text-3xl font-normal text-[#172B30]">
                Unable to load skill marketplace
              </p>
              <p className="mt-2 text-sm text-[#425F65] max-w-xl mx-auto">
                {errorMessage}
              </p>
              {onRetry && (
                <motion.button
                  type="button"
                  whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.02 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                  onClick={onRetry}
                  className="wispr-btn-sheen mt-6 px-5 py-2.5 rounded-xl bg-[#075B68] text-[#FEFFEB] text-sm font-medium cursor-pointer"
                >
                  Retry Connection
                </motion.button>
              )}
            </div>
          ) : offers.length === 0 ? (
            <div className="wispr-card rounded-[22px] p-12 text-center">
              <p className="font-display text-3xl font-normal text-[#172B30]">
                No matching skill offers found
              </p>
              <p className="mt-2 text-sm text-[#425F65]">
                Adjust your search query, category, or skill level filter to browse open mentoring sessions.
              </p>
              {hasFilters && (
                <motion.button
                  type="button"
                  whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.02 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                  onClick={() => {
                    onSearchChange('');
                    onCategoryChange('All');
                    onLevelChange('All');
                  }}
                  className="wispr-btn-sheen mt-6 px-5 py-2.5 rounded-xl bg-[#075B68] text-[#FEFFEB] text-sm font-medium cursor-pointer"
                >
                  Reset Marketplace Filters
                </motion.button>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Row Scroll Controls & Indicator */}
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-[#425F65]">
                  {effectiveTwoRows
                    ? `2-row horizontal shelf · ${offers.length} sessions`
                    : `Single-row horizontal shelf · ${offers.length} sessions`}
                </p>

                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    onClick={() => scrollRailBy('left')}
                    disabled={!canScrollLeft}
                    whileHover={prefersReduced || !canScrollLeft ? undefined : { scale: 1.06, x: -1 }}
                    whileTap={prefersReduced || !canScrollLeft ? undefined : { scale: 0.94 }}
                    transition={SPRING_SNAPPY}
                    aria-label="Scroll offers left"
                    className="w-9 h-9 rounded-xl bg-white border border-[#BFD5D3] hover:border-[#075B68] text-[#075B68] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => scrollRailBy('right')}
                    disabled={!canScrollRight}
                    whileHover={prefersReduced || !canScrollRight ? undefined : { scale: 1.06, x: 1 }}
                    whileTap={prefersReduced || !canScrollRight ? undefined : { scale: 0.94 }}
                    transition={SPRING_SNAPPY}
                    aria-label="Scroll offers right"
                    className="w-9 h-9 rounded-xl bg-white border border-[#BFD5D3] hover:border-[#075B68] text-[#075B68] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>

              {/* Scroll-Safe Clip Viewport + GPU Translated 1-Row or 2-Row Track */}
              <div
                ref={viewportRef}
                onWheel={(e) => {
                  if (maxOffset <= 0) return;
                  if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
                    setTranslateX((prev) => Math.min(maxOffset, Math.max(0, prev + e.deltaX)));
                  }
                }}
                className="overflow-x-clip py-2 -mx-1 px-1 touch-pan-y"
              >
                <motion.div
                  ref={trackRef}
                  style={{ x: trackX }}
                  drag={maxOffset > 0 && !prefersReduced ? 'x' : false}
                  dragDirectionLock
                  dragConstraints={{ left: -maxOffset, right: 0 }}
                  dragElastic={0.08}
                  onDragEnd={() => {
                    const next = Math.min(maxOffset, Math.max(0, -trackX.get()));
                    setTranslateX(next);
                  }}
                  className="space-y-6 w-max min-w-full cursor-grab active:cursor-grabbing"
                >
                  <motion.div
                    style={prefersReduced ? undefined : { x: row1ParallaxX }}
                    className="flex gap-5 sm:gap-6 will-change-transform"
                  >
                    <AnimatePresence mode="popLayout">
                      {topRowOffers.map((offer, idx) => (
                        <MarketplaceOfferCard
                          key={offer.id}
                          offer={offer}
                          index={idx}
                          activeMember={activeMember}
                          prefersReduced={prefersReduced}
                          onBookOffer={onBookOffer}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>

                  {effectiveTwoRows && bottomRowOffers.length > 0 && (
                    <motion.div
                      style={prefersReduced ? undefined : { x: row2ParallaxX }}
                      className="flex gap-5 sm:gap-6 pl-0 sm:pl-10 will-change-transform"
                    >
                      <AnimatePresence mode="popLayout">
                        {bottomRowOffers.map((offer, idx) => (
                          <MarketplaceOfferCard
                            key={offer.id}
                            offer={offer}
                            index={idx}
                            activeMember={activeMember}
                            prefersReduced={prefersReduced}
                            onBookOffer={onBookOffer}
                          />
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </motion.div>
              </div>

              {/* Interactive Horizontal Progress Scrubber */}
              <div
                role="slider"
                aria-label="Marketplace horizontal scroll position"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(scrollProgress * 100)}
                tabIndex={0}
                onClick={(e) => {
                  if (maxOffset <= 0) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                  setTranslateX(Math.round(ratio * maxOffset));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') scrollRailBy('right');
                  if (e.key === 'ArrowLeft') scrollRailBy('left');
                }}
                className="h-2 w-full rounded-full bg-[#DCEBE8] overflow-hidden cursor-pointer"
              >
                <motion.div
                  animate={{ width: `${Math.max(18, Math.round(scrollProgress * 100))}%` }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className="h-full rounded-full bg-gradient-to-r from-[#075B68] to-[#75A9AA]"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </SectionTransition>
  );
}

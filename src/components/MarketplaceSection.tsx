import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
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
        <article className="h-full wispr-card rounded-[22px] p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:border-[#639085] hover:shadow-[0_24px_46px_-22px_rgba(2,79,69,0.28)]">
          <div>
            <SkillVisual
              title={offer.title}
              category={offer.category}
              imageUrl={offer.imageUrl}
              className="h-44 w-full rounded-[16px]"
            />

            {/* Unboxed Metadata Row */}
            <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#4F5753]">
              <div className="flex items-center gap-1.5 truncate">
                <span className="font-semibold text-[#024F45]">{offer.category}</span>
                <span aria-hidden="true">·</span>
                <span>{offer.level}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular">
                  <Clock className="w-3 h-3 text-[#639085]" />
                  {offer.durationMinutes}m
                </span>
              </div>
              <div className="inline-flex items-center gap-1 font-mono-tabular text-[#1A1A1A] shrink-0">
                <Star className="w-3.5 h-3.5 fill-[#024F45] text-[#024F45]" />
                <span>{offer.ratingCount > 0 ? offer.ratingAvg.toFixed(1) : 'New'}</span>
                {offer.ratingCount > 0 && (
                  <span className="text-[#639085]">({offer.ratingCount})</span>
                )}
              </div>
            </div>

            <h3 className="mt-2.5 font-display text-2xl font-medium text-[#1A1A1A] leading-snug line-clamp-2 group-hover:text-[#024F45] transition-colors">
              {offer.title}
            </h3>
            <p className="mt-2 text-sm text-[#4F5753] leading-relaxed line-clamp-2">
              {offer.description}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#D8D8C7]">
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
                  <div className="text-xs font-semibold text-[#1A1A1A] truncate">
                    {offer.mentorName}
                  </div>
                  <div className="text-[11px] text-[#639085] truncate">{offer.mentorRole}</div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="font-mono-tabular text-lg font-semibold text-[#024F45]">
                  {offer.creditPrice} CR
                </div>
                <div
                  className={`font-mono-tabular text-[11px] ${
                    noSlots ? 'text-rose-700 font-medium' : 'text-[#639085]'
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
                    ? 'bg-[#FAFBE3] hover:bg-[#F1F3D6] border border-[#D8D8C7] text-[#4F5753] hover:text-[#1A1A1A]'
                    : 'wispr-btn-sheen bg-[#024F45] hover:bg-[#013B33] text-[#FEFFEB] shadow-[0_10px_22px_-12px_rgba(2,79,69,0.55)]'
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
  const railRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Scroll-linked horizontal parallax across the 1 or 2 marketplace rows
  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.7,
  });
  const row1ParallaxX = useTransform(smoothScroll, [0, 1], [22, -22]);
  const row2ParallaxX = useTransform(smoothScroll, [0, 1], [-22, 22]);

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

  const syncScrollMetrics = () => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      setScrollProgress(1);
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    setScrollProgress(ratio);
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft < maxScroll - 8);
  };

  useEffect(() => {
    syncScrollMetrics();
    window.addEventListener('resize', syncScrollMetrics);
    return () => window.removeEventListener('resize', syncScrollMetrics);
  }, [offers.length, rowLayout]);

  const scrollRailBy = (direction: 'left' | 'right') => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(320, Math.round(el.clientWidth * 0.75));
    el.scrollBy({
      left: direction === 'right' ? step : -step,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <SectionTransition
      id="marketplace"
      className="relative bg-[#FEFFEB] text-[#1A1A1A] py-20 sm:py-28 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-[1320px]">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <ScrollReveal yOffset={14}>
              <p className="text-sm font-medium text-[#639085] mb-3">
                01. Curated Skill Marketplace
              </p>
            </ScrollReveal>
            <AnimatedHeading
              as="h2"
              text="Exchange focused sessions with verified peers."
              className="text-[clamp(2.2rem,4vw,3.45rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#1A1A1A]"
            />
          </div>

          <ScrollReveal yOffset={14} className="flex items-center gap-6 shrink-0">
            <div className="wispr-card rounded-2xl px-4 sm:px-5 py-3.5 flex items-center gap-4 sm:gap-5">
              <div>
                <div className="text-xs text-[#639085]">Available offers</div>
                <div className="text-2xl font-medium text-[#1A1A1A]">
                  <SmoothCounter value={offers.length} />
                </div>
              </div>
              <span aria-hidden="true" className="h-8 w-px bg-[#D8D8C7]" />
              <div>
                <div className="text-xs text-[#639085]">Your balance</div>
                <div className="text-2xl font-medium text-[#024F45]">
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
                  <Search className="w-4 h-4 text-[#639085] shrink-0" />
                  <input
                    id="marketplace-search"
                    type="text"
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search skill title, mentor, or topic..."
                    className="w-full bg-transparent text-sm text-[#1A1A1A] placeholder:text-[#639085]/75 focus:outline-none"
                  />
                  {search && (
                    <motion.button
                      type="button"
                      whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                      onClick={() => onSearchChange('')}
                      aria-label="Clear search"
                      className="p-1 rounded-full hover:bg-[#FEFFEB] text-[#4F5753] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </motion.button>
                  )}
                </div>
              </div>

              {/* Level Segmented Control */}
              <div className="lg:col-span-4">
                <div className="bg-[#FAFBE3] border border-[#D8D8C7] rounded-xl p-1 grid grid-cols-2 sm:flex sm:items-center gap-1">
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
                            ? 'bg-[#024F45] text-[#FEFFEB] shadow-sm'
                            : 'text-[#4F5753] hover:text-[#1A1A1A]'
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
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#024F45] shrink-0" />
                  <select
                    aria-label="Sort offers"
                    value={sort}
                    onChange={(e) => onSortChange(e.target.value)}
                    className="w-full bg-transparent text-xs font-medium text-[#1A1A1A] focus:outline-none cursor-pointer"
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
                          ? 'bg-[#024F45] text-[#FEFFEB] shadow-sm'
                          : 'bg-[#FAFBE3] border border-[#D8D8C7] text-[#4F5753] hover:text-[#1A1A1A] hover:border-[#639085]'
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
                    className="text-xs font-medium text-[#024F45] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Clear filters
                  </motion.button>
                )}

                <div
                  role="group"
                  aria-label="Row layout"
                  className="bg-[#FAFBE3] border border-[#D8D8C7] rounded-xl p-1 inline-flex items-center gap-1"
                >
                  <button
                    type="button"
                    onClick={() => setRowLayout('1-row')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      rowLayout === '1-row'
                        ? 'bg-[#024F45] text-[#FEFFEB]'
                        : 'text-[#4F5753] hover:text-[#1A1A1A]'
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
                        ? 'bg-[#024F45] text-[#FEFFEB]'
                        : 'text-[#4F5753] hover:text-[#1A1A1A]'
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

        {/* Horizontal 1-Row / 2-Row Scroll-Animated Offers Gallery */}
        <div ref={galleryRef} className="mt-10">
          {isLoading ? (
            <div className="flex gap-6 overflow-hidden">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="w-[280px] sm:w-[344px] lg:w-[376px] shrink-0 wispr-card rounded-[22px] p-5 space-y-4 animate-pulse"
                >
                  <div className="h-44 rounded-2xl bg-[#EAEBD6]" />
                  <div className="h-5 w-3/4 rounded bg-[#EAEBD6]" />
                  <div className="h-4 w-full rounded bg-[#F2F3E0]" />
                  <div className="h-10 w-full rounded-xl bg-[#EAEBD6]" />
                </div>
              ))}
            </div>
          ) : offers.length === 0 ? (
            <div className="wispr-card rounded-[22px] p-12 text-center">
              <p className="font-display text-3xl font-normal text-[#1A1A1A]">
                No matching skill offers found
              </p>
              <p className="mt-2 text-sm text-[#4F5753]">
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
                  className="wispr-btn-sheen mt-6 px-5 py-2.5 rounded-xl bg-[#024F45] text-[#FEFFEB] text-sm font-medium cursor-pointer"
                >
                  Reset Marketplace Filters
                </motion.button>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Row Scroll Controls & Indicator */}
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-[#639085]">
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
                    className="w-9 h-9 rounded-xl bg-white border border-[#D8D8C7] hover:border-[#024F45] text-[#024F45] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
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
                    className="w-9 h-9 rounded-xl bg-white border border-[#D8D8C7] hover:border-[#024F45] text-[#024F45] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>

              {/* Scrollable 1-Row or 2-Row Track with Scroll-Linked Opposing Parallax */}
              <div
                ref={railRef}
                onScroll={syncScrollMetrics}
                className="overflow-x-auto snap-x snap-mandatory wispr-scrollbar-hide pb-3 -mx-1 px-1"
              >
                <div className="space-y-6 w-max min-w-full">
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
                </div>
              </div>

              {/* Horizontal Scroll Track Progress Indicator */}
              <div className="h-1.5 w-full rounded-full bg-[#EAEBD6] overflow-hidden">
                <motion.div
                  animate={{ width: `${Math.max(18, Math.round(scrollProgress * 100))}%` }}
                  transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                  className="h-full rounded-full bg-gradient-to-r from-[#024F45] to-[#639085]"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </SectionTransition>
  );
}

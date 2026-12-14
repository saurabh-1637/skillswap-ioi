import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Clock, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import type { Member, SkillCategory, SkillLevel, SkillOffer } from '../types/skillswap.ts';
import { AnimatedHeading } from './motion/AnimatedHeading.tsx';
import { ScrollReveal } from './motion/ScrollReveal.tsx';
import { SectionTransition } from './motion/SectionTransition.tsx';
import { SmoothCounter } from './motion/SmoothCounter.tsx';
import { FloatingCard } from './ui/FloatingCard.tsx';
import { MemberAvatar } from './ui/MemberAvatar.tsx';
import { SkillVisual } from './ui/SkillVisual.tsx';
import { EDITORIAL_EASE } from '../lib/motionConfig.ts';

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
  const prefersReduced = useReducedMotion();
  const hasFilters = search.trim() !== '' || category !== 'All' || level !== 'All';

  return (
    <SectionTransition
      id="marketplace"
      className="relative bg-[#EDF0FF] text-[#24233B] py-20 sm:py-28 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-[1320px]">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <ScrollReveal yOffset={14}>
              <p className="text-sm font-medium text-[#6B5CE0] mb-3">
                01. Curated Skill Marketplace
              </p>
            </ScrollReveal>
            <AnimatedHeading
              as="h2"
              text="Exchange focused sessions with verified peers."
              className="text-[clamp(2rem,3.8vw,3.25rem)] font-light leading-[1.08] tracking-tight text-[#24233B]"
            />
          </div>

          <ScrollReveal yOffset={14} className="flex items-center gap-6 shrink-0">
            <div className="neu-surface rounded-2xl px-5 py-3.5 flex items-center gap-4">
              <div>
                <div className="text-xs text-[#595775]">Available offers</div>
                <div className="text-2xl font-medium text-[#24233B]">
                  <SmoothCounter value={offers.length} />
                </div>
              </div>
              <span aria-hidden="true" className="h-8 w-px bg-[#8878EF]/20" />
              <div>
                <div className="text-xs text-[#595775]">Your balance</div>
                <div className="text-2xl font-medium text-[#6B5CE0]">
                  <SmoothCounter value={activeMember?.credits ?? 0} suffix=" CR" />
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Neumorphic Search & Filter Toolbar */}
        <ScrollReveal yOffset={16} className="mt-10">
          <div className="neu-surface rounded-[24px] p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* Inset Neumorphic Search Field */}
              <div className="lg:col-span-6">
                <label htmlFor="marketplace-search" className="sr-only">
                  Search skills, categories, or mentors
                </label>
                <div className="neu-inset rounded-xl px-4 py-2.5 flex items-center gap-3">
                  <Search className="w-4 h-4 text-[#6B5CE0] shrink-0" />
                  <input
                    id="marketplace-search"
                    type="text"
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search skill title, mentor, or topic..."
                    className="w-full bg-transparent text-sm text-[#24233B] placeholder:text-[#7B7898] focus:outline-none"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      aria-label="Clear search"
                      className="p-1 rounded-full hover:bg-[#8878EF]/15 text-[#595775] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Level Segmented Control */}
              <div className="lg:col-span-4">
                <div className="neu-inset rounded-xl p-1 grid grid-cols-2 sm:flex sm:items-center gap-1">
                  {LEVELS.map((lvl) => {
                    const active = level === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onLevelChange(lvl)}
                        className={`flex-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-[#24233B] shadow-sm'
                            : 'text-[#595775] hover:text-[#24233B]'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sort Dropdown */}
              <div className="lg:col-span-2">
                <div className="neu-control rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#6B5CE0] shrink-0" />
                  <select
                    aria-label="Sort offers"
                    value={sort}
                    onChange={(e) => onSortChange(e.target.value)}
                    className="w-full bg-transparent text-xs font-medium text-[#24233B] focus:outline-none cursor-pointer"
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

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onCategoryChange(cat)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#8878EF] text-white shadow-[0_8px_18px_-6px_rgba(136,120,239,0.65)]'
                          : 'neu-control text-[#4C4A6B] hover:text-[#24233B]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    onCategoryChange('All');
                    onLevelChange('All');
                  }}
                  className="text-xs font-medium text-[#6B5CE0] hover:text-[#24233B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Offers Grid */}
        <div className="mt-10">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="neu-surface rounded-[24px] p-5 space-y-4 animate-pulse"
                >
                  <div className="h-44 rounded-2xl bg-[#DDE0FA]" />
                  <div className="h-5 w-3/4 rounded bg-[#DDE0FA]" />
                  <div className="h-4 w-full rounded bg-[#E4E6FC]" />
                  <div className="h-10 w-full rounded-xl bg-[#DDE0FA]" />
                </div>
              ))}
            </div>
          ) : offers.length === 0 ? (
            <div className="neu-surface rounded-[24px] p-12 text-center">
              <p className="font-display text-2xl font-light text-[#24233B]">
                No matching skill offers found
              </p>
              <p className="mt-2 text-sm text-[#595775]">
                Adjust your search query, category, or skill level filter to browse open mentoring sessions.
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    onCategoryChange('All');
                    onLevelChange('All');
                  }}
                  className="mt-6 px-5 py-2.5 rounded-xl bg-[#8878EF] text-white text-sm font-medium cursor-pointer"
                >
                  Reset Marketplace Filters
                </button>
              )}
            </div>
          ) : (
            <motion.div
              layout={!prefersReduced}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {offers.map((offer) => {
                  const isOwnOffer = activeMember?.id === offer.mentorId;
                  const noSlots = offer.availableSlots <= 0;

                  return (
                    <motion.div
                      key={offer.id}
                      layout={!prefersReduced}
                      initial={prefersReduced ? undefined : { opacity: 0, y: 18, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                    >
                      <FloatingCard className="group h-full">
                        <article className="h-full neu-surface rounded-[24px] p-5 flex flex-col justify-between transition-shadow duration-200 hover:shadow-[0_24px_48px_-20px_rgba(36,35,59,0.2)]">
                          <div>
                            <SkillVisual
                              title={offer.title}
                              category={offer.category}
                              imageUrl={offer.imageUrl}
                              className="h-44 w-full rounded-[16px]"
                            />

                            {/* Unboxed Metadata Row (Zero-Pill Discipline) */}
                            <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#595775]">
                              <div className="flex items-center gap-1.5 truncate">
                                <span className="font-medium text-[#6B5CE0]">{offer.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>{offer.level}</span>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 font-mono-tabular">
                                  <Clock className="w-3 h-3" />
                                  {offer.durationMinutes}m
                                </span>
                              </div>
                              <div className="inline-flex items-center gap-1 font-mono-tabular text-[#24233B] shrink-0">
                                <Star className="w-3.5 h-3.5 fill-[#8878EF] text-[#8878EF]" />
                                <span>
                                  {offer.ratingCount > 0 ? offer.ratingAvg.toFixed(1) : 'New'}
                                </span>
                                {offer.ratingCount > 0 && (
                                  <span className="text-[#7B7898]">({offer.ratingCount})</span>
                                )}
                              </div>
                            </div>

                            <h3 className="mt-2.5 font-display text-xl font-medium text-[#24233B] leading-snug line-clamp-2">
                              {offer.title}
                            </h3>
                            <p className="mt-2 text-sm text-[#595775] leading-relaxed line-clamp-2">
                              {offer.description}
                            </p>
                          </div>

                          <div className="mt-6 pt-4 border-t border-[#8878EF]/15">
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
                                  <div className="text-xs font-semibold text-[#24233B] truncate">
                                    {offer.mentorName}
                                  </div>
                                  <div className="text-[11px] text-[#6E6B8A] truncate">
                                    {offer.mentorRole}
                                  </div>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <div className="font-mono-tabular text-lg font-semibold text-[#24233B]">
                                  {offer.creditPrice} CR
                                </div>
                                <div
                                  className={`font-mono-tabular text-[11px] ${
                                    noSlots ? 'text-rose-600 font-medium' : 'text-[#6B5CE0]'
                                  }`}
                                >
                                  {noSlots
                                    ? 'Fully Booked'
                                    : `${offer.availableSlots} ${
                                        offer.availableSlots === 1 ? 'slot' : 'slots'
                                      } open`}
                                </div>
                              </div>
                            </div>

                            {/* Book Action */}
                            <div className="mt-4">
                              <button
                                type="button"
                                onClick={() => onBookOffer(offer)}
                                disabled={noSlots}
                                className={`w-full py-2.5 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all duration-150 whitespace-nowrap cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                                  isOwnOffer
                                    ? 'neu-control text-[#595775]'
                                    : 'bg-[#24233B] hover:bg-[#353357] text-white shadow-[0_10px_22px_-10px_rgba(36,35,59,0.55)] active:scale-[0.99]'
                                }`}
                              >
                                <span>
                                  {noSlots
                                    ? 'Fully Booked'
                                    : isOwnOffer
                                      ? 'Your Offer (Inspect)'
                                      : 'Book Session'}
                                </span>
                                {!noSlots && <ArrowUpRight className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </article>
                      </FloatingCard>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </SectionTransition>
  );
}

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Calendar, CheckCircle2, Clock, Star, XCircle } from 'lucide-react';
import type { Booking, BookingStatus, Member } from '../types/skillswap.ts';
import { AnimatedHeading } from './motion/AnimatedHeading.tsx';
import { ScrollReveal } from './motion/ScrollReveal.tsx';
import { SectionTransition } from './motion/SectionTransition.tsx';
import { MemberAvatar } from './ui/MemberAvatar.tsx';
import { EDITORIAL_EASE, SPRING_SNAPPY } from '../lib/motionConfig.ts';

interface SessionsSectionProps {
  bookings: Booking[];
  activeMember: Member | null;
  isLoading: boolean;
  onCancelBooking: (bookingId: string) => Promise<void>;
  onRateBooking: (bookingId: string, rating: number, review: string) => Promise<void>;
}

const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000;

const STATUS_TABS: { id: 'all' | BookingStatus; label: string }[] = [
  { id: 'all', label: 'All Sessions' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

function StatusIndicator({ booking }: { booking: Booking }) {
  if (booking.status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#024F45]">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>Completed</span>
      </span>
    );
  }
  if (booking.status === 'cancelled') {
    const refunded = booking.refundedCredits ?? booking.credits;
    const isPartial = refunded < booking.credits;
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#639085]">
        <XCircle className="w-3.5 h-3.5" />
        <span>
          Cancelled · {isPartial ? '50% Refunded' : 'Refunded'} {refunded} CR
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#639085]">
      <Clock className="w-3.5 h-3.5" />
      <span>Upcoming</span>
    </span>
  );
}

export function SessionsSection({
  bookings,
  activeMember,
  isLoading,
  onCancelBooking,
  onRateBooking,
}: SessionsSectionProps) {
  const prefersReduced = useReducedMotion();
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
  const [ratingTargetId, setRatingTargetId] = useState<string | null>(null);
  const [draftStars, setDraftStars] = useState<number>(5);
  const [draftReview, setDraftReview] = useState<string>('');

  const learnerBookings = bookings.filter((b) => b.learnerId === activeMember?.id);
  const filteredBookings =
    statusFilter === 'all'
      ? learnerBookings
      : learnerBookings.filter((b) => b.status === statusFilter);

  const counts = {
    all: learnerBookings.length,
    upcoming: learnerBookings.filter((b) => b.status === 'upcoming').length,
    completed: learnerBookings.filter((b) => b.status === 'completed').length,
    cancelled: learnerBookings.filter((b) => b.status === 'cancelled').length,
  };

  return (
    <SectionTransition
      id="sessions"
      className="relative bg-[#FEFFEB] text-[#1A1A1A] py-20 sm:py-28 px-4 sm:px-6 lg:px-10 border-t border-[#D8D8C7]"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <ScrollReveal yOffset={14}>
              <p className="text-sm font-medium text-[#639085] mb-3">03. My Sessions Timeline</p>
            </ScrollReveal>
            <AnimatedHeading
              as="h2"
              text="Track upcoming swaps, refunds, and session ratings."
              className="text-[clamp(2.2rem,3.8vw,3.35rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#1A1A1A] max-w-2xl"
            />
          </div>

          {/* Segmented Filter Tabs */}
          <ScrollReveal yOffset={14}>
            <div className="bg-[#FAFBE3] border border-[#D8D8C7] rounded-2xl p-1.5 grid grid-cols-2 sm:flex sm:items-center gap-1">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 sm:px-3.5 py-2 rounded-xl text-[11px] sm:text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#024F45] text-[#FEFFEB]'
                        : 'text-[#4F5753] hover:text-[#1A1A1A]'
                    }`}
                  >
                    {tab.label} ({counts[tab.id]})
                  </button>
                );
              })}
            </div>
          </ScrollReveal>
        </div>

        {/* Timeline Container */}
        <div className="mt-12 relative">
          {isLoading ? (
            <div className="space-y-4">
              {[0, 1].map((s) => (
                <div key={s} className="wispr-card rounded-[22px] h-36 animate-pulse" />
              ))}
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="wispr-card rounded-[22px] p-10 sm:p-12 text-center">
              <p className="font-display text-3xl font-normal text-[#1A1A1A]">
                No sessions in this view
              </p>
              <p className="mt-2 text-sm text-[#4F5753]">
                Book a session in the Marketplace above to see it appear on your personal timeline.
              </p>
            </div>
          ) : (
            <div className="relative pl-6 sm:pl-10 space-y-6">
              {/* Animated vertical sage-to-forest timeline connector */}
              <motion.div
                aria-hidden="true"
                initial={prefersReduced ? false : { scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
                className="origin-top absolute left-2.5 sm:left-4 top-3 bottom-3 w-[1.5px] bg-gradient-to-b from-[#024F45] via-[#639085] to-[#D8D8C7]"
              />

              <AnimatePresence mode="popLayout">
                {filteredBookings.map((booking, idx) => {
                  const isRatingOpen = ratingTargetId === booking.id;
                  const canCancel = booking.status === 'upcoming';
                  const canRate = booking.status === 'completed' && booking.rating === null;
                  const remainingMs = Date.parse(booking.slotIsoTime) - Date.now();
                  const isFullRefund = remainingMs >= FULL_REFUND_WINDOW_MS;
                  const expectedRefund = isFullRefund
                    ? booking.credits
                    : Math.floor(booking.credits * 0.5);

                  return (
                    <motion.div
                      key={booking.id}
                      layout={!prefersReduced}
                      initial={prefersReduced ? undefined : { opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                      transition={{
                        duration: 0.42,
                        delay: Math.min(idx * 0.05, 0.25),
                        ease: EDITORIAL_EASE,
                      }}
                      className="relative"
                    >
                      {/* Timeline Node Marker */}
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[20px] sm:-left-[30px] top-7 w-3.5 h-3.5 rounded-full border-2 border-[#FEFFEB] ${
                          booking.status === 'completed'
                            ? 'bg-[#024F45]'
                            : booking.status === 'cancelled'
                              ? 'bg-[#D8D8C7]'
                              : 'bg-[#639085]'
                        }`}
                      >
                        {booking.status === 'upcoming' && !prefersReduced && (
                          <motion.span
                            animate={{ scale: [1, 1.9, 1], opacity: [0.55, 0, 0.55] }}
                            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                            className="absolute inset-0 rounded-full bg-[#639085]"
                          />
                        )}
                      </span>

                      <div className="wispr-card rounded-[22px] p-4 sm:p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                          <div className="space-y-2.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                              <span className="font-mono-tabular font-semibold text-[#024F45]">
                                {booking.id}
                              </span>
                              <span aria-hidden="true" className="text-[#D8D8C7]">·</span>
                              <StatusIndicator booking={booking} />
                              <span aria-hidden="true" className="text-[#D8D8C7]">·</span>
                              <span className="text-[#4F5753]">{booking.offerCategory}</span>
                            </div>

                            <h3 className="font-display text-xl sm:text-2xl font-medium text-[#1A1A1A]">
                              {booking.offerTitle}
                            </h3>

                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#4F5753]">
                              <div className="flex items-center gap-2">
                                <MemberAvatar
                                  name={booking.mentorName}
                                  avatarUrl={booking.mentorAvatarUrl}
                                  size="sm"
                                  theme="light"
                                />
                                <span>Mentor: {booking.mentorName}</span>
                              </div>
                              <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                                <Calendar className="w-3.5 h-3.5 text-[#639085]" />
                                {booking.slotLabel}
                              </span>
                              <span className="font-mono-tabular font-semibold text-[#024F45]">
                                {booking.credits} CR
                              </span>
                            </div>
                          </div>

                          {/* Contextual Session Actions */}
                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            {canCancel && (
                              <motion.button
                                type="button"
                                disabled={busyBookingId === booking.id}
                                whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.01 }}
                                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                                transition={SPRING_SNAPPY}
                                onClick={async () => {
                                  setBusyBookingId(booking.id);
                                  try {
                                    await onCancelBooking(booking.id);
                                  } finally {
                                    setBusyBookingId(null);
                                  }
                                }}
                                className="px-4 py-2.5 rounded-xl bg-[#FAFBE3] hover:bg-rose-50 border border-[#D8D8C7] hover:border-rose-300 text-xs font-medium text-[#1A1A1A] hover:text-rose-800 transition-colors cursor-pointer disabled:opacity-50"
                              >
                                {busyBookingId === booking.id
                                  ? 'Cancelling...'
                                  : isFullRefund
                                    ? `Cancel · Full Refund (${expectedRefund} CR)`
                                    : `Cancel · 50% Refund (${expectedRefund} CR)`}
                              </motion.button>
                            )}

                            {canRate && !isRatingOpen && (
                              <motion.button
                                type="button"
                                whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.02 }}
                                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                                transition={SPRING_SNAPPY}
                                onClick={() => {
                                  setRatingTargetId(booking.id);
                                  setDraftStars(5);
                                  setDraftReview('');
                                }}
                                className="wispr-btn-sheen px-4 py-2.5 rounded-xl bg-[#024F45] hover:bg-[#013B33] text-[#FEFFEB] text-xs font-medium transition-colors cursor-pointer"
                              >
                                Rate Session
                              </motion.button>
                            )}

                            {booking.rating !== null && (
                              <div className="flex items-center gap-1.5 text-xs text-[#1A1A1A]">
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`w-3.5 h-3.5 ${
                                        star <= (booking.rating ?? 0)
                                          ? 'fill-[#024F45] text-[#024F45]'
                                          : 'text-[#D8D8C7]'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="font-mono-tabular font-medium">
                                  {booking.rating}.0
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {booking.review && (
                          <p className="mt-3 pt-3 border-t border-[#D8D8C7] text-xs text-[#4F5753] italic">
                            &ldquo;{booking.review}&rdquo;
                          </p>
                        )}

                        <AnimatePresence>
                          {isRatingOpen && (
                            <motion.div
                              initial={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                              className="overflow-hidden"
                            >
                              <div className="mt-5 pt-5 border-t border-[#D8D8C7] space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <span className="text-xs font-medium text-[#1A1A1A]">
                                    How was your session with {booking.mentorName}?
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <motion.button
                                        key={star}
                                        type="button"
                                        whileHover={prefersReduced ? undefined : { scale: 1.15 }}
                                        whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                                        onClick={() => setDraftStars(star)}
                                        aria-label={`Rate ${star} stars`}
                                        className="p-1 cursor-pointer"
                                      >
                                        <Star
                                          className={`w-5 h-5 transition-colors ${
                                            star <= draftStars
                                              ? 'fill-[#024F45] text-[#024F45]'
                                              : 'text-[#D8D8C7]'
                                          }`}
                                        />
                                      </motion.button>
                                    ))}
                                  </div>
                                </div>

                                <div className="wispr-input rounded-xl px-4 py-2.5">
                                  <input
                                    type="text"
                                    value={draftReview}
                                    onChange={(e) => setDraftReview(e.target.value)}
                                    placeholder="Optional note on clarity, depth, or takeaway..."
                                    maxLength={240}
                                    className="w-full bg-transparent text-xs text-[#1A1A1A] placeholder:text-[#639085]/75 focus:outline-none"
                                  />
                                </div>

                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setRatingTargetId(null)}
                                    className="px-3.5 py-2 rounded-xl bg-white border border-[#D8D8C7] text-xs font-medium text-[#4F5753] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <motion.button
                                    type="button"
                                    disabled={busyBookingId === booking.id}
                                    whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.02 }}
                                    whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                                    transition={SPRING_SNAPPY}
                                    onClick={async () => {
                                      setBusyBookingId(booking.id);
                                      try {
                                        await onRateBooking(booking.id, draftStars, draftReview);
                                        setRatingTargetId(null);
                                      } finally {
                                        setBusyBookingId(null);
                                      }
                                    }}
                                    className="wispr-btn-sheen px-4 py-2 rounded-xl bg-[#024F45] hover:bg-[#013B33] text-[#FEFFEB] text-xs font-medium cursor-pointer disabled:opacity-50"
                                  >
                                    {busyBookingId === booking.id ? 'Submitting...' : 'Submit Rating'}
                                  </motion.button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </SectionTransition>
  );
}

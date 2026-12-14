import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertCircle, Calendar, CheckCircle2, Clock, ShieldCheck, X } from 'lucide-react';
import type { Booking, Member, SkillOffer } from '../types/skillswap.ts';
import { MemberAvatar } from './ui/MemberAvatar.tsx';
import { EDITORIAL_EASE, SPRING_SNAPPY } from '../lib/motionConfig.ts';

interface BookingModalProps {
  offer: SkillOffer | null;
  activeMember: Member | null;
  memberBookings: Booking[];
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onConfirmBook: (offerId: string, slotId: string) => Promise<void>;
}

export function BookingModal({
  offer,
  activeMember,
  memberBookings,
  isSubmitting,
  errorMessage,
  onClose,
  onConfirmBook,
}: BookingModalProps) {
  const prefersReduced = useReducedMotion();
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');

  useEffect(() => {
    if (!offer) return;
    const firstOpen = offer.timeSlots.find((s) => !s.booked);
    setSelectedSlotId(firstOpen?.id ?? offer.timeSlots[0]?.id ?? '');
  }, [offer]);

  if (!offer || !activeMember) return null;

  const selectedSlot = offer.timeSlots.find((s) => s.id === selectedSlotId);
  const nowMs = Date.now();
  const chosenStartMs = selectedSlot ? Date.parse(selectedSlot.isoTime) : Number.NaN;
  const chosenEndMs = Number.isNaN(chosenStartMs)
    ? Number.NaN
    : chosenStartMs + offer.durationMinutes * 60_000;

  const ruleNotSelf = offer.mentorId !== activeMember.id;
  const ruleActiveHasSlots = offer.isActive && offer.availableSlots > 0;
  const ruleSlotOpenAndFuture = Boolean(
    selectedSlot && !selectedSlot.booked && !Number.isNaN(chosenStartMs) && chosenStartMs > nowMs
  );
  const activeUpcomingLearnerCount = memberBookings.filter(
    (b) => b.learnerId === activeMember.id && b.status === 'upcoming'
  ).length;
  const ruleUnderBookingCap = activeUpcomingLearnerCount < 3;
  const ruleNoDuplicateOrOverlap = !memberBookings.some((b) => {
    if (b.status !== 'upcoming') return false;
    if (b.learnerId === activeMember.id && b.offerId === offer.id) return true;
    if (Number.isNaN(chosenStartMs) || Number.isNaN(chosenEndMs)) return false;
    const exStartMs = Date.parse(b.slotIsoTime);
    const exEndMs = exStartMs + b.offerDurationMinutes * 60_000;
    return chosenStartMs < exEndMs && exStartMs < chosenEndMs;
  });
  const ruleSufficientCredits = activeMember.credits >= offer.creditPrice;

  const rules = [
    { label: 'Not booking your own offer', passed: ruleNotSelf },
    { label: 'Offer active with open slots', passed: ruleActiveHasSlots },
    { label: 'Future unreserved slot selected', passed: ruleSlotOpenAndFuture },
    { label: `Under 3 active bookings (${activeUpcomingLearnerCount}/3)`, passed: ruleUnderBookingCap },
    { label: 'No duplicate or time overlap', passed: ruleNoDuplicateOrOverlap },
    {
      label: `Credit balance (${activeMember.credits} CR >= ${offer.creditPrice} CR)`,
      passed: ruleSufficientCredits,
    },
  ];

  const allChecksPass = rules.every((r) => r.passed);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#172B30]/55 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl rounded-[24px] bg-[#FEFFEB] border border-[#BFD5D3] p-5 sm:p-7 text-[#172B30] shadow-[0_28px_60px_-16px_rgba(7,91,104,0.3)] max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#425F65]">
                {offer.category} · {offer.level} · {offer.durationMinutes} min
              </div>
              <h3
                id="booking-modal-title"
                className="mt-1 font-display text-2xl sm:text-3xl font-normal text-[#172B30]"
              >
                {offer.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking dialog"
              className="p-2 rounded-xl bg-white hover:bg-[#DCEBE8]/65 border border-[#BFD5D3] text-[#425F65] hover:text-[#172B30] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mentor & Price Summary */}
          <div className="mt-5 flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-[#BFD5D3]">
            <div className="flex items-center gap-3 min-w-0">
              <MemberAvatar
                name={offer.mentorName}
                avatarUrl={offer.mentorAvatarUrl}
                size="md"
                theme="light"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#172B30] truncate">
                  {offer.mentorName}
                </div>
                <div className="text-xs text-[#425F65] truncate">{offer.mentorRole}</div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono-tabular text-xl font-semibold text-[#075B68]">
                {offer.creditPrice} CR
              </div>
              <div className="text-[11px] text-[#425F65]">Held until completion</div>
            </div>
          </div>

          {/* Time Slot Selector */}
          <div className="mt-6">
            <div className="flex items-center gap-2 text-xs font-medium text-[#172B30] mb-3">
              <Calendar className="w-3.5 h-3.5 text-[#075B68]" />
              <span>Choose an available session slot</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {offer.timeSlots.map((slot) => {
                const selected = slot.id === selectedSlotId;
                const isPast = Date.parse(slot.isoTime) <= nowMs;
                const unavailable = slot.booked || isPast;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={unavailable}
                    onClick={() => setSelectedSlotId(slot.id)}
                    className={`p-3 rounded-xl text-left border transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      selected && !unavailable
                        ? 'bg-[#075B68] border-[#075B68] text-[#FEFFEB]'
                        : 'bg-white border-[#BFD5D3] text-[#172B30] hover:border-[#75A9AA]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium truncate">{slot.label}</span>
                      <Clock
                        className={`w-3.5 h-3.5 shrink-0 ${
                          selected && !unavailable ? 'text-[#FEFFEB]/80' : 'text-[#75A9AA]'
                        }`}
                      />
                    </div>
                    <div
                      className={`mt-1 text-[11px] ${
                        selected && !unavailable ? 'text-[#FEFFEB]/80' : 'text-[#425F65]'
                      }`}
                    >
                      {slot.booked
                        ? 'Already booked'
                        : isPast
                          ? 'Session time passed'
                          : 'Open for 1-on-1'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Booking Validation Checks */}
          <div className="mt-6 p-4 rounded-2xl bg-[#DCEBE8]/55 border border-[#BFD5D3]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#075B68] mb-3">
              <ShieldCheck className="w-4 h-4" />
              <span>Booking Validation Checks</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {rules.map((rule) => (
                <div key={rule.label} className="flex items-center gap-2 text-xs">
                  {rule.passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#075B68] shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  )}
                  <span className={rule.passed ? 'text-[#172B30]' : 'text-amber-800 font-medium'}>
                    {rule.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
            <motion.button
              type="button"
              onClick={onClose}
              whileHover={prefersReduced ? undefined : { y: -1 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              transition={SPRING_SNAPPY}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#DCEBE8]/55 border border-[#BFD5D3] text-sm font-medium text-[#172B30] cursor-pointer"
            >
              Cancel
            </motion.button>
            <motion.button
              type="button"
              disabled={isSubmitting || !selectedSlotId}
              whileHover={prefersReduced || isSubmitting ? undefined : { y: -1.5, scale: 1.015 }}
              whileTap={prefersReduced || isSubmitting ? undefined : { scale: 0.97 }}
              transition={SPRING_SNAPPY}
              onClick={() => onConfirmBook(offer.id, selectedSlotId)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                allChecksPass
                  ? 'wispr-btn-sheen bg-[#075B68] hover:bg-[#054650] text-[#FEFFEB]'
                  : 'bg-[#DCEBE8] text-[#172B30] hover:bg-[#C6DDD9]'
              }`}
            >
              {isSubmitting
                ? 'Confirming booking...'
                : `Confirm Booking (${offer.creditPrice} CR)`}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertCircle, Calendar, CheckCircle2, Clock, ShieldCheck, X } from 'lucide-react';
import type { Booking, Member, SkillOffer } from '../types/skillswap.ts';
import { MemberAvatar } from './ui/MemberAvatar.tsx';
import { EDITORIAL_EASE } from '../lib/motionConfig.ts';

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

  // Live pre-flight reflection of the backend booking validations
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
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0B0516]/75 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl rounded-[24px] sm:rounded-[28px] liquid-glass-dark bg-[#180E2E]/95 p-5 sm:p-7 text-white max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs text-[#B69BFF]">
                {offer.category} · {offer.level} · {offer.durationMinutes} min
              </div>
              <h3
                id="booking-modal-title"
                className="mt-1 font-display text-xl sm:text-2xl font-light text-white"
              >
                {offer.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking dialog"
              className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-white/75 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mentor & Price Summary */}
          <div className="mt-5 flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/6 border border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <MemberAvatar
                name={offer.mentorName}
                avatarUrl={offer.mentorAvatarUrl}
                size="md"
                theme="dark"
              />
              <div className="min-w-0">
                <div className="text-sm font-medium text-white truncate">{offer.mentorName}</div>
                <div className="text-xs text-white/60 truncate">{offer.mentorRole}</div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono-tabular text-xl font-medium text-[#D6C6FF]">
                {offer.creditPrice} CR
              </div>
              <div className="text-[11px] text-white/55">Held until completion</div>
            </div>
          </div>

          {/* Time Slot Selector */}
          <div className="mt-6">
            <div className="flex items-center gap-2 text-xs font-medium text-white/80 mb-3">
              <Calendar className="w-3.5 h-3.5 text-[#B69BFF]" />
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
                    className={`p-3 rounded-xl text-left border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      selected && !unavailable
                        ? 'bg-[#8456D8]/30 border-[#B69BFF] text-white'
                        : 'bg-white/5 border-white/12 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium truncate">{slot.label}</span>
                      <Clock className="w-3.5 h-3.5 text-[#B69BFF] shrink-0" />
                    </div>
                    <div className="mt-1 text-[11px] text-white/55">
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

          {/* 5 Booking Validations Checklist */}
          <div className="mt-6 p-4 rounded-2xl bg-[#110822]/80 border border-white/10">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B69BFF] mb-3">
              <ShieldCheck className="w-4 h-4" />
              <span>Booking Validation Checks</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {rules.map((rule) => (
                <div key={rule.label} className="flex items-center gap-2 text-xs">
                  {rule.passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  )}
                  <span className={rule.passed ? 'text-white/80' : 'text-amber-300'}>
                    {rule.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 text-sm text-white/80 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSubmitting || !selectedSlotId}
              onClick={() => onConfirmBook(offer.id, selectedSlotId)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer disabled:opacity-50 ${
                allChecksPass
                  ? 'bg-gradient-to-r from-[#8456D8] to-[#8878EF] text-white hover:brightness-110'
                  : 'bg-white/14 text-white/80 hover:bg-white/20'
              }`}
            >
              {isSubmitting
                ? 'Confirming booking...'
                : `Confirm Booking (${offer.creditPrice} CR)`}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

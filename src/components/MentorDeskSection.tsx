import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CalendarPlus, CheckCircle2, Clock, Plus, Sparkles, X } from 'lucide-react';
import type { Booking, Member, SkillCategory, SkillLevel } from '../types/skillswap.ts';
import { AnimatedHeading } from './motion/AnimatedHeading.tsx';
import { ScrollReveal } from './motion/ScrollReveal.tsx';
import { SectionTransition } from './motion/SectionTransition.tsx';
import { SmoothCounter } from './motion/SmoothCounter.tsx';
import { GlassPanel } from './ui/GlassPanel.tsx';
import { MemberAvatar } from './ui/MemberAvatar.tsx';
import { SPRING_SNAPPY } from '../lib/motionConfig.ts';

interface SlotOption {
  label: string;
  isoTime: string;
}

interface MentorDeskSectionProps {
  activeMember: Member | null;
  bookings: Booking[];
  onCreateOffer: (payload: {
    title: string;
    description: string;
    category: SkillCategory;
    level: SkillLevel;
    durationMinutes: number;
    creditPrice: number;
    slots: Array<{ label?: string; isoTime: string }>;
  }) => Promise<boolean>;
  onCompleteBooking: (bookingId: string) => Promise<void>;
}

const CATEGORIES: SkillCategory[] = [
  'Design Systems',
  'Engineering',
  'Motion & Cinema',
  'Product Craft',
  'Data & Strategy',
];

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

function formatSlotLabel(date: Date): string {
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function buildPresetSlots(): SlotOption[] {
  const now = Date.now();
  const offsets = [
    { hours: 24, hourOfDay: 10, min: 0 },
    { hours: 48, hourOfDay: 14, min: 30 },
    { hours: 72, hourOfDay: 16, min: 0 },
    { hours: 96, hourOfDay: 11, min: 0 },
    { hours: 120, hourOfDay: 15, min: 0 },
    { hours: 144, hourOfDay: 13, min: 0 },
  ];

  return offsets.map((cfg) => {
    const d = new Date(now + cfg.hours * 3600_000);
    d.setHours(cfg.hourOfDay, cfg.min, 0, 0);
    if (d.getTime() <= now) {
      d.setDate(d.getDate() + 1);
    }
    return {
      label: formatSlotLabel(d),
      isoTime: d.toISOString(),
    };
  });
}

export function MentorDeskSection({
  activeMember,
  bookings,
  onCreateOffer,
  onCompleteBooking,
}: MentorDeskSectionProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const presetSlots = useMemo(() => buildPresetSlots(), []);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Engineering');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [creditPrice, setCreditPrice] = useState(3);
  const [selectedSlots, setSelectedSlots] = useState<SlotOption[]>([
    presetSlots[0],
    presetSlots[1],
  ]);
  const [customDateTime, setCustomDateTime] = useState('');
  const [slotNotice, setSlotNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const mentorBookings = bookings.filter((b) => b.mentorId === activeMember?.id);
  const upcomingCount = mentorBookings.filter((b) => b.status === 'upcoming').length;

  const toggleSlot = (slot: SlotOption) => {
    setSlotNotice(null);
    setSelectedSlots((prev) => {
      const exists = prev.some((s) => s.isoTime === slot.isoTime);
      if (exists) return prev.filter((s) => s.isoTime !== slot.isoTime);
      if (prev.length >= 6) return prev;
      return [...prev, slot];
    });
  };

  const addCustomSlot = () => {
    if (!customDateTime) return;
    const parsed = new Date(customDateTime);
    if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      setSlotNotice('Choose a future date and time.');
      return;
    }
    const isoTime = parsed.toISOString();
    if (selectedSlots.some((s) => s.isoTime === isoTime)) {
      setSlotNotice('That time slot is already selected.');
      return;
    }
    if (selectedSlots.length >= 6) {
      setSlotNotice('Maximum 6 time slots per offer.');
      return;
    }
    setSlotNotice(null);
    setSelectedSlots((prev) => [...prev, { label: formatSlotLabel(parsed), isoTime }]);
    setCustomDateTime('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const ok = await onCreateOffer({
        title,
        description,
        category,
        level,
        durationMinutes,
        creditPrice,
        slots: selectedSlots,
      });
      if (ok) {
        setTitle('');
        setDescription('');
        setSelectedSlots([presetSlots[0], presetSlots[1]]);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SectionTransition
      id="mentor-desk"
      className="relative bg-[#DCEBE8]/55 text-[#172B30] py-20 sm:py-28 px-4 sm:px-6 lg:px-10 border-t border-[#BFD5D3]"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <ScrollReveal yOffset={14}>
              <p className="text-sm font-medium text-[#075B68] mb-3">04. Mentor Desk</p>
            </ScrollReveal>
            <AnimatedHeading
              as="h2"
              text="Publish new offers and complete incoming sessions."
              className="text-[clamp(2.2rem,3.8vw,3.35rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#172B30] max-w-2xl"
            />
          </div>

          <ScrollReveal yOffset={14}>
            <div className="wispr-card rounded-2xl px-4 sm:px-5 py-3.5 flex items-center gap-5 sm:gap-6">
              <div>
                <div className="text-xs text-[#425F65]">Mentor Earnings</div>
                <div className="text-xl sm:text-2xl font-medium text-[#075B68]">
                  <SmoothCounter value={activeMember?.earnedCredits ?? 0} suffix=" CR" />
                </div>
              </div>
              <span aria-hidden="true" className="h-8 w-px bg-[#BFD5D3]" />
              <div>
                <div className="text-xs text-[#425F65]">Pending Sessions</div>
                <div className="text-xl sm:text-2xl font-medium text-[#172B30]">
                  <SmoothCounter value={upcomingCount} />
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Split-Layout Editorial Dashboard */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Create Offer Form */}
          <ScrollReveal yOffset={20} className="lg:col-span-6">
            <GlassPanel variant="white" className="p-5 sm:p-8">
              <div className="flex items-center justify-between gap-3 mb-6">
                <div>
                  <h3 className="font-display text-2xl font-normal text-[#172B30]">
                    Create Skill Offer
                  </h3>
                  <p className="text-xs text-[#425F65] mt-1">
                    Publishing as {activeMember?.name ?? 'Member'} (ID {activeMember?.enrolmentId})
                  </p>
                </div>
                <Sparkles className="w-5 h-5 text-[#075B68] shrink-0" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="offer-title" className="block text-xs font-medium text-[#172B30] mb-1.5">
                    Skill Title
                  </label>
                  <input
                    id="offer-title"
                    type="text"
                    required
                    minLength={4}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Editorial Typography & Layout Systems"
                    className="w-full px-4 py-2.5 rounded-xl wispr-input text-sm placeholder:text-[#425F65]/65"
                  />
                </div>

                <div>
                  <label htmlFor="offer-desc" className="block text-xs font-medium text-[#172B30] mb-1.5">
                    Session Outline
                  </label>
                  <textarea
                    id="offer-desc"
                    required
                    minLength={12}
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What practical workflow, critique, or code review will learners take away?"
                    className="w-full px-4 py-2.5 rounded-xl wispr-input text-sm placeholder:text-[#425F65]/65 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="offer-cat" className="block text-xs font-medium text-[#172B30] mb-1.5">
                      Category
                    </label>
                    <select
                      id="offer-cat"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as SkillCategory)}
                      className="w-full px-3.5 py-2.5 rounded-xl wispr-input text-sm"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="offer-lvl" className="block text-xs font-medium text-[#172B30] mb-1.5">
                      Skill Level
                    </label>
                    <select
                      id="offer-lvl"
                      value={level}
                      onChange={(e) => setLevel(e.target.value as SkillLevel)}
                      className="w-full px-3.5 py-2.5 rounded-xl wispr-input text-sm"
                    >
                      {LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="offer-dur" className="block text-xs font-medium text-[#172B30] mb-1.5">
                      Duration (minutes)
                    </label>
                    <input
                      id="offer-dur"
                      type="number"
                      min={15}
                      max={180}
                      step={5}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl wispr-input font-mono-tabular text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="offer-credits" className="block text-xs font-medium text-[#172B30] mb-1.5">
                      Credit Cost (1–5 CR)
                    </label>
                    <input
                      id="offer-credits"
                      type="number"
                      min={1}
                      max={5}
                      step={1}
                      value={creditPrice}
                      onChange={(e) => setCreditPrice(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl wispr-input font-mono-tabular text-sm"
                    />
                  </div>
                </div>

                {/* Future Time-Slot Selector */}
                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-[#172B30] mb-2">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarPlus className="w-3.5 h-3.5 text-[#075B68]" />
                      <span>Future Time Slots ({selectedSlots.length}/6)</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {presetSlots.map((slot) => {
                      const active = selectedSlots.some((s) => s.isoTime === slot.isoTime);
                      return (
                        <button
                          key={slot.isoTime}
                          type="button"
                          onClick={() => toggleSlot(slot)}
                          className={`px-3 py-2 rounded-xl text-left text-xs border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#075B68] border-[#075B68] text-[#FEFFEB]'
                              : 'bg-[#DCEBE8]/55 border-[#BFD5D3] text-[#425F65] hover:text-[#172B30] hover:border-[#75A9AA]'
                          }`}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Future Date-Time Slot Entry */}
                  <div className="mt-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="datetime-local"
                      aria-label="Custom future slot date and time"
                      value={customDateTime}
                      onChange={(e) => setCustomDateTime(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl wispr-input text-xs"
                    />
                    <motion.button
                      type="button"
                      onClick={addCustomSlot}
                      whileHover={prefersReduced ? undefined : { y: -1 }}
                      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                      transition={SPRING_SNAPPY}
                      className="px-3.5 py-2 rounded-xl bg-[#DCEBE8]/70 hover:bg-[#DCEBE8] border border-[#BFD5D3] text-xs font-medium text-[#075B68] inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Slot</span>
                    </motion.button>
                  </div>

                  {slotNotice && (
                    <p className="mt-1.5 text-xs text-amber-800 font-medium">{slotNotice}</p>
                  )}

                  {selectedSlots.some((s) => !presetSlots.some((p) => p.isoTime === s.isoTime)) && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedSlots
                        .filter((s) => !presetSlots.some((p) => p.isoTime === s.isoTime))
                        .map((custom) => (
                          <button
                            key={custom.isoTime}
                            type="button"
                            onClick={() => toggleSlot(custom)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#075B68] text-xs text-[#FEFFEB] cursor-pointer"
                          >
                            <span>{custom.label}</span>
                            <X className="w-3 h-3" />
                          </button>
                        ))}
                    </div>
                  )}
                </div>

                <motion.button
                  type="submit"
                  disabled={isSubmitting || selectedSlots.length === 0}
                  whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.01 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  transition={SPRING_SNAPPY}
                  className="wispr-btn-sheen w-full mt-2 py-3 px-5 rounded-xl bg-[#075B68] hover:bg-[#054650] text-[#FEFFEB] text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 shadow-[0_12px_24px_-12px_rgba(7,91,104,0.5)]"
                >
                  {isSubmitting ? 'Publishing skill offer...' : 'Publish Skill Offer'}
                </motion.button>
              </form>
            </GlassPanel>
          </ScrollReveal>

          {/* Right: Incoming Bookings & Completion Action */}
          <ScrollReveal yOffset={20} delay={0.08} className="lg:col-span-6">
            <div className="wispr-card rounded-[22px] overflow-hidden">
              <div className="px-4 sm:px-6 py-5 border-b border-[#BFD5D3] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-2xl font-normal text-[#172B30]">
                    Incoming Bookings
                  </h3>
                  <p className="text-xs text-[#425F65] mt-0.5">
                    Complete mentoring sessions once started to earn credits
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-medium text-[#075B68] shrink-0">
                  {mentorBookings.length} total
                </span>
              </div>

              {mentorBookings.length === 0 ? (
                <div className="p-8 sm:p-10 text-center text-sm text-[#425F65]">
                  No incoming learner bookings yet for {activeMember?.name ?? 'this member'}. Switch to Elena Vance to test completion or publish a new offer.
                </div>
              ) : (
                <div className="divide-y divide-[#BFD5D3]/70">
                  {mentorBookings.map((booking) => {
                    const isUpcoming = booking.status === 'upcoming';
                    const hasStarted = Date.now() >= Date.parse(booking.slotIsoTime);

                    return (
                      <div
                        key={booking.id}
                        className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FEFFEB] transition-colors"
                      >
                        <div className="space-y-2 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono-tabular font-semibold text-[#075B68]">
                              {booking.id}
                            </span>
                            <span aria-hidden="true" className="text-[#BFD5D3]">·</span>
                            <span
                              className={
                                booking.status === 'completed'
                                  ? 'text-[#075B68] font-medium'
                                  : booking.status === 'cancelled'
                                    ? 'text-[#425F65]'
                                    : hasStarted
                                      ? 'text-[#075B68] font-medium'
                                      : 'text-[#425F65] font-medium'
                              }
                            >
                              {booking.status === 'completed'
                                ? 'Completed'
                                : booking.status === 'cancelled'
                                  ? 'Cancelled'
                                  : hasStarted
                                    ? 'Ready to complete'
                                    : 'Scheduled'}
                            </span>
                          </div>

                          <div className="font-display text-xl text-[#172B30] line-clamp-2 sm:truncate">
                            {booking.offerTitle}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#425F65]">
                            <div className="flex items-center gap-2">
                              <MemberAvatar
                                name={booking.learnerName}
                                avatarUrl={booking.learnerAvatarUrl}
                                size="sm"
                                theme="light"
                              />
                              <span>Learner: {booking.learnerName}</span>
                            </div>
                            <span className="inline-flex items-center gap-1 font-mono-tabular">
                              <Clock className="w-3.5 h-3.5 text-[#75A9AA]" />
                              {booking.slotLabel}
                            </span>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <span className="font-mono-tabular text-base font-semibold text-[#075B68]">
                            +{booking.credits} CR
                          </span>

                          {isUpcoming ? (
                            <motion.button
                              type="button"
                              disabled={completingId === booking.id}
                              whileHover={prefersReduced ? undefined : { y: -1.5, scale: 1.02 }}
                              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                              transition={SPRING_SNAPPY}
                              onClick={async () => {
                                setCompletingId(booking.id);
                                try {
                                  await onCompleteBooking(booking.id);
                                } finally {
                                  setCompletingId(null);
                                }
                              }}
                              className="wispr-btn-sheen inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#075B68] hover:bg-[#054650] text-[#FEFFEB] text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>
                                {completingId === booking.id ? 'Completing...' : 'Mark Completed'}
                              </span>
                            </motion.button>
                          ) : (
                            <span className="text-xs text-[#425F65]">
                              {booking.status === 'completed' ? 'Credited to wallet' : 'Slot released'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </SectionTransition>
  );
}

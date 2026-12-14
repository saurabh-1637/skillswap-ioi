import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, RotateCcw } from 'lucide-react';
import type { LedgerEntry, WalletSummary } from '../types/skillswap.ts';
import { AnimatedHeading } from './motion/AnimatedHeading.tsx';
import { ScrollReveal } from './motion/ScrollReveal.tsx';
import { SectionTransition } from './motion/SectionTransition.tsx';
import { SmoothCounter } from './motion/SmoothCounter.tsx';
import { GlassPanel } from './ui/GlassPanel.tsx';
import { EDITORIAL_EASE } from '../lib/motionConfig.ts';

interface WalletSectionProps {
  wallet: WalletSummary | null;
  isLoading: boolean;
}

function getLedgerMeta(type: LedgerEntry['type']) {
  switch (type) {
    case 'mentor_earning':
      return {
        label: 'Mentor Earning',
        icon: ArrowDownLeft,
        accent: 'text-emerald-300',
      };
    case 'full_refund':
      return {
        label: 'Full Refund',
        icon: RotateCcw,
        accent: 'text-[#B69BFF]',
      };
    case 'partial_refund':
      return {
        label: '50% Late-Cancel Refund',
        icon: RotateCcw,
        accent: 'text-amber-200',
      };
    default:
      return {
        label: 'Booking Debit',
        icon: ArrowUpRight,
        accent: 'text-amber-300',
      };
  }
}

export function WalletSection({ wallet, isLoading }: WalletSectionProps) {
  const prefersReduced = useReducedMotion();

  const member = wallet?.member;
  const ledger = wallet?.ledger ?? [];
  const recon = wallet?.reconciliation;

  const earned = member?.earnedCredits ?? 0;
  const spent = member?.spentCredits ?? 0;
  const totalVolume = Math.max(earned + spent, 1);
  const earnedRatio = Math.round((earned / totalVolume) * 100);
  const spentRatio = Math.round((spent / totalVolume) * 100);

  return (
    <SectionTransition
      id="wallet"
      className="relative bg-[#10091F] text-white py-20 sm:py-28 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* Subtle Violet Ambient Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-[-10%] w-[560px] h-[460px] rounded-full bg-[#8456D8]/16 blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-[1320px]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <ScrollReveal yOffset={14}>
              <p className="text-sm text-[#B69BFF] mb-3">02. Skill Credit Wallet</p>
            </ScrollReveal>
            <AnimatedHeading
              as="h2"
              text="Transparent credit flow reconciled to the ledger."
              className="text-[clamp(2rem,3.6vw,3.15rem)] font-light leading-[1.08] tracking-tight text-white max-w-2xl"
            />
          </div>

          {recon && (
            <ScrollReveal yOffset={14}>
              <div className="inline-flex flex-wrap items-center gap-2 px-4 py-2 rounded-xl bg-white/6 border border-white/12 text-xs text-white/80">
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${recon.isReconciled ? 'text-emerald-400' : 'text-amber-400'}`}
                />
                <span>
                  {recon.isReconciled ? 'Ledger Reconciled' : 'Reconciliation Check'}
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="font-mono-tabular text-[#D2C2FF]">
                  Start {recon.startingBalance} {recon.ledgerSum >= 0 ? `+ ${recon.ledgerSum}` : `- ${Math.abs(recon.ledgerSum)}`} = {recon.expectedBalance} CR
                </span>
              </div>
            </ScrollReveal>
          )}
        </div>

        {/* Floating Credit Wallet Panel + Ledger Table */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Floating Liquid Glass Balance Card */}
          <ScrollReveal yOffset={20} className="lg:col-span-5">
            <GlassPanel variant="dark" className="p-5 sm:p-8">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Active Member Wallet</span>
                <span className="font-mono-tabular text-[#B69BFF]">
                  ID {member?.enrolmentId ?? '2601040003'}
                </span>
              </div>

              <div className="mt-5">
                <div className="text-sm text-white/70">Available Balance</div>
                <div className="mt-1 font-display text-5xl sm:text-6xl font-extralight tracking-tight text-white">
                  <SmoothCounter value={member?.credits ?? 0} suffix=" CR" />
                </div>
              </div>

              {/* Earned vs Spent Split */}
              <div className="mt-8 grid grid-cols-2 gap-4 pt-6 border-t border-white/10">
                <div>
                  <div className="text-xs text-white/60">Earned Credits</div>
                  <div className="mt-1 text-2xl font-medium text-emerald-300">
                    +<SmoothCounter value={earned} suffix=" CR" />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-white/60">Net Spent Credits</div>
                  <div className="mt-1 text-2xl font-medium text-[#D2C2FF]">
                    -<SmoothCounter value={spent} suffix=" CR" />
                  </div>
                </div>
              </div>

              {/* Animated Progress Indicators */}
              <div className="mt-6 space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-white/65 mb-1.5">
                    <span>Earned Share</span>
                    <span className="font-mono-tabular">{earnedRatio}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      initial={prefersReduced ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
                      style={{ width: `${earnedRatio}%` }}
                      className="h-full origin-left rounded-full bg-gradient-to-r from-emerald-400 to-[#B69BFF]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-white/65 mb-1.5">
                    <span>Learning Investment</span>
                    <span className="font-mono-tabular">{spentRatio}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      initial={prefersReduced ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, delay: 0.1, ease: EDITORIAL_EASE }}
                      style={{ width: `${spentRatio}%` }}
                      className="h-full origin-left rounded-full bg-gradient-to-r from-[#8456D8] to-[#8878EF]"
                    />
                  </div>
                </div>
              </div>

              {recon && (
                <div className="mt-6 pt-5 border-t border-white/10 text-xs text-white/60 flex items-center justify-between">
                  <span>Starting member balance</span>
                  <span className="font-mono-tabular text-white/85">
                    {recon.startingBalance} CR
                  </span>
                </div>
              )}
            </GlassPanel>
          </ScrollReveal>

          {/* Right Clean Transaction Ledger */}
          <ScrollReveal yOffset={20} delay={0.08} className="lg:col-span-7">
            <div className="rounded-[24px] bg-[#1C1233]/90 border border-white/12 overflow-hidden">
              <div className="px-4 sm:px-6 py-5 border-b border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-normal text-white">
                    Transaction History
                  </h3>
                  <p className="text-xs text-white/55 mt-0.5">
                    Every booking debit, refund, and mentor earning
                  </p>
                </div>
                <span className="font-mono-tabular text-xs text-[#B69BFF] shrink-0">
                  {ledger.length} entries
                </span>
              </div>

              {isLoading ? (
                <div className="p-4 sm:p-6 space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-14 rounded-xl bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : ledger.length === 0 ? (
                <div className="p-10 text-center text-sm text-white/60">
                  No ledger activity recorded yet for this member.
                </div>
              ) : (
                <div className="divide-y divide-white/8 max-h-[460px] overflow-y-auto">
                  {ledger.map((entry, idx) => {
                    const meta = getLedgerMeta(entry.type);
                    const Icon = meta.icon;
                    const isPositive = entry.amount >= 0;
                    const formattedDate = new Date(entry.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    });

                    return (
                      <motion.div
                        key={entry.id}
                        initial={prefersReduced ? undefined : { opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.4,
                          delay: Math.min(idx * 0.04, 0.24),
                          ease: EDITORIAL_EASE,
                        }}
                        className="px-4 sm:px-6 py-4 flex items-start sm:items-center justify-between gap-3 sm:gap-4 hover:bg-white/[0.03] transition-colors"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div className="mt-0.5 w-8 h-8 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center shrink-0">
                            <Icon className={`w-4 h-4 ${meta.accent}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs sm:text-sm text-white font-medium line-clamp-2 sm:truncate">
                              {entry.description}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-white/55">
                              <span className={meta.accent}>{meta.label}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">{formattedDate}</span>
                              {entry.bookingId && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono-tabular text-white/70">
                                    {entry.bookingId}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div
                            className={`font-mono-tabular text-sm font-medium ${
                              isPositive ? 'text-emerald-300' : 'text-white'
                            }`}
                          >
                            {isPositive ? `+${entry.amount}` : entry.amount} CR
                          </div>
                          <div className="font-mono-tabular text-[11px] text-white/45">
                            Bal {entry.balanceAfter} CR
                          </div>
                        </div>
                      </motion.div>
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

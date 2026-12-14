import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, RotateCcw } from 'lucide-react';
import type { LedgerEntry, WalletSummary } from '../types/skillswap.ts';
import { AnimatedHeading } from './motion/AnimatedHeading.tsx';
import { ScrollReveal } from './motion/ScrollReveal.tsx';
import { SectionTransition } from './motion/SectionTransition.tsx';
import { SmoothCounter } from './motion/SmoothCounter.tsx';
import { CreditCardLogo } from './ui/CreditCardLogo.tsx';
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
        badgeClass: 'text-[#075B68]',
        iconWrap: 'bg-[#DCEBE8] border-[#BFD5D3]',
      };
    case 'full_refund':
      return {
        label: 'Full Refund',
        icon: RotateCcw,
        badgeClass: 'text-[#075B68]',
        iconWrap: 'bg-[#EDF5F3] border-[#BFD5D3]',
      };
    case 'partial_refund':
      return {
        label: '50% Late-Cancel Refund',
        icon: RotateCcw,
        badgeClass: 'text-[#425F65]',
        iconWrap: 'bg-[#EDF5F3] border-[#BFD5D3]',
      };
    default:
      return {
        label: 'Booking Debit',
        icon: ArrowUpRight,
        badgeClass: 'text-[#425F65]',
        iconWrap: 'bg-[#FEFFEB] border-[#BFD5D3]',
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
      className="relative bg-[#DCEBE8]/55 text-[#172B30] py-20 sm:py-28 px-4 sm:px-6 lg:px-10 border-t border-[#BFD5D3]"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <ScrollReveal yOffset={14}>
              <p className="text-sm font-medium text-[#075B68] mb-3">02. Skill Credit Wallet</p>
            </ScrollReveal>
            <AnimatedHeading
              as="h2"
              text="Transparent credit flow reconciled to the ledger."
              className="text-[clamp(2.2rem,3.8vw,3.35rem)] font-normal leading-[1.08] tracking-[-0.015em] text-[#172B30] max-w-2xl"
            />
          </div>

          {recon && (
            <ScrollReveal yOffset={14}>
              <div className="inline-flex flex-wrap items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#BFD5D3] text-xs text-[#172B30]">
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${recon.isReconciled ? 'text-[#075B68]' : 'text-amber-700'}`}
                />
                <span className="font-medium">
                  {recon.isReconciled ? 'Ledger Reconciled' : 'Reconciliation Check'}
                </span>
                <span aria-hidden="true" className="text-[#BFD5D3]">·</span>
                <span className="font-mono-tabular text-[#075B68]">
                  Start {recon.startingBalance}{' '}
                  {recon.ledgerSum >= 0
                    ? `+ ${recon.ledgerSum}`
                    : `- ${Math.abs(recon.ledgerSum)}`}{' '}
                  = {recon.expectedBalance} CR
                </span>
              </div>
            </ScrollReveal>
          )}
        </div>

        {/* Deep Blue-Teal Balance Panel + Crisp White Transaction Ledger */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Blue-Teal Balance Panel */}
          <ScrollReveal yOffset={20} className="lg:col-span-5">
            <GlassPanel variant="forest" className="p-5 sm:p-8">
              <div className="flex items-center justify-between text-xs text-[#FEFFEB]/80">
                <span className="inline-flex items-center gap-2">
                  <CreditCardLogo size={24} />
                  <span>Active Member Wallet</span>
                </span>
                <span className="font-mono-tabular text-[#FEFFEB]">
                  ID {member?.enrolmentId ?? '2601040003'}
                </span>
              </div>

              <div className="mt-5">
                <div className="text-sm text-[#DCEBE8]">Available Balance</div>
                <div className="mt-1 font-display text-5xl sm:text-6xl font-normal tracking-tight text-[#FFFFFF]">
                  <SmoothCounter value={member?.credits ?? 0} suffix=" CR" />
                </div>
              </div>

              {/* Earned vs Spent Split */}
              <div className="mt-8 grid grid-cols-2 gap-4 pt-6 border-t border-[#75A9AA]/45">
                <div>
                  <div className="text-xs text-[#DCEBE8]">Earned Credits</div>
                  <div className="mt-1 text-2xl font-medium text-[#FFFFFF]">
                    +<SmoothCounter value={earned} suffix=" CR" />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#DCEBE8]">Net Spent Credits</div>
                  <div className="mt-1 text-2xl font-medium text-[#FEFFEB]/95">
                    -<SmoothCounter value={spent} suffix=" CR" />
                  </div>
                </div>
              </div>

              {/* Animated Progress Indicators */}
              <div className="mt-6 space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-[#DCEBE8] mb-1.5">
                    <span>Earned Share</span>
                    <span className="font-mono-tabular">{earnedRatio}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#FEFFEB]/15 overflow-hidden">
                    <motion.div
                      initial={prefersReduced ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
                      style={{ width: `${earnedRatio}%` }}
                      className="h-full origin-left rounded-full bg-[#FEFFEB]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-[#DCEBE8] mb-1.5">
                    <span>Learning Investment</span>
                    <span className="font-mono-tabular">{spentRatio}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#FEFFEB]/15 overflow-hidden">
                    <motion.div
                      initial={prefersReduced ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, delay: 0.1, ease: EDITORIAL_EASE }}
                      style={{ width: `${spentRatio}%` }}
                      className="h-full origin-left rounded-full bg-[#75A9AA]"
                    />
                  </div>
                </div>
              </div>

              {recon && (
                <div className="mt-6 pt-5 border-t border-[#75A9AA]/45 text-xs text-[#DCEBE8] flex items-center justify-between">
                  <span>Starting member balance</span>
                  <span className="font-mono-tabular font-medium text-[#FFFFFF]">
                    {recon.startingBalance} CR
                  </span>
                </div>
              )}
            </GlassPanel>
          </ScrollReveal>

          {/* Right Clean White Transaction Ledger */}
          <ScrollReveal yOffset={20} delay={0.08} className="lg:col-span-7">
            <div className="wispr-card rounded-[22px] overflow-hidden">
              <div className="px-4 sm:px-6 py-5 border-b border-[#BFD5D3] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-2xl font-normal text-[#172B30]">
                    Transaction History
                  </h3>
                  <p className="text-xs text-[#425F65] mt-0.5">
                    Every booking debit, refund, and mentor earning
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-medium text-[#075B68] shrink-0">
                  {ledger.length} entries
                </span>
              </div>

              {isLoading ? (
                <div className="p-4 sm:p-6 space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-14 rounded-xl bg-[#DCEBE8]/60 animate-pulse" />
                  ))}
                </div>
              ) : ledger.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#425F65]">
                  No ledger activity recorded yet for this member.
                </div>
              ) : (
                <div className="divide-y divide-[#BFD5D3]/70 max-h-[460px] overflow-y-auto">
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
                        initial={prefersReduced ? undefined : { opacity: 0, x: -8 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.38,
                          delay: Math.min(idx * 0.04, 0.24),
                          ease: EDITORIAL_EASE,
                        }}
                        className="px-4 sm:px-6 py-4 flex items-start sm:items-center justify-between gap-3 sm:gap-4 hover:bg-[#FEFFEB] transition-colors"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div
                            className={`mt-0.5 w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${meta.iconWrap}`}
                          >
                            <Icon className={`w-4 h-4 ${meta.badgeClass}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs sm:text-sm text-[#172B30] font-medium line-clamp-2 sm:truncate">
                              {entry.description}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#425F65]">
                              <span className={`font-medium ${meta.badgeClass}`}>{meta.label}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">{formattedDate}</span>
                              {entry.bookingId && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono-tabular text-[#172B30]/75">
                                    {entry.bookingId}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div
                            className={`font-mono-tabular text-sm font-semibold ${
                              isPositive ? 'text-[#075B68]' : 'text-[#172B30]'
                            }`}
                          >
                            {isPositive ? `+${entry.amount}` : entry.amount} CR
                          </div>
                          <div className="font-mono-tabular text-[11px] text-[#425F65]">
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

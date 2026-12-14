import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Menu, RotateCcw, X } from 'lucide-react';
import type { Member } from '../types/skillswap.ts';
import { MemberAvatar } from './ui/MemberAvatar.tsx';
import { EDITORIAL_EASE } from '../lib/motionConfig.ts';

export type NavSectionId = 'marketplace' | 'sessions' | 'wallet' | 'mentor-desk';

interface NavbarProps {
  members: Member[];
  activeMember: Member | null;
  activeSection: NavSectionId;
  onSelectMember: (memberId: string) => void;
  onNavigate: (sectionId: NavSectionId) => void;
  onResetDemo: () => Promise<void>;
  isResetting: boolean;
}

const NAV_ITEMS: { id: NavSectionId; label: string }[] = [
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'sessions', label: 'My Sessions' },
  { id: 'wallet', label: 'Wallet' },
  { id: 'mentor-desk', label: 'Mentor Desk' },
];

export function Navbar({
  members,
  activeMember,
  activeSection,
  onSelectMember,
  onNavigate,
  onResetDemo,
  isResetting,
}: NavbarProps) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  return (
    <header className="fixed top-2.5 left-0 right-0 z-40 px-3 sm:px-6 pointer-events-none">
      <div
        className={`mx-auto max-w-[1320px] rounded-2xl pointer-events-auto transition-all duration-300 ${
          scrolled
            ? 'liquid-glass-dark bg-[#10091F]/85'
            : 'liquid-glass-dark bg-[#10091F]/58'
        }`}
      >
        <div className="flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 px-3 sm:px-6 py-2 sm:py-2.5 min-h-[48px] sm:min-h-[54px]">
          {/* Zone 1: Wordmark + Clearly Visible Enrolment ID (inline sm+, clean sub-row on < sm) */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 shrink-0">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-base sm:text-xl font-medium tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69BFF] rounded-md"
            >
              SkillSwap
            </a>
            <span aria-hidden="true" className="hidden sm:inline-block h-4 w-px bg-white/18 shrink-0" />
            <span className="hidden sm:inline font-mono-tabular text-xs text-[#D9CCFF] tracking-wide whitespace-nowrap shrink-0">
              Enrolment ID: {activeMember?.enrolmentId ?? '2601040003'}
            </span>
          </div>

          {/* Zone 2: Single-line navigation links with animated underline */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-white/75"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69BFF] rounded ${
                    isActive ? 'text-white' : 'text-white/72 hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={prefersReduced ? { duration: 0 } : { duration: 0.28, ease: EDITORIAL_EASE }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#B69BFF] to-[#8456D8]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Member Switcher + Mobile Menu Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" ref={switcherRef}>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSwitcherOpen((v) => !v)}
                aria-expanded={switcherOpen}
                aria-haspopup="listbox"
                className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/16 text-white text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69BFF]"
              >
                {activeMember && (
                  <MemberAvatar
                    name={activeMember.name}
                    avatarUrl={activeMember.avatarUrl}
                    size="sm"
                    theme="dark"
                  />
                )}
                <span className="hidden md:inline max-w-[120px] truncate">
                  {activeMember?.name ?? 'Select Member'}
                </span>
                <span className="font-mono-tabular text-[11px] sm:text-xs text-[#B69BFF]">
                  {activeMember ? `${activeMember.credits} CR` : ''}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-white/70 transition-transform duration-200 ${
                    switcherOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {switcherOpen && (
                  <motion.div
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                    className="absolute right-0 mt-2.5 w-[290px] rounded-2xl liquid-glass-dark bg-[#150C29]/95 p-2 shadow-2xl origin-top-right z-50"
                    role="listbox"
                    aria-label="Demo member switcher"
                  >
                    <div className="px-3 py-2 text-[11px] font-medium tracking-wide text-[#B69BFF]">
                      Switch active member
                    </div>
                    <div className="space-y-1">
                      {members.map((member) => {
                        const selected = member.id === activeMember?.id;
                        return (
                          <button
                            key={member.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              onSelectMember(member.id);
                              setSwitcherOpen(false);
                            }}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#8456D8]/28 border border-[#B69BFF]/35 text-white'
                                : 'hover:bg-white/8 text-white/85 border border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <MemberAvatar
                                name={member.name}
                                avatarUrl={member.avatarUrl}
                                size="sm"
                                theme="dark"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-medium truncate">{member.name}</div>
                                <div className="font-mono-tabular text-[11px] text-white/55 truncate">
                                  ID {member.enrolmentId}
                                </div>
                              </div>
                            </div>
                            <span className="font-mono-tabular text-xs text-[#D2C2FF] shrink-0">
                              {member.credits} CR
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-2 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        disabled={isResetting}
                        onClick={async () => {
                          await onResetDemo();
                          setSwitcherOpen(false);
                        }}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                        <span>{isResetting ? 'Resetting demo data...' : 'Reset Demo Data'}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Enrolment ID strip (< sm) */}
        <div className="sm:hidden border-t border-white/10 px-3 py-1.5 flex items-center justify-between text-[11px]">
          <span className="font-mono-tabular text-[#D9CCFF]">
            Enrolment ID: {activeMember?.enrolmentId ?? '2601040003'}
          </span>
          <span className="text-white/60 truncate max-w-[130px]">
            {activeMember?.name ?? ''}
          </span>
        </div>

        {/* Mobile Nav Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              className="lg:hidden overflow-hidden border-t border-white/10 px-4 py-3"
            >
              <div className="grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[#8456D8]/30 text-white border border-[#B69BFF]/40'
                          : 'bg-white/5 text-white/75 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

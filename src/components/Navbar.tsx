import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown, Menu, RotateCcw, X } from 'lucide-react';
import type { Member } from '../types/skillswap.ts';
import { MemberAvatar } from './ui/MemberAvatar.tsx';
import { SkillSwapLogo } from './ui/SkillSwapLogo.tsx';
import { EDITORIAL_EASE, SPRING_SNAPPY } from '../lib/motionConfig.ts';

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
      setScrolled(window.scrollY > 28);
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
        className={`mx-auto max-w-[1320px] rounded-2xl pointer-events-auto transition-all duration-300 wispr-ivory-glass ${
          scrolled ? 'shadow-[0_14px_34px_-18px_rgba(2,79,69,0.2)]' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 px-3 sm:px-6 py-2 sm:py-2.5 min-h-[48px] sm:min-h-[54px]">
          {/* Zone 1: Editorial Serif Wordmark + Prominent Enrolment ID */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 shrink-0">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-2.5 font-display text-xl sm:text-2xl font-medium tracking-tight text-[#024F45] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#024F45] rounded-md"
            >
              <SkillSwapLogo size={30} className="w-7 h-7 sm:w-[30px] sm:h-[30px]" />
              <span>SkillSwap</span>
            </a>
            <span aria-hidden="true" className="hidden sm:inline-block h-4 w-px bg-[#D8D8C7] shrink-0" />
            <span className="hidden sm:inline font-mono-tabular text-xs font-medium text-[#024F45] tracking-wide whitespace-nowrap shrink-0">
              Enrolment ID: {activeMember?.enrolmentId ?? '2601040003'}
            </span>
          </div>

          {/* Zone 2: Clean Figtree Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4F5753]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#024F45] rounded ${
                    isActive ? 'text-[#024F45]' : 'text-[#4F5753] hover:text-[#1A1A1A]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={prefersReduced ? { duration: 0 } : { duration: 0.28, ease: EDITORIAL_EASE }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#024F45]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Minimal Member Switcher + Mobile Menu Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" ref={switcherRef}>
            <div className="relative">
              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { y: -1 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                transition={SPRING_SNAPPY}
                onClick={() => setSwitcherOpen((v) => !v)}
                aria-expanded={switcherOpen}
                aria-haspopup="listbox"
                className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white hover:bg-[#FAFBE3] border border-[#D8D8C7] text-[#1A1A1A] text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#024F45]"
              >
                {activeMember && (
                  <MemberAvatar
                    name={activeMember.name}
                    avatarUrl={activeMember.avatarUrl}
                    size="sm"
                    theme="light"
                  />
                )}
                <span className="hidden md:inline max-w-[120px] truncate">
                  {activeMember?.name ?? 'Select Member'}
                </span>
                <span className="font-mono-tabular text-[11px] sm:text-xs font-medium text-[#024F45]">
                  {activeMember ? `${activeMember.credits} CR` : ''}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#639085] transition-transform duration-200 ${
                    switcherOpen ? 'rotate-180' : ''
                  }`}
                />
              </motion.button>

              <AnimatePresence>
                {switcherOpen && (
                  <motion.div
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                    className="absolute right-0 mt-2.5 w-[292px] rounded-2xl bg-white border border-[#D8D8C7] p-2 shadow-[0_24px_48px_-16px_rgba(2,79,69,0.22)] origin-top-right z-50"
                    role="listbox"
                    aria-label="Demo member switcher"
                  >
                    <div className="px-3 py-2 text-[11px] font-medium tracking-wide text-[#639085]">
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
                            className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#024F45]/8 border border-[#024F45]/30 text-[#1A1A1A]'
                                : 'hover:bg-[#FEFFEB] text-[#1A1A1A] border border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <MemberAvatar
                                name={member.name}
                                avatarUrl={member.avatarUrl}
                                size="sm"
                                theme="light"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                                  <span>{member.name}</span>
                                  {selected && <Check className="w-3.5 h-3.5 text-[#024F45] shrink-0" />}
                                </div>
                                <div className="font-mono-tabular text-[11px] text-[#639085] truncate">
                                  ID {member.enrolmentId}
                                </div>
                              </div>
                            </div>
                            <span className="font-mono-tabular text-xs font-semibold text-[#024F45] shrink-0">
                              {member.credits} CR
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-2 pt-2 border-t border-[#D8D8C7]">
                      <button
                        type="button"
                        disabled={isResetting}
                        onClick={async () => {
                          await onResetDemo();
                          setSwitcherOpen(false);
                        }}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#024F45] hover:bg-[#FEFFEB] transition-colors cursor-pointer disabled:opacity-50"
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
              className="lg:hidden p-2 rounded-xl bg-white hover:bg-[#FAFBE3] border border-[#D8D8C7] text-[#1A1A1A] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Enrolment ID strip (< sm) */}
        <div className="sm:hidden border-t border-[#D8D8C7] px-3 py-1.5 flex items-center justify-between text-[11px]">
          <span className="font-mono-tabular font-medium text-[#024F45]">
            Enrolment ID: {activeMember?.enrolmentId ?? '2601040003'}
          </span>
          <span className="text-[#4F5753] truncate max-w-[130px]">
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
              className="lg:hidden overflow-hidden border-t border-[#D8D8C7] px-3 py-3 bg-[#FEFFEB]/95 rounded-b-2xl"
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
                      className={`px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#024F45] text-[#FEFFEB]'
                          : 'bg-white text-[#1A1A1A] border border-[#D8D8C7] hover:bg-[#FAFBE3]'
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

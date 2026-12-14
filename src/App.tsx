import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type {
  Booking,
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  WalletSummary,
} from './types/skillswap.ts';
import { ScrollProgress } from './components/motion/ScrollProgress.tsx';
import { Navbar, type NavSectionId } from './components/Navbar.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { MarketplaceSection } from './components/MarketplaceSection.tsx';
import { WalletSection } from './components/WalletSection.tsx';
import { SessionsSection } from './components/SessionsSection.tsx';
import { MentorDeskSection } from './components/MentorDeskSection.tsx';
import { BookingModal } from './components/BookingModal.tsx';
import { ToastBanner, type ToastNotice } from './components/ToastBanner.tsx';
import { SkillSwapLogo } from './components/ui/SkillSwapLogo.tsx';
import { buildApiUrl } from './lib/api.ts';

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(buildApiUrl(url), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      `API endpoint returned non-JSON response (${res.status}). Check /api deployment or VITE_API_URL.`
    );
  }
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export default function App() {
  const [members, setMembers] = useState<Member[]>([]);
  const [activeMemberId, setActiveMemberId] = useState<string>(() => {
    try {
      return window.localStorage.getItem('skillswap_active_member') || 'mem_aarav';
    } catch {
      return 'mem_aarav';
    }
  });
  const [offers, setOffers] = useState<SkillOffer[]>([]);
  const [featuredOffers, setFeaturedOffers] = useState<SkillOffer[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);

  const [isOffersLoading, setIsOffersLoading] = useState(true);
  const [offersError, setOffersError] = useState<string | null>(null);
  const [isAccountLoading, setIsAccountLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);

  // Marketplace filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [sort, setSort] = useState('newest');

  // Booking Modal state
  const [bookingOffer, setBookingOffer] = useState<SkillOffer | null>(null);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Navigation & Toast
  const [activeSection, setActiveSection] = useState<NavSectionId>('marketplace');
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((kind: ToastNotice['kind'], message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: String(Date.now()), kind, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  const loadMembers = useCallback(async () => {
    const data = await apiJson<{ members: Member[] }>('/api/members');
    setMembers(data.members);
    return data.members;
  }, []);

  const loadOffers = useCallback(async () => {
    setIsOffersLoading(true);
    setOffersError(null);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (category !== 'All') qs.set('category', category);
      if (level !== 'All') qs.set('level', level);
      if (sort) qs.set('sort', sort);
      const data = await apiJson<{ offers: SkillOffer[] }>(`/api/offers?${qs.toString()}`);
      setOffers(data.offers);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load offers.';
      setOffersError(msg);
      showToast('error', msg);
    } finally {
      setIsOffersLoading(false);
    }
  }, [search, category, level, sort, showToast]);

  const loadFeaturedOffers = useCallback(async () => {
    try {
      const data = await apiJson<{ offers: SkillOffer[] }>('/api/offers?sort=rating_desc');
      setFeaturedOffers(data.offers.slice(0, 3));
    } catch {
      // Non-blocking hero preview load
    }
  }, []);

  const loadMemberContext = useCallback(
    async (memberId: string) => {
      if (!memberId) return;
      setIsAccountLoading(true);
      try {
        const [walletRes, bookingsRes] = await Promise.all([
          apiJson<WalletSummary>(`/api/wallet?memberId=${encodeURIComponent(memberId)}`),
          apiJson<{ bookings: Booking[] }>(`/api/bookings?memberId=${encodeURIComponent(memberId)}&role=all`),
        ]);
        setWallet(walletRes);
        setBookings(bookingsRes.bookings);
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Unable to load member ledger.');
      } finally {
        setIsAccountLoading(false);
      }
    },
    [showToast]
  );

  // Initial load
  useEffect(() => {
    loadMembers()
      .then((loaded) => {
        if (loaded.length > 0 && !loaded.some((m) => m.id === activeMemberId)) {
          setActiveMemberId(loaded[0].id);
        }
      })
      .catch((err) => {
        showToast('error', err instanceof Error ? err.message : 'Unable to initialize members.');
      });
    loadFeaturedOffers();
  }, [loadMembers, loadFeaturedOffers, activeMemberId, showToast]);

  // Reload offers when filters change
  useEffect(() => {
    loadOffers();
  }, [loadOffers]);

  // Reload wallet & bookings when active member changes
  useEffect(() => {
    if (activeMemberId) {
      try {
        window.localStorage.setItem('skillswap_active_member', activeMemberId);
      } catch {
        // Ignore storage restrictions
      }
      loadMemberContext(activeMemberId);
    }
  }, [activeMemberId, loadMemberContext]);

  // Scroll section spy for active nav underline
  useEffect(() => {
    const ids: NavSectionId[] = ['marketplace', 'wallet', 'sessions', 'mentor-desk'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveSection(visible[0].target.id as NavSectionId);
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.1, 0.35] }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const activeMember = members.find((m) => m.id === activeMemberId) ?? wallet?.member ?? null;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHowItWorks = () => {
    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop) {
      window.scrollTo({ top: Math.round(window.innerHeight * 1.15), behavior: 'smooth' });
    } else {
      scrollToSection('how-it-works');
    }
  };

  const handleConfirmBook = async (offerId: string, slotId: string) => {
    if (!activeMember) return;
    setIsBookingSubmitting(true);
    setBookingError(null);
    try {
      const result = await apiJson<{ booking: Booking; wallet: WalletSummary }>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          offerId,
          learnerId: activeMember.id,
          slotId,
        }),
      });
      setBookingOffer(null);
      await Promise.all([
        loadMembers(),
        loadOffers(),
        loadFeaturedOffers(),
        loadMemberContext(activeMember.id),
      ]);
      showToast(
        'success',
        `Booked ${result.booking.id} (${result.booking.offerTitle}). ${result.booking.credits} CR held in escrow.`
      );
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Booking failed.');
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!activeMember) return;
    try {
      const res = await apiJson<{ booking: Booking }>(`/api/bookings/${bookingId}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ memberId: activeMember.id }),
      });
      await Promise.all([
        loadMembers(),
        loadOffers(),
        loadFeaturedOffers(),
        loadMemberContext(activeMember.id),
      ]);
      showToast(
        'success',
        `Cancelled ${res.booking.id}. ${res.booking.credits} CR refunded to your wallet.`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Cancellation failed.');
    }
  };

  const handleCompleteBooking = async (bookingId: string) => {
    if (!activeMember) return;
    try {
      const res = await apiJson<{ booking: Booking }>(`/api/bookings/${bookingId}/complete`, {
        method: 'POST',
        body: JSON.stringify({ mentorId: activeMember.id }),
      });
      await Promise.all([loadMembers(), loadMemberContext(activeMember.id)]);
      showToast(
        'success',
        `Completed ${res.booking.id}. +${res.booking.credits} CR posted to your wallet.`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to mark session completed.');
    }
  };

  const handleRateBooking = async (bookingId: string, rating: number, review: string) => {
    if (!activeMember) return;
    try {
      await apiJson<{ booking: Booking }>(`/api/bookings/${bookingId}/rate`, {
        method: 'POST',
        body: JSON.stringify({ learnerId: activeMember.id, rating, review }),
      });
      await Promise.all([loadOffers(), loadFeaturedOffers(), loadMemberContext(activeMember.id)]);
      showToast('success', `Submitted ${rating}-star rating for ${bookingId}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to submit rating.');
    }
  };

  const handleCreateOffer = async (payload: {
    title: string;
    description: string;
    category: SkillCategory;
    level: SkillLevel;
    durationMinutes: number;
    creditPrice: number;
    slots: Array<{ label?: string; isoTime: string }>;
  }): Promise<boolean> => {
    if (!activeMember) return false;
    try {
      const res = await apiJson<{ offer: SkillOffer }>('/api/offers', {
        method: 'POST',
        body: JSON.stringify({
          mentorId: activeMember.id,
          ...payload,
        }),
      });
      await Promise.all([loadOffers(), loadFeaturedOffers()]);
      showToast('success', `Published "${res.offer.title}" to the Marketplace.`);
      return true;
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to publish offer.');
      return false;
    }
  };

  const handleResetDemo = async () => {
    setIsResetting(true);
    try {
      const res = await apiJson<{ ok: boolean; members: Member[] }>('/api/reset', {
        method: 'POST',
        headers: { 'X-Demo-Reset': 'confirm' },
        body: JSON.stringify({ confirm: true }),
      });
      setMembers(res.members);
      setActiveMemberId('mem_aarav');
      setSearch('');
      setCategory('All');
      setLevel('All');
      setSort('newest');
      await Promise.all([loadOffers(), loadFeaturedOffers(), loadMemberContext('mem_aarav')]);
      showToast('success', 'Demo dataset and credit ledgers reset cleanly.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to reset demo data.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FEFFEB] text-[#172B30] selection:bg-[#075B68] selection:text-[#FEFFEB]">
        <ScrollProgress />

        <Navbar
          members={members}
          activeMember={activeMember}
          activeSection={activeSection}
          onSelectMember={(memberId) => setActiveMemberId(memberId)}
          onNavigate={(sectionId) => scrollToSection(sectionId)}
          onResetDemo={handleResetDemo}
          isResetting={isResetting}
        />

        <main>
          <HeroSection
            featuredOffers={featuredOffers}
            onExploreSkills={() => scrollToSection('marketplace')}
            onHowItWorks={handleHowItWorks}
            onSelectOffer={(offer) => {
              setBookingError(null);
              setBookingOffer(offer);
            }}
          />

          <MarketplaceSection
            offers={offers}
            activeMember={activeMember}
            isLoading={isOffersLoading}
            errorMessage={offersError}
            onRetry={loadOffers}
            search={search}
            category={category}
            level={level}
            sort={sort}
            onSearchChange={setSearch}
            onCategoryChange={setCategory}
            onLevelChange={setLevel}
            onSortChange={setSort}
            onBookOffer={(offer) => {
              setBookingError(null);
              setBookingOffer(offer);
            }}
          />

          <WalletSection wallet={wallet} isLoading={isAccountLoading} />

          <SessionsSection
            bookings={bookings}
            activeMember={activeMember}
            isLoading={isAccountLoading}
            onCancelBooking={handleCancelBooking}
            onRateBooking={handleRateBooking}
          />

          <MentorDeskSection
            activeMember={activeMember}
            bookings={bookings}
            onCreateOffer={handleCreateOffer}
            onCompleteBooking={handleCompleteBooking}
          />
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="bg-[#FEFFEB] border-t border-[#BFD5D3] py-10 px-4 sm:px-6 lg:px-10 text-xs text-[#425F65]">
          <div className="mx-auto max-w-[1320px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 font-display text-lg font-medium text-[#075B68]">
                <SkillSwapLogo size={24} />
                <span>SkillSwap</span>
              </span>
              <span aria-hidden="true" className="text-[#BFD5D3]">·</span>
              <span className="font-mono-tabular font-medium text-[#075B68]">
                Enrolment ID: {activeMember?.enrolmentId ?? '2601040003'}
              </span>
              <span aria-hidden="true" className="text-[#BFD5D3]">·</span>
              <span>Peer-to-peer knowledge exchange</span>
            </div>

            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToSection('marketplace')}
                className="hover:text-[#075B68] transition-colors cursor-pointer"
              >
                Marketplace
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('wallet')}
                className="hover:text-[#075B68] transition-colors cursor-pointer"
              >
                Wallet
              </button>
              <button
                type="button"
                onClick={handleResetDemo}
                disabled={isResetting}
                className="font-medium text-[#075B68] hover:underline transition-colors cursor-pointer disabled:opacity-50"
              >
                {isResetting ? 'Resetting...' : 'Reset Demo Data'}
              </button>
            </div>
          </div>
        </footer>

        <BookingModal
          offer={bookingOffer}
          activeMember={activeMember}
          memberBookings={bookings}
          isSubmitting={isBookingSubmitting}
          errorMessage={bookingError}
          onClose={() => {
            setBookingOffer(null);
            setBookingError(null);
          }}
          onConfirmBook={handleConfirmBook}
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}

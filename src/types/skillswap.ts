export type SkillCategory =
  | 'Design Systems'
  | 'Engineering'
  | 'Motion & Cinema'
  | 'Product Craft'
  | 'Data & Strategy';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';

export type LedgerEntryType =
  | 'booking_debit'
  | 'full_refund'
  | 'partial_refund'
  | 'mentor_earning';

export interface Member {
  id: string;
  name: string;
  enrolmentId: string;
  role: string;
  bio: string;
  avatarUrl: string | null;
  credits: number;
  earnedCredits: number;
  spentCredits: number;
}

export interface TimeSlot {
  id: string;
  label: string;
  isoTime: string;
  booked: boolean;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  mentorName: string;
  mentorRole: string;
  mentorAvatarUrl: string | null;
  mentorEnrolmentId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: number;
  creditPrice: number;
  imageUrl: string | null;
  timeSlots: TimeSlot[];
  availableSlots: number;
  ratingAvg: number;
  ratingCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface Booking {
  id: string;
  offerId: string;
  offerTitle: string;
  offerCategory: SkillCategory;
  offerDurationMinutes: number;
  mentorId: string;
  mentorName: string;
  mentorAvatarUrl: string | null;
  learnerId: string;
  learnerName: string;
  learnerAvatarUrl: string | null;
  slotId: string;
  slotLabel: string;
  slotIsoTime: string;
  credits: number;
  refundedCredits: number | null;
  status: BookingStatus;
  rating: number | null;
  review: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  bookingId: string | null;
  type: LedgerEntryType;
  amount: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
}

export interface WalletSummary {
  member: Member;
  ledger: LedgerEntry[];
  reconciliation: {
    startingBalance: number;
    ledgerSum: number;
    expectedBalance: number;
    isReconciled: boolean;
  };
}

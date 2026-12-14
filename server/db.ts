import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type {
  Booking,
  BookingStatus,
  LedgerEntry,
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  TimeSlot,
  WalletSummary,
} from '../src/types/skillswap.ts';

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000;

function resolveDbPath(): string {
  const custom = process.env.SKILLSWAP_DB_PATH?.trim();
  if (custom) {
    if (custom === ':memory:') return ':memory:';
    const dir = path.dirname(path.resolve(custom));
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return path.resolve(custom);
  }

  const isServerless = Boolean(
    process.env.VERCEL ||
      process.env.VERCEL_ENV ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT
  );

  if (isServerless) {
    const tmpDir = '/tmp/skillswap-data';
    try {
      if (!fs.existsSync(tmpDir)) {
        fs.mkdirSync(tmpDir, { recursive: true });
      }
      return path.join(tmpDir, 'skillswap.db');
    } catch {
      return ':memory:';
    }
  }

  const dataDir = path.resolve(process.cwd(), 'data');
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    return path.join(dataDir, 'skillswap.db');
  } catch {
    return ':memory:';
  }
}

const DB_PATH = resolveDbPath();
const db = new DatabaseSync(DB_PATH);

function initSchema(): void {
  db.exec('PRAGMA foreign_keys = ON;');
  if (DB_PATH !== ':memory:') {
    try {
      db.exec('PRAGMA journal_mode = WAL;');
    } catch {
      // Some read-only/ephemeral mounts may not support WAL; fallback to default journal mode
    }
  }

  // Detect legacy schema (missing reviews table or refundedCredits column) and recreate cleanly
  const bookingsCols = db.prepare('PRAGMA table_info(bookings)').all() as Array<{ name: string }>;
  const reviewsTable = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='reviews'")
    .get() as { name: string } | undefined;

  if (bookingsCols.length > 0 && (!reviewsTable || !bookingsCols.some((c) => c.name === 'refundedCredits'))) {
    db.exec(`
      DROP TABLE IF EXISTS ledger_entries;
      DROP TABLE IF EXISTS reviews;
      DROP TABLE IF EXISTS bookings;
      DROP TABLE IF EXISTS offers;
      DROP TABLE IF EXISTS members;
    `);
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS members (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      enrolmentId TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL,
      bio TEXT NOT NULL,
      avatarUrl TEXT,
      credits INTEGER NOT NULL DEFAULT 10,
      earnedCredits INTEGER NOT NULL DEFAULT 0,
      spentCredits INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY,
      mentorId TEXT NOT NULL REFERENCES members(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      level TEXT NOT NULL,
      durationMinutes INTEGER NOT NULL,
      creditPrice INTEGER NOT NULL CHECK(creditPrice >= 1 AND creditPrice <= 5),
      imageUrl TEXT,
      timeSlots TEXT NOT NULL,
      ratingAvg REAL NOT NULL DEFAULT 0,
      ratingCount INTEGER NOT NULL DEFAULT 0,
      isActive INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      offerId TEXT NOT NULL REFERENCES offers(id),
      mentorId TEXT NOT NULL REFERENCES members(id),
      learnerId TEXT NOT NULL REFERENCES members(id),
      slotId TEXT NOT NULL,
      slotLabel TEXT NOT NULL,
      slotIsoTime TEXT NOT NULL,
      credits INTEGER NOT NULL,
      refundedCredits INTEGER,
      status TEXT NOT NULL CHECK(status IN ('upcoming', 'completed', 'cancelled')),
      rating INTEGER,
      review TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_slot
      ON bookings(offerId, slotId)
      WHERE status != 'cancelled';

    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_learner_offer
      ON bookings(learnerId, offerId)
      WHERE status = 'upcoming';

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      bookingId TEXT NOT NULL UNIQUE REFERENCES bookings(id),
      offerId TEXT NOT NULL REFERENCES offers(id),
      reviewerId TEXT NOT NULL REFERENCES members(id),
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ledger_entries (
      id TEXT PRIMARY KEY,
      memberId TEXT NOT NULL REFERENCES members(id),
      bookingId TEXT,
      type TEXT NOT NULL CHECK(type IN ('booking_debit', 'full_refund', 'partial_refund', 'mentor_earning')),
      amount INTEGER NOT NULL,
      balanceAfter INTEGER NOT NULL,
      description TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_booking_debit
      ON ledger_entries(bookingId)
      WHERE type = 'booking_debit';

    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_booking_refund
      ON ledger_entries(bookingId)
      WHERE type IN ('full_refund', 'partial_refund');

    CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_booking_earning
      ON ledger_entries(bookingId)
      WHERE type = 'mentor_earning';
  `);
}

initSchema();

export class AppError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

interface RawMemberRow {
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

interface RawOfferRow {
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
  timeSlots: string;
  ratingAvg: number;
  ratingCount: number;
  isActive: number;
  createdAt: string;
}

interface RawBookingRow {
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

interface RawLedgerRow {
  id: string;
  memberId: string;
  bookingId: string | null;
  type: LedgerEntry['type'];
  amount: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
}

function formatSlotLabel(date: Date): string {
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function parseOfferRow(row: RawOfferRow): SkillOffer {
  const slots = JSON.parse(row.timeSlots) as TimeSlot[];
  return {
    id: row.id,
    mentorId: row.mentorId,
    mentorName: row.mentorName,
    mentorRole: row.mentorRole,
    mentorAvatarUrl: row.mentorAvatarUrl,
    mentorEnrolmentId: row.mentorEnrolmentId,
    title: row.title,
    description: row.description,
    category: row.category,
    level: row.level,
    durationMinutes: row.durationMinutes,
    creditPrice: row.creditPrice,
    imageUrl: row.imageUrl,
    timeSlots: slots,
    availableSlots: slots.filter((s) => !s.booked).length,
    ratingAvg: Number(row.ratingAvg.toFixed(1)),
    ratingCount: row.ratingCount,
    isActive: row.isActive === 1,
    createdAt: row.createdAt,
  };
}

function withTransaction<T>(fn: () => T): T {
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn();
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

export function resetDemoData(): void {
  withTransaction(() => {
    db.exec(`
      DELETE FROM ledger_entries;
      DELETE FROM reviews;
      DELETE FROM bookings;
      DELETE FROM offers;
      DELETE FROM members;
    `);

    const nowMs = Date.now();
    const hoursFromNow = (h: number) => new Date(nowMs + h * 3600_000);
    const minsFromNow = (m: number) => new Date(nowMs + m * 60_000);

    const insertMember = db.prepare(`
      INSERT INTO members (id, name, enrolmentId, role, bio, avatarUrl, credits, earnedCredits, spentCredits)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Every member starts at 10 credits; current balance = 10 + SUM(ledger_entries)
    // Aarav: 10 + 3 (earned) - 2 (completed) - 3 (upcoming >2h) - 2 + 2 (cancelled full refund) = 8 CR
    insertMember.run(
      'mem_aarav',
      'Aarav Mehta',
      '2601040003',
      'Interaction & Systems Fellow',
      'Prototyping spatial interfaces, kinetic UI systems, and micro-interaction libraries.',
      null,
      8,
      3,
      5
    );

    // Elena: 10 - 3 (booked Aarav) - 2 (booked Claire) + 3 (earned) = 8 CR (or 10 - 3 = 7 CR)
    insertMember.run(
      'mem_elena',
      'Elena Vance',
      '2601040008',
      'Design Systems Architect',
      '10 years crafting multi-brand design token pipelines and accessible component primitives.',
      '/src/assets/images/avatar_mentor_a_1797239566422.jpg',
      7,
      0,
      3
    );

    // Claire: 10 + 2 (completed Aarav session) = 12 CR
    insertMember.run(
      'mem_claire',
      'Claire Moreau',
      '2601040014',
      'Principal Systems Engineer',
      'Distributed ledgers, deterministic state machines, and high-throughput TypeScript services.',
      '/src/assets/images/avatar_mentor_b_1797239566207.jpg',
      12,
      2,
      0
    );

    // Marcus: 10 - 3 (upcoming session with Elena ready to complete) = 7 CR
    insertMember.run(
      'mem_marcus',
      'Marcus Chen',
      '2601040021',
      'Motion & Narrative Director',
      'Scroll-driven editorial storytelling, physics springs, and film-grade interface rhythm.',
      null,
      7,
      0,
      3
    );

    const insertOffer = db.prepare(`
      INSERT INTO offers (
        id, mentorId, title, description, category, level, durationMinutes,
        creditPrice, imageUrl, timeSlots, ratingAvg, ratingCount, isActive, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const makeSlot = (id: string, offsetHours: number, booked = false): TimeSlot => {
      const d = hoursFromNow(offsetHours);
      return {
        id,
        label: formatSlotLabel(d),
        isoTime: d.toISOString(),
        booked,
      };
    };

    // 12 Skill Offers across all 5 categories, 3 levels, credits 1..5, including 1 Fully Booked offer
    const seedOffers: Array<{
      id: string;
      mentorId: string;
      title: string;
      description: string;
      category: SkillCategory;
      level: SkillLevel;
      durationMinutes: number;
      creditPrice: number;
      imageUrl: string | null;
      slots: TimeSlot[];
      ratingAvg: number;
      ratingCount: number;
      createdOffsetHours: number;
    }> = [
      {
        id: 'off_design_systems',
        mentorId: 'mem_elena',
        title: 'Editorial Design Systems & Semantic Tokens',
        description: 'Architect scalable multi-surface token systems covering light, dark, and translucent glass planes with zero contrast regressions.',
        category: 'Design Systems',
        level: 'Intermediate',
        durationMinutes: 60,
        creditPrice: 3,
        imageUrl: '/src/assets/images/skill_design_systems_1797239564201.jpg',
        slots: [
          makeSlot('slot_ds_1', 36, true),
          makeSlot('slot_ds_2', 60, false),
          makeSlot('slot_ds_3', 84, false),
        ],
        ratingAvg: 4.9,
        ratingCount: 12,
        createdOffsetHours: -120,
      },
      {
        id: 'off_fullstack_arch',
        mentorId: 'mem_claire',
        title: 'Type-Safe APIs & Atomic Ledger Modeling',
        description: 'Design transactional REST backends in Node and SQLite where every credit debit, escrow hold, and refund reconciles deterministically.',
        category: 'Engineering',
        level: 'Advanced',
        durationMinutes: 75,
        creditPrice: 5,
        imageUrl: '/src/assets/images/skill_fullstack_arch_1797239566276.jpg',
        slots: [
          makeSlot('slot_fs_1', 42, false),
          makeSlot('slot_fs_2', 66, false),
          makeSlot('slot_fs_3', 92, false),
        ],
        ratingAvg: 5.0,
        ratingCount: 9,
        createdOffsetHours: -110,
      },
      {
        id: 'off_motion_cinema',
        mentorId: 'mem_marcus',
        title: 'Scroll Choreography with Framer Motion',
        description: 'Build GPU-composited sticky narratives, spring-damped parallax layers, and accessible reduced-motion fallbacks for editorial web apps.',
        category: 'Motion & Cinema',
        level: 'Intermediate',
        durationMinutes: 60,
        creditPrice: 4,
        imageUrl: '/src/assets/images/skill_motion_cinema_1797239563800.jpg',
        slots: [
          makeSlot('slot_mc_1', 28, false),
          makeSlot('slot_mc_2', 52, false),
          makeSlot('slot_mc_3', 76, false),
        ],
        ratingAvg: 4.8,
        ratingCount: 7,
        createdOffsetHours: -100,
      },
      {
        id: 'off_spatial_ui',
        mentorId: 'mem_aarav',
        title: 'Liquid Glass & Spatial Interface Prototyping',
        description: 'Hands-on session exploring refractive surface hierarchy, soft lavender neumorphic controls, and calm depth layering.',
        category: 'Design Systems',
        level: 'Beginner',
        durationMinutes: 45,
        creditPrice: 3,
        imageUrl: null,
        slots: [
          makeSlot('slot_sp_1', 30, false),
          makeSlot('slot_sp_2', 70, false),
        ],
        ratingAvg: 4.9,
        ratingCount: 6,
        createdOffsetHours: -90,
      },
      {
        id: 'off_data_modeling',
        mentorId: 'mem_claire',
        title: 'Relational State & SQLite Query Optimization',
        description: 'Master indexing, immediate write locks, and normalized schemas for responsive full-stack web applications.',
        category: 'Data & Strategy',
        level: 'Intermediate',
        durationMinutes: 60,
        creditPrice: 2,
        imageUrl: null,
        slots: [
          makeSlot('slot_dm_1', 48, false),
          makeSlot('slot_dm_2', 96, false),
        ],
        ratingAvg: 4.8,
        ratingCount: 4,
        createdOffsetHours: -80,
      },
      {
        id: 'off_kinetic_type',
        mentorId: 'mem_marcus',
        title: 'Editorial Typography & Optical Hierarchy',
        description: 'Refine display type pairing, fluid clamp scales, and visual pacing across dark and light product canvases.',
        category: 'Product Craft',
        level: 'Advanced',
        durationMinutes: 50,
        creditPrice: 2,
        imageUrl: null,
        slots: [
          makeSlot('slot_kt_1', 50, false),
          makeSlot('slot_kt_2', 74, false),
          makeSlot('slot_kt_3', 100, false),
        ],
        ratingAvg: 4.9,
        ratingCount: 8,
        createdOffsetHours: -70,
      },
      {
        id: 'off_react_perf',
        mentorId: 'mem_claire',
        title: 'React Rendering & State Architecture Clinic',
        description: 'Diagnose unnecessary re-renders, memoization boundaries, and Suspense code-splitting in production React apps.',
        category: 'Engineering',
        level: 'Intermediate',
        durationMinutes: 45,
        creditPrice: 3,
        imageUrl: null,
        slots: [
          makeSlot('slot_rp_1', 26, false),
          makeSlot('slot_rp_2', 54, false),
        ],
        ratingAvg: 4.7,
        ratingCount: 5,
        createdOffsetHours: -60,
      },
      {
        id: 'off_accessibility_audit',
        mentorId: 'mem_elena',
        title: 'WCAG Contrast & Accessible Component Audits',
        description: 'Systematic keyboard navigation, ARIA roles, focus management, and contrast auditing for modern glass interfaces.',
        category: 'Design Systems',
        level: 'Beginner',
        durationMinutes: 40,
        creditPrice: 1,
        imageUrl: null,
        slots: [
          makeSlot('slot_aa_1', 20, false),
          makeSlot('slot_aa_2', 44, false),
        ],
        ratingAvg: 4.9,
        ratingCount: 11,
        createdOffsetHours: -50,
      },
      {
        id: 'off_storyboarding',
        mentorId: 'mem_marcus',
        title: 'Interactive Product Storyboarding & Pacing',
        description: 'Translate product capabilities into scroll-driven visual chapters with clear focal anchors and restrained motion.',
        category: 'Motion & Cinema',
        level: 'Beginner',
        durationMinutes: 45,
        creditPrice: 2,
        imageUrl: null,
        slots: [
          makeSlot('slot_sb_1', 34, false),
          makeSlot('slot_sb_2', 64, false),
        ],
        ratingAvg: 4.6,
        ratingCount: 3,
        createdOffsetHours: -40,
      },
      {
        id: 'off_product_critique',
        mentorId: 'mem_elena',
        title: 'Portfolio Architecture & Case Study Critique',
        description: '1-on-1 editorial review of your case studies, problem framing, and visual proof hierarchy.',
        category: 'Product Craft',
        level: 'Beginner',
        durationMinutes: 45,
        creditPrice: 3,
        imageUrl: null,
        slots: [
          // Slot 1 is occupied by Marcus's eligible-to-complete session (started 90 mins ago)
          { id: 'slot_pc_1', label: formatSlotLabel(minsFromNow(-90)), isoTime: minsFromNow(-90).toISOString(), booked: true },
          makeSlot('slot_pc_2', 78, false),
        ],
        ratingAvg: 4.8,
        ratingCount: 6,
        createdOffsetHours: -30,
      },
      {
        id: 'off_zod_security',
        mentorId: 'mem_aarav',
        title: 'Schema Validation & API Hardening Patterns',
        description: 'Implement Zod request validation, parameterized SQL queries, and deterministic error contracts in Express.',
        category: 'Engineering',
        level: 'Intermediate',
        durationMinutes: 50,
        creditPrice: 4,
        imageUrl: null,
        slots: [
          makeSlot('slot_zs_1', 38, false),
          makeSlot('slot_zs_2', 88, false),
        ],
        ratingAvg: 4.7,
        ratingCount: 4,
        createdOffsetHours: -20,
      },
      {
        id: 'off_product_metrics',
        mentorId: 'mem_claire',
        title: 'Retention Metrics & Cohort Strategy Workshop',
        description: 'Define actionable activation funnels and cohort health queries without vanity telemetry.',
        category: 'Data & Strategy',
        level: 'Advanced',
        durationMinutes: 60,
        creditPrice: 5,
        imageUrl: null,
        // All slots booked -> showcases "Fully Booked" badge & disabled booking
        slots: [
          makeSlot('slot_pm_1', 24, true),
          makeSlot('slot_pm_2', 72, true),
        ],
        ratingAvg: 5.0,
        ratingCount: 7,
        createdOffsetHours: -10,
      },
    ];

    for (const o of seedOffers) {
      insertOffer.run(
        o.id,
        o.mentorId,
        o.title,
        o.description,
        o.category,
        o.level,
        o.durationMinutes,
        o.creditPrice,
        o.imageUrl,
        JSON.stringify(o.slots),
        o.ratingAvg,
        o.ratingCount,
        1,
        hoursFromNow(o.createdOffsetHours).toISOString()
      );
    }

    const insertBooking = db.prepare(`
      INSERT INTO bookings (
        id, offerId, mentorId, learnerId, slotId, slotLabel, slotIsoTime,
        credits, refundedCredits, status, rating, review, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Completed session Aarav mentored for Elena (+3 CR)
    insertBooking.run(
      'SS-2612-001',
      'off_spatial_ui',
      'mem_aarav',
      'mem_elena',
      'slot_sp_seed',
      formatSlotLabel(hoursFromNow(-72)),
      hoursFromNow(-72).toISOString(),
      3,
      null,
      'completed',
      5,
      'Incredibly clear walkthrough of refractive surface layering.',
      hoursFromNow(-96).toISOString(),
      hoursFromNow(-71).toISOString()
    );

    // Upcoming session Aarav booked with Elena (> 2h away -> eligible for full refund if cancelled)
    insertBooking.run(
      'SS-2612-002',
      'off_design_systems',
      'mem_elena',
      'mem_aarav',
      'slot_ds_1',
      formatSlotLabel(hoursFromNow(36)),
      hoursFromNow(36).toISOString(),
      3,
      null,
      'upcoming',
      null,
      null,
      hoursFromNow(-12).toISOString(),
      hoursFromNow(-12).toISOString()
    );

    // Cancelled session Aarav previously cancelled (> 2h away -> full refund)
    insertBooking.run(
      'SS-2612-003',
      'off_kinetic_type',
      'mem_marcus',
      'mem_aarav',
      'slot_kt_seed',
      formatSlotLabel(hoursFromNow(40)),
      hoursFromNow(40).toISOString(),
      2,
      2,
      'cancelled',
      null,
      null,
      hoursFromNow(-24).toISOString(),
      hoursFromNow(-20).toISOString()
    );

    // Completed unrated session for Aarav with Claire -> ready to rate!
    insertBooking.run(
      'SS-2612-004',
      'off_data_modeling',
      'mem_claire',
      'mem_aarav',
      'slot_dm_seed',
      formatSlotLabel(hoursFromNow(-48)),
      hoursFromNow(-48).toISOString(),
      2,
      null,
      'completed',
      null,
      null,
      hoursFromNow(-60).toISOString(),
      hoursFromNow(-47).toISOString()
    );

    // Eligible upcoming session for Elena to complete (started 90 minutes ago, booked by Marcus)
    insertBooking.run(
      'SS-2612-005',
      'off_product_critique',
      'mem_elena',
      'mem_marcus',
      'slot_pc_1',
      formatSlotLabel(minsFromNow(-90)),
      minsFromNow(-90).toISOString(),
      3,
      null,
      'upcoming',
      null,
      null,
      hoursFromNow(-18).toISOString(),
      hoursFromNow(-18).toISOString()
    );

    // Seed review row for SS-2612-001
    db.prepare(`
      INSERT INTO reviews (id, bookingId, offerId, reviewerId, rating, comment, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      'rev_seed_1',
      'SS-2612-001',
      'off_spatial_ui',
      'mem_elena',
      5,
      'Incredibly clear walkthrough of refractive surface layering.',
      hoursFromNow(-71).toISOString()
    );

    const insertLedger = db.prepare(`
      INSERT INTO ledger_entries (id, memberId, bookingId, type, amount, balanceAfter, description, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Aarav Mehta ledger: start 10 -> +3 - 2 - 2 + 2 - 3 = 8 CR
    insertLedger.run('led_1', 'mem_aarav', 'SS-2612-001', 'mentor_earning', 3, 13, 'Completed mentoring: Liquid Glass & Spatial Interface Prototyping', hoursFromNow(-71).toISOString());
    insertLedger.run('led_2', 'mem_aarav', 'SS-2612-004', 'booking_debit', -2, 11, 'Booked session: Relational State & SQLite Query Optimization', hoursFromNow(-60).toISOString());
    insertLedger.run('led_3', 'mem_aarav', 'SS-2612-003', 'booking_debit', -2, 9, 'Booked session: Editorial Typography & Optical Hierarchy', hoursFromNow(-24).toISOString());
    insertLedger.run('led_4', 'mem_aarav', 'SS-2612-003', 'full_refund', 2, 11, 'Full refund: Cancelled Editorial Typography session', hoursFromNow(-20).toISOString());
    insertLedger.run('led_5', 'mem_aarav', 'SS-2612-002', 'booking_debit', -3, 8, 'Reserved slot: Editorial Design Systems & Semantic Tokens', hoursFromNow(-12).toISOString());

    // Elena Vance ledger: start 10 -> -3 = 7 CR
    insertLedger.run('led_6', 'mem_elena', 'SS-2612-001', 'booking_debit', -3, 7, 'Booked session: Liquid Glass & Spatial Interface Prototyping', hoursFromNow(-96).toISOString());

    // Claire Moreau ledger: start 10 -> +2 = 12 CR
    insertLedger.run('led_7', 'mem_claire', 'SS-2612-004', 'mentor_earning', 2, 12, 'Completed mentoring: Relational State & SQLite Query Optimization', hoursFromNow(-47).toISOString());

    // Marcus Chen ledger: start 10 -> -3 = 7 CR
    insertLedger.run('led_8', 'mem_marcus', 'SS-2612-005', 'booking_debit', -3, 7, 'Booked session: Portfolio Architecture & Case Study Critique', hoursFromNow(-18).toISOString());
  });
}

const existingCount = db.prepare('SELECT COUNT(*) as count FROM members').get() as { count: number };
if (existingCount.count === 0) {
  resetDemoData();
}

export function listMembers(): Member[] {
  return db.prepare('SELECT * FROM members ORDER BY enrolmentId ASC').all() as unknown as RawMemberRow[];
}

export function getMemberById(memberId: string): Member {
  const row = db.prepare('SELECT * FROM members WHERE id = ?').get(memberId) as unknown as RawMemberRow | undefined;
  if (!row) {
    throw new AppError(404, 'MEMBER_NOT_FOUND', 'Member profile could not be found.');
  }
  return row;
}

export function listOffers(params?: {
  search?: string;
  category?: string;
  level?: string;
  sort?: string;
  mentorId?: string;
}): SkillOffer[] {
  const rows = db
    .prepare(`
      SELECT
        o.*,
        m.name AS mentorName,
        m.role AS mentorRole,
        m.avatarUrl AS mentorAvatarUrl,
        m.enrolmentId AS mentorEnrolmentId
      FROM offers o
      JOIN members m ON o.mentorId = m.id
      WHERE o.isActive = 1
    `)
    .all() as unknown as RawOfferRow[];

  let offers = rows.map(parseOfferRow);

  if (params?.mentorId) {
    offers = offers.filter((o) => o.mentorId === params.mentorId);
  }

  if (params?.category && params.category !== 'All') {
    offers = offers.filter((o) => o.category === params.category);
  }

  if (params?.level && params.level !== 'All') {
    offers = offers.filter((o) => o.level === params.level);
  }

  if (params?.search && params.search.trim().length > 0) {
    const q = params.search.trim().toLowerCase();
    offers = offers.filter(
      (o) =>
        o.title.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q) ||
        o.mentorName.toLowerCase().includes(q)
    );
  }

  switch (params?.sort) {
    case 'credits_asc':
      offers.sort((a, b) => a.creditPrice - b.creditPrice || b.ratingAvg - a.ratingAvg);
      break;
    case 'credits_desc':
      offers.sort((a, b) => b.creditPrice - a.creditPrice || b.ratingAvg - a.ratingAvg);
      break;
    case 'rating_desc':
      offers.sort((a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount);
      break;
    case 'slots_desc':
      offers.sort((a, b) => b.availableSlots - a.availableSlots);
      break;
    default:
      offers.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
  }

  return offers;
}

export function createOffer(input: {
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: number;
  creditPrice: number;
  slots: Array<{ label?: string; isoTime: string }>;
}): SkillOffer {
  const title = input.title.trim();
  const description = input.description.trim();
  if (title.length < 4) {
    throw new AppError(400, 'INVALID_TITLE', 'Skill title must be at least 4 characters.');
  }
  if (description.length < 12) {
    throw new AppError(400, 'INVALID_DESCRIPTION', 'Provide at least 12 characters describing what learners will gain.');
  }

  const validCategories: SkillCategory[] = [
    'Design Systems',
    'Engineering',
    'Motion & Cinema',
    'Product Craft',
    'Data & Strategy',
  ];
  if (!validCategories.includes(input.category)) {
    throw new AppError(400, 'INVALID_CATEGORY', 'Selected category is invalid.');
  }

  const validLevels: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
  if (!validLevels.includes(input.level)) {
    throw new AppError(400, 'INVALID_LEVEL', 'Selected skill level is invalid.');
  }

  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 15 || input.durationMinutes > 180) {
    throw new AppError(400, 'INVALID_DURATION', 'Duration must be an integer between 15 and 180 minutes.');
  }

  if (!Number.isInteger(input.creditPrice) || input.creditPrice < 1 || input.creditPrice > 5) {
    throw new AppError(400, 'INVALID_CREDITS', 'Credit cost must be between 1 and 5 credits.');
  }

  if (!Array.isArray(input.slots) || input.slots.length === 0 || input.slots.length > 6) {
    throw new AppError(400, 'INVALID_SLOTS', 'Provide between 1 and 6 future time slots.');
  }

  const nowMs = Date.now();
  const parsedSlots: TimeSlot[] = input.slots.map((slot, idx) => {
    const parsedTime = Date.parse(slot.isoTime);
    if (Number.isNaN(parsedTime)) {
      throw new AppError(400, 'INVALID_SLOT_TIME', 'Every time slot must have a valid ISO timestamp.');
    }
    if (parsedTime <= nowMs) {
      throw new AppError(400, 'PAST_SLOT', 'All offered time slots must be in the future.');
    }
    const d = new Date(parsedTime);
    return {
      id: `slot_${Date.now().toString(36)}_${idx}`,
      label: slot.label?.trim() || formatSlotLabel(d),
      isoTime: d.toISOString(),
      booked: false,
    };
  });

  return withTransaction(() => {
    getMemberById(input.mentorId);
    const id = `off_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const nowIso = new Date().toISOString();

    db.prepare(`
      INSERT INTO offers (
        id, mentorId, title, description, category, level, durationMinutes,
        creditPrice, imageUrl, timeSlots, ratingAvg, ratingCount, isActive, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.mentorId,
      title,
      description,
      input.category,
      input.level,
      input.durationMinutes,
      input.creditPrice,
      null,
      JSON.stringify(parsedSlots),
      0,
      0,
      1,
      nowIso
    );

    const created = listOffers().find((o) => o.id === id);
    if (!created) {
      throw new AppError(500, 'CREATE_FAILED', 'Failed to load newly created offer.');
    }
    return created;
  });
}

export function listBookingsForMember(memberId: string, role?: 'learner' | 'mentor' | 'all'): Booking[] {
  getMemberById(memberId);
  let whereClause = 'b.learnerId = ? OR b.mentorId = ?';
  const params: string[] = [memberId, memberId];
  if (role === 'learner') {
    whereClause = 'b.learnerId = ?';
    params.pop();
  } else if (role === 'mentor') {
    whereClause = 'b.mentorId = ?';
    params.pop();
  }

  return db
    .prepare(`
      SELECT
        b.*,
        o.title AS offerTitle,
        o.category AS offerCategory,
        o.durationMinutes AS offerDurationMinutes,
        m.name AS mentorName,
        m.avatarUrl AS mentorAvatarUrl,
        l.name AS learnerName,
        l.avatarUrl AS learnerAvatarUrl
      FROM bookings b
      JOIN offers o ON b.offerId = o.id
      JOIN members m ON b.mentorId = m.id
      JOIN members l ON b.learnerId = l.id
      WHERE ${whereClause}
      ORDER BY b.createdAt DESC
    `)
    .all(...params) as unknown as RawBookingRow[];
}

export function createBooking(input: {
  offerId: string;
  learnerId: string;
  slotId: string;
}): Booking {
  return withTransaction(() => {
    const offerRow = db
      .prepare(`
        SELECT o.*, m.name AS mentorName, m.role AS mentorRole, m.avatarUrl AS mentorAvatarUrl, m.enrolmentId AS mentorEnrolmentId
        FROM offers o
        JOIN members m ON o.mentorId = m.id
        WHERE o.id = ?
      `)
      .get(input.offerId) as unknown as RawOfferRow | undefined;

    if (!offerRow || offerRow.isActive !== 1) {
      throw new AppError(404, 'OFFER_NOT_FOUND', 'This skill offer does not exist or is inactive.');
    }

    const offer = parseOfferRow(offerRow);
    const learner = getMemberById(input.learnerId);

    // 1. Self-booking prevention
    if (offer.mentorId === learner.id) {
      throw new AppError(400, 'SELF_BOOKING_FORBIDDEN', 'You cannot book your own skill offer.');
    }

    // 2. Active offer must have open slots
    if (offer.availableSlots <= 0) {
      throw new AppError(400, 'NO_SLOTS_AVAILABLE', 'This skill offer is fully booked.');
    }

    // 3. Requested slot exists and is unbooked
    const slotIndex = offer.timeSlots.findIndex((s) => s.id === input.slotId);
    if (slotIndex === -1) {
      throw new AppError(404, 'SLOT_NOT_FOUND', 'Selected time slot does not exist on this offer.');
    }
    const chosenSlot = offer.timeSlots[slotIndex];
    if (chosenSlot.booked) {
      throw new AppError(409, 'SLOT_UNAVAILABLE', 'Selected time slot is already booked.');
    }

    // 4. Past slot prevention
    const chosenStartMs = Date.parse(chosenSlot.isoTime);
    const nowMs = Date.now();
    if (Number.isNaN(chosenStartMs) || chosenStartMs <= nowMs) {
      throw new AppError(400, 'PAST_SLOT_FORBIDDEN', 'Cannot book a time slot in the past.');
    }

    // 5. Maximum 3 active upcoming bookings per learner
    const activeCountRow = db
      .prepare(`SELECT COUNT(*) as total FROM bookings WHERE learnerId = ? AND status = 'upcoming'`)
      .get(learner.id) as { total: number };

    if (activeCountRow.total >= MAX_ACTIVE_BOOKINGS) {
      throw new AppError(
        400,
        'MAX_ACTIVE_BOOKINGS',
        `You already have ${MAX_ACTIVE_BOOKINGS} active upcoming bookings.`
      );
    }

    // 6. Duplicate booking for same offer
    const duplicateOffer = db
      .prepare(`SELECT id FROM bookings WHERE learnerId = ? AND offerId = ? AND status = 'upcoming'`)
      .get(learner.id, offer.id) as { id: string } | undefined;

    if (duplicateOffer) {
      throw new AppError(409, 'DUPLICATE_BOOKING', 'You already have an upcoming booking for this skill offer.');
    }

    // 7. Overlapping session interval check (as learner or mentor)
    const chosenEndMs = chosenStartMs + offer.durationMinutes * 60_000;
    const upcomingRows = db
      .prepare(`
        SELECT b.id, b.slotIsoTime, o.durationMinutes
        FROM bookings b
        JOIN offers o ON b.offerId = o.id
        WHERE b.status = 'upcoming' AND (b.learnerId = ? OR b.mentorId = ?)
      `)
      .all(learner.id, learner.id) as unknown as Array<{
      id: string;
      slotIsoTime: string;
      durationMinutes: number;
    }>;

    for (const existing of upcomingRows) {
      const exStartMs = Date.parse(existing.slotIsoTime);
      const exEndMs = exStartMs + existing.durationMinutes * 60_000;
      if (chosenStartMs < exEndMs && exStartMs < chosenEndMs) {
        throw new AppError(
          409,
          'OVERLAPPING_SESSION',
          'This time slot overlaps with one of your existing upcoming sessions.'
        );
      }
    }

    // 8. Sufficient credit balance
    if (learner.credits < offer.creditPrice) {
      throw new AppError(
        400,
        'INSUFFICIENT_CREDITS',
        `Insufficient credits (${learner.credits} CR available, ${offer.creditPrice} CR required).`
      );
    }

    const nowIso = new Date().toISOString();
    const existingIds = db.prepare("SELECT id FROM bookings WHERE id LIKE 'SS-2612-%'").all() as Array<{
      id: string;
    }>;
    let maxNum = 0;
    for (const row of existingIds) {
      const parsedNum = Number.parseInt(row.id.replace('SS-2612-', ''), 10);
      if (!Number.isNaN(parsedNum) && parsedNum > maxNum) {
        maxNum = parsedNum;
      }
    }
    const bookingId = `SS-2612-${String(maxNum + 1).padStart(3, '0')}`;

    const newBalance = learner.credits - offer.creditPrice;
    const newSpent = learner.spentCredits + offer.creditPrice;

    db.prepare('UPDATE members SET credits = ?, spentCredits = ? WHERE id = ?').run(
      newBalance,
      newSpent,
      learner.id
    );

    const updatedSlots = offer.timeSlots.map((slot, idx) =>
      idx === slotIndex ? { ...slot, booked: true } : slot
    );
    db.prepare('UPDATE offers SET timeSlots = ? WHERE id = ?').run(JSON.stringify(updatedSlots), offer.id);

    db.prepare(`
      INSERT INTO bookings (
        id, offerId, mentorId, learnerId, slotId, slotLabel, slotIsoTime,
        credits, refundedCredits, status, rating, review, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, 'upcoming', NULL, NULL, ?, ?)
    `).run(
      bookingId,
      offer.id,
      offer.mentorId,
      learner.id,
      chosenSlot.id,
      chosenSlot.label,
      chosenSlot.isoTime,
      offer.creditPrice,
      nowIso,
      nowIso
    );

    db.prepare(`
      INSERT INTO ledger_entries (id, memberId, bookingId, type, amount, balanceAfter, description, createdAt)
      VALUES (?, ?, ?, 'booking_debit', ?, ?, ?, ?)
    `).run(
      `led_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      learner.id,
      bookingId,
      -offer.creditPrice,
      newBalance,
      `Reserved slot: ${offer.title}`,
      nowIso
    );

    const created = listBookingsForMember(learner.id, 'learner').find((b) => b.id === bookingId);
    if (!created) {
      throw new AppError(500, 'BOOKING_LOAD_FAILED', 'Failed to retrieve created booking.');
    }
    return created;
  });
}

export function cancelBooking(bookingId: string, actorMemberId: string): Booking {
  return withTransaction(() => {
    const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) as unknown as RawBookingRow | undefined;
    if (!row) {
      throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking could not be found.');
    }
    if (row.learnerId !== actorMemberId && row.mentorId !== actorMemberId) {
      throw new AppError(403, 'FORBIDDEN', 'Only session participants can cancel this booking.');
    }
    if (row.status !== 'upcoming') {
      throw new AppError(400, 'INVALID_TRANSITION', 'Only upcoming sessions can be cancelled.');
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const startMs = Date.parse(row.slotIsoTime);
    const remainingMs = startMs - nowMs;

    const isFullRefund = remainingMs >= FULL_REFUND_WINDOW_MS;
    const refundAmount = isFullRefund ? row.credits : Math.floor(row.credits * 0.5);
    const ledgerType: LedgerEntry['type'] = isFullRefund ? 'full_refund' : 'partial_refund';

    const learner = getMemberById(row.learnerId);
    const refundedBalance = learner.credits + refundAmount;
    const adjustedSpent = learner.spentCredits - refundAmount;

    db.prepare('UPDATE members SET credits = ?, spentCredits = ? WHERE id = ?').run(
      refundedBalance,
      adjustedSpent,
      learner.id
    );

    const offerRow = db.prepare('SELECT timeSlots, title FROM offers WHERE id = ?').get(row.offerId) as
      | { timeSlots: string; title: string }
      | undefined;

    if (offerRow) {
      const slots = JSON.parse(offerRow.timeSlots) as TimeSlot[];
      const releasedSlots = slots.map((s) => (s.id === row.slotId ? { ...s, booked: false } : s));
      db.prepare('UPDATE offers SET timeSlots = ? WHERE id = ?').run(JSON.stringify(releasedSlots), row.offerId);
    }

    db.prepare(`UPDATE bookings SET status = 'cancelled', refundedCredits = ?, updatedAt = ? WHERE id = ?`).run(
      refundAmount,
      nowIso,
      bookingId
    );

    db.prepare(`
      INSERT INTO ledger_entries (id, memberId, bookingId, type, amount, balanceAfter, description, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `led_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      learner.id,
      bookingId,
      ledgerType,
      refundAmount,
      refundedBalance,
      `${isFullRefund ? 'Full refund' : '50% late-cancel refund'}: ${offerRow?.title ?? 'session'}`,
      nowIso
    );

    const updated = listBookingsForMember(actorMemberId, 'all').find((b) => b.id === bookingId);
    if (!updated) {
      throw new AppError(500, 'BOOKING_LOAD_FAILED', 'Failed to retrieve cancelled booking.');
    }
    return updated;
  });
}

export function completeBooking(bookingId: string, mentorId: string): Booking {
  return withTransaction(() => {
    const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) as unknown as RawBookingRow | undefined;
    if (!row) {
      throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking could not be found.');
    }
    if (row.mentorId !== mentorId) {
      throw new AppError(403, 'FORBIDDEN', 'Only the assigned mentor can mark this session completed.');
    }
    if (row.status !== 'upcoming') {
      throw new AppError(400, 'INVALID_TRANSITION', 'Only upcoming sessions can be marked completed.');
    }

    const nowMs = Date.now();
    const startMs = Date.parse(row.slotIsoTime);
    if (nowMs < startMs) {
      throw new AppError(
        400,
        'TOO_EARLY_TO_COMPLETE',
        'Session cannot be marked completed before its scheduled start time.'
      );
    }

    const nowIso = new Date(nowMs).toISOString();
    const mentor = getMemberById(row.mentorId);
    const updatedBalance = mentor.credits + row.credits;
    const updatedEarned = mentor.earnedCredits + row.credits;

    db.prepare('UPDATE members SET credits = ?, earnedCredits = ? WHERE id = ?').run(
      updatedBalance,
      updatedEarned,
      mentor.id
    );

    db.prepare(`UPDATE bookings SET status = 'completed', updatedAt = ? WHERE id = ?`).run(nowIso, bookingId);

    const offerRow = db.prepare('SELECT title FROM offers WHERE id = ?').get(row.offerId) as
      | { title: string }
      | undefined;

    db.prepare(`
      INSERT INTO ledger_entries (id, memberId, bookingId, type, amount, balanceAfter, description, createdAt)
      VALUES (?, ?, ?, 'mentor_earning', ?, ?, ?, ?)
    `).run(
      `led_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      mentor.id,
      bookingId,
      row.credits,
      updatedBalance,
      `Completed mentoring: ${offerRow?.title ?? 'Skill session'}`,
      nowIso
    );

    const updated = listBookingsForMember(mentorId, 'mentor').find((b) => b.id === bookingId);
    if (!updated) {
      throw new AppError(500, 'BOOKING_LOAD_FAILED', 'Failed to retrieve completed booking.');
    }
    return updated;
  });
}

export function rateBooking(bookingId: string, learnerId: string, rating: number, review?: string): Booking {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError(400, 'INVALID_RATING', 'Rating must be an integer between 1 and 5.');
  }

  return withTransaction(() => {
    const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) as unknown as RawBookingRow | undefined;
    if (!row) {
      throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking could not be found.');
    }
    if (row.learnerId !== learnerId) {
      throw new AppError(403, 'FORBIDDEN', 'Only the learner can rate this session.');
    }
    if (row.status !== 'completed') {
      throw new AppError(400, 'NOT_COMPLETED', 'Only completed sessions can be rated.');
    }
    if (row.rating !== null) {
      throw new AppError(400, 'ALREADY_RATED', 'This session has already been rated.');
    }

    const nowIso = new Date().toISOString();
    const cleanedReview = review?.trim() ? review.trim().slice(0, 280) : null;

    db.prepare(`
      INSERT INTO reviews (id, bookingId, offerId, reviewerId, rating, comment, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      `rev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      bookingId,
      row.offerId,
      learnerId,
      rating,
      cleanedReview,
      nowIso
    );

    db.prepare('UPDATE bookings SET rating = ?, review = ?, updatedAt = ? WHERE id = ?').run(
      rating,
      cleanedReview,
      nowIso,
      bookingId
    );

    const offerStats = db
      .prepare('SELECT ratingAvg, ratingCount FROM offers WHERE id = ?')
      .get(row.offerId) as { ratingAvg: number; ratingCount: number };

    const totalScore = offerStats.ratingAvg * offerStats.ratingCount + rating;
    const nextCount = offerStats.ratingCount + 1;
    const nextAvg = totalScore / nextCount;

    db.prepare('UPDATE offers SET ratingAvg = ?, ratingCount = ? WHERE id = ?').run(
      nextAvg,
      nextCount,
      row.offerId
    );

    const updated = listBookingsForMember(learnerId, 'learner').find((b) => b.id === bookingId);
    if (!updated) {
      throw new AppError(500, 'BOOKING_LOAD_FAILED', 'Failed to retrieve rated booking.');
    }
    return updated;
  });
}

export function getWalletSummary(memberId: string): WalletSummary {
  const member = getMemberById(memberId);
  const ledger = db
    .prepare('SELECT * FROM ledger_entries WHERE memberId = ? ORDER BY createdAt DESC, rowid DESC')
    .all(memberId) as unknown as RawLedgerRow[];

  const sumRow = db
    .prepare('SELECT COALESCE(SUM(amount), 0) as total FROM ledger_entries WHERE memberId = ?')
    .get(memberId) as { total: number };

  const ledgerSum = sumRow.total;
  const expectedBalance = STARTING_CREDITS + ledgerSum;

  return {
    member,
    ledger,
    reconciliation: {
      startingBalance: STARTING_CREDITS,
      ledgerSum,
      expectedBalance,
      isReconciled:
        expectedBalance === member.credits &&
        STARTING_CREDITS + member.earnedCredits - member.spentCredits === member.credits,
    },
  };
}

export type SkillDirection = "OFFER" | "NEED";

export type ExchangeType = "DIRECT" | "CREDIT" | "CIRCULAR" | "MISSION";

export type ExchangeStatus =
  | "PENDING"
  | "ACCEPTED"
  | "ACTIVE"
  | "PARTIAL"
  | "SUBMITTED"
  | "COMPLETED"
  | "DECLINED"
  | "DISPUTED"
  | "CANCELLED"
  | "EXPIRED"
  | "NO_SHOW";

export type ExchangeRpcResult = {
  exchangeId: string;
  status: ExchangeStatus;
  idempotencyKey?: string;
};

export type MissionStatus = "OPEN" | "IN_PROGRESS" | "COMPLETED" | "ARCHIVED";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";

export type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

export interface Skill {
  id: string;
  name: string;
  category: string;
  description?: string;
}

export interface UserSkill {
  id: string;
  userId: string;
  skillId: string;
  skillName: string;
  category: string;
  direction: SkillDirection;
  proficiency: 1 | 2 | 3 | 4 | 5;
  experienceDescription?: string;
  evidenceUrl?: string;
}

export interface AvailabilitySlot {
  day: DayOfWeek;
  slot: "MORNING" | "AFTERNOON" | "EVENING";
}

export interface ReputationBreakdown {
  reliability: number; // 0-100
  communication: number; // 0-100
  skillUsefulness: number; // 0-100
  taskCompletion: number; // 0-100
  collaboration: number; // 0-100
  completedCount: number;
}

export interface Profile {
  id: string;
  username: string;
  fullName: string;
  bio: string;
  avatarUrl?: string;
  initials: string;
  accentGradient: string;
  location: string;
  countryCode: string;
  goals: string[];
  mode: "REMOTE" | "LOCAL" | "HYBRID";
  skillsOffered: UserSkill[];
  skillsNeeded: UserSkill[];
  availability: AvailabilitySlot[];
  reputation: ReputationBreakdown;
  verified: boolean;
}

export interface MatchCompatibility {
  complementary: number;
  goals: number;
  availability: number;
  experience: number;
  trust: number;
}

export interface MatchRecommendation {
  matchId: string;
  candidate: Profile;
  matchScore: number;
  compatibility: MatchCompatibility;
  reason: string;
  isMutualDirect: boolean;
  offerMatch: string[];
  needMatch: string[];
}

export interface CircularMatch {
  id: string;
  nodes: Array<{
    profile: Profile;
    teaches: string;
    learns: string;
  }>;
  score: number;
  summary: string;
}

export interface ExchangeParticipant {
  userId: string;
  name: string;
  initials: string;
  role: string;
  offers: string;
  completionConfirmed: boolean;
}

export interface Exchange {
  id: string;
  type: ExchangeType;
  status: ExchangeStatus;
  title: string;
  description: string;
  creditAmount?: number;
  participants: ExchangeParticipant[];
  scheduleLabel: string;
  updatedAt: string;
}

export interface MissionTask {
  id: string;
  missionId: string;
  title: string;
  assigneeName: string;
  assigneeInitials: string;
  status: TaskStatus;
  dueLabel: string;
  deliverableUrl?: string;
  tags: string[];
}

export interface Mission {
  id: string;
  title: string;
  problemStatement: string;
  outcome: string;
  status: MissionStatus;
  deadlineLabel: string;
  requiredSkills: string[];
  maxMembers: number;
  members: Array<{
    name: string;
    initials: string;
    role: string;
    accent: string;
  }>;
  tasks: MissionTask[];
  creditPool: number;
}

export interface CreditTransaction {
  id: string;
  type: "GRANT" | "EXCHANGE_EARN" | "EXCHANGE_SPEND" | "MISSION_REWARD" | "REFUND";
  counterparty: string;
  description: string;
  amount: number; // positive = credit in, negative = debit out
  idempotencyKey: string;
  createdAt: string;
}

export interface ProofRecord {
  id: string;
  title: string;
  kind: "DIRECT_SWAP" | "MISSION" | "CREDIT_SESSION";
  completedDate: string;
  verifiedBy: string;
  skills: string[];
}

export type OpportunityKind = "FREELANCE" | "COBUILD" | "MENTORSHIP";

export type PaidProjectStatus =
  | "DRAFT"
  | "FUNDED"
  | "IN_PROGRESS"
  | "RELEASED"
  | "DISPUTED"
  | "CANCELLED";

export type PaidMilestoneStatus =
  | "PENDING"
  | "FUNDED"
  | "SUBMITTED"
  | "APPROVED"
  | "RELEASED"
  | "DISPUTED"
  | "REFUNDED";

export interface PaidMilestoneRecord {
  id: string;
  project_id: string;
  title: string;
  amount_minor: number;
  status: PaidMilestoneStatus;
  deliverable_url: string | null;
  notes: string | null;
  due_date: string | null;
  submitted_at: string | null;
  released_at: string | null;
}

export interface PaidInvoiceRecord {
  id: string;
  project_id: string;
  invoice_number: string;
  gst_rate_pct: number;
  subtotal_minor: number;
  tax_minor: number;
  total_minor: number;
  issued_at: string;
}

export interface PaidProjectRecord {
  id: string;
  client_id: string;
  builder_id: string | null;
  opportunity_id: string | null;
  title: string;
  scope: string;
  currency: "INR" | "USD";
  total_amount_minor: number;
  platform_fee_bps: number;
  status: PaidProjectStatus;
  created_at: string;
  paid_milestones: PaidMilestoneRecord[];
  paid_invoices: PaidInvoiceRecord[];
}

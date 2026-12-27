export type UserRole = "guard" | "handler" | "client" | "admin";
export type GuardTier = "trainee" | "bronze" | "silver" | "gold" | "platinum";

export interface PortalUser {
  id: string;
  phone: string;
  role: UserRole;
  nameBn: string;
  nameEn: string;
  status: "active" | "suspended";
}

export interface VettingRecord {
  nidVerified: boolean;
  nidVerifiedAt?: string;
  policeCleared: boolean;
  policeClearedAt?: string;
  medicalFit: boolean;
  medicalFitAt?: string;
  referenceChecked: boolean;
  /** Encrypted/restricted internal reference only — stripped by PDPO projection for non-admin roles */
  internalNidLast4Masked: string;
}

export interface GuardProfile {
  id: string;
  userId: string;
  badgeCode: string;
  nameBn: string;
  nameEn: string;
  roleTitleBn: string;
  roleTitleEn: string;
  rankTier: GuardTier;
  compositeScore: number;
  yearsService: number;
  exForces: "civilian" | "army" | "bgb-police" | "ansar-vdp";
  languages: string[];
  specializations: string[];
  homeDistrictKey: string;
  homeThanaBn: string;
  homeThanaEn: string;
  handlerId: string;
  currentSiteId: string | null;
  availability: "deployed" | "standby" | "on-leave";
  attendancePct: number;
  punctualityPct: number;
  vetting: VettingRecord;
}

export interface HandlerProfile {
  id: string;
  userId: string;
  nameBn: string;
  nameEn: string;
  rankBn: string;
  rankEn: string;
  divisionKeys: string[];
  activeSitesCount: number;
  inspectionSlaPct: number;
  clientRetentionPct: number;
  welfarePulseAvg: number;
}

export interface ClientSite {
  id: string;
  clientUserId: string;
  orgNameBn: string;
  orgNameEn: string;
  consentDisplayName: boolean;
  sectorLabelBn: string;
  sectorLabelEn: string;
  districtKey: string;
  thanaBn: string;
  thanaEn: string;
  handlerId: string;
}

export interface DeploymentRecord {
  id: string;
  guardId: string;
  siteId: string;
  companyLabelBn: string;
  companyLabelEn: string;
  postRoleBn: string;
  postRoleEn: string;
  shiftType: "8h" | "12h";
  startedAt: string;
  endedAt: string | null;
  shiftsCompleted: number;
  attendancePct: number;
  punctualityPct: number;
  completionStatus: "active" | "completed" | "promoted" | "transferred";
  handlerSignoffNameBn: string;
  handlerSignoffNameEn: string;
}

export interface RubricScores {
  punctuality: number;
  turnout: number;
  protocol: number;
  conduct: number;
  incidentReadiness: number;
}

export interface GuardReview {
  id: string;
  guardId: string;
  deploymentId: string;
  reviewerUserId: string;
  reviewerRole: "client" | "handler";
  companyLabelBn: string;
  companyLabelEn: string;
  scores: RubricScores;
  weightedScore: number;
  commentBn: string;
  commentEn: string;
  wouldRehire: boolean;
  moderationStatus: "approved" | "pending" | "flagged";
  appealStatus: "none" | "submitted" | "resolved-upheld" | "resolved-adjusted";
  appealReason?: string;
  createdAt: string;
}

export interface InspectionLog {
  id: string;
  siteId: string;
  handlerId: string;
  guardId: string;
  shiftPeriod: "day" | "night";
  checkInMethod: "gps-qr" | "nfc-tag";
  turnoutOk: boolean;
  logbookSigned: boolean;
  notesBn: string;
  notesEn: string;
  createdAt: string;
}

export interface HandlerWelfarePulse {
  id: string;
  handlerId: string;
  /** Stored internally only for deduplication; never returned in handler UI */
  submittedByGuardHash: string;
  fairnessScore: number;
  reliefTimelinessScore: number;
  respectScore: number;
  commentBn: string;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  promptBn: string;
  promptEn: string;
  optionsBn: string[];
  optionsEn: string[];
  correctIndex: number;
}

export interface TrainingModule {
  id: string;
  trackCode: "TR-1" | "TR-2" | "TR-3" | "TR-4" | "TR-5";
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  durationMin: number;
  videoPosterLabel: string;
  checkpointSeconds: number[];
  checkpointQuestionBn: string;
  checkpointQuestionEn: string;
  keyTakeawaysBn: string[];
  keyTakeawaysEn: string[];
  quiz: QuizQuestion[];
}

export interface TrainingEnrollment {
  id: string;
  guardId: string;
  moduleId: string;
  watchPct: number;
  checkpointPassed: boolean;
  quizScore: number | null;
  theoryPassedAt: string | null;
  practicalVerifiedBy: string | null;
  practicalVerifiedAt: string | null;
  certificateCode: string | null;
  remedialReason?: string;
}

export interface AuditLogEntry {
  id: string;
  actorUserId: string;
  actorRole: UserRole;
  action: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface PortalDatabase {
  users: PortalUser[];
  guards: GuardProfile[];
  handlers: HandlerProfile[];
  sites: ClientSite[];
  deployments: DeploymentRecord[];
  reviews: GuardReview[];
  inspections: InspectionLog[];
  welfarePulses: HandlerWelfarePulse[];
  trainingModules: TrainingModule[];
  enrollments: TrainingEnrollment[];
  auditLogs: AuditLogEntry[];
}

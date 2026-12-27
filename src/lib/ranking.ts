import type { GuardReview, GuardTier, RubricScores, TrainingEnrollment } from "./portal-types";

export const RUBRIC_WEIGHTS = {
  punctuality: 0.25,
  turnout: 0.2,
  protocol: 0.25,
  conduct: 0.15,
  incidentReadiness: 0.15,
} as const;

export function calculateWeightedRubricScore(scores: RubricScores): number {
  const raw =
    scores.punctuality * RUBRIC_WEIGHTS.punctuality +
    scores.turnout * RUBRIC_WEIGHTS.turnout +
    scores.protocol * RUBRIC_WEIGHTS.protocol +
    scores.conduct * RUBRIC_WEIGHTS.conduct +
    scores.incidentReadiness * RUBRIC_WEIGHTS.incidentReadiness;
  return Math.round(raw * 100) / 100;
}

export function determineGuardTier(compositeScore: number, yearsService: number, completedCerts: number): GuardTier {
  if (compositeScore >= 4.75 && yearsService >= 3 && completedCerts >= 2) return "platinum";
  if (compositeScore >= 4.4 && completedCerts >= 1) return "gold";
  if (compositeScore >= 4.0) return "silver";
  if (compositeScore >= 3.5) return "bronze";
  return "trainee";
}

/**
 * Composite Guard Ranking Formula:
 * 45% Approved Client Company Reviews + 35% Handler Field Inspections + 20% Attendance & Training Score.
 */
export function recalculateGuardComposite(params: {
  reviews: GuardReview[];
  enrollments: TrainingEnrollment[];
  attendancePct: number;
  yearsService: number;
}): { compositeScore: number; rankTier: GuardTier; completedCerts: number } {
  const approved = params.reviews.filter((r) => r.moderationStatus === "approved");
  const clientReviews = approved.filter((r) => r.reviewerRole === "client");
  const handlerReviews = approved.filter((r) => r.reviewerRole === "handler");

  const avg = (list: GuardReview[], fallback: number) =>
    list.length ? list.reduce((acc, r) => acc + r.weightedScore, 0) / list.length : fallback;

  const clientAvg = avg(clientReviews, 4.2);
  const handlerAvg = avg(handlerReviews, clientAvg);

  const completedCerts = params.enrollments.filter((e) => Boolean(e.certificateCode)).length;
  const quizScores = params.enrollments
    .map((e) => e.quizScore)
    .filter((s): s is number => typeof s === "number");
  const trainingNorm = quizScores.length
    ? (quizScores.reduce((a, b) => a + b, 0) / quizScores.length / 100) * 5
    : 3.8;
  const attendanceNorm = Math.min(5, Math.max(1, (params.attendancePct / 100) * 5));
  const readinessComponent = attendanceNorm * 0.6 + trainingNorm * 0.4;

  const composite =
    clientAvg * 0.45 +
    handlerAvg * 0.35 +
    readinessComponent * 0.2;

  const compositeScore = Math.round(composite * 10) / 10;
  const rankTier = determineGuardTier(compositeScore, params.yearsService, completedCerts);
  return { compositeScore, rankTier, completedCerts };
}

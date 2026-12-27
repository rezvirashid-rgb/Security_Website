import type { GuardProfile, UserRole } from "./portal-types";

export interface SafeGuardDTO extends Omit<GuardProfile, "vetting"> {
  vetting: {
    nidVerified: boolean;
    policeCleared: boolean;
    medicalFit: boolean;
    referenceChecked: boolean;
    internalNidLast4Masked?: string;
  };
}

/**
 * Enforces Bangladesh Personal Data Protection Ordinance (PDPO) 2025 boundaries:
 * raw/masked NID metadata is stripped for all non-admin views (clients, public, other guards).
 */
export function projectGuardForRole(guard: GuardProfile, viewerRole: UserRole | "public"): SafeGuardDTO {
  const { vetting, ...rest } = guard;
  if (viewerRole === "admin") {
    return { ...rest, vetting: { ...vetting } };
  }
  return {
    ...rest,
    vetting: {
      nidVerified: vetting.nidVerified,
      policeCleared: vetting.policeCleared,
      medicalFit: vetting.medicalFit,
      referenceChecked: vetting.referenceChecked,
    },
  };
}

export type GuardTier = "trainee" | "bronze" | "silver" | "gold" | "platinum";

export interface VerifiedGuardBadge {
  badgeCode: string;
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
  tier: GuardTier;
  status: "active" | "on-leave";
  assignedSiteBn: string;
  assignedSiteEn: string;
  handlerNameBn: string;
  handlerNameEn: string;
  handlerPhone: string;
  compositeScore: number;
  yearsService: number;
  completedShifts: number;
  vetting: {
    nidVerified: boolean;
    policeCleared: boolean;
    medicalFit: boolean;
    fireTrained: boolean;
  };
}

/**
 * Sample PDPO-safe verification directory (no raw NID numbers, addresses,
 * or private medical records exposed publicly).
 */
export const guardBadgeDirectory: readonly VerifiedGuardBadge[] = [
  {
    badgeCode: "BDG-1042",
    nameBn: "মোঃ কামরুল হাসান (নমুনা)",
    nameEn: "Md. Kamrul Hasan (Sample)",
    roleBn: "লিড গেট প্রহরী",
    roleEn: "Lead Gate Guard",
    tier: "gold",
    status: "active",
    assignedSiteBn: "রপ্তানিমুখী পোশাক কারখানা — গাজীপুর (নমুনা)",
    assignedSiteEn: "Export RMG Factory — Gazipur (Sample)",
    handlerNameBn: "সুবেদার (অব.) আব্দুর রহিম (নমুনা)",
    handlerNameEn: "Subedar (Retd.) Abdur Rahim (Sample)",
    handlerPhone: "+880 1XXX-XXXXXX",
    compositeScore: 4.8,
    yearsService: 5,
    completedShifts: 1420,
    vetting: { nidVerified: true, policeCleared: true, medicalFit: true, fireTrained: true },
  },
  {
    badgeCode: "BDG-1087",
    nameBn: "নাসরিন আক্তার (নমুনা)",
    nameEn: "Nasrin Akter (Sample)",
    roleBn: "নারী তল্লাশি ও গেট প্রহরী",
    roleEn: "Female Search & Gate Guard",
    tier: "platinum",
    status: "active",
    assignedSiteBn: "গার্মেন্টস কমপ্লায়েন্স গেট — আশুলিয়া (নমুনা)",
    assignedSiteEn: "Garments Compliance Gate — Ashulia (Sample)",
    handlerNameBn: "সুবেদার (অব.) আব্দুর রহিম (নমুনা)",
    handlerNameEn: "Subedar (Retd.) Abdur Rahim (Sample)",
    handlerPhone: "+880 1XXX-XXXXXX",
    compositeScore: 4.9,
    yearsService: 6,
    completedShifts: 1680,
    vetting: { nidVerified: true, policeCleared: true, medicalFit: true, fireTrained: true },
  },
  {
    badgeCode: "BDG-1103",
    nameBn: "মোঃ সাইফুল ইসলাম (নমুনা)",
    nameEn: "Md. Saiful Islam (Sample)",
    roleBn: "করপোরেট রিসেপশন প্রহরী",
    roleEn: "Corporate Reception Guard",
    tier: "silver",
    status: "active",
    assignedSiteBn: "করপোরেট টাওয়ার — গুলশান (নমুনা)",
    assignedSiteEn: "Corporate Tower — Gulshan (Sample)",
    handlerNameBn: "মোঃ জহিরুল হক (নমুনা)",
    handlerNameEn: "Md. Zahirul Haque (Sample)",
    handlerPhone: "+880 1XXX-XXXXXX",
    compositeScore: 4.4,
    yearsService: 3,
    completedShifts: 890,
    vetting: { nidVerified: true, policeCleared: true, medicalFit: true, fireTrained: true },
  },
  {
    badgeCode: "BDG-1190",
    nameBn: "মোঃ তানভীর আহমেদ (নমুনা)",
    nameEn: "Md. Tanvir Ahmed (Sample)",
    roleBn: "ব্যাংক ও এটিএম প্রহরী",
    roleEn: "Bank & ATM Guard",
    tier: "gold",
    status: "on-leave",
    assignedSiteBn: "রোটেশনাল এটিএম বুথ জোন — চট্টগ্রাম (নমুনা)",
    assignedSiteEn: "Rotational ATM Booth Zone — Chattogram (Sample)",
    handlerNameBn: "সার্জেন্ট (অব.) মাহবুব আলম (নমুনা)",
    handlerNameEn: "Sergeant (Retd.) Mahbub Alam (Sample)",
    handlerPhone: "+880 1XXX-XXXXXX",
    compositeScore: 4.7,
    yearsService: 4,
    completedShifts: 1120,
    vetting: { nidVerified: true, policeCleared: true, medicalFit: true, fireTrained: false },
  },
];

export function findGuardByBadge(code: string): VerifiedGuardBadge | undefined {
  const normalized = code.trim().toUpperCase();
  return guardBadgeDirectory.find((g) => g.badgeCode.toUpperCase() === normalized);
}

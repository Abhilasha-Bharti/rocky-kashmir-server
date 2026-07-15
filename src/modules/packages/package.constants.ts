export const PACKAGE_CONSTANTS = {
  STATUS: {
    DRAFT: 'DRAFT',
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE',
    ARCHIVED: 'ARCHIVED',
  },
  DIFFICULTY: {
    EASY: 'EASY',
    MODERATE: 'MODERATE',
    HARD: 'HARD',
  },
  AVAILABILITY: {
    AVAILABLE: 'AVAILABLE',
    LIMITED: 'LIMITED',
    SOLD_OUT: 'SOLD_OUT',
  },
  SEASON: {
    SPRING: 'SPRING',
    SUMMER: 'SUMMER',
    AUTUMN: 'AUTUMN',
    WINTER: 'WINTER',
    ALL_SEASON: 'ALL_SEASON',
  },
  PRICE_TYPE: {
    PER_PERSON: 'PER_PERSON',
    PER_GROUP: 'PER_GROUP',
  },
} as const;

export type PackageStatusType = typeof PACKAGE_CONSTANTS.STATUS[keyof typeof PACKAGE_CONSTANTS.STATUS];
export type PackageDifficultyType = typeof PACKAGE_CONSTANTS.DIFFICULTY[keyof typeof PACKAGE_CONSTANTS.DIFFICULTY];
export type PackageAvailabilityType = typeof PACKAGE_CONSTANTS.AVAILABILITY[keyof typeof PACKAGE_CONSTANTS.AVAILABILITY];
export type PackageSeasonType = typeof PACKAGE_CONSTANTS.SEASON[keyof typeof PACKAGE_CONSTANTS.SEASON];
export type PackagePriceType = typeof PACKAGE_CONSTANTS.PRICE_TYPE[keyof typeof PACKAGE_CONSTANTS.PRICE_TYPE];

export const BLOG_CONSTANTS = {
  STATUS: {
    DRAFT: 'DRAFT',
    PUBLISHED: 'PUBLISHED',
    ARCHIVED: 'ARCHIVED',
  },
  CATEGORY: {
    PHOTOGRAPHY: 'PHOTOGRAPHY',
    PRE_WEDDING: 'PRE_WEDDING',
    WEDDING: 'WEDDING',
    COUPLE: 'COUPLE',
    MATERNITY: 'MATERNITY',
    BABY: 'BABY',
    FAMILY: 'FAMILY',
    TRAVEL: 'TRAVEL',
    TIPS: 'TIPS',
    GEAR: 'GEAR',
    BEHIND_THE_SCENES: 'BEHIND_THE_SCENES',
    OTHER: 'OTHER',
  },
  VALIDATION: {
    TITLE: {
      MIN_LENGTH: 5,
      MAX_LENGTH: 120,
    },
    EXCERPT: {
      MAX_LENGTH: 300,
    },
    SEO: {
      META_TITLE: {
        MAX_LENGTH: 60,
      },
      META_DESCRIPTION: {
        MAX_LENGTH: 160,
      },
    },
    CONTENT: {
      MIN_LENGTH: 50,
    },
    TAGS: {
      MAX_COUNT: 10,
    }
  },
  READING_SPEED_WPM: 200,
} as const;

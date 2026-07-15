export const DashboardSchemas = {
  DateFilterQuery: {
    type: 'object',
    properties: {
      filter: { type: 'string', enum: ['today', 'yesterday', 'last7days', 'last30days', 'thisMonth', 'lastMonth', 'custom'] },
      startDate: { type: 'string', format: 'date-time' },
      endDate: { type: 'string', format: 'date-time' },
      timezone: { type: 'string', default: 'UTC' }
    }
  },
  OverviewMetrics: {
    type: 'object',
    properties: {
      totalBookings: { type: 'number' },
      totalRevenue: { type: 'number' },
      totalPackages: { type: 'number' },
      totalLeads: { type: 'number' },
      totalReviews: { type: 'number' },
      totalBlogs: { type: 'number' },
      totalNotifications: { type: 'number' },
      totalAlbums: { type: 'number' },
      totalPhotos: { type: 'number' },
      totalCategories: { type: 'number' }
    }
  },
  BookingMetrics: {
    type: 'object',
    properties: {
      statusDistribution: { type: 'object', additionalProperties: { type: 'number' } },
      monthlyTrend: { type: 'array', items: { type: 'object' } },
      dailyTrend: { type: 'array', items: { type: 'object' } },
      upcomingShoots: { type: 'number' },
      completedShoots: { type: 'number' },
      cancelledBookings: { type: 'number' },
      recentBookings: { type: 'array', items: { type: 'object' } }
    }
  },
  PaymentMetrics: {
    type: 'object',
    properties: {
      totalRevenue: { type: 'number' },
      todayRevenue: { type: 'number' },
      monthlyRevenue: { type: 'number' },
      yearlyRevenue: { type: 'number' },
      pendingRevenue: { type: 'number' },
      successfulRevenue: { type: 'number' },
      failedPayments: { type: 'number' },
      monthlyRevenueTrend: { type: 'array', items: { type: 'object' } }
    }
  },
  CrmMetrics: {
    type: 'object',
    properties: {
      totalLeads: { type: 'number' },
      todayLeads: { type: 'number' },
      weeklyLeads: { type: 'number' },
      monthlyLeads: { type: 'number' },
      leadConversionRate: { type: 'number' },
      leadsBySource: { type: 'object', additionalProperties: { type: 'number' } },
      leadsByStatus: { type: 'object', additionalProperties: { type: 'number' } },
      leadsByPriority: { type: 'object', additionalProperties: { type: 'number' } },
      overdueFollowUps: { type: 'number' }
    }
  },
  ReviewMetrics: {
    type: 'object',
    properties: {
      averageRating: { type: 'number' },
      ratingDistribution: { type: 'object', additionalProperties: { type: 'number' } },
      totalReviews: { type: 'number' },
      pendingReviews: { type: 'number' },
      approvedReviews: { type: 'number' },
      featuredReviews: { type: 'number' },
      verifiedReviews: { type: 'number' },
      spamReviews: { type: 'number' }
    }
  },
  BlogMetrics: {
    type: 'object',
    properties: {
      totalBlogs: { type: 'number' },
      publishedBlogs: { type: 'number' },
      draftBlogs: { type: 'number' },
      archivedBlogs: { type: 'number' },
      totalViews: { type: 'number' },
      totalLikes: { type: 'number' },
      topViewedBlogs: { type: 'array', items: { type: 'object' } },
      topLikedBlogs: { type: 'array', items: { type: 'object' } }
    }
  },
  GalleryMetrics: {
    type: 'object',
    properties: {
      totalAlbums: { type: 'number' },
      totalPhotos: { type: 'number' },
      totalCategories: { type: 'number' },
      recentUploads: { type: 'array', items: { type: 'object' } }
    }
  },
  NotificationMetrics: {
    type: 'object',
    properties: {
      totalNotifications: { type: 'number' },
      sent: { type: 'number' },
      pending: { type: 'number' },
      failed: { type: 'number' },
      cancelled: { type: 'number' },
      successRate: { type: 'number' },
      failureRate: { type: 'number' },
      channelDistribution: { type: 'object', additionalProperties: { type: 'number' } },
      typeDistribution: { type: 'object', additionalProperties: { type: 'number' } }
    }
  }
};

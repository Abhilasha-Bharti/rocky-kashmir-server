import { BookingModel } from '../bookings/booking.model';
import { PaymentModel } from '../payments/payment.model';
import { PackageModel } from '../packages/package.model';
import { LeadModel } from '../crm/leads/lead.model';
import { ReviewModel } from '../reviews/review.model';
import { BlogModel } from '../blog/blog.model';
import { NotificationModel } from '../notifications/notification.model';
import { AlbumModel } from '../gallery/albums/album.model';
import { PhotoModel } from '../gallery/photos/photo.model';
import { CategoryModel } from '../gallery/categories/category.model';
// Types removed

export class DashboardRepository {
  /**
   * Builds the basic date match filter
   */
  private buildDateFilter(startDate?: string, endDate?: string) {
    const match: Record<string, unknown> = { isDeleted: false };
    if (startDate || endDate) {
      const createdAtMatch: Record<string, Date> = {};
      if (startDate) createdAtMatch['$gte'] = new Date(startDate);
      if (endDate) createdAtMatch['$lte'] = new Date(endDate);
      match.createdAt = createdAtMatch;
    }
    return match;
  }

  async getOverviewMetrics(startDate?: string, endDate?: string) {
    const match = this.buildDateFilter(startDate, endDate);
    
    const [
      totalBookings,
      totalRevenueData,
      totalPackages,
      totalLeads,
      totalReviews,
      totalBlogs,
      totalNotifications,
      totalAlbums,
      totalPhotos,
      totalCategories
    ] = await Promise.all([
      BookingModel.countDocuments(match),
      PaymentModel.aggregate([
        { $match: { ...match, paymentStatus: 'COMPLETED' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      PackageModel.countDocuments({ isDeleted: false }), // Not typically filtered by date for overview
      LeadModel.countDocuments(match),
      ReviewModel.countDocuments(match),
      BlogModel.countDocuments({ ...match, status: 'PUBLISHED' }),
      NotificationModel.countDocuments(match),
      AlbumModel.countDocuments({ isDeleted: false }),
      PhotoModel.countDocuments({ isDeleted: false }),
      CategoryModel.countDocuments({ isDeleted: false })
    ]);

    return {
      totalBookings,
      totalRevenue: totalRevenueData[0]?.total || 0,
      totalPackages,
      totalLeads,
      totalReviews,
      totalBlogs,
      totalNotifications,
      totalAlbums,
      totalPhotos,
      totalCategories
    };
  }

  async getBookingMetrics(startDate?: string, endDate?: string) {
    const match = this.buildDateFilter(startDate, endDate);
    
    const [statusDistribution, monthlyTrend, dailyTrend, stats, recentBookings] = await Promise.all([
      BookingModel.aggregate([
        { $match: match },
        { $group: { _id: '$bookingStatus', count: { $sum: 1 } } }
      ]),
      BookingModel.aggregate([
        { $match: match },
        { $group: { 
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, 
            count: { $sum: 1 } 
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),
      BookingModel.aggregate([
        { $match: match },
        { $group: { 
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, day: { $dayOfMonth: '$createdAt' } }, 
            count: { $sum: 1 } 
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
      ]),
      BookingModel.aggregate([
        { $match: match },
        { $facet: {
            upcoming: [{ $match: { bookingStatus: 'CONFIRMED', shootDate: { $gte: new Date() } } }, { $count: 'count' }],
            completed: [{ $match: { bookingStatus: 'COMPLETED' } }, { $count: 'count' }],
            cancelled: [{ $match: { bookingStatus: 'CANCELLED' } }, { $count: 'count' }]
          }
        }
      ]),
      BookingModel.find(match)
        .sort({ createdAt: -1 })
        .limit(10)
        .select('bookingId customerName shootDate bookingStatus paymentStatus')
        .lean()
    ]);

    return {
      statusDistribution: statusDistribution.reduce((acc, curr) => ({ ...acc, [curr._id]: curr.count }), {}),
      monthlyTrend,
      dailyTrend,
      upcomingShoots: stats[0]?.upcoming[0]?.count || 0,
      completedShoots: stats[0]?.completed[0]?.count || 0,
      cancelledBookings: stats[0]?.cancelled[0]?.count || 0,
      recentBookings
    };
  }

  async getPaymentMetrics(startDate?: string, endDate?: string) {
    const match = this.buildDateFilter(startDate, endDate);
    
    // For today, month, year, we do explicit matches based on current date
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [generalStats, timeStats, monthlyTrend] = await Promise.all([
      PaymentModel.aggregate([
        { $match: match },
        { $facet: {
            total: [{ $match: { paymentStatus: 'COMPLETED' } }, { $group: { _id: null, total: { $sum: '$amount' } } }],
            pending: [{ $match: { paymentStatus: 'PENDING' } }, { $group: { _id: null, total: { $sum: '$amount' } } }],
            failed: [{ $match: { paymentStatus: 'FAILED' } }, { $count: 'count' }]
          }
        }
      ]),
      PaymentModel.aggregate([
        { $match: { isDeleted: false, paymentStatus: 'COMPLETED' } },
        { $facet: {
            today: [{ $match: { createdAt: { $gte: startOfToday } } }, { $group: { _id: null, total: { $sum: '$amount' } } }],
            monthly: [{ $match: { createdAt: { $gte: startOfMonth } } }, { $group: { _id: null, total: { $sum: '$amount' } } }],
            yearly: [{ $match: { createdAt: { $gte: startOfYear } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]
          }
        }
      ]),
      PaymentModel.aggregate([
        { $match: { ...match, paymentStatus: 'COMPLETED' } },
        { $group: { 
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, 
            total: { $sum: '$amount' } 
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ])
    ]);

    return {
      totalRevenue: generalStats[0]?.total[0]?.total || 0,
      todayRevenue: timeStats[0]?.today[0]?.total || 0,
      monthlyRevenue: timeStats[0]?.monthly[0]?.total || 0,
      yearlyRevenue: timeStats[0]?.yearly[0]?.total || 0,
      pendingRevenue: generalStats[0]?.pending[0]?.total || 0,
      successfulRevenue: generalStats[0]?.total[0]?.total || 0,
      failedPayments: generalStats[0]?.failed[0]?.count || 0,
      monthlyRevenueTrend: monthlyTrend
    };
  }

  async getCrmMetrics(startDate?: string, endDate?: string) {
    const match = this.buildDateFilter(startDate, endDate);
    
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())); // Simple approximation
    now.setTime(new Date().getTime()); // Reset
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalStats, timeStats, groupings] = await Promise.all([
      LeadModel.aggregate([
        { $match: match },
        { $facet: {
            total: [{ $count: 'count' }],
            converted: [{ $match: { status: 'CONVERTED' } }, { $count: 'count' }],
            overdue: [{ $match: { nextFollowUp: { $lt: new Date() }, status: { $nin: ['CONVERTED', 'LOST'] } } }, { $count: 'count' }]
          }
        }
      ]),
      LeadModel.aggregate([
        { $match: { isDeleted: false } },
        { $facet: {
            today: [{ $match: { createdAt: { $gte: startOfToday } } }, { $count: 'count' }],
            weekly: [{ $match: { createdAt: { $gte: startOfWeek } } }, { $count: 'count' }],
            monthly: [{ $match: { createdAt: { $gte: startOfMonth } } }, { $count: 'count' }]
          }
        }
      ]),
      LeadModel.aggregate([
        { $match: match },
        { $facet: {
            bySource: [{ $group: { _id: '$source', count: { $sum: 1 } } }],
            byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
            byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }]
          }
        }
      ])
    ]);

    const totalLeads = totalStats[0]?.total[0]?.count || 0;
    const convertedLeads = totalStats[0]?.converted[0]?.count || 0;

    return {
      totalLeads,
      todayLeads: timeStats[0]?.today[0]?.count || 0,
      weeklyLeads: timeStats[0]?.weekly[0]?.count || 0,
      monthlyLeads: timeStats[0]?.monthly[0]?.count || 0,
      leadConversionRate: totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(2)) : 0,
      leadsBySource: groupings[0].bySource.reduce((acc: Record<string, unknown>, curr: { _id: string, count: number }) => ({ ...acc, [curr._id || 'UNKNOWN']: curr.count }), {}),
      leadsByStatus: groupings[0].byStatus.reduce((acc: Record<string, unknown>, curr: { _id: string, count: number }) => ({ ...acc, [curr._id || 'UNKNOWN']: curr.count }), {}),
      leadsByPriority: groupings[0].byPriority.reduce((acc: Record<string, unknown>, curr: { _id: string, count: number }) => ({ ...acc, [curr._id || 'UNKNOWN']: curr.count }), {}),
      overdueFollowUps: totalStats[0]?.overdue[0]?.count || 0
    };
  }

  async getReviewMetrics(startDate?: string, endDate?: string) {
    const match = this.buildDateFilter(startDate, endDate);
    
    const [stats, distribution] = await Promise.all([
      ReviewModel.aggregate([
        { $match: match },
        { $facet: {
            total: [{ $count: 'count' }],
            avgRating: [{ $match: { status: 'APPROVED' } }, { $group: { _id: null, avg: { $avg: '$rating' } } }],
            pending: [{ $match: { status: 'PENDING' } }, { $count: 'count' }],
            approved: [{ $match: { status: 'APPROVED' } }, { $count: 'count' }],
            featured: [{ $match: { isFeatured: true, status: 'APPROVED' } }, { $count: 'count' }],
            verified: [{ $match: { isVerifiedPurchase: true } }, { $count: 'count' }],
            spam: [{ $match: { status: 'REJECTED' } }, { $count: 'count' }]
          }
        }
      ]),
      ReviewModel.aggregate([
        { $match: { ...match, status: 'APPROVED' } },
        { $group: { _id: '$rating', count: { $sum: 1 } } }
      ])
    ]);

    return {
      averageRating: stats[0]?.avgRating[0]?.avg ? Number(stats[0].avgRating[0].avg.toFixed(1)) : 0,
      ratingDistribution: distribution.reduce((acc: Record<string, unknown>, curr: { _id: number, count: number }) => ({ ...acc, [curr._id]: curr.count }), {}),
      totalReviews: stats[0]?.total[0]?.count || 0,
      pendingReviews: stats[0]?.pending[0]?.count || 0,
      approvedReviews: stats[0]?.approved[0]?.count || 0,
      featuredReviews: stats[0]?.featured[0]?.count || 0,
      verifiedReviews: stats[0]?.verified[0]?.count || 0,
      spamReviews: stats[0]?.spam[0]?.count || 0
    };
  }

  async getBlogMetrics(startDate?: string, endDate?: string) {
    const match = this.buildDateFilter(startDate, endDate);
    
    const [stats, engagement, topViewed, topLiked] = await Promise.all([
      BlogModel.aggregate([
        { $match: match },
        { $facet: {
            total: [{ $count: 'count' }],
            published: [{ $match: { status: 'PUBLISHED' } }, { $count: 'count' }],
            draft: [{ $match: { status: 'DRAFT' } }, { $count: 'count' }],
            archived: [{ $match: { status: 'ARCHIVED' } }, { $count: 'count' }]
          }
        }
      ]),
      BlogModel.aggregate([
        { $match: { isDeleted: false, status: 'PUBLISHED' } },
        { $group: { _id: null, totalViews: { $sum: '$viewCount' }, totalLikes: { $sum: '$likeCount' } } }
      ]),
      BlogModel.find({ isDeleted: false, status: 'PUBLISHED' })
        .sort({ viewCount: -1 })
        .limit(5)
        .select('title slug viewCount publishedAt')
        .lean(),
      BlogModel.find({ isDeleted: false, status: 'PUBLISHED' })
        .sort({ likeCount: -1 })
        .limit(5)
        .select('title slug likeCount publishedAt')
        .lean()
    ]);

    return {
      totalBlogs: stats[0]?.total[0]?.count || 0,
      publishedBlogs: stats[0]?.published[0]?.count || 0,
      draftBlogs: stats[0]?.draft[0]?.count || 0,
      archivedBlogs: stats[0]?.archived[0]?.count || 0,
      totalViews: engagement[0]?.totalViews || 0,
      totalLikes: engagement[0]?.totalLikes || 0,
      topViewedBlogs: topViewed,
      topLikedBlogs: topLiked
    };
  }

  async getGalleryMetrics(startDate?: string, endDate?: string) {
    const match = this.buildDateFilter(startDate, endDate);
    
    const [totalAlbums, totalPhotos, totalCategories, recentUploads] = await Promise.all([
      AlbumModel.countDocuments(match),
      PhotoModel.countDocuments(match),
      CategoryModel.countDocuments({ isDeleted: false }),
      PhotoModel.find(match)
        .sort({ createdAt: -1 })
        .limit(10)
        .select('title url format sizeBytes')
        .lean()
    ]);

    return {
      totalAlbums,
      totalPhotos,
      totalCategories,
      recentUploads
    };
  }

  async getNotificationMetrics(startDate?: string, endDate?: string) {
    const match = this.buildDateFilter(startDate, endDate);
    
    const [stats, distribution] = await Promise.all([
      NotificationModel.aggregate([
        { $match: match },
        { $facet: {
            total: [{ $count: 'count' }],
            sent: [{ $match: { status: 'SENT' } }, { $count: 'count' }],
            pending: [{ $match: { status: 'PENDING' } }, { $count: 'count' }],
            failed: [{ $match: { status: 'FAILED' } }, { $count: 'count' }],
            cancelled: [{ $match: { status: 'CANCELLED' } }, { $count: 'count' }]
          }
        }
      ]),
      NotificationModel.aggregate([
        { $match: match },
        { $facet: {
            byChannel: [{ $group: { _id: '$channel', count: { $sum: 1 } } }],
            byType: [{ $group: { _id: '$type', count: { $sum: 1 } } }]
          }
        }
      ])
    ]);

    const total = stats[0]?.total[0]?.count || 0;
    const sent = stats[0]?.sent[0]?.count || 0;
    const failed = stats[0]?.failed[0]?.count || 0;

    return {
      totalNotifications: total,
      sent,
      pending: stats[0]?.pending[0]?.count || 0,
      failed,
      cancelled: stats[0]?.cancelled[0]?.count || 0,
      successRate: total > 0 ? Number(((sent / total) * 100).toFixed(2)) : 0,
      failureRate: total > 0 ? Number(((failed / total) * 100).toFixed(2)) : 0,
      channelDistribution: distribution[0].byChannel.reduce((acc: Record<string, unknown>, curr: { _id: string, count: number }) => ({ ...acc, [curr._id]: curr.count }), {}),
      typeDistribution: distribution[0].byType.reduce((acc: Record<string, unknown>, curr: { _id: string, count: number }) => ({ ...acc, [curr._id]: curr.count }), {})
    };
  }
}

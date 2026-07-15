// z removed
import { DASHBOARD_CONSTANTS } from './dashboard.constants';

export type DashboardDateFilter = typeof DASHBOARD_CONSTANTS.DATE_FILTERS[keyof typeof DASHBOARD_CONSTANTS.DATE_FILTERS];

export interface DateRangeQuery {
  filter?: DashboardDateFilter;
  startDate?: string; // ISO string
  endDate?: string;   // ISO string
  timezone?: string;  // e.g., 'UTC'
}

export interface OverviewMetrics {
  totalBookings: number;
  totalRevenue: number;
  totalPackages: number;
  totalLeads: number;
  totalReviews: number;
  totalBlogs: number;
  totalNotifications: number;
  totalAlbums: number;
  totalPhotos: number;
  totalCategories: number;
}

export interface BookingMetrics {
  statusDistribution: Record<string, number>;
  monthlyTrend: { _id: { year: number, month: number }, count: number }[];
  dailyTrend: { _id: { year: number, month: number, day: number }, count: number }[];
  upcomingShoots: number;
  completedShoots: number;
  cancelledBookings: number;
  recentBookings: Record<string, unknown>[]; // Avoid tight coupling, keep it flexible for UI
}

export interface PaymentMetrics {
  totalRevenue: number;
  todayRevenue: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  pendingRevenue: number;
  successfulRevenue: number;
  failedPayments: number;
  monthlyRevenueTrend: { _id: { year: number, month: number }, total: number }[];
}

export interface CrmMetrics {
  totalLeads: number;
  todayLeads: number;
  weeklyLeads: number;
  monthlyLeads: number;
  leadConversionRate: number;
  leadsBySource: Record<string, number>;
  leadsByStatus: Record<string, number>;
  leadsByPriority: Record<string, number>;
  overdueFollowUps: number;
}

export interface ReviewMetrics {
  averageRating: number;
  ratingDistribution: Record<number, number>;
  totalReviews: number;
  pendingReviews: number;
  approvedReviews: number;
  featuredReviews: number;
  verifiedReviews: number;
  spamReviews: number;
}

export interface BlogMetrics {
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
  archivedBlogs: number;
  totalViews: number;
  totalLikes: number;
  topViewedBlogs: Record<string, unknown>[];
  topLikedBlogs: Record<string, unknown>[];
}

export interface GalleryMetrics {
  totalAlbums: number;
  totalPhotos: number;
  totalCategories: number;
  recentUploads: Record<string, unknown>[];
}

export interface NotificationMetrics {
  totalNotifications: number;
  sent: number;
  pending: number;
  failed: number;
  cancelled: number;
  successRate: number; // percentage
  failureRate: number; // percentage
  channelDistribution: Record<string, number>;
  typeDistribution: Record<string, number>;
}

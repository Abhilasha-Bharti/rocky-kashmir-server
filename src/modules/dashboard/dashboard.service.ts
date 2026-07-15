import { DashboardRepository } from './dashboard.repository';
import { DateRangeQuery } from './dashboard.types';
import { DASHBOARD_CONSTANTS } from './dashboard.constants';

export class DashboardService {
  private repository: DashboardRepository;

  constructor() {
    this.repository = new DashboardRepository();
  }

  /**
   * Parses the requested date filter into start and end dates.
   */
  private parseDateRange(query: DateRangeQuery): { startDate?: string; endDate?: string } {
    if (query.filter === DASHBOARD_CONSTANTS.DATE_FILTERS.CUSTOM) {
      return { startDate: query.startDate, endDate: query.endDate };
    }

    if (!query.filter) {
      return {}; // No filter applied, get all-time data
    }

    const now = new Date();
    // Default to UTC handling for start/end if not explicitly passing timezone logic to JS Dates
    // In a fully robust system, you'd use a library like date-fns-tz or moment-timezone.
    // For this implementation, we use standard JS dates relative to server UTC time.
    let startDate: Date;
    let endDate = new Date(now);

    switch (query.filter) {
      case DASHBOARD_CONSTANTS.DATE_FILTERS.TODAY:
        startDate = new Date(now.setUTCHours(0, 0, 0, 0));
        break;
      case DASHBOARD_CONSTANTS.DATE_FILTERS.YESTERDAY:
        startDate = new Date(now.setUTCDate(now.getUTCDate() - 1));
        startDate.setUTCHours(0, 0, 0, 0);
        endDate = new Date(startDate);
        endDate.setUTCHours(23, 59, 59, 999);
        break;
      case DASHBOARD_CONSTANTS.DATE_FILTERS.LAST_7_DAYS:
        startDate = new Date(now.setUTCDate(now.getUTCDate() - 7));
        startDate.setUTCHours(0, 0, 0, 0);
        break;
      case DASHBOARD_CONSTANTS.DATE_FILTERS.LAST_30_DAYS:
        startDate = new Date(now.setUTCDate(now.getUTCDate() - 30));
        startDate.setUTCHours(0, 0, 0, 0);
        break;
      case DASHBOARD_CONSTANTS.DATE_FILTERS.THIS_MONTH:
        startDate = new Date(now.getUTCFullYear(), now.getUTCMonth(), 1);
        startDate.setUTCHours(0, 0, 0, 0);
        break;
      case DASHBOARD_CONSTANTS.DATE_FILTERS.LAST_MONTH:
        startDate = new Date(now.getUTCFullYear(), now.getUTCMonth() - 1, 1);
        startDate.setUTCHours(0, 0, 0, 0);
        endDate = new Date(now.getUTCFullYear(), now.getUTCMonth(), 0);
        endDate.setUTCHours(23, 59, 59, 999);
        break;
      default:
        return {};
    }

    return {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    };
  }

  async getOverview(query: DateRangeQuery) {
    const { startDate, endDate } = this.parseDateRange(query);
    return this.repository.getOverviewMetrics(startDate, endDate);
  }

  async getBookings(query: DateRangeQuery) {
    const { startDate, endDate } = this.parseDateRange(query);
    return this.repository.getBookingMetrics(startDate, endDate);
  }

  async getPayments(query: DateRangeQuery) {
    const { startDate, endDate } = this.parseDateRange(query);
    return this.repository.getPaymentMetrics(startDate, endDate);
  }

  async getCrm(query: DateRangeQuery) {
    const { startDate, endDate } = this.parseDateRange(query);
    return this.repository.getCrmMetrics(startDate, endDate);
  }

  async getReviews(query: DateRangeQuery) {
    const { startDate, endDate } = this.parseDateRange(query);
    return this.repository.getReviewMetrics(startDate, endDate);
  }

  async getBlogs(query: DateRangeQuery) {
    const { startDate, endDate } = this.parseDateRange(query);
    return this.repository.getBlogMetrics(startDate, endDate);
  }

  async getGallery(query: DateRangeQuery) {
    const { startDate, endDate } = this.parseDateRange(query);
    return this.repository.getGalleryMetrics(startDate, endDate);
  }

  async getNotifications(query: DateRangeQuery) {
    const { startDate, endDate } = this.parseDateRange(query);
    return this.repository.getNotificationMetrics(startDate, endDate);
  }
}

import { PaginationMeta } from '../shared/types';
import { APP_CONSTANTS } from '../shared/constants';

interface PaginationParams {
  totalDocs: number;
  page?: number;
  limit?: number;
}

export const getPaginationMeta = ({
  totalDocs,
  page = APP_CONSTANTS.PAGINATION.DEFAULT_PAGE,
  limit = APP_CONSTANTS.PAGINATION.DEFAULT_LIMIT,
}: PaginationParams): PaginationMeta => {
  const actualLimit = Math.min(limit, APP_CONSTANTS.PAGINATION.MAX_LIMIT);
  const totalPages = Math.ceil(totalDocs / actualLimit);
  
  return {
    page,
    limit: actualLimit,
    totalDocs,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

export const getSkip = (page = APP_CONSTANTS.PAGINATION.DEFAULT_PAGE, limit = APP_CONSTANTS.PAGINATION.DEFAULT_LIMIT): number => {
  const actualLimit = Math.min(limit, APP_CONSTANTS.PAGINATION.MAX_LIMIT);
  return (page - 1) * actualLimit;
};

import { Response } from 'express';
import { HTTP_STATUS } from '../../shared/constants';
import { PaginationMeta } from '../../shared/types';

interface SuccessResponseParams<T> {
  res: Response;
  message?: string;
  data?: T;
  meta?: Record<string, unknown> | PaginationMeta;
  statusCode?: number;
}

interface PaginatedResponseParams<T> {
  res: Response;
  message?: string;
  data: T[];
  meta: PaginationMeta;
}

export const successResponse = <T>({
  res,
  message = 'Operation completed successfully.',
  data = {} as T,
  meta = {},
  statusCode = HTTP_STATUS.OK,
}: SuccessResponseParams<T>): void => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
};

export const createdResponse = <T>({
  res,
  message = 'Resource created successfully.',
  data,
}: Omit<SuccessResponseParams<T>, 'statusCode' | 'meta'>): void => {
  successResponse({ res, message, data, statusCode: HTTP_STATUS.CREATED });
};

export const updatedResponse = <T>({
  res,
  message = 'Resource updated successfully.',
  data,
}: Omit<SuccessResponseParams<T>, 'statusCode' | 'meta'>): void => {
  successResponse({ res, message, data, statusCode: HTTP_STATUS.OK });
};

export const deletedResponse = ({
  res,
  message = 'Resource deleted successfully.',
}: {
  res: Response;
  message?: string;
}): void => {
  successResponse({ res, message, statusCode: HTTP_STATUS.OK });
};

export const paginatedResponse = <T>({
  res,
  message = 'Records fetched successfully.',
  data,
  meta,
}: PaginatedResponseParams<T>): void => {
  successResponse({ res, message, data, meta, statusCode: HTTP_STATUS.OK });
};

export const noContentResponse = (res: Response): void => {
  res.status(HTTP_STATUS.NO_CONTENT).send();
};

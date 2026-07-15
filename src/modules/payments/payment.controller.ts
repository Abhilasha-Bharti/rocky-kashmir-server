import { Request, Response } from 'express';
import { paymentService } from './payment.service';
import { asyncHandler } from '../../core/handlers/async.handler';
import { successResponse } from '../../core/response/response.handler';
import { HTTP_STATUS } from '../../shared/constants';

export class PaymentController {
  /**
   * Create Razorpay Order
   */
  createOrder = asyncHandler(async (req: Request, res: Response) => {
    const data = {
      ...req.body,
      userId: req.user!.id,
    };
    
    const result = await paymentService.createOrder(data);
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.CREATED,
      message: 'Payment order created successfully',
      data: result,
    });
  });

  /**
   * Verify Payment Signature
   */
  verifyPayment = asyncHandler(async (req: Request, res: Response) => {
    const payment = await paymentService.verifyPayment(req.body);
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Payment verified successfully',
      data: payment,
    });
  });

  /**
   * Process Refund
   */
  refundPayment = asyncHandler(async (req: Request, res: Response) => {
    const data = {
      ...req.body,
      userId: req.user!.id,
    };
    
    const payment = await paymentService.refundPayment(data);
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Refund processed successfully',
      data: payment,
    });
  });

  /**
   * Razorpay Webhook Handler
   */
  webhook = asyncHandler(async (req: Request, res: Response) => {
    const signature = req.headers['x-razorpay-signature'] as string;
    
    await paymentService.processWebhook(req.body, signature);
    
    // Webhooks must return 200 immediately if parsed correctly to prevent retries
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Webhook processed',
    });
  });

  /**
   * Get all payments with filtering/pagination
   */
  getPayments = asyncHandler(async (req: Request, res: Response) => {
    const result = await paymentService.getPayments(req.query);
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Payments retrieved successfully',
      data: result.data,
      meta: {
        total: result.total,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 10,
      },
    });
  });

  /**
   * Get a single payment by ID
   */
  getPayment = asyncHandler(async (req: Request, res: Response) => {
    const payment = await paymentService.getPaymentById((req.params.id as string));
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Payment retrieved successfully',
      data: payment,
    });
  });

  /**
   * Get payment by Booking ID
   */
  getPaymentByBooking = asyncHandler(async (req: Request, res: Response) => {
    const payment = await paymentService.getPaymentByBooking((req.params.bookingId as string));
    
    successResponse({ res, 
      statusCode: HTTP_STATUS.OK,
      message: 'Payment retrieved successfully',
      data: payment,
    });
  });
}

export const paymentController = new PaymentController();

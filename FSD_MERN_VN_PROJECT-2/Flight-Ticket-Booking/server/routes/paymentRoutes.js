import express from 'express';
import { 
  createCheckoutSession, 
  verifyPayment, 
  retryPayment,
  handleStripeWebhook,
  getPaymentStatus
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// IMPORTANT: Webhook endpoint must NOT have auth middleware
// Also must use raw body parser for webhooks
router.post('/webhook', 
  express.raw({type: 'application/json'}), // Add this line
  handleStripeWebhook
);

// Payment routes require authentication
router.post('/create-session', protect, createCheckoutSession);
router.post('/verify', protect, verifyPayment);
router.post('/retry', protect, retryPayment);
router.get('/status/:bookingId', protect, getPaymentStatus); // Added

export default router;
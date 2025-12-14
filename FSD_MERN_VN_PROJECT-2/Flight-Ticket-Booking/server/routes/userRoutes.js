// routes/userRoutes.js - Updated with missing routes
import express from 'express';
import {
  getProfile,
  updateProfile,
  bookTicket,
  cancelTicket,
  getUserBookings,
  getBookingById,
  updateBooking,
  downloadTicket,
  
} from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';

const auth = authenticate({ fetchFromDb: true });



const router = express.Router();

// User routes
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.post('/book-ticket', (req, res, next) => {
  console.log('✅ ROUTE HIT');
  next();
}, auth, bookTicket);
router.put('/cancel-ticket/:id', auth, cancelTicket);
router.get('/bookings', auth, getUserBookings);
router.get('/booking/:id', auth, getBookingById); // Added
router.put('/update-booking/:id', auth, updateBooking); // Added
router.get('/download-ticket/:id', auth, downloadTicket); // Ticket download route

export default router;
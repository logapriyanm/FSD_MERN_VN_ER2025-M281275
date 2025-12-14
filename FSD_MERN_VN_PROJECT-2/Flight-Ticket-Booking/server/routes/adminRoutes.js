import express from 'express';
import { protect, admin } from '../middleware/authMiddleware.js';
import {
  // Booking Management
  getAllBookings,
  approveBooking,
  cancelBooking,
  
  // User Management
  getAllUsers,
  getUserById,
  approveUser,
  rejectUser,
  
  // Dashboard Stats
  getDashboardStats,
  getMonthlyRevenue
} from '../controllers/adminController.js';

const router = express.Router();

// =============== DASHBOARD ===============
router.get('/dashboard/stats', protect, admin, getDashboardStats);
router.get('/monthly-revenue', protect, admin, getMonthlyRevenue);

// =============== BOOKING MANAGEMENT ROUTES ===============
router.get('/bookings', protect, admin, getAllBookings);
router.put('/bookings/:id/approve', protect, admin, approveBooking);
router.put('/bookings/:id/cancel', protect, admin, cancelBooking);

// =============== USER MANAGEMENT ROUTES ===============
router.get('/users', protect, admin, getAllUsers);
router.get('/users/:id', protect, admin, getUserById);
router.post('/users/approve', protect, admin, approveUser);
router.post('/users/reject', protect, admin, rejectUser);

export default router;
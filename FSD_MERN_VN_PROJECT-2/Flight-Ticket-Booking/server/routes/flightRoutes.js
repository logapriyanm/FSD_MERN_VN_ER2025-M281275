import express from 'express';
import { 
  fetchFlight,
  searchFlights,
  addFlight,
  updateFlight,
  deleteFlight
} from '../controllers/flightController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/fetch-flights', fetchFlight);
router.post('/search', searchFlights);

// Admin-only routes
router.post('/', protect, admin, addFlight);
router.put('/:id', protect, admin, updateFlight);
router.delete('/:id', protect, admin, deleteFlight);

export default router;
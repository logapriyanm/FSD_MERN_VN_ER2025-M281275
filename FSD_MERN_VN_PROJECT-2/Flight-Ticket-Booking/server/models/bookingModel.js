// models/bookingModel.js - Fixed version
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "User"
  },
  flight: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Flight"
  },
  flightInstance: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "FlightInstance",
    required: true
  },
  flightName: {
    type: String,
    required: true
  },
  flightId: {
    type: String,
    required: true
  },
  origin: {
    type: String,
    required: true
  },
  destination: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  mobile: {
    type: String,
    required: true
  },
  seats: {
    type: String,
    required: true
  },
  passengers: [{
    name: {
      type: String,
      required: true
    },
    age: {
      type: Number,
      required: true
    },
    gender: {
      type: String,
      required: true
    }
  }],
  totalPrice: {
    type: Number,
    required: true
  },
  bookingDate: {
    type: Date,
    default: Date.now
  },
  journeyDate: {
    type: Date,
    required: true
  },
  journeyTime: {
    type: String,
    required: true
  },
  seatClass: {
    type: String,
    required: true
  },
  bookingStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  stripePaymentIntentId: {
    type: String
  },
  stripeSessionId: {
    type: String
  },
  paymentDate: {
    type: Date
  },
  approvedByAdmin: {
    type: Boolean,
    default: false
  },
  approvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
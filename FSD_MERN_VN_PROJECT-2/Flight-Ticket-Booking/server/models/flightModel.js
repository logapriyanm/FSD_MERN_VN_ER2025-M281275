import mongoose from "mongoose";

const flightSchema = new mongoose.Schema({
  flightName: {
    type: String,
    required: true,
  },
  flightId: {
    type: String,
    required: true,
    unique: true
  },
  origin: {
    type: String,
    required: true,
  },
  destination: {
    type: String,
    required: true,
  },
  departureTime: {
    type: String,
    required: true,
  },
  arrivalTime: {
    type: String,
    required: true,
  },
  basePrice: {
    type: Number,
    required: true,
  },
  totalSeats: {
    type: Number,
    required: true,
  },
  availableSeats: {
    type: Number,
    required: true,
  },
  duration: {
    type: String,
    default: "2h 30m"
  },
  airline: {
    type: String,
    default: "Sky Airlines"
  },
 operatesOn: {
  type: [String],
  enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
},
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Flight = mongoose.model("Flight", flightSchema);
export default Flight;
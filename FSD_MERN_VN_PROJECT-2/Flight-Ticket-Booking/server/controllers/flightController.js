import flightModel from "../models/flightModel.js";

import FlightInstance from "../models/fightInstanceModel.js";

// Search flights with dynamic dates
const searchFlights = async (req, res) => {
  try {
    const { from, to, departureDate } = req.body;
    
    if (!from || !to || !departureDate) {
      return res.status(400).json({ 
        message: "From, To locations and departure date are required" 
      });
    }

    // Convert to Date object
    const searchDate = new Date(departureDate);
    const dayOfWeek = searchDate.toLocaleDateString('en-US', { weekday: 'long' });
    
    // Find flights that operate on this day
    const baseFlights = await flightModel.find({
      origin: { $regex: from, $options: 'i' },
      destination: { $regex: to, $options: 'i' },
      operatesOn: dayOfWeek,
      isActive: true
    });

    if (baseFlights.length === 0) {
      return res.json([]);
    }

    // Create or find flight instances for the specific date
    const flightInstances = await Promise.all(
      baseFlights.map(async (baseFlight) => {
        // Check if instance already exists for this date
        let instance = await FlightInstance.findOne({
          flight: baseFlight._id,
          departureDate: {
            $gte: new Date(searchDate.setHours(0, 0, 0, 0)),
            $lt: new Date(searchDate.setHours(23, 59, 59, 999))
          }
        });

        // If no instance exists, create one
        if (!instance) {
          instance = new FlightInstance({
            flight: baseFlight._id,
            flightNumber: baseFlight.flightId,
            origin: baseFlight.origin,
            destination: baseFlight.destination,
            departureTime: baseFlight.departureTime,
            arrivalTime: baseFlight.arrivalTime,
            departureDate: searchDate,
            basePrice: baseFlight.basePrice,
            totalSeats: baseFlight.totalSeats,
            availableSeats: baseFlight.availableSeats,
            duration: baseFlight.duration,
            airline: baseFlight.airline
          });
          await instance.save();
        }

        return instance;
      })
    );

    res.json(flightInstances);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ message: 'Search failed' });
  }
};

// Get available dates for a flight (next 30 days)
const getAvailableDates = async (req, res) => {
  try {
    const { flightId } = req.params;
    
    const flight = await flightModel.findById(flightId);
    if (!flight) {
      return res.status(404).json({ message: "Flight not found" });
    }

    const availableDates = [];
    const today = new Date();
    
    // Generate next 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' });
      
      if (flight.operatesOn.includes(dayOfWeek)) {
        availableDates.push(date.toISOString().split('T')[0]);
      }
    }

    res.json(availableDates);
  } catch (error) {
    console.error('Available dates error:', error);
    res.status(500).json({ message: 'Failed to get available dates' });
  }
};

// Update addFlight to remove fixed date
const addFlight = async (req, res) => {
  try {
    const {
      flightName,
      flightId,
      origin,
      destination,
      departureTime,
      arrivalTime,
      basePrice,
      totalSeats,
      operatesOn // Add this new field
    } = req.body;

    // Check if flight already exists
    const existingFlight = await flightModel.findOne({ flightId });
    if (existingFlight) {
      return res.status(400).json({ message: "Flight already exists" });
    }

    const newFlight = new flightModel({
      flightName,
      flightId,
      origin,
      destination,
      departureTime,
      arrivalTime,
      basePrice,
      totalSeats,
      availableSeats: totalSeats,
      operatesOn: operatesOn || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    });
    
    await newFlight.save();
    res.status(201).json({ message: "Flight created successfully", flight: newFlight });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};


const updateFlight = async (req, res) => {
  try {
    const {
      _id,
      flightName,
      flightId,
      origin,
      destination,
      departureTime,
      arrivalTime,
      basePrice,
      totalSeats,
    } = req.body;

    const flight = await flightModel.findById(_id);
    if (!flight) {
      return res.status(404).json({ message: "Flight not found" });
    }

    flight.flightName = flightName;
    flight.flightId = flightId;
    flight.origin = origin;
    flight.destination = destination;
    flight.departureTime = departureTime;
    flight.arrivalTime = arrivalTime;
    flight.basePrice = basePrice;
    flight.totalSeats = totalSeats;
    
    await flight.save();
    res.status(200).json({ message: "Flight updated successfully", flight });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const fetchFlight = async (req, res) => {
  try {
    const flights = await flightModel.find({});
    res.status(200).json(flights);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const fetchFlightById = async (req, res) => {
  try {
    const id = req.params.id;
    const flight = await flightModel.findById(id);
    if (!flight) {
      return res.status(404).json({ message: "Flight not found" });
    }
    res.status(200).json(flight);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};



const deleteFlight = async (req, res) => {
  try {
    const { id } = req.params;
    const flight = await flightModel.findByIdAndDelete(id);
    
    if (!flight) {
      return res.status(404).json({ message: "Flight not found" });
    }
    
    res.status(200).json({ message: "Flight deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export { searchFlights, getAvailableDates, addFlight, updateFlight, fetchFlight, fetchFlightById, deleteFlight };
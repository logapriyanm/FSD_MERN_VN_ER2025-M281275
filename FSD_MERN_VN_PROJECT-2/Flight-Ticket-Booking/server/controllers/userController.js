// controllers/userController.js - Updated with missing getBookingById function
import BookingModel from "../models/bookingModel.js";
import UserModel from "../models/userModel.js";
import FlightInstance from "../models/fightInstanceModel.js";
import Flight from "../models/flightModel.js";
import mongoose from 'mongoose';
import PDFDocument from 'pdfkit';

// Calculate booking statistics
const getBookingStatistics = async (userId) => {
  try {
    const bookings = await BookingModel.find({ user: userId });
    const totalBookings = bookings.length;
    
    const currentDate = new Date();
    const completedTrips = bookings.filter(booking => {
      const journeyDate = new Date(booking.journeyDate);
      return booking.bookingStatus === 'confirmed' && journeyDate < currentDate;
    }).length;
    
    const upcomingFlights = bookings.filter(booking => {
      const journeyDate = new Date(booking.journeyDate);
      return booking.bookingStatus === 'confirmed' && journeyDate >= currentDate;
    }).length;
    
    const loyaltyPoints = completedTrips * 10;
    
    return { totalBookings, completedTrips, upcomingFlights, loyaltyPoints };
  } catch (error) {
    console.error('Error calculating statistics:', error);
    return { totalBookings: 0, completedTrips: 0, upcomingFlights: 0, loyaltyPoints: 0 };
  }
};

// Get user profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await UserModel.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User not found" 
      });
    }
    
    const statistics = await getBookingStatistics(userId);
    
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        country: user.country || '',
        profileImage: user.profileImage || '',
        createdAt: user.createdAt
      },
      statistics
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Update profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, address, city, country, profileImage } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.name = name.trim();
    user.phone = phone || user.phone;
    user.address = address || user.address;
    user.city = city || user.city;
    user.country = country || user.country;
    
    if (profileImage) {
      user.profileImage = profileImage;
    }

    await user.save();

    const updatedUser = await UserModel.findById(userId).select('-password');
    const statistics = await getBookingStatistics(userId);

    res.json({
      success: true,
      message: "Profile updated",
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        phone: updatedUser.phone || '',
        address: updatedUser.address || '',
        city: updatedUser.city || '',
        country: updatedUser.country || '',
        profileImage: updatedUser.profileImage || '',
        createdAt: updatedUser.createdAt
      },
      statistics
    });
  } catch (error) {
    console.error("Profile update error:", error);
    
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Email already exists" });
    }
    
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Book ticket
// SIMPLIFIED Book ticket function
const bookTicket = async (req, res) => {
  console.log('🔵 BOOKING API CALLED');

  try {
    /* ===============================
       1. USER — ALWAYS FROM TOKEN
    =============================== */
    const userId = req.user._id;

    /* ===============================
       2. VALIDATE INPUT
    =============================== */
    const {
      flight,
      email,
      mobile,
      passengers,
      totalPrice,
      journeyDate,
      journeyTime,
      seatClass = 'economy',
      flightName,
      flightId,
      departure,
      destination
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(flight)) {
      return res.status(400).json({ success: false, message: "Invalid flight ID" });
    }

    if (!email || !mobile) {
      return res.status(400).json({ success: false, message: "Email & mobile required" });
    }

    if (!Array.isArray(passengers) || passengers.length === 0) {
      return res.status(400).json({ success: false, message: "Passengers required" });
    }

    /* ===============================
       3. FETCH FLIGHT (FAST)
    =============================== */
    const flightDoc = await Flight.findById(flight).lean();
    if (!flightDoc) {
      return res.status(404).json({ success: false, message: "Flight not found" });
    }

    /* ===============================
       4. FIX DATE RANGE QUERY ✅
    =============================== */
    const start = new Date(journeyDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(journeyDate);
    end.setHours(23, 59, 59, 999);

    let flightInstance = await FlightInstance.findOne({
      flight,
      departureDate: { $gte: start, $lte: end }
    });

    if (!flightInstance) {
      flightInstance = await FlightInstance.create({
        flight,
        flightNumber: flightId || flightDoc.flightNumber,
        origin: departure || flightDoc.origin,
        destination: destination || flightDoc.destination,
        departureTime: journeyTime || flightDoc.departureTime,
        arrivalTime: flightDoc.arrivalTime,
        departureDate: start,
        basePrice: flightDoc.basePrice,
        totalSeats: flightDoc.totalSeats || 180,
        availableSeats: (flightDoc.totalSeats || 180),
        airline: flightDoc.airline
      });
    }

    if (flightInstance.availableSeats < passengers.length) {
      return res.status(400).json({ success: false, message: "Not enough seats" });
    }

    /* ===============================
       5. SEATS
    =============================== */
    const seatPrefix = { economy: 'E', business: 'B', 'first-class': 'F' }[seatClass] || 'E';
    const seats = passengers.map((_, i) => `${seatPrefix}-${i + 1}`).join(', ');

    flightInstance.availableSeats -= passengers.length;
    await flightInstance.save();

    /* ===============================
       6. CREATE BOOKING (FAST)
    =============================== */
    const booking = await BookingModel.create({
      user: userId,
      flight,
      flightInstance: flightInstance._id,
      flightName: flightName || flightDoc.airline,
      flightId: flightId || flightDoc.flightNumber,
      origin: departure || flightDoc.origin,
      destination: destination || flightDoc.destination,
      email,
      mobile,
      passengers,
      totalPrice,
      journeyDate: start,
      journeyTime,
      seatClass,
      seats,
      bookingStatus: 'pending',
      paymentStatus: 'pending'
    });

    /* ===============================
       7. RESPOND IMMEDIATELY ✅
    =============================== */
    return res.status(201).json({
      success: true,
      booking
    });

  } catch (err) {
    console.error('❌ BOOKING ERROR:', err);
    return res.status(500).json({
      success: false,
      message: "Booking failed"
    });
  }
};


// Cancel ticket
const cancelTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await BookingModel.findById(id).populate('flightInstance');
    
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }
    
    if (booking.bookingStatus === 'confirmed' && booking.flightInstance) {
      booking.flightInstance.availableSeats += booking.passengers.length;
      await booking.flightInstance.save();
    }
    
    booking.bookingStatus = "cancelled";
    await booking.save();
    
    res.status(200).json({ success: true, message: "Ticket cancelled" });
  } catch (error) {
    console.error('Cancel error:', error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get user bookings
const getUserBookings = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const bookings = await BookingModel.find({ user: userId })
      .populate('flight')
      .populate('flightInstance')
      .sort({ createdAt: -1 });
    
    res.status(200).json({ success: true, bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// NEW FUNCTION: Get single booking by ID
const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    const booking = await BookingModel.findOne({ 
      _id: id,
      user: userId 
    })
    .populate('flight')
    .populate('flightInstance');
    
    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        message: "Booking not found or unauthorized" 
      });
    }
    
    res.status(200).json({ success: true, booking });
  } catch (error) {
    console.error('Get booking by ID error:', error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// NEW FUNCTION: Update booking
const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updateData = req.body;
    
    // Find booking and verify ownership
    const booking = await BookingModel.findOne({ 
      _id: id,
      user: userId 
    });
    
    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        message: "Booking not found or unauthorized" 
      });
    }
    
    // Don't allow updates to confirmed bookings
    if (booking.bookingStatus === 'confirmed') {
      return res.status(400).json({ 
        success: false, 
        message: "Cannot update confirmed booking" 
      });
    }
    
    // Update allowed fields
    const allowedUpdates = ['passengers', 'email', 'mobile', 'seatClass'];
    allowedUpdates.forEach(field => {
      if (updateData[field] !== undefined) {
        booking[field] = updateData[field];
      }
    });
    
    await booking.save();
    
    res.status(200).json({ 
      success: true, 
      message: "Booking updated successfully",
      booking 
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Download ticket PDF
const downloadTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    // Find booking
    const booking = await BookingModel.findById(id)
      .populate('user', 'name email')
      .populate('flight', 'flightNumber airline departureTime arrivalTime origin destination duration')
      .populate('flightInstance', 'availableSeats totalSeats basePrice');

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Check authorization
    if (booking.user._id.toString() !== userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    // Check booking status
    if (booking.bookingStatus !== 'confirmed' || booking.paymentStatus !== 'paid') {
      return res.status(400).json({ success: false, message: "Only confirmed bookings can download tickets" });
    }

    // Create PDF
    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
      info: {
        Title: `Flight Ticket - ${booking.flightId}`,
        Author: 'Flight Booking System'
      }
    });

    // Set headers
    res.setHeader('Content-Type', 'application/pdf');
    const filename = `ticket-${booking.flightId}-${booking._id.toString().slice(-8)}.pdf`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Pipe to response
    doc.pipe(res);

    // Header
    doc.fontSize(24).font('Helvetica-Bold').fillColor('#1e40af').text('FLIGHT E-TICKET', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica').fillColor('#6b7280').text('Electronic Ticket', { align: 'center' });
    doc.moveDown(1.5);

    // Booking details
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#1f2937').text('BOOKING DETAILS');
    doc.moveDown(0.3);
    doc.fontSize(10).font('Helvetica').fillColor('#374151');
    doc.text(`Booking ID: ${booking._id.toString().slice(-8).toUpperCase()}`);
    doc.text(`Date: ${new Date(booking.createdAt).toLocaleDateString()}`);
    doc.text(`Status: ${booking.bookingStatus.toUpperCase()}`);
    doc.moveDown(1);

    // Flight details
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#1f2937').text('FLIGHT INFORMATION');
    doc.moveDown(0.3);
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#1e40af').text(`${booking.origin} → ${booking.destination}`);
    doc.moveDown(0.5);
    
    const flightDetails = [
      ['Flight:', booking.flightId],
      ['Airline:', booking.flightName],
      ['Departure:', `${booking.journeyTime}, ${new Date(booking.journeyDate).toLocaleDateString()}`],
      ['Seat Class:', booking.seatClass.charAt(0).toUpperCase() + booking.seatClass.slice(1)],
      ['Seats:', booking.seats || 'To be assigned']
    ];

    let yPos = doc.y + 10;
    flightDetails.forEach(([label, value]) => {
      doc.fontSize(10).font('Helvetica-Bold').fillColor('#4b5563').text(label, 50, yPos, { width: 100 });
      doc.fontSize(10).font('Helvetica').fillColor('#1f2937').text(value, 150, yPos, { width: 300 });
      yPos += 20;
    });

    doc.moveDown(1.5);

    // Passenger details
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#1f2937').text('PASSENGER DETAILS');
    doc.moveDown(0.3);

    const passengerHeaderY = doc.y;
    doc.rect(50, passengerHeaderY, 500, 20).fill('#1e40af');
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#ffffff');
    doc.text('Name', 60, passengerHeaderY + 5);
    doc.text('Age', 300, passengerHeaderY + 5);
    doc.text('Gender', 380, passengerHeaderY + 5);
    doc.text('Seat', 450, passengerHeaderY + 5);

    let passengerY = passengerHeaderY + 25;
    const seatNumbers = booking.seats ? booking.seats.split(', ') : [];
    
    booking.passengers.forEach((passenger, index) => {
      const bgColor = index % 2 === 0 ? '#f9fafb' : '#ffffff';
      doc.rect(50, passengerY, 500, 20).fill(bgColor);
      
      doc.fontSize(10).font('Helvetica').fillColor('#1f2937');
      doc.text(passenger.name, 60, passengerY + 5);
      doc.text(passenger.age.toString(), 300, passengerY + 5);
      doc.text(passenger.gender, 380, passengerY + 5);
      doc.text(seatNumbers[index] || 'N/A', 450, passengerY + 5);
      
      passengerY += 20;
    });

    doc.y = passengerY + 15;

    // Contact info
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#1f2937').text('CONTACT INFORMATION');
    doc.moveDown(0.3);
    doc.fontSize(10).font('Helvetica').fillColor('#374151');
    doc.text(`Email: ${booking.email}`);
    doc.text(`Phone: ${booking.mobile}`);
    doc.moveDown(1);

    // Payment summary
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#1f2937').text('PAYMENT SUMMARY');
    doc.moveDown(0.3);
    doc.fontSize(10).font('Helvetica').fillColor('#374151');
    doc.text(`Total: ₹${booking.totalPrice}`);
    doc.moveDown(0.2);
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#059669').text(`Amount Paid: ₹${booking.totalPrice}`);
    doc.moveDown(2);

    // Footer
    doc.fontSize(8).font('Helvetica-Oblique').fillColor('#6b7280').text('Important Information:', { align: 'center' });
    doc.moveDown(0.2);
    doc.fontSize(7).font('Helvetica').fillColor('#6b7280');
    doc.text('1. Electronic ticket - no physical ticket required', { align: 'center' });
    doc.text('2. Arrive 2 hours before departure', { align: 'center' });
    doc.text('3. Valid ID required for check-in', { align: 'center' });
    doc.moveDown(1);
    doc.fontSize(7).fillColor('#9ca3af').text(`Generated ${new Date().toLocaleString()}`, { align: 'center' });

    // Finalize
    doc.end();

  } catch (error) {
    console.error('Ticket download error:', error);
    res.status(500).json({ success: false, message: "Error generating ticket" });
  }
};

// SIMPLE TEST BOOKING ENDPOINT
const testSimpleBooking = async (req, res) => {
  console.log('🔵 TEST SIMPLE BOOKING CALLED');
  
  try {
    // Create a simple booking without database
    const mockBooking = {
      _id: 'test_' + Date.now(),
      flightName: 'Test Airlines',
      flightId: 'TA001',
      origin: req.body.departure || 'Test City',
      destination: req.body.destination || 'Test Destination',
      email: req.body.email || 'test@test.com',
      mobile: req.body.mobile || '1234567890',
      passengers: req.body.passengers || [{ name: 'Test Passenger', age: 25, gender: 'Male' }],
      totalPrice: req.body.totalPrice || 2500,
      journeyDate: new Date(req.body.journeyDate || new Date()),
      journeyTime: req.body.journeyTime || '10:00',
      seatClass: req.body.seatClass || 'economy',
      seats: 'E-1,E-2',
      bookingStatus: 'pending',
      paymentStatus: 'pending'
    };

    console.log('✅ Returning mock booking:', mockBooking._id);
    
    res.status(201).json({
      success: true,
      message: 'Test booking created successfully',
      booking: mockBooking
    });
    
  } catch (error) {
    console.error('❌ Test booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Test booking failed',
      error: error.message
    });
  }
};

// Export functions
export { 
  getProfile, 
  updateProfile, 
  getBookingStatistics,
  bookTicket, 
  cancelTicket, 
  getUserBookings,
  getBookingById, // Added
  updateBooking, // Added
  downloadTicket ,

};
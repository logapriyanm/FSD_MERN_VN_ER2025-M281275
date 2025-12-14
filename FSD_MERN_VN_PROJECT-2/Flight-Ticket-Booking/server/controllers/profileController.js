import UserModel from "../models/userModel.js";

const getBookingStatistics = async (userId) => {
  try {
    // Get all user bookings
    const bookings = await BookingModel.find({ user: userId });
    
    // Calculate statistics
    const totalBookings = bookings.length;
    
    // Count completed trips (past flights with bookingStatus 'confirmed')
    const currentDate = new Date();
    const completedTrips = bookings.filter(booking => {
      const journeyDate = new Date(booking.journeyDate);
      return booking.bookingStatus === 'confirmed' && journeyDate < currentDate;
    }).length;
    
    // Count upcoming flights (future flights with bookingStatus 'confirmed')
    const upcomingFlights = bookings.filter(booking => {
      const journeyDate = new Date(booking.journeyDate);
      return booking.bookingStatus === 'confirmed' && journeyDate >= currentDate;
    }).length;
    
    // Calculate loyalty points (example: 10 points per completed trip)
    const loyaltyPoints = completedTrips * 10;
    
    return {
      totalBookings,
      completedTrips,
      upcomingFlights,
      loyaltyPoints
    };
  } catch (error) {
    console.error('Error calculating booking statistics:', error);
    return {
      totalBookings: 0,
      completedTrips: 0,
      upcomingFlights: 0,
      loyaltyPoints: 0
    };
  }
};

// Update getProfile function to include statistics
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
    
    // Get booking statistics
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
      statistics // Include statistics in response
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false,
      message: "Internal server error" 
    });
  }
};

// Update updateProfile function to include statistics
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, address, city, country, profileImage } = req.body;

    // Validate input
    if (!name || name.trim() === '') {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    // Find user
    const user = await UserModel.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Update user fields - don't allow email update for security
    user.name = name.trim();
    user.phone = phone || user.phone;
    user.address = address || user.address;
    user.city = city || user.city;
    user.country = country || user.country;
    
    // Handle profile image (could be base64 string or URL)
    if (profileImage) {
      user.profileImage = profileImage;
    }

    await user.save();

    // Get updated user without sensitive data
    const updatedUser = await UserModel.findById(userId).select('-password');
    
    // Get updated statistics
    const statistics = await getBookingStatistics(userId);

    res.json({
      success: true,
      message: "Profile updated successfully",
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
      statistics // Include statistics in response
    });
  } catch (error) {
    console.error("Profile update error:", error);
    
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Email already exists" });
    }
    
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export { updateProfile, getProfile, getBookingStatistics };
// components/Profile.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useTicket } from '../context/TicketContext';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaPhoneAlt, FaMapMarkerAlt, FaCamera, FaSave, FaTimes, FaPlane, FaCheckCircle, FaCalendarAlt, FaStar } from 'react-icons/fa';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, login, api } = useTicket();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [statistics, setStatistics] = useState({
    totalBookings: 0,
    completedTrips: 0,
    upcomingFlights: 0,
    loyaltyPoints: 0
  });
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    profileImage: ''
  });
  const [imagePreview, setImagePreview] = useState('');

  // Fetch user profile data with statistics
  const fetchUserProfile = useCallback(async () => {
    if (!user) return;
    
    setProfileLoading(true);
    try {
      // Use the api from TicketContext which already has authentication headers
      const response = await api.get('/api/user/profile');
      
      if (response.data.success) {
        const userData = response.data.user;
        setProfileData({
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          address: userData.address || '',
          city: userData.city || '',
          country: userData.country || '',
          profileImage: userData.profileImage || ''
        });
        
        // Set statistics if available
        if (response.data.statistics) {
          setStatistics(response.data.statistics);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      
      // Try to fetch statistics from bookings endpoint if profile endpoint fails
      try {
        const bookingsResponse = await api.get('/api/user/bookings');
        if (bookingsResponse.data?.bookings) {
          const bookings = bookingsResponse.data.bookings;
          const currentDate = new Date();
          
          const totalBookings = bookings.length;
          const completedTrips = bookings.filter(booking => {
            const journeyDate = new Date(booking.journeyDate);
            return booking.bookingStatus === 'confirmed' && journeyDate < currentDate;
          }).length;
          
          const upcomingFlights = bookings.filter(booking => {
            const journeyDate = new Date(booking.journeyDate);
            return booking.bookingStatus === 'confirmed' && journeyDate >= currentDate;
          }).length;
          
          const loyaltyPoints = completedTrips * 10;
          
          setStatistics({
            totalBookings,
            completedTrips,
            upcomingFlights,
            loyaltyPoints
          });
        }
      } catch (bookingError) {
        console.error('Error fetching bookings for statistics:', bookingError);
      }
      
      toast.error('Failed to load profile data');
    } finally {
      setProfileLoading(false);
    }
  }, [user, api]);

  useEffect(() => {
    if (!user) {
      toast.error('Please login to access your profile');
      navigate('/login');
      return;
    }

    fetchUserProfile();
  }, [user, navigate, fetchUserProfile]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }

      // Check file type
      if (!file.type.match('image.*')) {
        toast.error('Please select an image file');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setImagePreview(base64String);
        setProfileData(prev => ({
          ...prev,
          profileImage: base64String
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    // Validate form
    if (!profileData.name.trim()) {
      toast.error('Name is required');
      return;
    }

    setLoading(true);
    try {
      const response = await api.put(
        '/api/user/profile',
        profileData
      );

      if (response.data.success) {
        // Update context with new user data
        const updatedUser = { ...user, ...response.data.user };
        login(updatedUser);
        
        // Update statistics if available
        if (response.data.statistics) {
          setStatistics(response.data.statistics);
        }
        
        // Reset image preview
        setImagePreview('');
        
        setIsEditing(false);
        toast.success('Profile updated successfully!');
      } else {
        toast.error(response.data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      
      if (error.response) {
        toast.error(error.response.data.message || 'Failed to update profile');
      } else if (error.request) {
        toast.error('Network error. Please check your connection.');
      } else {
        toast.error('An error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setImagePreview('');
    fetchUserProfile(); // Reset to original data
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile data...</p>
        </div>
      </div>
    );
  }

  // Calculate completion percentage safely
  const completionPercentage = statistics.totalBookings > 0 
    ? Math.round((statistics.completedTrips / statistics.totalBookings) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-sky-600 to-blue-700 p-8 text-white">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center overflow-hidden">
                  {(profileData.profileImage || imagePreview) ? (
                    <img
                      src={imagePreview || profileData.profileImage}
                      alt={profileData.name}
                      className="w-24 h-24 rounded-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.querySelector('.fallback-icon').style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className={`fallback-icon ${(profileData.profileImage || imagePreview) ? 'hidden' : 'flex'} items-center justify-center w-24 h-24`}>
                    <FaUser className="text-3xl text-white" />
                  </div>
                </div>
                {isEditing && (
                  <label className="absolute bottom-0 right-0 bg-sky-500 p-2 rounded-full cursor-pointer hover:bg-sky-600 transition-colors shadow-lg">
                    <FaCamera className="text-white text-sm" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-bold mb-2">{profileData.name}</h1>
                <p className="text-blue-100">{profileData.email}</p>
                <p className="text-blue-100 text-sm mt-1">
                  {user.role === 'admin' ? 'Administrator' : 'Traveler'} 
                </p>
              </div>
              <div className="flex gap-3">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleSave}
                      disabled={loading}
                      className="bg-white text-sky-600 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin h-4 w-4 border-2 border-sky-600 border-t-transparent rounded-full"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <FaSave className="text-sm" />
                          Save
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleCancel}
                      disabled={loading}
                      className="border border-white text-white px-6 py-2 rounded-lg font-semibold hover:bg-white/10 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                      <FaTimes className="text-sm" />
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="bg-white text-sky-600 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                  >
                    Edit Profile
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Personal Information</h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={profileData.name}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                      placeholder="Enter your full name"
                      required
                    />
                  ) : (
                    <p className="p-3 bg-gray-50 rounded-lg">{profileData.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <p className="p-3 bg-gray-50 rounded-lg flex items-center gap-2">
                    <FaEnvelope className="text-gray-400" />
                    {profileData.email}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                      placeholder="+1 (555) 123-4567"
                    />
                  ) : (
                    <p className="p-3 bg-gray-50 rounded-lg flex items-center gap-2">
                      <FaPhoneAlt className="text-gray-400" />
                      {profileData.phone || 'Not provided'}
                    </p>
                  )}
                </div>
              </div>

              {/* Address Information */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Address Information</h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="address"
                      value={profileData.address}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                      placeholder="123 Main Street"
                    />
                  ) : (
                    <p className="p-3 bg-gray-50 rounded-lg flex items-center gap-2">
                      <FaMapMarkerAlt className="text-gray-400" />
                      {profileData.address || 'Not provided'}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="city"
                      value={profileData.city}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                      placeholder="New York"
                    />
                  ) : (
                    <p className="p-3 bg-gray-50 rounded-lg">{profileData.city || 'Not provided'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="country"
                      value={profileData.country}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                      placeholder="United States"
                    />
                  ) : (
                    <p className="p-3 bg-gray-50 rounded-lg">{profileData.country || 'Not provided'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Account Statistics - Updated with real data */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">Account Statistics</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-sky-50 p-4 rounded-lg text-center hover:bg-sky-100 transition-colors">
                  <div className="flex justify-center mb-2">
                    <div className="p-2 bg-sky-100 rounded-full">
                      <FaPlane className="text-sky-600 text-lg" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-sky-600 mb-1">
                    {statistics.totalBookings}
                  </div>
                  <div className="text-sm font-medium text-gray-700">Total Bookings</div>
                  <div className="text-xs text-gray-500 mt-1">All bookings made</div>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg text-center hover:bg-green-100 transition-colors">
                  <div className="flex justify-center mb-2">
                    <div className="p-2 bg-green-100 rounded-full">
                      <FaCheckCircle className="text-green-600 text-lg" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {statistics.completedTrips}
                  </div>
                  <div className="text-sm font-medium text-gray-700">Completed Trips</div>
                  <div className="text-xs text-gray-500 mt-1">Flights completed</div>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg text-center hover:bg-purple-100 transition-colors">
                  <div className="flex justify-center mb-2">
                    <div className="p-2 bg-purple-100 rounded-full">
                      <FaCalendarAlt className="text-purple-600 text-lg" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {statistics.upcomingFlights}
                  </div>
                  <div className="text-sm font-medium text-gray-700">Upcoming Flights</div>
                  <div className="text-xs text-gray-500 mt-1">Confirmed bookings</div>
                </div>
                
                <div className="bg-orange-50 p-4 rounded-lg text-center hover:bg-orange-100 transition-colors">
                  <div className="flex justify-center mb-2">
                    <div className="p-2 bg-orange-100 rounded-full">
                      <FaStar className="text-orange-600 text-lg" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-orange-600 mb-1">
                    {statistics.loyaltyPoints}
                  </div>
                  <div className="text-sm font-medium text-gray-700">Loyalty Points</div>
                  <div className="text-xs text-gray-500 mt-1">Earned from trips</div>
                </div>
              </div>
              
              {/* Additional statistics row */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Booking Status</span>
                    <span className="text-xs font-medium text-sky-600 bg-sky-100 px-2 py-1 rounded-full">
                      {statistics.upcomingFlights > 0 ? 'Active' : 'No upcoming'}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {statistics.upcomingFlights} upcoming flight(s) scheduled
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Trip Completion</span>
                    <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                      {completionPercentage}%
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {statistics.completedTrips} of {statistics.totalBookings} trips completed
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
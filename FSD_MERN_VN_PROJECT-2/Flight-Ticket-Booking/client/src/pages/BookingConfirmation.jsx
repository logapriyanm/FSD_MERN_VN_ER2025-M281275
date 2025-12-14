import React, { useState, useEffect } from 'react';
import { useTicket } from "../context/TicketContext";
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const BookingConfirmation = () => {
  const { selectedFlight, bookFlight, user, api } = useTicket();
  const navigate = useNavigate();

  const [passengerDetails, setPassengerDetails] = useState({
    email: user?.email || '',
    phone: user?.phone || '',
    seatClass: 'economy',
    passengers: [{
      name: user?.name || '',
      age: 25,
      gender: 'Other'
    }]
  });

  const [loading, setLoading] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);
  const [showPaymentStep, setShowPaymentStep] = useState(false);
  const [bookingError, setBookingError] = useState(null);

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setPassengerDetails(prev => ({
        ...prev,
        email: user.email || '',
        phone: user.phone || '',
        passengers: prev.passengers.map((p, i) => 
          i === 0 ? { ...p, name: user.name || p.name } : p
        )
      }));
    }
  }, [user]);

  // Handle passenger field changes
  const handlePassengerChange = (index, field, value) => {
    const updatedPassengers = [...passengerDetails.passengers];
    updatedPassengers[index][field] = value;
    setPassengerDetails({
      ...passengerDetails,
      passengers: updatedPassengers
    });
  };

  const addPassenger = () => {
    setPassengerDetails({
      ...passengerDetails,
      passengers: [
        ...passengerDetails.passengers,
        { name: '', age: 25, gender: 'Other' }
      ]
    });
  };

  const removePassenger = (index) => {
    if (passengerDetails.passengers.length > 1) {
      setPassengerDetails({
        ...passengerDetails,
        passengers: passengerDetails.passengers.filter((_, i) => i !== index)
      });
    }
  };

  // Validate form
  const validateForm = () => {
    setBookingError(null);
    
    // Validate email
    if (!passengerDetails.email || !/\S+@\S+\.\S+/.test(passengerDetails.email)) {
      setBookingError('Please enter a valid email address');
      toast.error('Please enter a valid email address');
      return false;
    }

    // Validate phone
    const phoneDigits = passengerDetails.phone.replace(/\D/g, '');
    if (!passengerDetails.phone || phoneDigits.length < 10) {
      setBookingError('Please enter a valid phone number (10 digits minimum)');
      toast.error('Please enter a valid phone number (10 digits minimum)');
      return false;
    }

    // Validate each passenger
    for (let i = 0; i < passengerDetails.passengers.length; i++) {
      const passenger = passengerDetails.passengers[i];
      if (!passenger.name || passenger.name.trim().length < 2) {
        setBookingError(`Please enter a valid name for passenger ${i + 1}`);
        toast.error(`Please enter a valid name for passenger ${i + 1}`);
        return false;
      }
      if (!passenger.age || passenger.age < 1 || passenger.age > 120) {
        setBookingError(`Please enter a valid age (1-120) for passenger ${i + 1}`);
        toast.error(`Please enter a valid age (1-120) for passenger ${i + 1}`);
        return false;
      }
      if (!passenger.gender) {
        setBookingError(`Please select gender for passenger ${i + 1}`);
        toast.error(`Please select gender for passenger ${i + 1}`);
        return false;
      }
    }

    return true;
  };
// In the handleBooking function - REPLACE with this:
const handleBooking = async (e) => {
  e.preventDefault();
  console.log('🔵 handleBooking called');

  if (!user) {
    toast.error('Please login to continue');
    navigate('/login');
    return;
  }

  if (!selectedFlight) {
    toast.error('No flight selected');
    navigate('/flights');
    return;
  }

  if (!validateForm()) {
    return;
  }

  setLoading(true);
  setBookingError(null);
  
  try {
    console.log('🟡 Starting booking process...');
    
    // Prepare journey date
    let journeyDate;
    if (selectedFlight.departureDate) {
      journeyDate = new Date(selectedFlight.departureDate).toISOString().split('T')[0];
    } else {
      journeyDate = new Date().toISOString().split('T')[0];
    }

    // Prepare booking data
    const bookingData = {
      ...passengerDetails,
      journeyDate: journeyDate,
      journeyTime: selectedFlight.departureTime || '10:00'
    };

    console.log('📦 Booking data:', bookingData);
    console.log('✈️ Selected flight:', selectedFlight);

    // Create booking - ADD TIMEOUT
    const bookingPromise = bookFlight(selectedFlight, bookingData);
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Booking timeout - server taking too long')), 15000)
    );

    console.log('⏳ Waiting for booking response...');
    const booking = await Promise.race([bookingPromise, timeoutPromise]);
    
    if (!booking) {
      throw new Error('No booking object returned from server');
    }

    console.log('✅ Booking created:', booking);

    // Store the booking IMMEDIATELY
    setCreatedBooking(booking);
    
    // Show success message
    toast.success('Booking created! Please complete payment.');
    
    // Show payment step
    setShowPaymentStep(true);
    setLoading(false);
    
    console.log('🟢 Redirecting to payment step');

  } catch (error) {
    console.error('❌ Booking error caught:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      response: error.response
    });
    
    setLoading(false);
    setBookingError(error.message || 'Booking failed. Please try again.');
    
    // More specific error messages
    if (error.message.includes('timeout')) {
      toast.error('Server is taking too long to respond. Please try again.');
    } else if (error.message.includes('Network Error')) {
      toast.error('Network error. Please check your connection and try again.');
    } else if (error.message.includes('401')) {
      toast.error('Session expired. Please login again.');
      navigate('/login');
    } else {
      toast.error(error.message || 'Booking failed. Please check your details and try again.');
    }
  }
};

  // Handle payment
  const handlePayment = async () => {
    if (!createdBooking) {
      toast.error('No booking found');
      return;
    }

    setLoading(true);
    try {
      console.log('💳 Starting payment process...');
      const bookingId = createdBooking._id || createdBooking.id;
      
      if (!bookingId) {
        toast.error('Invalid booking ID');
        return;
      }

      console.log('📤 Sending payment request for booking:', bookingId);
      const response = await api.post('/api/payments/create-session', {
        bookingId: bookingId
      });

      console.log('💳 Payment response:', response.data);

      if (response.data.success && response.data.session_url) {
        // Redirect to Stripe
        console.log('🔗 Redirecting to Stripe:', response.data.session_url);
        window.location.href = response.data.session_url;
      } else {
        throw new Error('Failed to create payment session');
      }
    } catch (error) {
      console.error('❌ Payment error:', error);
      setLoading(false);
      toast.error(error.response?.data?.message || 'Payment initiation failed. Please try again.');
    }
  };

  // Calculate prices
  const basePrice = selectedFlight?.basePrice || selectedFlight?.price || 0;
  const totalPassengers = passengerDetails.passengers.length;
  const totalPrice = basePrice * totalPassengers;
  const taxes = 45 * totalPassengers;
  const service = 10 * totalPassengers;
  const grandTotal = totalPrice + taxes + service;

  // No flight selected
  if (!selectedFlight) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md w-full">
          <h2 className="text-2xl font-bold mb-4">No Flight Selected</h2>
          <p className="text-gray-600 mb-6">Please select a flight to continue with booking.</p>
          <button
            onClick={() => navigate('/flights')}
            className="bg-sky-600 text-white py-3 px-6 rounded-lg hover:bg-sky-700 transition-colors w-full"
          >
            Search Flights
          </button>
        </div>
      </div>
    );
  }

  // Payment step
  if (showPaymentStep && createdBooking) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h1 className="text-2xl font-bold mb-6 text-center">Complete Payment</h1>
            
            {/* Success message */}
            <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-green-800">Booking Created Successfully!</h3>
                  <p className="text-green-700 text-sm">
                    Booking ID: {createdBooking._id ? createdBooking._id.slice(-8).toUpperCase() : 'Pending'}
                  </p>
                </div>
              </div>
            </div>

            {/* Booking summary */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h2 className="text-lg font-semibold mb-3">Booking Summary</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Flight:</span>
                  <span>{createdBooking.flightName} ({createdBooking.flightId})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Route:</span>
                  <span>{createdBooking.origin} → {createdBooking.destination}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date & Time:</span>
                  <span>
                    {createdBooking.journeyDate ? new Date(createdBooking.journeyDate).toLocaleDateString() : 'N/A'} 
                    at {createdBooking.journeyTime || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Passengers:</span>
                  <span>{createdBooking.passengers?.length || totalPassengers}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Seat Class:</span>
                  <span className="capitalize">{createdBooking.seatClass || 'economy'}</span>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total Amount:</span>
                    <span className="text-sky-600">₹{createdBooking.totalPrice || grandTotal}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment button */}
            <button
              onClick={handlePayment}
              disabled={loading}
              className={`w-full bg-sky-600 text-white py-3 px-6 rounded-lg hover:bg-sky-700 transition duration-200 font-semibold text-lg flex items-center justify-center gap-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Pay ₹{createdBooking.totalPrice || grandTotal} with Stripe
                </>
              )}
            </button>

            {/* Back button */}
            <button
              onClick={() => {
                setShowPaymentStep(false);
                setLoading(false);
              }}
              className="w-full mt-3 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-300 transition duration-200"
            >
              Back to Edit Details
            </button>

            {/* Security info */}
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200 text-sm">
              <h4 className="font-semibold text-blue-800 mb-2">Secure Payment via Stripe</h4>
              <p className="text-blue-700">
                • Your payment is encrypted and secure<br/>
                • No credit card details stored on our servers<br/>
                • Redirected to Stripe's secure checkout
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main booking form
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">Complete Your Booking</h1>

        {/* Error display */}
        {bookingError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{bookingError}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column - Form */}
          <div className="lg:col-span-2">
            {/* Flight details card */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Flight Details</h2>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <div className="text-2xl font-bold">{selectedFlight.departureTime || '10:00'}</div>
                  <div className="text-gray-600">{selectedFlight.origin}</div>
                </div>
                <div className="flex-1 text-center px-4">
                  <div className="text-gray-600">{selectedFlight.duration || '2h 00m'}</div>
                  <div className="w-full h-1 bg-gray-300 my-2"></div>
                  <div className="text-gray-600">Direct</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{selectedFlight.arrivalTime || '12:00'}</div>
                  <div className="text-gray-600">{selectedFlight.destination}</div>
                </div>
              </div>
              <div className="border-t pt-4 text-sm">
                <p><strong>Airline:</strong> {selectedFlight.airline || selectedFlight.flightName}</p>
                <p><strong>Flight:</strong> {selectedFlight.flightNumber || selectedFlight.flightId}</p>
                <p><strong>Date:</strong> {selectedFlight.departureDate ? new Date(selectedFlight.departureDate).toLocaleDateString() : 'Not specified'}</p>
              </div>
            </div>

            {/* Passenger form */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Passenger Information</h2>
              <form onSubmit={handleBooking}>
                {/* Contact info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Email *</label>
                    <input
                      type="email"
                      required
                      value={passengerDetails.email}
                      onChange={(e) => setPassengerDetails({...passengerDetails, email: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">Phone *</label>
                    <input
                      type="tel"
                      required
                      value={passengerDetails.phone}
                      onChange={(e) => setPassengerDetails({...passengerDetails, phone: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                      placeholder="9876543210"
                    />
                  </div>
                </div>

                {/* Seat class */}
                <div className="mb-6">
                  <label className="block text-gray-700 text-sm font-bold mb-2">Seat Class</label>
                  <select
                    value={passengerDetails.seatClass}
                    onChange={(e) => setPassengerDetails({...passengerDetails, seatClass: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="economy">Economy</option>
                    <option value="premium-economy">Premium Economy</option>
                    <option value="business">Business</option>
                    <option value="first-class">First Class</option>
                  </select>
                </div>

                {/* Passengers */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Passengers ({passengerDetails.passengers.length})</h3>
                    <button
                      type="button"
                      onClick={addPassenger}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
                    >
                      + Add Passenger
                    </button>
                  </div>

                  {passengerDetails.passengers.map((passenger, index) => (
                    <div key={index} className="border rounded-lg p-4 mb-4">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="font-semibold">Passenger {index + 1}</h4>
                        {passengerDetails.passengers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePassenger(index)}
                            className="text-red-600 hover:text-red-800 text-sm transition-colors"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-gray-700 text-sm font-bold mb-2">Full Name *</label>
                          <input
                            type="text"
                            required
                            value={passenger.name}
                            onChange={(e) => handlePassengerChange(index, 'name', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                            placeholder="Full Name"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 text-sm font-bold mb-2">Age *</label>
                          <input
                            type="number"
                            required
                            min="1"
                            max="120"
                            value={passenger.age}
                            onChange={(e) => handlePassengerChange(index, 'age', parseInt(e.target.value) || 25)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 text-sm font-bold mb-2">Gender *</label>
                          <select
                            value={passenger.gender}
                            onChange={(e) => handlePassengerChange(index, 'gender', e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full bg-sky-600 text-white py-4 px-6 rounded-lg hover:bg-sky-700 transition duration-200 font-semibold text-lg ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2 inline-block"></div>
                      Creating Booking...
                    </>
                  ) : (
                    `Create Booking - ₹${grandTotal}`
                  )}
                </button>
                
                {/* Debug info */}
                <div className="mt-4 text-sm text-gray-500">
                  <p>Debug: Flight ID: {selectedFlight._id || selectedFlight.id}</p>
                  <p>Debug: User ID: {user?._id || user?.id}</p>
                </div>
              </form>
            </div>
          </div>

          {/* Right column - Price summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
              <h2 className="text-xl font-semibold mb-4">Price Summary</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span>Base Fare ({totalPassengers} {totalPassengers === 1 ? 'person' : 'people'})</span>
                  <span>₹{totalPrice}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes & Fees</span>
                  <span>₹{taxes}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Charge</span>
                  <span>₹{service}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total Amount</span>
                    <span className="text-sky-600">₹{grandTotal}</span>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <h3 className="font-semibold text-green-800 mb-2">Booking Process</h3>
                <ol className="text-green-700 text-sm list-decimal list-inside space-y-1">
                  <li>Fill passenger details</li>
                  <li>Create booking</li>
                  <li>Complete payment</li>
                  <li>Receive confirmation</li>
                </ol>
              </div>

              <div className="bg-sky-50 border border-sky-200 rounded-lg p-4">
                <h3 className="font-semibold text-sky-800 mb-2">Need Help?</h3>
                <p className="text-sky-700 text-sm">
                  Contact support at support@flightbook.com<br/>
                  or call +91-9876543210
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
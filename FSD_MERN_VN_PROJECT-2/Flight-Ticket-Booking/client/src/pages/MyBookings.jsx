// components/MyBookings.jsx - Simplified
import React, { useState, useEffect } from 'react';
import { useTicket } from '../context/TicketContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

// Booking card component
const BookingCard = ({ booking, onCancel, onRetryPayment, onDownloadTicket }) => {
  const [open, setOpen] = useState(false);
  
  // Get status badge style
  const getStatusBadge = (status, paymentStatus) => {
    if (paymentStatus === 'failed') {
      return { text: 'Payment Failed', className: 'bg-red-100 text-red-800' };
    }
    
    if (paymentStatus === 'pending' && status === 'pending') {
      return { text: 'Payment Required', className: 'bg-yellow-100 text-yellow-800' };
    }
    
    if (paymentStatus === 'paid' && status === 'confirmed') {
      return { text: 'Confirmed', className: 'bg-green-100 text-green-800' };
    }
    
    if (status === 'cancelled') {
      return { text: 'Cancelled', className: 'bg-red-100 text-red-800' };
    }
    
    return { text: status, className: 'bg-gray-100 text-gray-800' };
  };

  const statusInfo = getStatusBadge(booking.bookingStatus, booking.paymentStatus);
  const canCancel = booking.bookingStatus === 'confirmed' && booking.paymentStatus === 'paid';
  const canRetry = booking.bookingStatus === 'pending' && 
    (booking.paymentStatus === 'pending' || booking.paymentStatus === 'failed');
  const canDownload = booking.bookingStatus === 'confirmed' && booking.paymentStatus === 'paid';

  return (
    <div className='bg-white rounded-lg shadow p-6 mb-4 border'>
      {/* Header */}
      <div className='flex justify-between items-start mb-4'>
        <div>
          <h3 className='text-xl font-semibold'>{booking.origin} → {booking.destination}</h3>
          <p className='text-gray-600'>{booking.flightName} • {booking.flightId}</p>
          <p className='text-sm text-gray-500'>Booking ID: {booking._id?.slice(-8)}</p>
        </div>
        <div className='text-right'>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusInfo.className}`}>
            {statusInfo.text}
          </span>
        </div>
      </div>

      {/* Details */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-4'>
        <div>
          <label className='text-sm text-gray-600'>Departure</label>
          <p className='font-semibold'>{booking.journeyTime}, {new Date(booking.journeyDate).toLocaleDateString()}</p>
        </div>
        <div>
          <label className='text-sm text-gray-600'>Passengers</label>
          <p className='font-semibold'>{booking.passengers?.length || 0}</p>
        </div>
        <div>
          <label className='text-sm text-gray-600'>Total</label>
          <p className='font-semibold text-lg text-sky-600'>₹{booking.totalPrice}</p>
        </div>
      </div>

      {/* Actions */}
      <div className='border-t pt-4'>
        <div className='flex items-center justify-between'>
          <div>
            <p className='capitalize'>{booking.seatClass}</p>
          </div>
          <div className='flex gap-2'>
            <button 
              onClick={() => setOpen(!open)} 
              className='text-sky-600 hover:text-sky-700 px-3 py-1 rounded border border-sky-600 hover:bg-sky-50'
            >
              {open ? 'Hide' : 'View'} Details
            </button>
            {canDownload && (
              <button 
                onClick={() => onDownloadTicket(booking._id)}
                className='text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded flex items-center gap-2'
              >
                <svg className='w-4 h-4' fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download
              </button>
            )}
            {canRetry && (
              <button 
                onClick={() => onRetryPayment(booking._id)}
                className='text-white bg-green-600 hover:bg-green-700 px-4 py-2 rounded'
              >
                Pay Now
              </button>
            )}
            {canCancel && (
              <button 
                onClick={() => onCancel(booking._id)}
                className='text-red-600 hover:text-red-700 px-3 py-1 rounded border border-red-600 hover:bg-red-50'
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Expanded details */}
        {open && (
          <div className='mt-4 space-y-3'>
            <h4 className='font-semibold'>Passenger Details</h4>
            {booking.passengers?.map((passenger, index) => (
              <div key={index} className='bg-gray-50 p-3 rounded'>
                <p><strong>Name:</strong> {passenger.name}</p>
                <p><strong>Age:</strong> {passenger.age}</p>
                <p><strong>Gender:</strong> {passenger.gender}</p>
              </div>
            ))}
            <div className='text-sm text-gray-700'>
              <p><strong>Email:</strong> {booking.email}</p>
              <p><strong>Phone:</strong> {booking.mobile}</p>
              <p><strong>Seats:</strong> {booking.seats || 'N/A'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Main MyBookings component
const MyBookings = () => {
  const { bookings = [], user, fetchUserBookings, cancelTicket, api } = useTicket();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookings();
  }, [user]);

  // Load bookings
  const loadBookings = async () => {
    if (user) {
      await fetchUserBookings();
    }
    setLoading(false);
  };

  // Download ticket
  const handleDownloadTicket = async (bookingId) => {
    try {
      const loadingToast = toast.loading('Generating ticket...');
      
      const response = await api.get(`/api/user/download-ticket/${bookingId}`, {
        responseType: 'blob'
      });

      // Create download link
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Set filename
      const filename = `ticket-${bookingId.slice(-8)}.pdf`;
      link.setAttribute('download', filename);
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.dismiss(loadingToast);
      toast.success('Ticket downloaded!');
      
    } catch (error) {
      console.error('Download error:', error);
      toast.dismiss();
      
      if (error.response?.status === 403) {
        toast.error('Not authorized');
      } else if (error.response?.status === 404) {
        toast.error('Booking not found');
      } else if (error.response?.status === 400) {
        toast.error(error.response.data?.message || 'Cannot download this ticket');
      } else {
        toast.error('Failed to download');
      }
    }
  };

  // Cancel booking
  const handleCancel = async (bookingId) => {
    if (window.confirm('Cancel this booking?')) {
      try {
        const success = await cancelTicket(bookingId);
        if (success) {
          await loadBookings();
          toast.success('Booking cancelled');
        }
      } catch (error) {
        toast.error('Failed to cancel');
      }
    }
  };

  // Retry payment
  const handleRetryPayment = async (bookingId) => {
    try {
      toast.loading('Processing...');
      const response = await api.post('/api/payments/create-session', {
        bookingId
      });

      if (response.data.success && response.data.session_url) {
        toast.dismiss();
        window.location.href = response.data.session_url;
      } else {
        toast.error('Payment failed');
      }
    } catch (error) {
      toast.error('Payment error');
    }
  };

  // Filter bookings
  const pendingBookings = bookings.filter(b => 
    b.bookingStatus === 'pending' || b.paymentStatus === 'pending'
  );
  const confirmedBookings = bookings.filter(b => 
    b.bookingStatus === 'confirmed' && b.paymentStatus === 'paid'
  );
  const cancelledBookings = bookings.filter(b => 
    b.bookingStatus === 'cancelled'
  );

  // Not logged in
  if (!user) {
    return (
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='bg-white p-8 rounded-lg shadow text-center max-w-md'>
          <h2 className='text-2xl font-bold mb-4'>Please Login</h2>
          <p className='text-gray-600 mb-6'>Login to view bookings</p>
          <div className='flex gap-4 justify-center'>
            <button 
              onClick={() => navigate('/login')} 
              className='bg-sky-600 text-white py-2 px-6 rounded hover:bg-sky-700'
            >
              Login
            </button>
            <button 
              onClick={() => navigate('/signup')} 
              className='border border-sky-600 text-sky-600 py-2 px-6 rounded hover:bg-sky-50'
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='text-center'>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50 py-8'>
      <div className='container mx-auto px-4 max-w-6xl'>
        <div className='flex justify-between items-center mb-8'>
          <h1 className='text-3xl font-bold'>My Bookings</h1>
          <button 
            onClick={() => navigate('/flights')}
            className='bg-sky-600 text-white px-6 py-2 rounded hover:bg-sky-700'
          >
            Book Flight
          </button>
        </div>
        
        {/* No bookings */}
        {bookings.length === 0 ? (
          <div className='bg-white rounded-lg shadow p-8 text-center'>
            <div className='w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4'>
              <svg className='w-8 h-8 text-gray-400' fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className='text-xl font-semibold mb-4'>No bookings</h3>
            <p className='text-gray-600 mb-6'>Book your first flight!</p>
            <button 
              onClick={() => navigate('/flights')}
              className='bg-sky-600 text-white py-3 px-8 rounded hover:bg-sky-700'
            >
              Search Flights
            </button>
          </div>
        ) : (
          <div className='space-y-8'>
            {/* Pending bookings */}
            {pendingBookings.length > 0 && (
              <div>
                <h2 className='text-xl font-semibold text-yellow-600 mb-4'>
                  Pending ({pendingBookings.length})
                </h2>
                <div className='space-y-4'>
                  {pendingBookings.map(booking => (
                    <BookingCard 
                      key={booking._id} 
                      booking={booking} 
                      onCancel={handleCancel}
                      onRetryPayment={handleRetryPayment}
                      onDownloadTicket={handleDownloadTicket}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Confirmed bookings */}
            {confirmedBookings.length > 0 && (
              <div>
                <h2 className='text-xl font-semibold text-green-600 mb-4'>
                  Confirmed ({confirmedBookings.length})
                </h2>
                <div className='space-y-4'>
                  {confirmedBookings.map(booking => (
                    <BookingCard 
                      key={booking._id} 
                      booking={booking} 
                      onCancel={handleCancel}
                      onRetryPayment={handleRetryPayment}
                      onDownloadTicket={handleDownloadTicket}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Cancelled bookings */}
            {cancelledBookings.length > 0 && (
              <div>
                <h2 className='text-xl font-semibold text-red-600 mb-4'>
                  Cancelled ({cancelledBookings.length})
                </h2>
                <div className='space-y-4'>
                  {cancelledBookings.map(booking => (
                    <BookingCard 
                      key={booking._id} 
                      booking={booking} 
                      onCancel={handleCancel}
                      onRetryPayment={handleRetryPayment}
                      onDownloadTicket={handleDownloadTicket}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
// components/PaymentVerification.jsx
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTicket } from '../context/TicketContext';
import toast from 'react-hot-toast';

const PaymentVerification = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { api, fetchUserBookings } = useTicket();
  const [verifying, setVerifying] = useState(true);
  const [result, setResult] = useState(null);
  const [countdown, setCountdown] = useState(5);
  
  // Use refs to prevent multiple executions and manage intervals
  const hasExecuted = useRef(false);
  const intervalRef = useRef(null);

  const success = searchParams.get('success');
  const sessionId = searchParams.get('session_id');
  const bookingId = searchParams.get('bookingId');

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Handle countdown
  const startCountdown = useCallback(() => {
    intervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          navigate('/my-bookings');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [navigate]);

  // Payment verification effect
  useEffect(() => {
    const verifyPayment = async () => {
      // Prevent multiple executions
      if (hasExecuted.current) {
        return;
      }
      
      if (!bookingId) {
        hasExecuted.current = true;
        setVerifying(false);
        toast.error('Invalid payment verification');
        navigate('/my-bookings');
        return;
      }
      
      hasExecuted.current = true;
      
      try {
        const response = await api.post('/api/payments/verify', {
          bookingId,
          success,
          session_id: sessionId
        });

        // Update result state first
        setResult(response.data);
        
        if (response.data.success) {
          // Fetch user bookings asynchronously
          await fetchUserBookings();
          
          // Show success toast
          toast.success('Payment successful! Booking confirmed.');
          
          // Start countdown for auto-redirect
          startCountdown();
        } else {
          // Payment failed
          toast.error(response.data.message || 'Payment failed');
          setTimeout(() => {
            navigate('/my-bookings');
          }, 3000);
        }
      } catch (error) {
        console.error('Payment verification error:', error);
        const errorMsg = error.response?.data?.message || 'Payment verification failed';
        setResult({
          success: false,
          message: errorMsg
        });
        toast.error(errorMsg);
        
        setTimeout(() => {
          navigate('/my-bookings');
        }, 3000);
      } finally {
        setVerifying(false);
      }
    };

    // Execute verification
    verifyPayment();

    // Cleanup function
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [bookingId, success, sessionId, api, fetchUserBookings, navigate, startCountdown]);

  if (verifying) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md w-full">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-sky-600 mx-auto mb-6"></div>
          <h2 className="text-xl font-semibold mb-3">Verifying Payment</h2>
          <p className="text-gray-600 mb-4">Please wait while we confirm your payment...</p>
          <div className="flex justify-center space-x-2">
            <div className="w-2 h-2 bg-sky-600 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-sky-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            <div className="w-2 h-2 bg-sky-600 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md w-full mx-4">
        {result?.success ? (
          <>
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-green-600 mb-3">Booking Confirmed!</h2>
            <p className="text-gray-600 mb-2">Your flight booking has been confirmed.</p>
            <p className="text-gray-600 mb-4">A confirmation email has been sent to you.</p>
            <p className="text-sm text-gray-500 mb-6">
              Redirecting to your bookings in {countdown} second{countdown !== 1 ? 's' : ''}...
            </p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  if (intervalRef.current) {
                    clearInterval(intervalRef.current);
                  }
                  navigate('/my-bookings');
                }}
                className="w-full bg-sky-600 text-white py-3 px-6 rounded-lg hover:bg-sky-700 transition duration-200 font-semibold"
              >
                Go to My Bookings Now
              </button>
              <button
                onClick={() => {
                  if (intervalRef.current) {
                    clearInterval(intervalRef.current);
                  }
                  navigate('/flights');
                }}
                className="w-full border border-sky-600 text-sky-600 py-3 px-6 rounded-lg hover:bg-sky-50 transition duration-200"
              >
                Book Another Flight
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-red-600 mb-3">Payment Not Completed</h2>
            <p className="text-gray-600 mb-2">{result?.message || 'Your booking is still pending payment.'}</p>
            <p className="text-gray-600 mb-4">You can complete the payment from your bookings page.</p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/my-bookings')}
                className="w-full bg-sky-600 text-white py-3 px-6 rounded-lg hover:bg-sky-700 transition duration-200 font-semibold"
              >
                Go to My Bookings
              </button>
              <button
                onClick={() => navigate('/flights')}
                className="w-full border border-gray-300 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-50 transition duration-200"
              >
                Search Flights Again
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentVerification;
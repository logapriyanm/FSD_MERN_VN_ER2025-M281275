import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

const TicketContext = createContext()

export const useTicket = () => {
  const context = useContext(TicketContext)
  if (!context) {
    throw new Error('useTicket must be used within a TicketProvider')
  }
  return context
}

export const TicketProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [selectedFlight, setSelectedFlight] = useState(null)
  const [bookings, setBookings] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [flights, setFlights] = useState([])
  const authCheckRef = useRef(null)
  const logoutInProgress = useRef(false)
  const loginToastShown = useRef(false)

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"

  // Create axios instance once
  const api = useMemo(() => {
    const instance = axios.create({ baseURL: API_URL })

    // request interceptor
    instance.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // response interceptor — handle 401 globally
    instance.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          try {
            window.dispatchEvent(new Event('app:logout'))
          } catch (e) {
            /* ignore */
          }
          if (!window.__logoutToastShown) {
            toast.error('Session expired. Please login again.')
          }
        }
        return Promise.reject(error)
      }
    )

    return instance
  }, [API_URL])

  // Hook to listen for app:logout and clear user state
  useEffect(() => {
    const onLogout = () => {
      if (logoutInProgress.current) return
      logoutInProgress.current = true
      
      try {
        setUser(null)
        setSelectedFlight(null)
        setBookings([])
        setSearchResults([])
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        
        // Only show toast if not already showing from logout() function
        if (!window.__logoutToastShown) {
          toast.success('Logged out successfully')
          window.__logoutToastShown = true
          setTimeout(() => {
            window.__logoutToastShown = false
          }, 100)
        }
      } finally {
        logoutInProgress.current = false
      }
    }
    
    window.addEventListener('app:logout', onLogout)
    return () => window.removeEventListener('app:logout', onLogout)
  }, [])

  const login = (userData, token = null) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
    if (token) {
      localStorage.setItem('token', token)
    }
    
    // Only show toast if it hasn't been shown recently
    if (!loginToastShown.current) {
      toast.success(`Welcome back, ${userData.name}!`)
      loginToastShown.current = true
      
      // Reset after a short delay
      setTimeout(() => {
        loginToastShown.current = false
      }, 1000)
    }
  }

  const logout = () => {
    if (logoutInProgress.current) return
    logoutInProgress.current = true
    
    try {
      setUser(null)
      setSelectedFlight(null)
      setBookings([])
      setSearchResults([])
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      
      toast.success('Logged out successfully')
      window.__logoutToastShown = true
      setTimeout(() => {
        window.__logoutToastShown = false
      }, 100)
      
      // Also trigger the event for interceptor cleanup
     
    } finally {
      logoutInProgress.current = false
    }
  }

  // Check authentication status
 const checkAuth = async () => {
  const token = localStorage.getItem('token')
  const cachedUser = localStorage.getItem('user')

  if (!token || !cachedUser) {
    setLoading(false)
    return
  }

  try {
    const parsed = JSON.parse(cachedUser)
    setUser(parsed)
    await fetchUserBookings(parsed)
  } catch {
    logout()
  } finally {
    setLoading(false)
  }
}


  // Fetch user bookings
  const fetchUserBookings = async (maybeUser = null) => {
    const activeUser = maybeUser ?? user
    if (!activeUser) {
      setBookings([])
      return
    }

    try {
      const response = await api.get('/api/user/bookings')
      const data = response.data?.bookings ?? response.data
      setBookings(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching bookings:', error)
      if (error.response?.status !== 401) {
        toast.error('Failed to load bookings')
      }
    }
  }

  // Fetch flights from backend
  const fetchFlights = async () => {
    try {
      const response = await api.get('/api/flights/fetch-flights')
      const data = response.data?.flights ?? response.data
      setFlights(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching flights:', error)
      toast.error('Failed to load flights')
    }
  }

  const searchFlights = async (searchParams) => {
    setLoading(true)
    try {
      const response = await api.post('/api/flights/search', searchParams)
      const data = response.data?.flights ?? response.data
      setSearchResults(Array.isArray(data) ? data : [])

      if ((data?.length ?? 0) === 0) {
        toast.error('No flights found for your search criteria')
      } else {
        toast.success(`Found ${data.length} flights`)
      }
    } catch (error) {
      console.error('Search error:', error)
      toast.error('Failed to search flights')
    } finally {
      setLoading(false)
    }
  }

const bookFlight = async (flight, passengerDetails) => {
  console.log('🚀 bookFlight called');
  
  if (!user) {
    toast.error('Please login to book a flight');
    throw new Error('User not logged in');
  }

  // Validate passengers
  const passengers = passengerDetails.passengers || [];
  if (!passengers.length) {
    toast.error('Add at least one passenger');
    throw new Error('No passengers');
  }

 // ✅ Get correct MongoDB flight ID
const flightRef = flight.flight;

console.log('🧪 FLIGHT ID CHECK:', {
  fromSelectedFlight: flight.flight,
  usedInPayload: flightRef
});

if (!flightRef) {
  toast.error('Invalid flight selected');
  throw new Error('Invalid flight');
}


  // Calculate price
  const basePrice = flight.basePrice || flight.price || 0;
  const totalPrice = basePrice * passengers.length;
  console.log('💰 Total price:', totalPrice);

  // Prepare payload - FIX THE FIELD NAMES
  const payload = {
    user: user._id || user.id,
    flight: flightRef,
    flightName: flight.airline || flight.flightName || 'Flight',
    flightId: flight.flightNumber || flight.flightId || 'FL001',
    departure: flight.origin || 'Unknown',  // NOTE: Changed from 'origin' to 'departure' to match backend
    destination: flight.destination || 'Unknown',
    email: passengerDetails.email,
    mobile: passengerDetails.phone,
    passengers: passengers,
    totalPrice: totalPrice,
    journeyDate: passengerDetails.journeyDate,
    journeyTime: passengerDetails.journeyTime || flight.departureTime || '10:00',
    seatClass: passengerDetails.seatClass || 'economy'
  };

  console.log('📤 Payload to server:', payload);
  console.log('🌐 Making API call to:', '/api/user/book-ticket');

  try {
    // Add retry logic
    let retries = 2;
    let lastError;
    
    while (retries >= 0) {
      try {
        console.log(`🔄 Attempt ${3 - retries}/3...`);
        
        const response = await api.post('/api/user/book-ticket', payload, {
          timeout: 10000, // 10 second timeout
          headers: {
            'Content-Type': 'application/json',
            'X-Request-ID': Date.now().toString() // Add request ID for tracking
          }
        });
        
        console.log('✅ Server response status:', response.status);
        console.log('✅ Server response data:', response.data);
        
        if (!response.data) {
          throw new Error('No response data from server');
        }

        if (response.data.success === false) {
          throw new Error(response.data.message || 'Booking failed on server');
        }

        // Extract booking from response
        let booking;
        if (response.data.booking) {
          booking = response.data.booking;
        } else if (response.data.data) {
          booking = response.data.data;
        } else if (response.data._id) {
          booking = response.data;
        } else {
          // Fallback - create a minimal booking object
          booking = {
            _id: response.data.bookingId || `temp-${Date.now()}`,
            ...payload,
            bookingStatus: 'pending',
            paymentStatus: 'pending',
            origin: flight.origin || 'Unknown',
            destination: flight.destination || 'Unknown'
          };
        }

        console.log('🎫 Final booking object:', booking);
        console.log('✅ Booking created successfully!');
        return booking;

      } catch (attemptError) {
        lastError = attemptError;
        console.error(`❌ Attempt failed:`, attemptError.message);
        
        if (retries > 0) {
          console.log(`⏳ Retrying in 2 seconds... (${retries} retries left)`);
          await new Promise(resolve => setTimeout(resolve, 2000));
          retries--;
        } else {
          break;
        }
      }
    }
    
    // If we get here, all retries failed
    console.error('❌ All retries failed:', lastError);
    
    // Better error messages
    if (lastError.response) {
      // Server responded with error status
      const status = lastError.response.status;
      const data = lastError.response.data;
      
      console.error('Server error details:', {
        status,
        data,
        headers: lastError.response.headers
      });
      
      if (status === 400) {
        throw new Error(data.message || 'Invalid booking data. Please check your details.');
      } else if (status === 401) {
        throw new Error('Session expired. Please login again.');
      } else if (status === 404) {
        throw new Error('Flight not found. Please select a different flight.');
      } else if (status === 500) {
        throw new Error('Server error. Please try again later.');
      } else {
        throw new Error(data.message || `Server error (${status}). Please try again.`);
      }
    } else if (lastError.request) {
      // Request was made but no response
      throw new Error('No response from server. Please check your internet connection.');
    } else {
      // Something else went wrong
      throw new Error(lastError.message || 'Failed to create booking');
    }

  } catch (error) {
    console.error('❌ Final booking error:', error);
    console.error('Error stack:', error.stack);
    throw error; // Re-throw to be caught by component
  }
};
  const cancelTicket = async (bookingId) => {
    try {
      const response = await api.put(`/api/user/cancel-ticket/${bookingId}`)

      const data = response?.data
      if (data?.success) {
        await fetchUserBookings()
        toast.success('Booking cancelled successfully')
        return true
      } else {
        toast.error(data?.message || 'Cancellation failed')
        return false
      }
    } catch (error) {
      console.error('Cancel booking error:', error)
      const errorMessage = error.response?.data?.message || 'Failed to cancel booking'
      toast.error(errorMessage)
      throw error
    }
  }

  const getUserBookings = () => {
    if (!user) return []
    return bookings
  }

  const getToken = () => {
    return localStorage.getItem('token')
  }

  const isAdmin = () => {
    return user?.role === 'admin'
  }

  // NEW FUNCTION: Check booking status
  const checkBookingStatus = async (bookingId) => {
    try {
      const {data} = await api.get(`/api/user/bookings/${bookingId}`)
      return data.booking
    } catch (error) {
      console.error('Error checking booking status:', error)
      throw error
    }
  }

  // NEW FUNCTION: Update booking
  const updateBooking = async (bookingId, updateData) => {
    try {
      const response = await api.put(`/api/user/update-booking/${bookingId}`, updateData)
      return response.data
    } catch (error) {
      console.error('Error updating booking:', error)
      throw error
    }
  }

  // NEW FUNCTION: Get booking by ID
  const getBookingById = async (bookingId) => {
    try {
      const response = await api.get(`/api/user/booking/${bookingId}`)
      return response.data
    } catch (error) {
      console.error('Error getting booking:', error)
      throw error
    }
  }

  useEffect(() => {
    checkAuth()
    fetchFlights()
  }, [])

  const value = {
    user,
    selectedFlight,
    bookings: getUserBookings(),
    allBookings: bookings,
    searchResults,
    loading,
    flights,
    login,
    logout,
    searchFlights,
    setSelectedFlight,
    bookFlight,
    cancelTicket,
    getToken,
    isAdmin,
    checkAuth,
    fetchFlights,
    fetchUserBookings,
    checkBookingStatus, // Added
    updateBooking, // Added
    getBookingById, // Added
    api
  }

  return (
    <TicketContext.Provider value={value}>
      {children}
    </TicketContext.Provider>
  )
}

export default TicketContext
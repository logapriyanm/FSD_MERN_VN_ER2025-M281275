import React, { useState, useEffect } from 'react'
import { useTicket } from '../context/TicketContext'
import { useNavigate } from 'react-router-dom'
import { FaPlane, FaClock, FaArrowRight, FaStar } from 'react-icons/fa'
import toast from 'react-hot-toast' // ADD THIS IMPORT

const FlightSearch = () => {
  const { searchFlights, searchResults = [], setSelectedFlight, fetchFlights } = useTicket()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useState({
    from: '',
    to: '',
    departureDate: '',
    passengers: 1
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchFlights()
  }, [fetchFlights])

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchParams.from || !searchParams.to || !searchParams.departureDate) {
      toast.error('Please fill all search fields')
      return
    }

    setLoading(true)
    await searchFlights(searchParams)
    setLoading(false)
  }

  const handleBook = (flight) => {
    setSelectedFlight(flight)
    navigate('/booking-confirmation')
  }

  const popularDestinations = [
    { from: 'Delhi', to: 'Mumbai' },
    { from: 'Mumbai', to: 'Bangalore' },
    { from: 'Delhi', to: 'Bangalore' },
    { from: 'Chennai', to: 'Delhi' }
  ]

  return (
    <div className='min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8'>
      <div className='container mx-auto px-4 max-w-7xl'>
        {/* Search Form */}
        <div className='bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-8 border border-gray-100'>
          <h2 className='text-3xl font-bold mb-2 text-gray-800'>Find Your Perfect Flight</h2>
          <p className='text-gray-600 mb-6'>Search across 500+ airlines worldwide</p>
          
          <form onSubmit={handleSearch} className='grid grid-cols-1 md:grid-cols-5 gap-4'>
            <div className='relative'>
              <label className='block text-gray-700 text-sm font-bold mb-2'>From</label>
              <input 
                type='text' 
                placeholder='City or airport'
                value={searchParams.from}
                onChange={(e) => setSearchParams({...searchParams, from: e.target.value})}
                className='w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent'
                required
              />
            </div>
            <div className='relative'>
              <label className='block text-gray-700 text-sm font-bold mb-2'>To</label>
              <input 
                type='text' 
                placeholder='City or airport'
                value={searchParams.to}
                onChange={(e) => setSearchParams({...searchParams, to: e.target.value})}
                className='w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent'
                required
              />
            </div>
            <div className='relative'>
              <label className='block text-gray-700 text-sm font-bold mb-2'>Departure</label>
              <input 
                type='date' 
                value={searchParams.departureDate}
                onChange={(e) => setSearchParams({...searchParams, departureDate: e.target.value})}
                min={new Date().toISOString().split('T')[0]}
                className='w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent'
                required
              />
            </div>
            <div className='relative'>
              <label className='block text-gray-700 text-sm font-bold mb-2'>Passengers</label>
              <select 
                value={searchParams.passengers}
                onChange={(e) => setSearchParams({...searchParams, passengers: parseInt(e.target.value)})}
                className='w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent appearance-none'
              >
                {[1,2,3,4,5,6].map(num => (
                  <option key={num} value={num}>{num} {num === 1 ? 'Passenger' : 'Passengers'}</option>
                ))}
              </select>
            </div>
            <div className='flex items-end'>
              <button 
                type='submit'
                disabled={loading}
                className={`w-full bg-gradient-to-r from-sky-500 to-blue-600 text-white py-4 px-6 rounded-xl hover:from-sky-600 hover:to-blue-700 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center gap-2 ${
                  loading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <FaPlane className="transform rotate-45" />
                    Search Flights
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Popular Destinations */}
          <div className='mt-6'>
            <h3 className='text-sm font-semibold text-gray-600 mb-3'>Popular Routes:</h3>
            <div className='flex flex-wrap gap-2'>
              {popularDestinations.map((route, index) => (
                <button
                  key={index}
                  onClick={() => setSearchParams({
                    ...searchParams,
                    from: route.from,
                    to: route.to
                  })}
                  className='px-4 py-2 bg-gray-100 hover:bg-sky-100 text-gray-700 rounded-full text-sm transition-colors duration-200 border border-gray-200 hover:border-sky-300'
                >
                  {route.from} → {route.to}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className='bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100'>
            <div className='flex items-center justify-between mb-6'>
              <h3 className='text-2xl font-bold text-gray-800'>Available Flights</h3>
              <span className='text-gray-600'>{searchResults.length} flights found</span>
            </div>
            
            <div className='space-y-4'>
              {searchResults.map(flight => (
                <div key={flight.id || flight._id} className='border-2 border-gray-100 rounded-xl p-6 hover:border-sky-300 hover:shadow-lg transition-all duration-300 bg-white'>
                  <div className='flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6'>
                    {/* Flight Info */}
                    <div className='flex-1 min-w-0'>
                      <div className='flex items-center gap-4 mb-4'>
                        <div className='bg-sky-100 p-3 rounded-lg'>
                          <FaPlane className='text-sky-600 text-xl' />
                        </div>
                        <div>
                          <h4 className='font-bold text-lg text-gray-800'>{flight.airline || flight.flightName}</h4>
                          <p className='text-gray-600 text-sm'>{flight.flightNumber || flight.flightId}</p>
                        </div>
                      </div>

                      <div className='flex items-center justify-between'>
                        <div className='text-center'>
                          <div className='text-2xl font-bold text-gray-800'>{flight.departureTime}</div>
                          <div className='text-gray-600 text-sm mt-1'>{flight.origin}</div>
                        </div>

                        <div className='flex-1 px-4 text-center'>
                          <div className='text-gray-500 text-sm mb-2 flex items-center justify-center gap-2'>
                            <FaClock className='text-sky-500' />
                            {flight.duration || '2h 30m'}
                          </div>
                          <div className='relative'>
                            <div className='w-full h-1 bg-gradient-to-r from-sky-400 to-blue-500 rounded-full'></div>
                            <FaArrowRight className='absolute -top-2 right-0 text-sky-500 text-sm' />
                          </div>
                          <div className='text-gray-500 text-sm mt-2'>Non-stop</div>
                        </div>

                        <div className='text-center'>
                          <div className='text-2xl font-bold text-gray-800'>{flight.arrivalTime}</div>
                          <div className='text-gray-600 text-sm mt-1'>{flight.destination}</div>
                        </div>
                      </div>
                    </div>

                    {/* Price & Book */}
                    <div className='flex flex-col items-end gap-3 min-w-[140px]'>
                      <div className='text-right'>
                        <div className='text-3xl font-bold text-sky-600'>₹{flight.basePrice}</div>
                        <div className='text-gray-500 text-sm'>per person</div>
                      </div>
                      
                      <div className='flex items-center gap-1 text-yellow-500 text-sm'>
                        <FaStar />
                        <FaStar />
                        <FaStar />
                        <FaStar />
                        <FaStar className='text-gray-300' />
                      </div>
                      
                      <button 
                        onClick={() => handleBook(flight)}
                        className='w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 px-6 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1'
                      >
                        Select Flight
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {searchResults.length === 0 && !loading && (
          <div className='bg-white rounded-2xl shadow-xl p-8 text-center'>
            <FaPlane className='text-4xl text-gray-300 mx-auto mb-4' />
            <h3 className='text-xl font-semibold text-gray-600 mb-2'>No flights found</h3>
            <p className='text-gray-500'>Try adjusting your search criteria or browse popular routes.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default FlightSearch
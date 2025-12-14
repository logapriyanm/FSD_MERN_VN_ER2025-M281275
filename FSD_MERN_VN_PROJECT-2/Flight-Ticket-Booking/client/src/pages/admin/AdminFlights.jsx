import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTicket } from '../../context/TicketContext';
import {
  FaPlane,
  FaEdit,
  FaTrash,
  FaPlus,
  FaSearch,
  FaFilter,
  FaClock,
  FaUsers,
  FaSync,
  FaArrowUp,
  FaArrowDown
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const AdminFlights = () => {
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const navigate = useNavigate();
  const { api, isAdmin } = useTicket(); // Removed fetchFlightsFromContext

  // Use useCallback to memoize fetchFlights
  const fetchFlights = useCallback(async () => {
    try {
      setLoading(true);
      // Only fetch flights directly, don't call fetchFlightsFromContext
      const response = await api.get('/api/flights/fetch-flights');
      const flightsData = response.data || [];
      setFlights(flightsData);
      setFilteredFlights(flightsData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching flights:', error);
      toast.error('Failed to load flights');
      setLoading(false);
    }
  }, [api]); // api is dependency

  useEffect(() => {
    if (isAdmin()) {
      fetchFlights();
    }
  }, [isAdmin, fetchFlights]); // Add fetchFlights to dependency

  const handleSearch = useCallback(() => {
    let results = [...flights];
    
    // Apply search filter
    if (searchTerm) {
      results = results.filter(flight =>
        flight.flightName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        flight.flightId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        flight.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
        flight.destination.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filter !== 'all') {
      results = results.filter(flight => {
        if (filter === 'active') return flight.isActive !== false;
        if (filter === 'inactive') return flight.isActive === false;
        if (filter === 'seatsAvailable') return flight.availableSeats > 0;
        if (filter === 'seatsFull') return flight.availableSeats === 0;
        return true;
      });
    }
    
    // Apply sorting
    results.sort((a, b) => {
      let aVal, bVal;
      
      switch(sortBy) {
        case 'name':
          aVal = a.flightName.toLowerCase();
          bVal = b.flightName.toLowerCase();
          break;
        case 'price':
          aVal = a.basePrice;
          bVal = b.basePrice;
          break;
        case 'seats':
          aVal = a.availableSeats;
          bVal = b.availableSeats;
          break;
        case 'date':
          aVal = new Date(a.createdAt);
          bVal = new Date(b.createdAt);
          break;
        default:
          aVal = a.flightName.toLowerCase();
          bVal = b.flightName.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
    
    setFilteredFlights(results);
  }, [flights, searchTerm, filter, sortBy, sortOrder]);

  // Update filtered flights when dependencies change
  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  const handleDeleteFlight = async (flightId, flightName) => {
    if (window.confirm(`Are you sure you want to delete flight ${flightName}?`)) {
      try {
        await api.delete(`/api/flights/${flightId}`);
        setFlights(prev => prev.filter(flight => flight._id !== flightId));
        toast.success('Flight deleted successfully');
      } catch (error) {
        console.error('Delete error:', error);
        toast.error(error.response?.data?.message || 'Failed to delete flight');
      }
    }
  };

  const toggleFlightStatus = async (flightId, currentStatus) => {
    try {
      const newStatus = !currentStatus;
      await api.put(`/api/flights/${flightId}/status`, { isActive: newStatus });
      setFlights(prev => prev.map(flight => 
        flight._id === flightId ? { ...flight, isActive: newStatus } : flight
      ));
      toast.success(`Flight ${newStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      console.error('Status toggle error:', error);
      toast.error('Failed to update flight status');
    }
  };

  const getStats = () => {
    const total = flights.length;
    const active = flights.filter(f => f.isActive !== false).length;
    const availableSeats = flights.reduce((sum, flight) => sum + (flight.availableSeats || 0), 0);
    const totalSeats = flights.reduce((sum, flight) => sum + (flight.totalSeats || 0), 0);
    
    return { total, active, availableSeats, totalSeats };
  };

  const stats = getStats();

  if (!isAdmin()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md w-full">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaPlane className="text-2xl text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Access Denied</h2>
          <p className="text-gray-600 mb-6">Admin privileges required to manage flights.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-sky-600 text-white px-6 py-3 rounded-lg hover:bg-sky-700 transition-all duration-300 font-semibold"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading flights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Flights Management</h1>
              <p className="text-gray-600 mt-2">Manage airline schedules, availability, and pricing</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={fetchFlights}
                className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-all duration-300 flex items-center gap-2 shadow-sm"
              >
                <FaSync className="text-sm" />
                Refresh
              </button>
              <button
                onClick={() => navigate('/admin/add-flight')}
                className="bg-gradient-to-r from-sky-500 to-blue-600 text-white px-6 py-2 rounded-lg hover:from-sky-600 hover:to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-lg"
              >
                <FaPlus className="text-sm" />
                Add New Flight
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <FaPlane className="text-blue-600 text-xl" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Flights</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <FaPlane className="text-green-600 text-xl" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Flights</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.active}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <FaUsers className="text-purple-600 text-xl" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Available Seats</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.availableSeats}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center">
                <div className="p-3 bg-amber-100 rounded-lg">
                  <FaClock className="text-amber-600 text-xl" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Capacity</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.totalSeats}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search flights by name, ID, origin, or destination..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                >
                  <option value="all">All Flights</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive</option>
                  <option value="seatsAvailable">Seats Available</option>
                  <option value="seatsFull">Fully Booked</option>
                </select>
              </div>
              <div>
                <div className="flex gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  >
                    <option value="name">Sort by Name</option>
                    <option value="price">Sort by Price</option>
                    <option value="seats">Sort by Seats</option>
                    <option value="date">Sort by Date</option>
                  </select>
                  <button
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    {sortOrder === 'asc' ? <FaArrowUp /> : <FaArrowDown />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Flights Grid/Table */}
        {filteredFlights.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg border p-12 text-center">
            <FaPlane className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No flights found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search criteria or add a new flight</p>
            <button
              onClick={() => navigate('/admin/add-flight')}
              className="bg-sky-600 text-white px-6 py-3 rounded-lg hover:bg-sky-700 transition-colors font-semibold"
            >
              Add Your First Flight
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredFlights.map((flight) => (
              <div key={flight._id} className="bg-white rounded-xl shadow-lg border overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <div className="p-6">
                  {/* Flight Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-sky-100 rounded-lg">
                          <FaPlane className="text-sky-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-800">{flight.flightName}</h3>
                          <p className="text-gray-600">{flight.flightId}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                        flight.isActive !== false
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {flight.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                      <button
                        onClick={() => toggleFlightStatus(flight._id, flight.isActive)}
                        className="text-sm text-gray-500 hover:text-gray-700"
                        title={flight.isActive !== false ? 'Deactivate' : 'Activate'}
                      >
                        {flight.isActive !== false ? '⏸️' : '▶️'}
                      </button>
                    </div>
                  </div>

                  {/* Route Information */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-800">{flight.departureTime}</div>
                        <div className="text-sm text-gray-600">{flight.origin}</div>
                      </div>
                      <div className="flex-1 px-4 text-center">
                        <div className="text-gray-500 text-sm mb-2">Duration: {flight.duration || '2h 30m'}</div>
                        <div className="relative">
                          <div className="w-full h-1 bg-gradient-to-r from-sky-400 to-blue-500 rounded-full"></div>
                          <div className="absolute -top-1 left-0 w-3 h-3 bg-sky-500 rounded-full"></div>
                          <div className="absolute -top-1 right-0 w-3 h-3 bg-blue-500 rounded-full"></div>
                        </div>
                        <div className="text-gray-500 text-sm mt-2">Direct Flight</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-800">{flight.arrivalTime}</div>
                        <div className="text-sm text-gray-600">{flight.destination}</div>
                      </div>
                    </div>
                  </div>

                  {/* Flight Details */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600">Base Price</p>
                      <p className="text-lg font-bold text-sky-600">${flight.basePrice}</p>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600">Seats Available</p>
                      <p className="text-lg font-bold text-gray-800">
                        {flight.availableSeats || 0} / {flight.totalSeats}
                      </p>
                    </div>
                  </div>

                  {/* Operating Days */}
                  {flight.operatesOn && (
                    <div className="mb-6">
                      <p className="text-sm font-medium text-gray-700 mb-2">Operating Days</p>
                      <div className="flex flex-wrap gap-1">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                          <span
                            key={day}
                            className={`px-2 py-1 text-xs rounded ${
                              flight.operatesOn?.includes(day.charAt(0).toUpperCase() + day.slice(1).toLowerCase())
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-gray-100 text-gray-400'
                            }`}
                          >
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex justify-between items-center pt-4 border-t">
                    <div className="text-sm text-gray-500">
                      Added: {new Date(flight.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/admin/edit-flight/${flight._id}`)}
                        className="px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors flex items-center gap-2"
                      >
                        <FaEdit />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteFlight(flight._id, flight.flightName)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                      >
                        <FaTrash />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {filteredFlights.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-sm border p-6">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-600">
                Showing {filteredFlights.length} of {flights.length} flights
              </p>
              <div className="flex gap-2">
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  Previous
                </button>
                <button className="px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors">
                  1
                </button>
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminFlights;
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const AddFlight = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [newFlight, setNewFlight] = useState({
    flightName: '',
    flightId: '',
    origin: '',
    destination: '',
    departureTime: '',
    arrivalTime: '',
    basePrice: '',
    totalSeats: '',
    operatesOn: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] // REMOVE departureDate
  });

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const api = axios.create({
    baseURL: API_URL,
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  });

  const handleAddFlight = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/flights/add-flight', {
        ...newFlight,
        basePrice: Number(newFlight.basePrice),
        totalSeats: Number(newFlight.totalSeats)
      });
      
      toast.success('Flight added successfully');
      navigate('/admin/flights');
    } catch (error) {
      console.error('Add flight error:', error);
      toast.error(error.response?.data?.message || 'Failed to add flight');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setNewFlight({
      ...newFlight,
      [e.target.name]: e.target.value
    });
  };

  const handleDayChange = (day) => {
    const updatedDays = newFlight.operatesOn.includes(day)
      ? newFlight.operatesOn.filter(d => d !== day)
      : [...newFlight.operatesOn, day];
    
    setNewFlight({
      ...newFlight,
      operatesOn: updatedDays
    });
  };

  return (
    <div className="bg-white shadow-sm rounded-lg border p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold">Add New Flight</h3>
        <button
          onClick={() => navigate('/admin/flights')}
          className="text-gray-600 hover:text-gray-800"
        >
          ← Back to Flights
        </button>
      </div>

      <form onSubmit={handleAddFlight} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Flight Name</label>
            <input
              type="text"
              name="flightName"
              required
              value={newFlight.flightName}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Flight ID</label>
            <input
              type="text"
              name="flightId"
              required
              value={newFlight.flightId}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Origin</label>
            <input
              type="text"
              name="origin"
              required
              value={newFlight.origin}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
            <input
              type="text"
              name="destination"
              required
              value={newFlight.destination}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Departure Time</label>
            <input
              type="time"
              name="departureTime"
              required
              value={newFlight.departureTime}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Arrival Time</label>
            <input
              type="time"
              name="arrivalTime"
              required
              value={newFlight.arrivalTime}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Operating Days */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Operating Days</label>
          <div className="grid grid-cols-4 gap-2">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
              <label key={day} className="flex items-center">
                <input
                  type="checkbox"
                  checked={newFlight.operatesOn.includes(day)}
                  onChange={() => handleDayChange(day)}
                  className="mr-2"
                />
                <span className="text-sm">{day.substring(0, 3)}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Base Price ($)</label>
            <input
              type="number"
              name="basePrice"
              required
              value={newFlight.basePrice}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Seats</label>
            <input
              type="number"
              name="totalSeats"
              required
              value={newFlight.totalSeats}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-sky-600 text-white py-2 rounded-lg hover:bg-sky-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Adding Flight...' : 'Add Flight'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/flights')}
            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddFlight;
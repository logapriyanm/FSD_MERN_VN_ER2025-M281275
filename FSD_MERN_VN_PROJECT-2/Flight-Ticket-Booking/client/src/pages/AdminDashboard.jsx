import React, { useState, useEffect } from 'react';
import { useTicket } from '../context/TicketContext';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { 
  FaTachometerAlt,
  FaUsers,
  FaPlane,
  FaTicketAlt,
  FaFileAlt,
  FaBars,
  FaSignOutAlt
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user, isAdmin, logout } = useTicket();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);

  // Sidebar navigation items
  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: FaTachometerAlt, path: '/admin/overview' },
    { id: 'users', label: 'Users', icon: FaUsers, path: '/admin/users' },
    { id: 'flights', label: 'Flights', icon: FaPlane, path: '/admin/flights' },
    { id: 'bookings', label: 'Bookings', icon: FaTicketAlt, path: '/admin/bookings' },
    { id: 'reports', label: 'Reports', icon: FaFileAlt, path: '/admin/reports' },
  ];

  useEffect(() => {
    if (!user || !isAdmin()) {
      toast.error('Access denied. Admin privileges required.');
      navigate('/');
      return;
    }
    setLoading(false);
  }, [user, isAdmin, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const getActiveTab = () => {
    const currentPath = location.pathname;
    const item = sidebarItems.find(item => currentPath.includes(item.id));
    return item ? item.label : 'Dashboard';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white shadow-lg transition-all   duration-300`}>
        <div className="p-5 border-b">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <h2 className="text-xl font-bold text-gray-800">Admin Panel</h2>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <FaBars className="text-gray-600" />
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-sky-100 text-sky-700 border-r-2 border-sky-600'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="text-lg flex-shrink-0" />
                {sidebarOpen && (
                  <span className="font-medium">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="flex justify-between items-center py-1.5 px-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{getActiveTab()}</h1>
              <p className="text-gray-600 mt-1">Manage your flight booking system</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {user?.email}</span>
             
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
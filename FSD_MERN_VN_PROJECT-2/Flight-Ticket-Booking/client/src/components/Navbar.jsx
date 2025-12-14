import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useTicket } from '../context/TicketContext'
import {
  FaPlaneDeparture,
  FaNewspaper,
  FaUser,
  FaSignOutAlt,
  FaChartBar
} from 'react-icons/fa'
import { IoTicketSharp, IoHome } from 'react-icons/io5'
import { MdSupportAgent } from 'react-icons/md'
import { FiLogIn, FiMenu, FiX } from 'react-icons/fi'
import toast from 'react-hot-toast'

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useTicket();
  const [open, setOpen] = useState(false)
  const closeButtonRef = useRef(null)

  // Memoize the admin status and user existence
  const isUserAdmin = useMemo(() => isAdmin(), [isAdmin])
  const hasUser = useMemo(() => !!user, [user])

  // Close on Escape key
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Body scroll management - simplified
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) {
      setTimeout(() => closeButtonRef.current?.focus(), 80)
    }
  }, [open])

  const handleLogout = useCallback(() => {
    logout();
    setOpen(false);
    navigate('/');
    toast.success('Logged out successfully');
  }, [logout, navigate])

  const handleNavigation = useCallback((path) => {
    setOpen(false);
    navigate(path);
  }, [navigate])

  // Pre-defined navigation items for better performance
  const navItems = useMemo(() => {
    const commonItems = [
      { to: '/', label: 'Home', icon: IoHome, end: true },
      { to: '/flights', label: 'Flights', icon: FaPlaneDeparture }
    ]

    if (isUserAdmin) {
      return [
        ...commonItems,
        { to: '/admin/overview', label: 'Admin', icon: FaChartBar }
      ]
    } else {
      return [
        ...commonItems,
        { to: '/my-bookings', label: 'My Bookings', icon: IoTicketSharp, userOnly: true },
        { to: '/news', label: 'News', icon: FaNewspaper },
        { to: '/support', label: 'Support', icon: MdSupportAgent }
      ]
    }
  }, [isUserAdmin])

  // Desktop Navigation Item Component - simplified
  const DesktopNavItem = useCallback(({ item }) => {
    if (item.userOnly && !hasUser) return null
    
    return (
      <NavLink
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          `flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            isActive ? 'bg-white/20 text-white shadow-sm' : 'text-white hover:bg-white/5'
          }`
        }
        onClick={() => handleNavigation(item.to)}
      >
        <item.icon className="text-lg" />
        <span>{item.label}</span>
      </NavLink>
    )
  }, [handleNavigation, hasUser])

  // Mobile Navigation Item Component - simplified
  const MobileNavItem = useCallback(({ item }) => {
    if (item.userOnly && !hasUser) {
      return (
        <button
          onClick={() => { 
            setOpen(false); 
            toast.error('Please login to view your bookings');
            navigate('/login');
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-sky-50 hover:text-sky-600 transition-colors duration-200 text-left"
        >
          <IoTicketSharp className="text-sky-600 text-lg" />
          <span className="font-medium">{item.label}</span>
        </button>
      )
    }
    
    return (
      <button
        onClick={() => handleNavigation(item.to)}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-sky-50 hover:text-sky-600 transition-colors duration-200 text-left"
      >
        <item.icon className="text-sky-600 text-lg" />
        <span className="font-medium">{item.label}</span>
      </button>
    )
  }, [handleNavigation, hasUser, navigate])

  // Render desktop navigation links
  const renderDesktopNavigation = useMemo(() => (
    <nav className="hidden md:flex items-center gap-8 space-x-1">
      {navItems.map((item) => (
        <DesktopNavItem key={item.to} item={item} />
      ))}
    </nav>
  ), [navItems, DesktopNavItem])

  // Render mobile navigation links
  const renderMobileNavigation = useMemo(() => (
    <div className="space-y-2 mb-6">
      {navItems.map((item) => (
        <MobileNavItem key={item.to} item={item} />
      ))}
    </div>
  ), [navItems, MobileNavItem])

  // Desktop auth buttons - memoized
  const renderAuthButtons = useMemo(() => {
    if (hasUser) {
      return (
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/profile')}
            className="flex items-center gap-2 text-white px-3 py-2 rounded-md hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-white transition-colors"
          >
            <FaUser className="text-sm" />
            <span>Profile</span>
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-white px-3 py-2 rounded-md hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-white transition-colors"
          >
            <FaSignOutAlt className="text-lg" />
            <span>Logout</span>
          </button>
        </div>
      )
    }
    
    return (
      <button
        onClick={() => navigate('/login')}
        className="flex items-center gap-2 text-white px-3 py-2 rounded-md hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-white transition-colors"
      >
        <FiLogIn className="text-lg" />
        <span>Login</span>
      </button>
    )
  }, [hasUser, navigate, handleLogout])

  // Mobile auth buttons - memoized
  const renderMobileAuthButtons = useMemo(() => {
    if (hasUser) {
      return (
        <>
          <button
            onClick={() => handleNavigation('/profile')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200 text-left"
          >
            <FaUser className="text-lg" />
            <span className="font-medium">Profile</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors duration-200 text-left"
          >
            <FaSignOutAlt className="text-lg" />
            <span className="font-medium">Logout</span>
          </button>
        </>
      )
    }
    
    return (
      <button
        onClick={() => handleNavigation('/login')}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200 text-left"
      >
        <FiLogIn className="text-lg" />
        <span className="font-medium">Login</span>
      </button>
    )
  }, [hasUser, handleNavigation, handleLogout])

  return (
    <>
      <header className="bg-sky-600 shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-3 px-3 py-2 text-white hover:bg-white/5 rounded-md transition-colors"
            >
              <FaPlaneDeparture className="text-2xl" />
              <span className="text-2xl font-extrabold tracking-tight">FLyNow</span>
            </button>

            {/* Desktop Navigation */}
            {renderDesktopNavigation}

            {/* Desktop Auth Buttons */}
            <div className="hidden md:flex items-center gap-4">
              {renderAuthButtons}
            </div>

            {/* Mobile Menu Button */}
            <button
              aria-label="Open menu"
              className="md:hidden text-white p-2 rounded-md hover:bg-white/10 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white"
              onClick={() => setOpen(true)}
            >
              <FiMenu className="text-2xl" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className={`absolute inset-0 bg-black transition-opacity duration-300 ${
            open ? 'opacity-50' : 'opacity-0'
          }`}
          onClick={() => setOpen(false)}
        />

        {/* Slide-out Panel */}
        <div
          className={`absolute right-0 top-0 h-full w-80 bg-white shadow-xl transform transition-transform duration-300 ${
            open ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <FaPlaneDeparture className="text-sky-600 text-2xl" />
              <span className="text-xl font-bold text-gray-900">FLyNow</span>
            </div>
            <button
              ref={closeButtonRef}
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="p-2 rounded-md hover:bg-gray-100 text-gray-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <FiX className="text-xl" />
            </button>
          </div>

          {/* User Info */}
          {hasUser && (
            <div className="p-4 border-b border-gray-200 bg-sky-50">
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  {user.email} {isUserAdmin && '• Admin'}
                </p>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <div className="p-4">
            {renderMobileNavigation}

            {/* Auth Buttons */}
            <div className="border-t border-gray-200 pt-4 space-y-3">
              {renderMobileAuthButtons}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Navbar
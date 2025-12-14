import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTicket } from "../context/TicketContext";
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  FaPlane,
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaUser,
} from 'react-icons/fa';
import { FcGoogle } from "react-icons/fc";
import { IoIosArrowDropdown } from "react-icons/io";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useTicket();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    userType: 'user'
  });
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Signing in...');

    try {
      const response = await axios.post(
        `${API_URL}/user/login`,
        {
          email: formData.email,
          password: formData.password,
          userType: formData.userType
        }
      );

      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));

        // This will show the welcome toast (only once due to ref tracking)
        login(response.data.user, response.data.token);
        
        // Dismiss the loading toast
        toast.dismiss(toastId);
        
        navigate('/');
      } else {
        toast.error(response.data.message || 'Login failed. Please try again.', { id: toastId });
      }
    } catch (error) {
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed. Please try again.';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.code === 'ECONNREFUSED') {
        errorMessage = 'Unable to connect to server. Please try again later.';
      }
      
      toast.error(errorMessage, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    console.log("Initiating Google OAuth...");
    toast.loading('Redirecting to Google...');
    window.location.href = `${API_URL}/auth/google`;
  };

  const handleForgotPassword = () => {
    toast('Forgot password feature coming soon!', {
      icon: '🔒',
      duration: 4000,
    });
  };

  const handleTermsClick = () => {
    toast('Terms of Service', {
      icon: '📄',
      duration: 3000,
    });
  };

  const handlePrivacyClick = () => {
    toast('Privacy Policy', {
      icon: '🔒',
      duration: 3000,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-purple-700 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white rounded-3xl overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[600px]">
          {/* Left - Branding Section */}
          <div className="bg-gradient-to-br from-sky-600 to-blue-800 p-6 lg:p-10 text-white flex flex-col">
            {/* Mobile Header - Only visible on small screens */}
            <div className="lg:hidden mb-6">
              <Link to="/" className="inline-flex items-center gap-3">
                <FaPlane className="text-2xl" />
                <span className="text-2xl font-bold">FLyNow</span>
              </Link>
            </div>

            {/* Branding Content */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="max-w-md mx-auto lg:mx-0">
                {/* Desktop Logo - Hidden on mobile */}
                <div className="hidden lg:block mb-8">
                  <Link to="/" className="inline-flex items-center gap-3">
                    <FaPlane className="text-4xl" />
                    <span className="text-3xl font-bold">FLyNow</span>
                  </Link>
                </div>

                <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold leading-tight mb-4">
                  Welcome Back
                </h1>

                <p className="text-blue-100 text-base lg:text-lg mb-8 leading-relaxed">
                  Sign in to access your account and continue your journey with us. Discover amazing flight deals and manage your bookings.
                </p>

                {/* Features List */}
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <FaPlane className="text-lg lg:text-xl" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Best Flight Deals</h3>
                      <p className="text-blue-100 text-sm">Exclusive offers just for you</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <FaUser className="text-lg lg:text-xl" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Easy Management</h3>
                      <p className="text-blue-100 text-sm">Manage all your bookings in one place</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right - Login Form Section */}
          <div className="p-6 lg:p-8 xl:p-12 bg-white flex flex-col justify-center">
            <div className="max-w-md mx-auto w-full">
              {/* Form Header */}
              <div className="text-center mb-8">
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-2">
                  Sign In to Your Account
                </h2>
                <p className="text-gray-600 text-sm lg:text-base">
                  Welcome back! Please enter your details
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-gray-700 font-medium mb-2 text-sm">
                    Email Address
                  </label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label htmlFor="password" className="block text-gray-700 font-medium mb-2 text-sm">
                    Password
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Enter your password"
                      className="w-full pl-12 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <label className="flex items-center text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500"
                    />
                    <span className="ml-2 text-sm font-medium">Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-sky-600 hover:text-sky-700 text-sm font-medium transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* User Type */}
                <div>
                  <label htmlFor="userType" className="block text-gray-700 font-medium mb-2 text-sm">
                    Sign in as
                  </label>
                  <div className="relative">
                    <select
                      id="userType"
                      name="userType"
                      value={formData.userType}
                      onChange={(e) => setFormData({ ...formData, userType: e.target.value })}
                      className="w-full py-3 pl-3 pr-10 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all appearance-none"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                    <IoIosArrowDropdown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-sky-500 to-blue-600 text-white py-3 rounded-xl font-semibold text-lg hover:from-sky-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      Signing in...
                    </div>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <div className="flex items-center my-4">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="px-4 text-gray-500 text-sm">Or continue with</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="flex-1 flex items-center justify-center gap-3 border border-gray-300 rounded-xl py-3 px-4 hover:bg-gray-50 transition-colors text-sm font-medium"
                >
                  <FcGoogle className="text-base" />
                  <span>Continue with Google</span>
                </button>
              </div>

              {/* Sign Up Link */}
              <div className="text-center mt-6">
                <p className="text-gray-600 text-sm">
                  Don't have an account?{' '}
                  <Link
                    to="/signup"
                    className="text-sky-600 hover:text-sky-700 font-semibold transition-colors"
                  >
                    Create account
                  </Link>
                </p>
              </div>

              {/* Terms and Privacy */}
              <div className="text-center mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  By continuing, you agree to our{' '}
                  <button 
                    onClick={handleTermsClick}
                    className="text-sky-600 hover:text-sky-700 font-medium"
                  >
                    Terms
                  </button>{' '}
                  and{' '}
                  <button 
                    onClick={handlePrivacyClick}
                    className="text-sky-600 hover:text-sky-700 font-medium"
                  >
                    Privacy Policy
                  </button>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
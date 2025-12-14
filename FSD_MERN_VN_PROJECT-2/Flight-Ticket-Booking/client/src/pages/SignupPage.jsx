import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTicket } from '../context/TicketContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  FaPlane,
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaUser,
  FaCheck
} from 'react-icons/fa';
import { FcGoogle } from "react-icons/fc";
import { IoIosArrowDropdown } from "react-icons/io";

const SignupPage = () => {
  const navigate = useNavigate();
  const { login } = useTicket();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
    userType: 'user'
  });
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// In your Signup component, replace the handleSubmit function:
const handleSubmit = async (e) => {
  e.preventDefault();

  // Validate passwords match
  if (formData.password !== formData.confirmPassword) {
    toast.error("Passwords don't match!");
    return;
  }

  if (!formData.agreeToTerms) {
    toast.error("Please agree to the Terms and Privacy Policy");
    return;
  }

  setLoading(true);
  const toastId = toast.loading('Creating your account...');

  try {
    const response = await axios.post(
      `${API_URL}/user/signup`,
      {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        userType: formData.userType,
        adminSecret: formData.userType === 'admin' ? 'nanthanadmin@123' : undefined
      }
    );

    if (response.data.success) {
      // Store token in localStorage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      // Update context
      login(response.data.user, response.data.token);
      
      toast.success('Account created successfully!', { id: toastId });
      navigate('/');
    } else {
      toast.error(response.data.message || 'Signup failed', { id: toastId });
    }
  } catch (error) {
    console.error('Signup error:', error);
    
    let errorMessage = 'Signup failed. Please try again.';
    
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
      errorMessage = 'Network error. Please check your connection.';
    }
    
    toast.error(errorMessage, { id: toastId });
  } finally {
    setLoading(false);
  }
};

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const passwordRequirements = [
    { text: 'At least 8 characters', met: formData.password.length >= 8 },
    { text: 'One uppercase letter', met: /[A-Z]/.test(formData.password) },
    { text: 'One lowercase letter', met: /[a-z]/.test(formData.password) },
    { text: 'One number', met: /[0-9]/.test(formData.password) },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-purple-700 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-white rounded-3xl overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[600px]">
          {/* Left - Branding Section */}
          <div className="bg-gradient-to-br from-sky-600 to-blue-800 p-6 lg:p-10 text-white flex flex-col">
            {/* Mobile Header */}
            <div className="lg:hidden mb-6">
              <Link to="/" className="inline-flex items-center gap-3">
                <FaPlane className="text-2xl" />
                <span className="text-2xl font-bold">FLyNow</span>
              </Link>
            </div>

            {/* Branding Content */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="max-w-md mx-auto lg:mx-0">
                {/* Desktop Logo */}
                <div className="hidden lg:block mb-8">
                  <Link to="/" className="inline-flex items-center gap-3">
                    <FaPlane className="text-4xl" />
                    <span className="text-3xl font-bold">FLyNow</span>
                  </Link>
                </div>

                <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold leading-tight mb-4">
                  Join FlyNow
                </h1>

                <p className="text-blue-100 text-base lg:text-lg mb-8 leading-relaxed">
                  Create your account and unlock exclusive flight deals, easy booking management, and personalized travel experiences.
                </p>

                {/* Features List */}
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <FaPlane className="text-lg lg:text-xl" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Exclusive Deals</h3>
                      <p className="text-blue-100 text-sm">Get access to members-only flight offers</p>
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

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <FaCheck className="text-lg lg:text-xl" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Fast Booking</h3>
                      <p className="text-blue-100 text-sm">Save your preferences for quicker bookings</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right - Signup Form Section */}
          <div className="p-6 lg:p-4 bg-white flex flex-col justify-center">
            <div className="max-w-md mx-auto w-full">
              {/* Form Header */}
              <div className="text-center mb-4">
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-2">
                  Create Your Account
                </h2>
                <p className="text-gray-600 text-sm lg:text-base">
                  Join thousands of travelers and start your journey
                </p>
              </div>

              {/* Signup Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name Field */}
                <div>
                  <label htmlFor="name" className="block text-gray-700 font-medium mb-2 text-sm">
                    Full Name
                  </label>
                  <div className="relative">
                    <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                      required
                      autoComplete="name"
                    />
                  </div>
                </div>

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
                      onChange={handleChange}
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
                      onChange={handleChange}
                      placeholder="Create a strong password"
                      className="w-full pl-12 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>

                  {/* Password Requirements */}
                  {formData.password && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-gray-700 mb-2">Password must contain:</p>
                      <div className="space-y-1">
                        {passwordRequirements.map((req, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${req.met ? 'bg-green-500' : 'bg-gray-300'}`} />
                            <span className={`text-xs ${req.met ? 'text-green-600' : 'text-gray-500'}`}>
                              {req.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password Field */}
                <div>
                  <label htmlFor="confirmPassword" className="block text-gray-700 font-medium mb-2 text-sm">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      className={`w-full pl-12 pr-12 py-3 bg-gray-50 border rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all ${formData.confirmPassword && formData.password !== formData.confirmPassword
                        ? 'border-red-300 text-red-800'
                        : 'border-gray-200 text-gray-800'
                        }`}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                    <p className="text-red-600 text-xs mt-1">Passwords do not match</p>
                  )}
                </div>

                {/* User Type */}
                <div>
                  <label htmlFor="userType" className="block text-gray-700 font-medium mb-2 text-sm">
                    Register as
                  </label>
                  <div className="relative">
                    <select
                      id="userType"
                      name="userType"
                      value={formData.userType}
                      onChange={handleChange}
                      className="w-full py-3 pl-3 pr-10 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all appearance-none"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                    <IoIosArrowDropdown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Choose the account type</p>
                </div>

                {/* Terms Agreement */}
                <div className="flex items-start gap-3">
                  <input
                    id="agreeToTerms"
                    name="agreeToTerms"
                    type="checkbox"
                    checked={formData.agreeToTerms}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500 mt-1 flex-shrink-0"
                    required
                  />
                  <label htmlFor="agreeToTerms" className="text-sm text-gray-700 cursor-pointer">
                    I agree to the{' '}
                    <button type="button" className="text-sky-600 hover:text-sky-700 font-medium">
                      Terms of Service
                    </button>{' '}
                    and{' '}
                    <button type="button" className="text-sky-600 hover:text-sky-700 font-medium">
                      Privacy Policy
                    </button>
                  </label>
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
                      Creating Account...
                    </div>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <div className="flex items-center my-4">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="px-4 text-gray-500 text-sm">Or sign up with</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    console.log("Initiating Google OAuth for signup...");
                    window.location.href = `${API_URL}/auth/google`;
                  }}
                  className="flex-1 flex items-center justify-center gap-3 border border-gray-300 rounded-xl py-3 px-4 hover:bg-gray-50 transition-colors text-sm font-medium"
                >
                  <FcGoogle className="text-base" />
                  <span>Sign up with Google</span>
                </button>
              </div>

              {/* Login Link */}
              <div className="text-center mt-6">
                <p className="text-gray-600 text-sm">
                  Already have an account?{' '}
                  <Link
                    to="/login"
                    className="text-sky-600 underline hover:text-sky-700 font-semibold transition-colors"
                  >
                    Log in
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
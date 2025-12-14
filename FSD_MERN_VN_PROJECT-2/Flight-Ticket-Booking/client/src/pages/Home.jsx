import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaPlane, FaShieldAlt, FaBolt, FaTag, FaStar, FaFire } from 'react-icons/fa'
import Airoplane from "../assets/Airoplane.jpeg"
import Bussiness from "../assets/Bussiness.webp"
import Safety from "../assets/Safety.webp"

const Home = () => {
  const [specialOffers, setSpecialOffers] = useState([])
  const [airlineNews, setAirlineNews] = useState([])

  useEffect(() => {
    // Mock data for special offers
    setSpecialOffers([
      {
        id: 1,
        title: 'Summer Special',
        description: 'Get 40% off on all international flights',
        discount: '40% OFF',
        validUntil: '2024-08-31',
        image:Airoplane,
        code: 'SUMMER24'
      },
      {
        id: 2,
        title: 'Business Class Upgrade',
        description: 'Free upgrade to business class on select routes',
        discount: 'FREE UPGRADE',
        validUntil: '2024-07-15',
        image: Bussiness,
        code: 'BUSINESSFREE'
      },
      {
        id: 3,
        title: 'Early Bird Discount',
        description: 'Book 60 days in advance and save big',
        discount: '25% OFF',
        validUntil: '2024-12-31',
        image: Safety,
        code: 'EARLYBIRD'
      }
    ])

    // Mock data for airline news
    setAirlineNews([
      {
        id: 1,
        title: 'New Boeing 787 Dreamliner Fleet',
        excerpt: 'We are excited to announce the addition of 10 new Boeing 787 Dreamliners to our fleet.',
        date: '2024-03-20',
        category: 'Fleet Update'
      },
      {
        id: 2,
        title: 'Enhanced In-flight Entertainment',
        excerpt: 'Experience our new state-of-the-art entertainment system with 4K screens and VR options.',
        date: '2024-03-15',
        category: 'Service Upgrade'
      },
      {
        id: 3,
        title: 'Carbon Neutral Initiative',
        excerpt: 'We are committed to becoming carbon neutral by 2030 with new sustainable fuel initiatives.',
        date: '2024-03-10',
        category: 'Sustainability'
      }
    ])
  }, [])

  return (
    <div className='min-h-screen bg-gradient-to-br from-sky-500 to-blue-600'>
      {/* Hero Section */}
      <div className='container mx-auto px-4 py-16 text-center text-white'>
        <h1 className='text-4xl md:text-6xl font-bold mb-4 md:mb-6 leading-tight'>
          Explore The World
          <br />
          <span className='text-yellow-300'>With Confidence</span>
        </h1>
        <p className='text-lg md:text-xl mb-6 md:mb-8 max-w-2xl mx-auto'>
          Discover amazing flight deals and create unforgettable memories with FLyNow
        </p>
        
        {/* CTA Buttons */}
        <div className='flex flex-col sm:flex-row gap-4 justify-center'>
          <Link 
            to='/flights'
            className='bg-yellow-400 text-gray-900 px-8 py-4 rounded-xl hover:bg-yellow-300 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1'
          >
            Book Your Flight
          </Link>
          <Link 
            to='/signup'
            className='border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white hover:text-sky-600 transition-all duration-300'
          >
            Join FLyNow
          </Link>
        </div>
      </div>

      {/* Special Offers Section */}
      <div className='bg-white py-16'>
        <div className='container mx-auto px-4'>
          <div className='flex items-center justify-center gap-3 mb-12'>
            <FaFire className='text-3xl text-orange-500' />
            <h2 className='text-3xl md:text-4xl font-bold text-center text-gray-800'>
              Special Offers
            </h2>
          </div>
          
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
            {specialOffers.map(offer => (
              <div key={offer.id} className='bg-gradient-to-br from-sky-50 to-blue-100 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2'>
                <div className='h-48 overflow-hidden'>
                  <img 
                    src={offer.image} 
                    alt={offer.title}
                    className='w-full h-full object-cover'
                  />
                </div>
                <div className='p-6'>
                  <div className='flex items-center justify-between mb-3'>
                    <span className='bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold'>
                      {offer.discount}
                    </span>
                    <span className='text-sm text-gray-600'>Until {offer.validUntil}</span>
                  </div>
                  <h3 className='text-xl font-bold text-gray-800 mb-2'>{offer.title}</h3>
                  <p className='text-gray-600 mb-4'>{offer.description}</p>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm text-gray-500'>Use code: <strong>{offer.code}</strong></span>
                    <Link 
                      to='/flights'
                      className='bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700 transition-colors text-sm font-semibold'
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className='bg-gray-50 py-16'>
        <div className='container mx-auto px-4'>
          <h2 className='text-3xl md:text-4xl font-bold text-center mb-12 md:mb-16 text-gray-800'>
            Why Choose <span className='text-sky-600'>FLyNow</span>?
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12'>
            <div className='text-center p-8 rounded-2xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 bg-white'>
              <div className='bg-sky-500 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg'>
                <FaTag className='text-3xl text-white' />
              </div>
              <h3 className='text-2xl font-bold mb-4 text-gray-800'>Best Prices</h3>
              <p className='text-gray-600 text-lg'>Guaranteed lowest prices with price match promise</p>
            </div>
            <div className='text-center p-8 rounded-2xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 bg-white'>
              <div className='bg-emerald-500 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg'>
                <FaBolt className='text-3xl text-white' />
              </div>
              <h3 className='text-2xl font-bold mb-4 text-gray-800'>Instant Booking</h3>
              <p className='text-gray-600 text-lg'>Lightning-fast booking process with instant confirmation</p>
            </div>
            <div className='text-center p-8 rounded-2xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 bg-white'>
              <div className='bg-violet-500 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg'>
                <FaShieldAlt className='text-3xl text-white' />
              </div>
              <h3 className='text-2xl font-bold mb-4 text-gray-800'>Secure & Safe</h3>
              <p className='text-gray-600 text-lg'>Bank-level security for all your transactions and data</p>
            </div>
          </div>
        </div>
      </div>

      {/* Airline News Section */}
      <div className='bg-white py-16'>
        <div className='container mx-auto px-4'>
          <h2 className='text-3xl md:text-4xl font-bold text-center mb-12 text-gray-800'>
            Latest Airline News
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
            {airlineNews.map(news => (
              <div key={news.id} className='bg-gray-50 rounded-2xl p-6 hover:shadow-lg transition-all duration-300'>
                <div className='flex items-center justify-between mb-4'>
                  <span className='bg-sky-100 text-sky-800 px-3 py-1 rounded-full text-sm font-semibold'>
                    {news.category}
                  </span>
                  <span className='text-sm text-gray-500'>{news.date}</span>
                </div>
                <h3 className='text-xl font-bold text-gray-800 mb-3'>{news.title}</h3>
                <p className='text-gray-600 mb-4'>{news.excerpt}</p>
                <button className='text-sky-600 font-semibold hover:text-sky-700 transition-colors'>
                  Read More →
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className='bg-gradient-to-r from-sky-600 to-blue-700 py-16 text-white'>
        <div className='container mx-auto px-4'>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-8 text-center'>
            <div>
              <div className='text-3xl md:text-4xl font-bold mb-2'>500+</div>
              <div className='text-blue-100'>Destinations</div>
            </div>
            <div>
              <div className='text-3xl md:text-4xl font-bold mb-2'>2M+</div>
              <div className='text-blue-100'>Happy Travelers</div>
            </div>
            <div>
              <div className='text-3xl md:text-4xl font-bold mb-2'>24/7</div>
              <div className='text-blue-100'>Customer Support</div>
            </div>
            <div>
              <div className='text-3xl md:text-4xl font-bold mb-2'>50+</div>
              <div className='text-blue-100'>Airlines</div>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA Section */}
      <div className='bg-gray-900 py-16'>
        <div className='container mx-auto px-4 text-center text-white'>
          <h2 className='text-3xl md:text-4xl font-bold mb-4'>Ready to Start Your Journey?</h2>
          <p className='text-xl mb-8 text-gray-300'>Join millions of travelers who trust FLyNow</p>
          <div className='flex flex-col sm:flex-row gap-4 justify-center'>
            <Link 
              to='/flights'
              className='bg-sky-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-sky-700 transition-all duration-300 shadow-lg hover:shadow-xl'
            >
              Book Your Flight
            </Link>
            <Link 
              to='/signup'
              className='border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white hover:text-gray-900 transition-all duration-300'
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
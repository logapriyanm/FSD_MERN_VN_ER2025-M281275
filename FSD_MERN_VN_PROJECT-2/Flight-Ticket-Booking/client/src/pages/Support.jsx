import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaHeadset,
  FaPhone,
  FaEnvelope,
  FaWhatsapp,
  FaClock,
  FaSearch,
  FaArrowRight,
  FaPlane,
  FaUser,
  FaCreditCard,
  
  FaMapMarkerAlt,
  FaQuestionCircle,
  FaExclamationTriangle,
  FaCheckCircle
} from 'react-icons/fa';
import { MdLuggage } from "react-icons/md";

const Support = () => {
  const [activeFAQ, setActiveFAQ] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const contactMethods = [
    {
      icon: <FaPhone className="text-2xl" />,
      title: 'Phone Support',
      description: '24/7 customer service',
      contact: '+1 (555) 123-4567',
      action: 'Call Now',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: <FaEnvelope className="text-2xl" />,
      title: 'Email Support',
      description: 'Response within 2 hours',
      contact: 'support@flynow.com',
      action: 'Send Email',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: <FaWhatsapp className="text-2xl" />,
      title: 'WhatsApp',
      description: 'Quick chat support',
      contact: '+1 (555) 987-6543',
      action: 'Start Chat',
      color: 'from-green-400 to-green-500'
    },
    {
      icon: <FaHeadset className="text-2xl" />,
      title: 'Live Chat',
      description: 'Instant messaging',
      contact: 'Available 24/7',
      action: 'Chat Now',
      color: 'from-purple-500 to-purple-600'
    }
  ];

  const faqCategories = [
    {
      title: 'Booking & Reservations',
      icon: <FaCreditCard />,
      questions: [
        {
          question: 'How do I book a flight?',
          answer: 'You can book flights through our website or mobile app. Simply enter your departure and destination cities, select dates, choose your flight, and complete the payment process.'
        },
        {
          question: 'Can I modify my booking?',
          answer: 'Yes, you can modify your booking up to 24 hours before departure. Changes may be subject to fees and fare differences. Visit "Manage Booking" to make changes.'
        },
        {
          question: 'What payment methods do you accept?',
          answer: 'We accept credit/debit cards (Visa, MasterCard, American Express), PayPal, and bank transfers for flight bookings.'
        }
      ]
    },
    {
      title: 'Check-in & Boarding',
      icon: <FaUser />,
      questions: [
        {
          question: 'When can I check in for my flight?',
          answer: 'Online check-in opens 24 hours before departure and closes 2 hours before flight time. Airport check-in counters open 3 hours before departure.'
        },
        {
          question: 'What documents do I need for check-in?',
          answer: 'Please bring your government-issued ID or passport, and your booking confirmation or e-ticket.'
        }
      ]
    },
    {
      title: 'Baggage Information',
      icon: <MdLuggage  />,
      questions: [
        {
          question: 'What is the baggage allowance?',
          answer: 'Economy class: 1 carry-on (7kg) + 1 checked bag (23kg). Business class: 2 carry-on (7kg each) + 2 checked bags (32kg each).'
        },
        {
          question: 'Can I purchase extra baggage?',
          answer: 'Yes, you can purchase additional baggage allowance during booking or through "Manage Booking" up to 4 hours before departure.'
        }
      ]
    },
    {
      title: 'Flight Changes & Cancellations',
      icon: <FaPlane />,
      questions: [
        {
          question: 'What is your cancellation policy?',
          answer: 'Cancellations made more than 24 hours before departure receive full refund. Within 24 hours, fees may apply based on fare rules.'
        },
        {
          question: 'What happens if my flight is cancelled?',
          answer: 'We will automatically rebook you on the next available flight or provide a full refund. You will be notified via email and SMS.'
        }
      ]
    }
  ];

  const popularArticles = [
    {
      title: 'How to Change Flight Dates',
      category: 'Booking',
      reads: '1.2k'
    },
    {
      title: 'Baggage Allowance Guide',
      category: 'Baggage',
      reads: '2.4k'
    },
    {
      title: 'Check-in Process Explained',
      category: 'Check-in',
      reads: '1.8k'
    },
    {
      title: 'Refund Policy Details',
      category: 'Cancellations',
      reads: '1.5k'
    }
  ];

  const toggleFAQ = (index) => {
    setActiveFAQ(activeFAQ === index ? null : index);
  };

  const filteredFAQs = faqCategories.map(category => ({
    ...category,
    questions: category.questions.filter(q => 
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-600 to-blue-700 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <FaHeadset className="text-4xl" />
            <h1 className="text-4xl md:text-5xl font-bold">Support Center</h1>
          </div>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            We're here to help you 24/7. Find answers, contact support, or get help with your bookings.
          </p>
        </div>
      </div>

      {/* Search Section */}
      <div className="container mx-auto px-4 -mt-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 max-w-4xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search for help articles, FAQs, or type your question..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
            </div>
            <button className="bg-sky-600 text-white px-6 py-4 rounded-xl hover:bg-sky-700 transition-colors font-semibold flex items-center gap-2">
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Contact Methods */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">Get in Touch</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {contactMethods.map((method, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow">
              <div className={`w-16 h-16 bg-gradient-to-r ${method.color} rounded-full flex items-center justify-center text-white mx-auto mb-4`}>
                {method.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-800">{method.title}</h3>
              <p className="text-gray-600 mb-3">{method.description}</p>
              <p className="text-lg font-semibold text-gray-800 mb-4">{method.contact}</p>
              <button className="w-full bg-gray-100 text-gray-800 py-3 rounded-xl hover:bg-gray-200 transition-colors font-medium">
                {method.action}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Articles */}
      <section className="container mx-auto px-4 py-12 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-gray-800">Popular Help Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {popularArticles.map((article, index) => (
              <div key={index} className="border border-gray-200 rounded-2xl p-6 hover:border-sky-300 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-semibold text-gray-800">{article.title}</h3>
                  <span className="bg-sky-100 text-sky-800 text-sm px-3 py-1 rounded-full">
                    {article.category}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 text-sm">{article.reads} reads</span>
                  <button className="text-sky-600 hover:text-sky-700 font-medium flex items-center gap-2">
                    Read More <FaArrowRight className="text-sm" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">Frequently Asked Questions</h2>
          
          {filteredFAQs.length === 0 ? (
            <div className="text-center py-12">
              <FaQuestionCircle className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No results found</h3>
              <p className="text-gray-500">Try searching with different keywords or browse the categories above.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredFAQs.map((category, categoryIndex) => (
                <div key={categoryIndex} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-sky-500 to-blue-600 p-6">
                    <div className="flex items-center gap-3 text-white">
                      {category.icon}
                      <h3 className="text-xl font-semibold">{category.title}</h3>
                    </div>
                  </div>
                  <div className="p-6">
                    {category.questions.map((faq, faqIndex) => {
                      const globalIndex = `${categoryIndex}-${faqIndex}`;
                      return (
                        <div key={globalIndex} className="border-b border-gray-200 last:border-b-0">
                          <button
                            onClick={() => toggleFAQ(globalIndex)}
                            className="w-full text-left py-4 flex items-center justify-between hover:text-sky-600 transition-colors"
                          >
                            <span className="font-medium text-lg text-gray-800">{faq.question}</span>
                            <FaArrowRight 
                              className={`transform transition-transform ${
                                activeFAQ === globalIndex ? 'rotate-90 text-sky-600' : 'text-gray-400'
                              }`} 
                            />
                          </button>
                          {activeFAQ === globalIndex && (
                            <div className="pb-4">
                              <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                              <div className="flex gap-3 mt-4">
                                <button className="text-sm text-sky-600 hover:text-sky-700 font-medium">
                                  Was this helpful?
                                </button>
                                <button className="text-sm text-gray-500 hover:text-gray-700">
                                  Yes
                                </button>
                                <button className="text-sm text-gray-500 hover:text-gray-700">
                                  No
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Emergency Support */}
      <section className="container mx-auto px-4 py-12">
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-8 text-white text-center">
          <FaExclamationTriangle className="text-4xl mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Emergency Flight Support</h2>
          <p className="text-orange-100 mb-4 max-w-2xl mx-auto">
            For urgent issues with flights departing in the next 24 hours, including cancellations, delays, or missed connections.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-orange-600 px-8 py-3 rounded-xl font-semibold hover:bg-orange-50 transition-colors flex items-center justify-center gap-2">
              <FaPhone /> Emergency Hotline
            </button>
            <button className="border border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white hover:text-orange-600 transition-colors">
              Live Chat with Agent
            </button>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-gray-800 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <FaCheckCircle className="text-4xl mx-auto mb-4 text-green-400" />
          <h2 className="text-2xl font-bold mb-4">Still Need Help?</h2>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Our dedicated support team is ready to assist you with any questions or concerns about your flights and bookings.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-sky-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-sky-700 transition-colors">
              Contact Support Team
            </button>
            <Link 
              to="/" 
              className="border border-gray-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-gray-700 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Support;
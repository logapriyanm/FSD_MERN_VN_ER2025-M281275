import React from 'react'
import Airoplane from "../assets/Airoplane.jpeg"
import Safety from "../assets/Safety.webp"
import River from "../assets/River.jpeg"

const News = () => {
  const newsArticles = [
    {
      id: 1,
      title: 'New Destinations Added to Our Network',
      excerpt: 'We are excited to announce 10 new international destinations starting next month.',
      date: 'March 15, 2024',
      image: Airoplane
    },
    {
      id: 2,
      title: 'Enhanced Safety Measures for 2024',
      excerpt: 'Learn about our new safety protocols and how we are keeping passengers safe.',
      date: 'March 10, 2024',
      image: Safety
    },
    {
      id: 3,
      title: 'Summer Travel Deals - Save up to 40%',
      excerpt: 'Book your summer vacation now and enjoy incredible discounts on selected routes.',
      date: 'March 5, 2024',
      image: River
    }
  ]

  return (
    <div className='min-h-screen bg-gray-50 py-8'>
      <div className='container mx-auto px-4'>
        <h1 className='text-3xl font-bold mb-2'>Travel News & Updates</h1>
        <p className='text-gray-600 mb-8'>Stay updated with the latest travel information and offers</p>
        
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
          {newsArticles.map(article => (
            <article key={article.id} className='bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition duration-300'>
              <div className='w-full h-56 overflow-hidden'>
                <img 
                  src={article.image} 
                  alt={article.title}
                  className='w-full h-full object-cover'
                />
              </div>
              <div className='p-6'>
                <div className='text-sm text-gray-500 mb-2'>{article.date}</div>
                <h3 className='text-xl font-semibold mb-3'>{article.title}</h3>
                <p className='text-gray-600 mb-4'>{article.excerpt}</p>
                <button className='text-sky-600 font-semibold hover:text-sky-700 transition duration-200'>
                  Read More →
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

export default News

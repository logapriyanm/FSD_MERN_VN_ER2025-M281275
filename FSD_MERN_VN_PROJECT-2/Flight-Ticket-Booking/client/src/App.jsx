import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import SignupPage from "./pages/SignupPage"
import Home from './pages/Home'
import FlightSearch from './pages/FlightSearch'
import MyBookings from './pages/MyBookings'
import News from './pages/News'
import Support from './pages/Support'
import BookingConfirmation from './pages/BookingConfirmation'
import AdminDashboard from './pages/AdminDashboard'
import Profile from './pages/Profile'
import { TicketProvider } from './context/TicketContext'
import OAuthRedirect from './pages/OAuthRedirect'
import PaymentVerification from './components/PaymentVerification'

// Admin Components
import AdminOverview from './pages/admin/AdminOverview'
import AdminUsers from './pages/admin/AdminUsers'
import AdminFlights from './pages/admin/AdminFlights'
import AdminBookings from './pages/admin/AdminBookings'
import AdminReports from './pages/admin/AdminReports'
import AddFlight from './pages/admin/AddFlight'

function App() {
  return (
    <TicketProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="min-h-[calc(100vh-4rem)]">
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/login' element={<Login />} />
            <Route path='/signup' element={<SignupPage />} />
            <Route path='/flights' element={<FlightSearch />} />
            <Route path='/my-bookings' element={<MyBookings />} />
            <Route path='/news' element={<News />} />
            <Route path='/support' element={<Support />} />
            <Route path='/booking-confirmation' element={<BookingConfirmation />} />
            <Route path='/admin' element={<AdminDashboard />}>
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<AdminOverview />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="flights" element={<AdminFlights />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="add-flight" element={<AddFlight />} />
              <Route path="*" element={<Navigate to="overview" replace />} />
            </Route>
            <Route path='/profile' element={<Profile />} />
            <Route path='/oauth-redirect' element={<OAuthRedirect />} />
            <Route path="/verify-payment" element={<PaymentVerification />} />
            
            {/* Catch-all route for 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        
        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              theme: {
                primary: 'green',
                secondary: 'black',
              },
            },
          }}
        />
      </div>
    </TicketProvider>
  )
}

export default App
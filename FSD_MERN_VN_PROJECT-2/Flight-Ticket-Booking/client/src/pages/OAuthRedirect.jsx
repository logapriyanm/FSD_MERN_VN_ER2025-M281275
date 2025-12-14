import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTicket } from '../context/TicketContext';

const OAuthRedirect = () => {
  const navigate = useNavigate();
  const { login } = useTicket();

  useEffect(() => {
    const handleOAuthRedirect = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token');
      const error = urlParams.get('error');
      const success = urlParams.get('success');

      console.log("OAuth Redirect - Token:", !!token, "Error:", error, "Success:", success);

      if (token && success) {
        try {
          // Store token
          localStorage.setItem('token', token);
          
          // Decode token to get basic user info
          const payload = JSON.parse(atob(token.split('.')[1]));
          const user = {
            id: payload.id,
            name: payload.name,
            email: payload.email,
            role: payload.role
          };
          
          console.log("OAuth successful, logging in user:", user);
          
          // Login user
          login(user, token);
          
          // Redirect to home
          navigate('/', { replace: true });
        } catch (err) {
          console.error('Error processing OAuth redirect:', err);
          navigate('/login?error=oauth_processing_error');
        }
      } else if (error) {
        console.error('OAuth error:', error);
        navigate(`/login?error=${error}`);
      } else {
        console.error('OAuth redirect without token or error');
        navigate('/login?error=unknown_error');
      }
    };

    handleOAuthRedirect();
  }, [navigate, login]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-purple-700 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 shadow-2xl text-center max-w-md w-full mx-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Completing Google Sign In</h2>
        <p className="text-gray-600">Please wait while we sign you in...</p>
      </div>
    </div>
  );
};

export default OAuthRedirect;
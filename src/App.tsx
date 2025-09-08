import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import SignupModal from './components/SignupModal';
import SigninModal from './components/SigninModal';
import LandingPage from './components/LandingPage';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isSigninModalOpen, setIsSigninModalOpen] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Check if current route requires authentication
  const isProtectedRoute = ['/dashboard', '/sessions', '/availability'].includes(location.pathname);

  // Redirect unauthenticated users from protected routes
  useEffect(() => {
    if (isProtectedRoute && !isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isProtectedRoute, isAuthenticated, navigate]);

  const handleNavigateHome = () => {
    (!isAuthenticated) ?
     navigate('/') : navigate('/dashboard');
  };

  const handleNavigateToLanding = () => {
    navigate('/');
  };

  const handleOpenSignupModal = () => {
    setIsSignupModalOpen(true);
  };

  const handleCloseSignupModal = () => {
    setIsSignupModalOpen(false);
  };

  const handleOpenSigninModal = () => {
    setIsSigninModalOpen(true);
  };

  const handleCloseSigninModal = () => {
    setIsSigninModalOpen(false);
  };

  const handleSignIn = () => {
    setIsAuthenticated(true);
    navigate('/dashboard');
    setIsSigninModalOpen(false);
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
  };

  const handleNavigateToSessions = () => {
    navigate('/sessions');
  };

  const handleNavigateToAvailability = () => {
    navigate('/availability');
  };

  const handleSwitchToSignin = () => {
    setIsSignupModalOpen(false);
    setIsSigninModalOpen(true);
  };

  const handleSwitchToSignup = () => {
    setIsSigninModalOpen(false);
    setIsSignupModalOpen(true);
  };

  // Get current view from URL path
  const getCurrentView = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'dashboard';
    if (path === '/sessions') return 'sessions';
    if (path === '/availability') return 'availability';
    return 'landing';
  };

  // Render landing page for root route or protected routes when not authenticated
  const shouldShowLanding = location.pathname === '/' || (isProtectedRoute && !isAuthenticated);
  const isBookingPage = location.pathname.startsWith('/book/');

  return (
    <div className="min-h-screen bg-white">
      {!isBookingPage && (
        <Header 
          onNavigateHome={handleNavigateHome}
          onNavigateToLanding={handleNavigateToLanding}
          onNavigateToSessions={handleNavigateToSessions}
          onNavigateToAvailability={handleNavigateToAvailability}
          currentView={getCurrentView()}
          isAuthenticated={isAuthenticated}
          onOpenSigninModal={handleOpenSigninModal}
          onSignOut={handleSignOut}
        />
      )}
      
      {shouldShowLanding ? (
        <LandingPage onOpenSignupModal={handleOpenSignupModal} />
      ) : (
        <Outlet />
      )}

      <SignupModal 
        isOpen={isSignupModalOpen} 
        onClose={handleCloseSignupModal} 
        onSwitchToSignin={handleSwitchToSignin}
        onSignIn={handleSignIn}
      />
      <SigninModal 
        isOpen={isSigninModalOpen} 
        onClose={handleCloseSigninModal} 
        onSwitchToSignup={handleSwitchToSignup}
        onSignIn={handleSignIn}
      />
    </div>
  );
}

export default App;
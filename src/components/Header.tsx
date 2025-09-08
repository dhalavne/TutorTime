import React, { useState } from 'react';
import { Menu, X, GraduationCap } from 'lucide-react';

interface HeaderProps {
  onNavigateHome: () => void;
  onNavigateToLanding: () => void;
  onNavigateToSessions: () => void;
  onNavigateToAvailability: () => void;
  currentView: 'landing' | 'dashboard' | 'sessions' | 'availability';
  isAuthenticated: boolean;
  onOpenSigninModal: () => void;
  onSignOut: () => void;
}

const Header = ({ onNavigateHome, onNavigateToLanding, onNavigateToSessions, onNavigateToAvailability, currentView, isAuthenticated, onOpenSigninModal, onSignOut }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="mx-8 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <button 
              onClick={onNavigateToLanding}
              className="text-xl font-bold text-[#2C3E50] hover:text-[#34495E] transition-colors"
            >
              TutorTime
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            {isAuthenticated ? (
              <>
                <button 
                  onClick={onNavigateHome}
                  className={`font-medium transition-colors ${
                    currentView === 'dashboard' 
                      ? 'text-[#E74C3C]' 
                      : 'text-[#34495E] hover:text-[#2C3E50]'
                  }`}
                >
                  Dashboard
                </button>
                <button 
                  onClick={onNavigateToAvailability}
                  className={`font-medium transition-colors ${
                    currentView === 'availability' 
                      ? 'text-[#E74C3C]' 
                      : 'text-[#34495E] hover:text-[#2C3E50]'
                  }`}
                >
                  Availability
                </button>
                <button 
                  onClick={onNavigateToSessions}
                  className={`font-medium transition-colors ${
                    currentView === 'sessions' 
                      ? 'text-[#E74C3C]' 
                      : 'text-[#34495E] hover:text-[#2C3E50]'
                  }`}
                >
                  Sessions
                </button>
                <button className="text-[#34495E] hover:text-[#2C3E50] font-medium transition-colors">
                  Settings
                </button>
                <button 
                  onClick={onSignOut}
                  className="bg-[#E74C3C] hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 ml-2"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={onOpenSigninModal}
                  className="text-[#34495E] hover:text-[#2C3E50] font-medium transition-colors"
                >
                  Sign in
                </button>
              </>
            )}
          </nav>
          <button
            className="md:hidden p-2 text-[#34495E]"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden pb-4">
            <nav className="flex flex-col space-y-4">
              {isAuthenticated ? (
                <>
                  <button 
                    onClick={() => {
                      onNavigateHome();
                      setIsMenuOpen(false);
                    }}
                    className={`text-left font-medium transition-colors ${
                      currentView === 'dashboard' 
                        ? 'text-[#E74C3C] font-bold' 
                        : 'text-[#34495E] hover:text-[#2C3E50]'
                    }`}
                  >
                    Dashboard
                  </button>
                  <button 
                    onClick={() => {
                      onNavigateToAvailability();
                      setIsMenuOpen(false);
                    }}
                    className={`font-medium transition-colors text-left ${
                      currentView === 'availability' 
                        ? 'text-[#E74C3C] font-bold' 
                        : 'text-[#34495E] hover:text-[#2C3E50]'
                    }`}
                  >
                    Availability
                  </button>
                  <button 
                    onClick={() => {
                      onNavigateToSessions();
                      setIsMenuOpen(false);
                    }}
                    className={`font-medium transition-colors text-left ${
                      currentView === 'sessions' 
                        ? 'text-[#E74C3C] font-bold' 
                        : 'text-[#34495E] hover:text-[#2C3E50]'
                    }`}
                  >
                    Sessions
                  </button>
                  <button className="text-[#34495E] hover:text-[#2C3E50] font-medium transition-colors text-left">
                    Settings
                  </button>
                  <button 
                    onClick={() => {
                      onSignOut();
                      setIsMenuOpen(false);
                    }}
                    className="bg-[#E74C3C] hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 text-left w-fit"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <a 
                    href="/book"
                    onClick={() => setIsMenuOpen(false)}
                    className="text-[#34495E] hover:text-[#2C3E50] font-medium transition-colors text-left"
                  >
                    Find Tutors
                  </a>
                  <button 
                    onClick={() => {
                      onOpenSigninModal();
                      setIsMenuOpen(false);
                    }}
                    className="text-[#34495E] hover:text-[#2C3E50] font-medium transition-colors text-left"
                  >
                    Sign in
                  </button>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
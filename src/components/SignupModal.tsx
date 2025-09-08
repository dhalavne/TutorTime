import React, { useState } from 'react';
import { X, User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToSignin: () => void;
  onSignIn?: () => void;
}

const SignupModal = ({ isOpen, onClose, onSwitchToSignin, onSignIn }: SignupModalProps) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // Sign up the user with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (authError) {
        throw authError;
      }

      if (authData.user) {
        // Insert tutor data into the tutors table
        const { error: insertError } = await supabase
          .from('tutors')
          .insert({
            id: authData.user.id,
            name: formData.name,
            email: formData.email,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          });

        if (insertError) {
          throw insertError;
        }

        // Show signing in modal
        setIsSigningIn(true);
        
        // Wait a moment to show the signing in state
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Success - sign in the user
        if (onSignIn) {
          onSignIn();
          onClose();
        }
        
        
        
        // Reset form
        setFormData({ name: '', email: '', password: '' });
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      if (err.message === 'User already registered') {
        setError('This email is already registered. Please sign in instead, or use a different email address.');
      } else {
        setError(err.message || 'An error occurred during signup. Please try again.');
      }
    } finally {
      setIsLoading(false);
      setIsSigningIn(false);
    }
  };

  if (!isOpen) return null;

  // Show signing in modal
  if (isSigningIn) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
        <div className="bg-white rounded-2xl shadow-2xl p-12 text-center w-full max-w-lg">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 border-4 border-[#E74C3C] border-t-transparent rounded-full animate-spin"></div>
            <h2 className="text-3xl font-bold text-[#2C3E50]">Signing In...</h2>
          </div>
          <p className="text-lg text-[#7F8C8D]">Welcome to TutorTime!</p>
        </div>
      </div>
    );
  }
  return (
   <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div>
            <h2 className="text-2xl font-bold text-[#2C3E50]">Create Account</h2>
            <p className="text-[#7F8C8D] text-sm mt-1">Start your tutoring journey today</p>
          </div>
          <button
            onClick={onClose}
            className="text-[#7F8C8D] hover:text-[#2C3E50] transition-colors p-1"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            {/* Name Field */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#2C3E50] mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#7F8C8D]" />
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent transition-all duration-200 text-[#2C3E50]"
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#2C3E50] mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#7F8C8D]" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent transition-all duration-200 text-[#2C3E50]"
                  placeholder="Enter your email address"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#2C3E50] mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#7F8C8D]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  minLength={6}
                  className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent transition-all duration-200 text-[#2C3E50]"
                  placeholder="Create a secure password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#7F8C8D] hover:text-[#2C3E50] transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              <p className="text-xs text-[#7F8C8D] mt-1">Must be at least 6 characters long</p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#E74C3C] hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed mt-6"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Creating Account...</span>
              </div>
            ) : (
              'Create Free Account'
            )}
          </button>

          {/* Terms */}
          <p className="text-xs text-[#7F8C8D] text-center mt-4">
            By creating an account, you agree to our{' '}
            <a href="#" className="text-[#E74C3C] hover:underline">Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="text-[#E74C3C] hover:underline">Privacy Policy</a>
          </p>

          {/* Switch to Signin */}
          <p className="text-sm text-[#7F8C8D] text-center mt-4">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToSignin}
              className="text-[#E74C3C] hover:underline font-medium"
            >
              Sign in here
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default SignupModal;
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Mail, Phone, MessageSquare, Check, ArrowLeft, Globe } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getUserTimezone, formatTimeWithTimezone, getTimezoneAbbreviation } from '../utils/timezone';
import type { Tutor, SessionType, Availability, Booking } from '../lib/supabase';

interface ClientBookingPageProps {
  tutorId: string;
}

const ClientBookingPage = ({ tutorId }: ClientBookingPageProps) => {
  const [tutor, setTutor] = useState<Tutor | null>(null);
  const [sessions, setSessions] = useState<SessionType[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [tutorTimezone, setTutorTimezone] = useState<string>('UTC');
  
  // Booking form state
  const [selectedSession, setSelectedSession] = useState<SessionType | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [studentInfo, setStudentInfo] = useState({
    name: '',
    email: '',
    phone: '',
    notes: ''
  });
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingId, setBookingId] = useState<string>('');
  const [userTimezone, setUserTimezone] = useState<string>('');

  // Fetch tutor data and availability
  useEffect(() => {
    // Detect user's timezone
    setUserTimezone(getUserTimezone());
    fetchTutorData();
  }, [tutorId]);

  const fetchTutorData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch tutor info
      const { data: tutorData, error: tutorError } = await supabase
        .from('tutors')
        .select('*')
        .eq('id', tutorId)
        .single();

      if (tutorError) throw tutorError;
      setTutor(tutorData);
      setTutorTimezone(tutorData.timezone || 'UTC');

      // Fetch session types
      const { data: sessionsData, error: sessionsError } = await supabase
        .from('sessions')
        .select('*')
        .eq('tutor_id', tutorId)
        .eq('status', 'scheduled');

      if (sessionsError) throw sessionsError;
      setSessions(sessionsData || []);

      // Fetch availability
      const { data: availabilityData, error: availabilityError } = await supabase
        .from('availability')
        .select('*')
        .eq('tutor_id', tutorId);

      if (availabilityError) throw availabilityError;
      setAvailability(availabilityData || []);

      // Fetch existing bookings
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')
        .eq('tutor_id', tutorId)
        .eq('status', 'confirmed')
        .gte('booking_date', new Date().toISOString().split('T')[0]); // Only future bookings

      if (bookingsError) throw bookingsError;
      setBookings(bookingsData || []);

    } catch (err: any) {
      console.error('Error fetching tutor data:', err);
      setError(err.message || 'Failed to load tutor information');
    } finally {
      setLoading(false);
    }
  };

  // Get available time slots for a specific date and session
  const getAvailableTimeSlots = (date: string, session: SessionType) => {
    const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
    
    // Get availability for this day
    const dayAvailability = availability.filter(slot => slot.day_of_week === dayOfWeek);
    
    if (dayAvailability.length === 0) return [];

    // Get existing bookings for this date
    const dateBookings = bookings.filter(booking => booking.booking_date === date);

    const availableSlots: string[] = [];

    dayAvailability.forEach(slot => {
      const startHour = parseInt(slot.start_time.split(':')[0]);
      const startMinute = parseInt(slot.start_time.split(':')[1]);
      const endHour = parseInt(slot.end_time.split(':')[0]);
      const endMinute = parseInt(slot.end_time.split(':')[1]);
      
      // Convert to minutes for easier calculation
      const slotStartMinutes = startHour * 60 + startMinute;
      const slotEndMinutes = endHour * 60 + endMinute;
      
      // Generate 30-minute slots within availability window
      for (let minutes = slotStartMinutes; minutes < slotEndMinutes; minutes += 30) {
        const sessionEndMinutes = minutes + session.duration;
        
        // Check if session fits within availability window
        if (sessionEndMinutes > slotEndMinutes) continue;
        
        const timeSlot = `${Math.floor(minutes / 60).toString().padStart(2, '0')}:${(minutes % 60).toString().padStart(2, '0')}`;
        const endTimeSlot = `${Math.floor(sessionEndMinutes / 60).toString().padStart(2, '0')}:${(sessionEndMinutes % 60).toString().padStart(2, '0')}`;
        
        // Check if this slot conflicts with existing bookings
        const hasConflict = dateBookings.some(booking => {
          return (timeSlot < booking.end_time && endTimeSlot > booking.start_time);
        });

        if (!hasConflict) {
          availableSlots.push(timeSlot);
        }
      }
    });

    return availableSlots;
  };

  // Get next 14 days for booking
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    
    return dates;
  };

  const handleBooking = async () => {
    if (!selectedSession || !selectedDate || !selectedTime || !studentInfo.name || !studentInfo.email) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setIsBooking(true);
      setError('');

      // Calculate end time
      const startMinutes = parseInt(selectedTime.split(':')[0]) * 60 + parseInt(selectedTime.split(':')[1]);
      const endMinutes = startMinutes + selectedSession.duration;
      const endTimeStr = `${Math.floor(endMinutes / 60).toString().padStart(2, '0')}:${(endMinutes % 60).toString().padStart(2, '0')}`;

      // Create booking
      const { data, error: bookingError } = await supabase
        .from('bookings')
        .insert({
          tutor_id: tutorId,
          session_id: selectedSession.id,
          student_name: studentInfo.name,
          student_email: studentInfo.email,
          student_phone: studentInfo.phone || null,
          booking_date: selectedDate,
          start_time: selectedTime,
          end_time: endTimeStr,
          notes: studentInfo.notes || null,
          status: 'confirmed'
        })
        .select()
        .single();

      if (bookingError) throw bookingError;

      setBookingId(data.id);
      setBookingSuccess(true);
      
      // Refresh bookings
      fetchTutorData();

    } catch (err: any) {
      console.error('Error creating booking:', err);
      setError(err.message || 'Failed to create booking');
    } finally {
      setIsBooking(false);
    }
  };

  const formatTime = (time: string) => {
    if (!selectedDate || !userTimezone || !tutorTimezone) {
      // Fallback to simple formatting if no date/timezone context
      const [hour, minute] = time.split(':');
      const hourNum = parseInt(hour);
      const ampm = hourNum >= 12 ? 'PM' : 'AM';
      const displayHour = hourNum === 0 ? 12 : hourNum > 12 ? hourNum - 12 : hourNum;
      return `${displayHour}:${minute} ${ampm}`;
    }
    
    // Convert from tutor's timezone to user's timezone
    const convertedTime = convertTimeToTimezone(time, selectedDate, tutorTimezone, userTimezone);
    return formatTimeWithTimezone(convertedTime, selectedDate, userTimezone);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#ECF0F1] py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#E74C3C] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#34495E]">Loading booking information...</p>
        </div>
      </div>
    );
  }

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-[#ECF0F1] py-8 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full mx-4 text-center">
          <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-[#2C3E50] mb-4">Booking Confirmed!</h2>
          <p className="text-[#34495E] mb-6">
            Your session with {tutor?.name} has been successfully booked for{' '}
            {formatDate(selectedDate)} at {formatTime(selectedTime)}.
          </p>
          <div className="bg-[#ECF0F1] p-4 rounded-lg mb-6">
            <p className="text-sm text-[#7F8C8D]">Booking Reference</p>
            <p className="font-mono text-[#2C3E50] font-bold">{bookingId.slice(0, 8).toUpperCase()}</p>
          </div>
          <p className="text-sm text-[#7F8C8D]">
            You will receive a confirmation email shortly with all the details.
          </p>
        </div>
      </div>
    );
  }

  if (error && !tutor) {
    return (
      <div className="min-h-screen bg-[#ECF0F1] py-8 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full mx-4 text-center">
          <div className="bg-red-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <ArrowLeft className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-[#2C3E50] mb-4">Tutor Not Found</h2>
          <p className="text-[#34495E] mb-6">
            The tutor you're looking for is not available or the link may be incorrect.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#ECF0F1] pt-8 pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <h1 className="text-4xl font-bold text-[#2C3E50] mb-2">Book a Session</h1>
          <p className="text-xl text-[#34495E]">with {tutor?.name}</p>
          {userTimezone && (
            <div className="flex items-center justify-center mt-4 text-sm text-[#7F8C8D]">
              <Globe className="h-4 w-4 mr-2" />
              <span>Times shown in your timezone: {getTimezoneAbbreviation(userTimezone)}</span>
            </div>
          )}
          <div className="w-24 h-1 bg-[#E74C3C] mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p className="font-medium">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Session Selection */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-[#2C3E50] mb-6 flex items-center">
              <Calendar className="h-6 w-6 mr-2 text-[#E74C3C]" />
              Select a Session Type
            </h2>
            {sessions.length > 0 ? (
              <div className="space-y-4">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => setSelectedSession(session)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 ${
                      selectedSession?.id === session.id
                        ? 'border-[#E74C3C] bg-red-50 shadow-md'
                        : 'border-gray-200 hover:border-[#E74C3C] hover:bg-red-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-[#2C3E50] text-lg">{session.subject}</h3>
                      <span className="text-2xl font-bold text-[#E74C3C]">${session.price}</span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-[#7F8C8D]">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{session.duration} min</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <User className="h-4 w-4" />
                        <span>{session.session_type === 'one-on-one' ? '1-on-1' : 'Group'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-[#BDC3C7] mx-auto mb-4" />
                <p className="text-[#7F8C8D]">No sessions available at the moment.</p>
              </div>
            )}
          </div>

          {/* Date & Time Selection */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-[#2C3E50] mb-6 flex items-center">
              <Clock className="h-6 w-6 mr-2 text-[#E74C3C]" />
              Select Date & Time
            </h2>
            
            {!selectedSession ? (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-[#BDC3C7] mx-auto mb-4" />
                <p className="text-[#7F8C8D]">Please select a session type first.</p>
              </div>
            ) : (
              <>
                {/* Date Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[#2C3E50] mb-3">Choose Date</label>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                    {getAvailableDates().map((date) => {
                      const hasAvailability = getAvailableTimeSlots(date, selectedSession).length > 0;
                      return (
                        <button
                          key={date}
                          onClick={() => setSelectedDate(date)}
                          disabled={!hasAvailability}
                          className={`p-3 rounded-lg text-sm transition-all duration-300 ${
                            selectedDate === date
                              ? 'bg-[#E74C3C] text-white shadow-md'
                              : hasAvailability
                              ? 'bg-[#ECF0F1] hover:bg-[#E74C3C] hover:text-white text-[#2C3E50]'
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          {new Date(date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            weekday: 'short'
                          })}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Selection */}
                {selectedDate && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-[#2C3E50] mb-3">
                      Choose Time {userTimezone && `(${getTimezoneAbbreviation(userTimezone)})`}
                    </label>
                    <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                      {getAvailableTimeSlots(selectedDate, selectedSession).map((time) => (
                        <button
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className={`p-2 rounded-lg text-sm transition-all duration-300 ${
                            selectedTime === time
                              ? 'bg-[#E74C3C] text-white shadow-md'
                              : 'bg-[#ECF0F1] hover:bg-[#E74C3C] hover:text-white text-[#2C3E50]'
                          }`}
                        >
                          {formatTime(time)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Student Information Form */}
        {selectedSession && selectedDate && selectedTime && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mt-8">
            <h2 className="text-xl font-bold text-[#2C3E50] mb-6 flex items-center">
              <User className="h-6 w-6 mr-2 text-[#E74C3C]" />
              Your Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#7F8C8D]" />
                  <input
                    type="text"
                    value={studentInfo.name}
                    onChange={(e) => setStudentInfo({...studentInfo, name: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#7F8C8D]" />
                  <input
                    type="email"
                    value={studentInfo.email}
                    onChange={(e) => setStudentInfo({...studentInfo, email: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                    placeholder="Enter your email address"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                  Phone Number (Optional)
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#7F8C8D]" />
                  <input
                    type="tel"
                    value={studentInfo.phone}
                    onChange={(e) => setStudentInfo({...studentInfo, phone: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                    placeholder="Enter your phone number"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                  Notes (Optional)
                </label>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-3 h-5 w-5 text-[#7F8C8D]" />
                  <textarea
                    value={studentInfo.notes}
                    onChange={(e) => setStudentInfo({...studentInfo, notes: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent resize-none"
                    rows={3}
                    placeholder="Any specific topics or questions?"
                  />
                </div>
              </div>
            </div>

            {/* Booking Summary */}
            <div className="bg-[#ECF0F1] p-6 rounded-lg mt-6">
              <h3 className="font-bold text-[#2C3E50] mb-4 text-lg">Booking Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-[#7F8C8D] mb-1">Session</p>
                  <p className="font-semibold text-[#2C3E50]">{selectedSession.subject} ({selectedSession.session_type})</p>
                </div>
                <div>
                  <p className="text-[#7F8C8D] mb-1">Date</p>
                  <p className="font-semibold text-[#2C3E50]">{formatDate(selectedDate)}</p>
                </div>
                <div>
                  <p className="text-[#7F8C8D] mb-1">Time</p>
                  <p className="font-semibold text-[#2C3E50]">
                    {formatTime(selectedTime)} - {formatTime(
                      (() => {
                        const startMinutes = parseInt(selectedTime.split(':')[0]) * 60 + parseInt(selectedTime.split(':')[1]);
                        const endMinutes = startMinutes + selectedSession.duration;
                        return `${Math.floor(endMinutes / 60).toString().padStart(2, '0')}:${(endMinutes % 60).toString().padStart(2, '0')}`;
                      })()
                    )} {userTimezone && `(${getTimezoneAbbreviation(userTimezone)})`}
                  </p>
                </div>
                <div>
                  <p className="text-[#7F8C8D] mb-1">Total Price</p>
                  <p className="font-bold text-[#E74C3C] text-lg">${selectedSession.price}</p>
                </div>
              </div>
            </div>

            {/* Book Button */}
            <button
              onClick={handleBooking}
              disabled={isBooking || !studentInfo.name || !studentInfo.email}
              className="w-full bg-[#E74C3C] hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed mt-6 text-lg"
            >
              {isBooking ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Booking Session...</span>
                </div>
              ) : (
                `Confirm Booking - $${selectedSession.price}`
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientBookingPage;
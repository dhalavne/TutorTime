import React, { useState } from 'react';
import { Calendar, Clock, Plus, Edit, Trash2, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Availability as AvailabilityType } from '../lib/supabase';

interface TimeBlock {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
}

interface EditingBlock {
  day: string;
  startTime: string;
  endTime: string;
}

const Availability = () => {
  const [availabilityBlocks, setAvailabilityBlocks] = useState<TimeBlock[]>([
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingBlock, setEditingBlock] = useState<EditingBlock>({
    day: '',
    startTime: '09:00',
    endTime: '10:00'
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionDirection, setTransitionDirection] = useState<'left' | 'right'>('right');

  // Fetch availability data on component mount
  React.useEffect(() => {
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      setError('');

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setError('Please sign in to view availability');
        return;
      }

      // Fetch availability for current tutor
      const { data, error: fetchError } = await supabase
        .from('availability')
        .select('*')
        .eq('tutor_id', user.id)
        .order('day_of_week')
        .order('start_time');

      if (fetchError) {
        throw fetchError;
      }

      // Convert database format to component format
      const blocks: TimeBlock[] = (data || []).map((item: AvailabilityType) => ({
        id: item.id,
        day: item.day_of_week,
        startTime: item.start_time,
        endTime: item.end_time
      }));

      setAvailabilityBlocks(blocks);
    } catch (err: any) {
      console.error('Error fetching availability:', err);
      setError(err.message || 'Failed to load availability');
    } finally {
      setLoading(false);
    }
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const timeSlots = Array.from({ length: 48 }, (_, i) => {
    const totalMinutes = i * 30;
    const hour = Math.floor(totalMinutes / 60).toString().padStart(2, '0');
    const minute = (totalMinutes % 60).toString().padStart(2, '0');
    return `${hour}:${minute}`;
  });

  // Get the current week's dates
  const getWeekDates = () => {
    const dates = [];
    const startOfWeek = new Date(currentWeekStart);
    
    // Find Monday of current week
    const day = startOfWeek.getDay();
    console.log(day);
    console.log(startOfWeek.getDate());
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    
    return dates;
  };

  const weekDates = getWeekDates();

  const formatDate = (date: Date) => {
    return date.getDate().toString();
  };

  const formatFullDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const navigateWeek = async (direction: 'prev' | 'next') => {
    if (isTransitioning) return; // Prevent multiple clicks during transition
    
    setIsTransitioning(true);
    setTransitionDirection(direction === 'next' ? 'right' : 'left');
    
    // Wait for slide out animation
    await new Promise(resolve => setTimeout(resolve, 150));
    
    // Update the week
    const newDate = new Date(currentWeekStart);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeekStart(newDate);
    
    // Wait for slide in animation
    await new Promise(resolve => setTimeout(resolve, 150));
    
    setIsTransitioning(false);
  };

  const handleDayClick = (day: string) => {
    setSelectedDay(day);
    setEditingBlock({
      day,
      startTime: '09:00',
      endTime: '10:00'
    });
    setEditingId(null);
    setIsEditing(true);
  };

  const handleEditBlock = (block: TimeBlock) => {
    setEditingBlock({
      day: block.day,
      startTime: block.startTime,
      endTime: block.endTime
    });
    setEditingId(block.id);
    setSelectedDay(block.day);
    setIsEditing(true);
  };

  const handleSaveBlock = async () => {
    setErrorMessage(''); // Clear any previous errors
    
    if (editingBlock.startTime >= editingBlock.endTime) {
      setErrorMessage('End time must be after start time');
      return;
    }

    // Check for overlaps with existing blocks on the same day
    const existingBlocks = availabilityBlocks.filter(block => 
      block.day === editingBlock.day && block.id !== editingId
    );

    const newStart = editingBlock.startTime;
    const newEnd = editingBlock.endTime;

    const hasOverlap = existingBlocks.some(block => {
      const existingStart = block.startTime;
      const existingEnd = block.endTime;
      
      // Check if new block overlaps with existing block
      // Overlap occurs if: new start < existing end AND new end > existing start
      return newStart < existingEnd && newEnd > existingStart;
    });

    if (hasOverlap) {
      setErrorMessage('This time slot overlaps with an existing availability block. Please choose a different time.');
      return;
    }

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setErrorMessage('Please sign in to save availability');
        return;
      }

      if (editingId) {
        // Update existing block
        const { data, error: updateError } = await supabase
          .from('availability')
          .update({
            day_of_week: editingBlock.day,
            start_time: editingBlock.startTime,
            end_time: editingBlock.endTime
          })
          .eq('id', editingId)
          .eq('tutor_id', user.id)
          .select()
          .single();

        if (updateError) {
          throw updateError;
        }

        // Update local state
        setAvailabilityBlocks(blocks =>
          blocks.map(block =>
            block.id === editingId
              ? { ...block, ...editingBlock }
              : block
          )
        );
      } else {
        // Add new block
        const { data, error: insertError } = await supabase
          .from('availability')
          .insert({
            tutor_id: user.id,
            day_of_week: editingBlock.day,
            start_time: editingBlock.startTime,
            end_time: editingBlock.endTime
          })
          .select()
          .single();

        if (insertError) {
          throw insertError;
        }

        // Add to local state
        const newBlock: TimeBlock = {
          id: data.id,
          day: data.day_of_week,
          startTime: data.start_time,
          endTime: data.end_time
        };
        setAvailabilityBlocks(blocks => [...blocks, newBlock]);
      }

      setIsEditing(false);
      setSelectedDay(null);
      setEditingId(null);
      setErrorMessage(''); // Clear error on successful save
    } catch (err: any) {
      console.error('Error saving availability:', err);
      setErrorMessage(err.message || 'Failed to save availability');
    }
  };

  const handleDeleteBlock = async (id: string) => {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setError('Please sign in to delete availability');
        return;
      }

      // Delete from database
      const { error: deleteError } = await supabase
        .from('availability')
        .delete()
        .eq('id', id)
        .eq('tutor_id', user.id);

      if (deleteError) {
        throw deleteError;
      }

      // Remove from local state
      setAvailabilityBlocks(blocks => blocks.filter(block => block.id !== id));
    } catch (err: any) {
      console.error('Error deleting availability:', err);
      setError(err.message || 'Failed to delete availability');
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSelectedDay(null);
    setEditingId(null);
    setErrorMessage(''); // Clear error on cancel
  };

  const getBlocksForDay = (day: string) => {
    return availabilityBlocks.filter(block => block.day === day);
  };

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum === 0 ? 12 : hourNum > 12 ? hourNum - 12 : hourNum;
    return `${displayHour}:${minute} ${ampm}`;
  };

  const handleImportGoogleCalendar = () => {
    // Placeholder for Google Calendar import functionality
    alert('Google Calendar import functionality would be implemented here');
  };

  return (
    <div className="h-screen bg-[#ECF0F1] py-4 overflow-hidden">
      <div className="mx-8 h-full px-4 sm:px-6 lg:px-8 flex flex-col">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-[#E74C3C] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-[#34495E]">Loading availability...</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Header */}
        {!loading && (
          <div className="flex justify-between items-center mb-4 flex-shrink-0">
            <div>
              <h1 className="text-3xl font-bold text-[#2C3E50]">Availability</h1>
              <p className="text-[#34495E] mt-2">Set your weekly availability for tutoring sessions</p>
            </div>
            <button 
              onClick={handleImportGoogleCalendar}
              className="bg-[#3498DB] hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
            >
              <Download className="h-5 w-5" />
              <span>Import Google Calendar</span>
            </button>
          </div>
        )}

        {/* Weekly Calendar */}
        {!loading && (
          <div className="bg-white rounded-2xl shadow-lg p-4 flex-1 flex flex-col overflow-hidden">
            <div className="flex justify-between items-center mb-4 flex-shrink-0">
              <h2 className="text-xl font-bold text-[#2C3E50]">Weekly Schedule</h2>
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => navigateWeek('prev')}
                  className="text-[#34495E] hover:text-[#2C3E50] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isTransitioning}
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-[#2C3E50] font-medium">
                  {formatFullDate(weekDates[0])} - {formatFullDate(weekDates[6])}
                </span>
                <button 
                  onClick={() => navigateWeek('next')}
                  className="text-[#34495E] hover:text-[#2C3E50] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isTransitioning}
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="relative flex-1 overflow-hidden">
              <div 
                className={`grid grid-cols-1 md:grid-cols-7 gap-1 h-full transition-transform duration-300 ease-in-out ${
                  isTransitioning 
                    ? transitionDirection === 'left' 
                      ? 'transform translate-x-full' 
                      : 'transform -translate-x-full'
                    : 'transform translate-x-0'
                }`}
              >
                {daysOfWeek.map((day, index) => (
                  <div key={day} className="border border-gray-200 rounded-lg flex flex-col overflow-hidden">
                    {/* Day Header */}
                    <div className="bg-[#ECF0F1] p-2 rounded-t-lg flex-shrink-0">
                      <div className="text-center">
                        <h3 className="font-semibold text-[#2C3E50] text-sm">{day}</h3>
                        <p className="text-xs text-[#7F8C8D] mt-1">{formatDate(weekDates[index])}</p>
                      </div>
                    </div>

                    {/* Day Content */}
                    <div className="p-2 flex-1 overflow-y-auto">
                      {/* Add Availability Button */}
                      <button
                        onClick={() => handleDayClick(day)}
                        className="w-full mb-2 border-2 border-dashed border-[#BDC3C7] hover:border-[#E74C3C] text-[#7F8C8D] hover:text-[#E74C3C] py-1 px-2 rounded-lg transition-all duration-300 flex items-center justify-center space-x-1"
                      >
                        <Plus className="h-3 w-3" />
                        <span className="text-xs">Add Time</span>
                      </button>

                      {/* Existing Time Blocks */}
                      <div className="space-y-1">
                        {getBlocksForDay(day).map((block) => (
                          <div
                            key={block.id}
                            className="bg-[#E74C3C] text-white p-1.5 rounded text-xs group hover:bg-red-600 transition-colors"
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-medium text-xs">
                                  {formatTime(block.startTime)} - {formatTime(block.endTime)}
                                </div>
                              </div>
                              <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => handleEditBlock(block)}
                                  className="text-white hover:text-gray-200 transition-colors"
                                >
                                  <Edit className="h-2.5 w-2.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteBlock(block.id)}
                                  className="text-white hover:text-gray-200 transition-colors"
                                >
                                  <Trash2 className="h-2.5 w-2.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Edit Time Block Modal */}
        {isEditing && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-[#2C3E50]">
                  {editingId ? 'Edit' : 'Add'} Availability - {editingBlock.day}
                </h2>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                      Start Time
                    </label>
                    <select
                      value={editingBlock.startTime}
                      onChange={(e) => setEditingBlock({...editingBlock, startTime: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                    >
                      {timeSlots.map(time => (
                        <option key={time} value={time}>{formatTime(time)}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                      End Time
                    </label>
                    <select
                      value={editingBlock.endTime}
                      onChange={(e) => setEditingBlock({...editingBlock, endTime: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                    >
                      
                      {timeSlots.map(time => (
                        <option key={time} value={time}>{formatTime(time)}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Error Message */}
                {errorMessage && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    <p className="text-sm font-medium">{errorMessage}</p>
                  </div>
                )}

                <div className="flex justify-end space-x-4 mt-6">
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2 text-[#34495E] hover:text-[#2C3E50] font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveBlock}
                    className="bg-[#E74C3C] hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg transition-all duration-300"
                  >
                    {editingId ? 'Update' : 'Add'} Availability
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Availability;
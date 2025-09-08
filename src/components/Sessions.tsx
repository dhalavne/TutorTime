import React, { useState, useEffect } from 'react';
import { Plus, Clock, Users, DollarSign, BookOpen, Edit, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SessionType {
  id: string;
  tutor_id: string;
  subject: string;
  session_type: 'one-on-one' | 'group';
  duration: number;
  price: number;
  capacity: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

const Sessions = () => {
  const [sessions, setSessions] = useState<SessionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [isAddingSessionType, setIsAddingSessionType] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [sessionToEdit, setSessionToEdit] = useState<SessionType | null>(null);
  const [newSessionType, setNewSessionType] = useState({
    subject: '',
    session_type: 'one-on-one' as 'one-on-one' | 'group',
    duration: 60,
    price: 0,
    capacity: 1,
    status: 'scheduled' as 'scheduled' | 'completed' | 'cancelled'
  });

  // Fetch session types from database
  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      setError('');

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setError('Please sign in to view sessions');
        return;
      }

      // Fetch sessions for current tutor
      const { data, error: fetchError } = await supabase
        .from('sessions')
        .select('*')
        .eq('tutor_id', user.id)
       
      if (fetchError) {
        throw fetchError;
      }

      setSessions(data || []);
    } catch (err: any) {
      console.error('Error fetching sessions:', err);
      setError(err.message || 'Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSession = async () => {
    if (!newSessionType.subject || newSessionType.price < 0 || newSessionType.capacity <= 0) {
      setError('Please fill in all required fields correctly');
      return;
    }

    try {
      setError('');
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setError('Please sign in to create sessions');
        return;
      }

      // Insert new session
      const { data, error: insertError } = await supabase
        .from('sessions')
        .insert({
          tutor_id: user.id,
          ...newSessionType
        })
        .select()
        .single();

      if (insertError) {
        throw insertError;
      }

      // Add to local state
      setSessions([...sessions, data]);
      
      // Reset form
      setNewSessionType({
        subject: '',
        session_type: 'one-on-one' as 'one-on-one' | 'group',
        duration: 60,
        price: 0,
        capacity: 1,
        status: 'scheduled' as 'scheduled' | 'completed' | 'cancelled'
      });
      setIsAddingSessionType(false);
    } catch (err: any) {
      console.error('Error creating session:', err);
      setError(err.message || 'Failed to create session');
    }
  };

  const handleDeleteSession = async (id: string) => {
    try {
      setError('');
      setLoading(true);
      
      // Get current user to ensure they own this session
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setError('Please sign in to delete sessions');
        return;
      }
      
      // Debug: Log the user ID and session being deleted
      console.log('Current user ID:', user.id);
      console.log('Attempting to delete session ID:', id);
      
      // First, check if the session exists and belongs to the user
      const { data: sessionCheck, error: checkError } = await supabase
        .from('sessions')
        .select('id, tutor_id')
        .eq('id', id)
        .single();
      
      if (checkError) {
        console.error('Error checking session:', checkError);
        throw new Error('Session not found');
      }
      
      console.log('Session found:', sessionCheck);
      
      if (sessionCheck.tutor_id !== user.id) {
        throw new Error('You do not have permission to delete this session');
      }
      
      // Delete the session with additional security check
      const { data, error: deleteError } = await supabase
        .from('sessions')
        .delete()
        .eq('id', id)
        .select(); // Return deleted rows to confirm deletion

      if (deleteError) {
        console.error('Delete error:', deleteError);
        throw deleteError;
      }

      // Check if any rows were actually deleted
      if (!data || data.length === 0) {
        throw new Error('Session not found or you do not have permission to delete it');
      }

      // Remove from local state
      setSessions(sessions.filter(session => session.id !== id));
      
      console.log('Session deleted successfully:', data);
    } catch (err: any) {
      console.error('Error deleting session:', err);
      setError(err.message || 'Failed to delete session');
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (id: string) => {
    setSessionToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setSessionToDelete(null);
    setIsDeleteModalOpen(false);
  };

  const confirmDelete = () => {
    if (sessionToDelete) {
      handleDeleteSession(sessionToDelete);
      closeDeleteModal();
    }
  };

  const openEditModal = (session: SessionType) => {
    setSessionToEdit(session);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setSessionToEdit(null);
    setIsEditModalOpen(false);
  };

  const handleEditSession = async () => {
    if (!sessionToEdit) return;

    if (!sessionToEdit.subject || sessionToEdit.price < 0 || sessionToEdit.capacity <= 0) {
      setError('Please fill in all required fields correctly');
      return;
    }

    try {
      setError('');
      setLoading(true);
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setError('Please sign in to edit sessions');
        return;
      }

      // Update session in database
      const { data, error: updateError } = await supabase
        .from('sessions')
        .update({
          subject: sessionToEdit.subject,
          session_type: sessionToEdit.session_type,
          duration: sessionToEdit.duration,
          price: sessionToEdit.price,
          capacity: sessionToEdit.capacity,
          status: sessionToEdit.status
        })
        .eq('id', sessionToEdit.id)
        .eq('tutor_id', user.id) // Security check
        .select()
        .single();

      if (updateError) {
        throw updateError;
      }

      // Update local state
      setSessions(sessions.map(session => 
        session.id === sessionToEdit.id ? data : session
      ));
      
      closeEditModal();
    } catch (err: any) {
      console.error('Error updating session:', err);
      setError(err.message || 'Failed to update session');
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: 'one-on-one' | 'group') => {
    return type === 'one-on-one' ? (
      <Users className="h-4 w-4 text-[#3498DB]" />
    ) : (
      <Users className="h-4 w-4 text-[#2ECC71]" />
    );
  };

  const getTypeColor = (type: 'one-on-one' | 'group') => {
    return type === 'one-on-one' 
      ? 'bg-[#3498DB] text-white' 
      : 'bg-[#2ECC71] text-white';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#ECF0F1] py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#E74C3C] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#34495E]">Loading sessions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#ECF0F1] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#2C3E50]">Sessions</h1>
            <p className="text-[#34495E] mt-2">Manage your tutoring session types</p>
          </div>
          <button 
            onClick={() => setIsAddingSessionType(true)}
            className="bg-[#E74C3C] hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Session Type</span>
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Session Types Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map((session) => (
            <div key={session.id} className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-[#2C3E50] mb-2">{session.subject}</h3>
                  <div className="flex items-center space-x-2 mb-2">
                    {getTypeIcon(session.session_type)}
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(session.session_type)}`}>
                      {session.session_type === 'one-on-one' ? 'One-on-One' : 'Group'}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => openEditModal(session)}
                    className="text-[#34495E] hover:text-[#2C3E50] transition-colors"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => openDeleteModal(session.id)}
                    className="text-[#E74C3C] hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex justify-between items-center mb-4">
                <div className="text-3xl font-bold text-[#E74C3C]">
                  ${session.price}
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1 text-[#34495E]">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm">{session.duration} min</span>
                  </div>
                  <div className="flex items-center space-x-1 text-[#34495E] mt-1">
                    <Users className="h-4 w-4" />
                    <span className="text-sm">Max {session.capacity}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {sessions.length === 0 && !loading && (
          <div className="text-center py-16">
            <BookOpen className="h-16 w-16 text-[#BDC3C7] mx-auto mb-4" />
            <h3 className="text-xl font-bold text-[#2C3E50] mb-2">No Session Types Created Yet</h3>
            <p className="text-[#7F8C8D] mb-6">Create your first session type to get started</p>
            <button 
              onClick={() => setIsAddingSessionType(true)}
              className="bg-[#E74C3C] hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
            >
              Add Your First Session Type
            </button>
          </div>
        )}

        {/* Add Session Type Modal */}
        {isAddingSessionType && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-[#2C3E50]">Add New Session Type</h2>
                <p className="text-[#7F8C8D] text-sm mt-1">Create a recurring session template</p>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={newSessionType.subject}
                    onChange={(e) => setNewSessionType({...newSessionType, subject: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                    placeholder="e.g., Mathematics, Physics, Chemistry"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                    Session Type
                  </label>
                  <select
                    value={newSessionType.session_type}
                    onChange={(e) => setNewSessionType({...newSessionType, session_type: e.target.value as 'one-on-one' | 'group'})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                  >
                    <option value="one-on-one">One-on-One</option>
                    <option value="group">Group</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                      Duration (min)
                    </label>
                    <input
                      type="number"
                      value={newSessionType.duration}
                      onChange={(e) => setNewSessionType({...newSessionType, duration: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                      min="15"
                      step="15"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      value={newSessionType.price}
                      onChange={(e) => setNewSessionType({...newSessionType, price: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                    Capacity
                  </label>
                  <input
                    type="number"
                    value={newSessionType.capacity}
                    onChange={(e) => setNewSessionType({...newSessionType, capacity: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                    min="1"
                    required
                  />
                </div>
                
                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsAddingSessionType(false)}
                    className="px-4 py-2 text-[#34495E] hover:text-[#2C3E50] font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddSession}
                    className="bg-[#E74C3C] hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg transition-all duration-300"
                  >
                    Create Session Type
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Session Modal */}
        {isEditModalOpen && sessionToEdit && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-[#2C3E50]">Edit Session Type</h2>
                <p className="text-[#7F8C8D] text-sm mt-1">Update your session details</p>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={sessionToEdit.subject}
                    onChange={(e) => setSessionToEdit({...sessionToEdit, subject: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                    placeholder="e.g., Mathematics, Physics, Chemistry"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                    Session Type
                  </label>
                  <select
                    value={sessionToEdit.session_type}
                    onChange={(e) => setSessionToEdit({...sessionToEdit, session_type: e.target.value as 'one-on-one' | 'group'})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                  >
                    <option value="one-on-one">One-on-One</option>
                    <option value="group">Group</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                      Duration (min)
                    </label>
                    <input
                      type="number"
                      value={sessionToEdit.duration}
                      onChange={(e) => setSessionToEdit({...sessionToEdit, duration: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                      min="15"
                      step="15"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      value={sessionToEdit.price}
                      onChange={(e) => setSessionToEdit({...sessionToEdit, price: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                    Capacity
                  </label>
                  <input
                    type="number"
                    value={sessionToEdit.capacity}
                    onChange={(e) => setSessionToEdit({...sessionToEdit, capacity: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                    Status
                  </label>
                  <select
                    value={sessionToEdit.status}
                    onChange={(e) => setSessionToEdit({...sessionToEdit, status: e.target.value as 'scheduled' | 'completed' | 'cancelled'})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                
                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={closeEditModal}
                    className="px-4 py-2 text-[#34495E] hover:text-[#2C3E50] font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleEditSession}
                    disabled={loading}
                    className="bg-[#E74C3C] hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-2 px-6 rounded-lg transition-all duration-300 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Updating...' : 'Update Session'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {isDeleteModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-[#2C3E50]">Delete Session Type</h2>
                <p className="text-[#7F8C8D] text-sm mt-1">This action cannot be undone</p>
              </div>
              
              <div className="p-6">
                <p className="text-[#34495E] mb-6">
                  Are you sure you want to delete this session type? All associated data will be permanently removed.
                </p>
                
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={closeDeleteModal}
                    className="px-4 py-2 text-[#34495E] hover:text-[#2C3E50] font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmDelete}
                    className="bg-[#E74C3C] hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg transition-all duration-300"
                  >
                    Delete Session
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

export default Sessions;
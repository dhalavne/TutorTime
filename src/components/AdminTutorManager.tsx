import React, { useState, useEffect } from 'react';
import { Plus, User, Mail, Globe, Trash2, Edit } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Tutor {
  id: string;
  name: string;
  email: string;
  timezone: string;
  created_at: string;
}

const AdminTutorManager = () => {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  const [newTutor, setNewTutor] = useState({
    name: '',
    email: '',
    timezone: 'UTC'
  });

  const timezones = [
    'UTC',
    'America/New_York',
    'America/Chicago', 
    'America/Denver',
    'America/Los_Angeles',
    'America/Toronto',
    'America/Vancouver',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Europe/Rome',
    'Europe/Madrid',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Asia/Kolkata',
    'Australia/Sydney',
    'Australia/Melbourne',
    'Pacific/Auckland'
  ];

  useEffect(() => {
    fetchTutors();
  }, []);

  const fetchTutors = async () => {
    try {
      setLoading(true);
      setError('');

      const { data, error: fetchError } = await supabase
        .from('tutors')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setTutors(data || []);
    } catch (err: any) {
      console.error('Error fetching tutors:', err);
      setError(err.message || 'Failed to load tutors');
    } finally {
      setLoading(false);
    }
  };

  const addTutor = async () => {
    if (!newTutor.name || !newTutor.email) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setError('');
      setIsAdding(true);

      // First create auth user
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: newTutor.email,
        password: 'tempPassword123!', // They can change this later
        email_confirm: true
      });

      if (authError) throw authError;

      if (authData.user) {
        // Then create tutor record
        const { data, error: insertError } = await supabase
          .from('tutors')
          .insert({
            id: authData.user.id,
            name: newTutor.name,
            email: newTutor.email,
            timezone: newTutor.timezone
          })
          .select()
          .single();

        if (insertError) throw insertError;

        setTutors([data, ...tutors]);
        setNewTutor({ name: '', email: '', timezone: 'UTC' });
        setIsAdding(false);
      }
    } catch (err: any) {
      console.error('Error adding tutor:', err);
      setError(err.message || 'Failed to add tutor');
      setIsAdding(false);
    }
  };

  const deleteTutor = async (id: string) => {
    if (!confirm('Are you sure you want to delete this tutor?')) return;

    try {
      setError('');

      // Delete from tutors table (auth user will be deleted via cascade)
      const { error: deleteError } = await supabase
        .from('tutors')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      setTutors(tutors.filter(tutor => tutor.id !== id));
    } catch (err: any) {
      console.error('Error deleting tutor:', err);
      setError(err.message || 'Failed to delete tutor');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#ECF0F1] py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#E74C3C] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#34495E]">Loading tutors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#ECF0F1] py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#2C3E50]">Tutor Management</h1>
            <p className="text-[#34495E] mt-2">Manage tutors in the system</p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Add New Tutor Form */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-[#2C3E50] mb-6 flex items-center">
            <Plus className="h-6 w-6 mr-2 text-[#E74C3C]" />
            Add New Tutor
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#7F8C8D]" />
                <input
                  type="text"
                  value={newTutor.name}
                  onChange={(e) => setNewTutor({...newTutor, name: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                  placeholder="Enter tutor name"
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
                  value={newTutor.email}
                  onChange={(e) => setNewTutor({...newTutor, email: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                  placeholder="Enter email address"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2C3E50] mb-2">
                Timezone
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#7F8C8D]" />
                <select
                  value={newTutor.timezone}
                  onChange={(e) => setNewTutor({...newTutor, timezone: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#E74C3C] focus:border-transparent"
                >
                  {timezones.map(tz => (
                    <option key={tz} value={tz}>{tz}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            onClick={addTutor}
            disabled={isAdding || !newTutor.name || !newTutor.email}
            className="bg-[#E74C3C] hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 disabled:cursor-not-allowed"
          >
            {isAdding ? 'Adding Tutor...' : 'Add Tutor'}
          </button>
        </div>

        {/* Tutors List */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-[#2C3E50] mb-6">Current Tutors ({tutors.length})</h2>
          
          {tutors.length === 0 ? (
            <div className="text-center py-8">
              <User className="h-12 w-12 text-[#BDC3C7] mx-auto mb-4" />
              <p className="text-[#7F8C8D]">No tutors found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-[#2C3E50]">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-[#2C3E50]">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-[#2C3E50]">Timezone</th>
                    <th className="text-left py-3 px-4 font-semibold text-[#2C3E50]">Created</th>
                    <th className="text-left py-3 px-4 font-semibold text-[#2C3E50]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tutors.map((tutor) => (
                    <tr key={tutor.id} className="border-b border-gray-100 hover:bg-[#ECF0F1]">
                      <td className="py-3 px-4 font-medium text-[#2C3E50]">{tutor.name}</td>
                      <td className="py-3 px-4 text-[#34495E]">{tutor.email}</td>
                      <td className="py-3 px-4 text-[#34495E]">{tutor.timezone}</td>
                      <td className="py-3 px-4 text-[#7F8C8D]">
                        {new Date(tutor.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => deleteTutor(tutor.id)}
                          className="text-[#E74C3C] hover:text-red-600 transition-colors"
                          title="Delete tutor"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminTutorManager;
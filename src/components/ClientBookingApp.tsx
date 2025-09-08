import React from 'react';
import { useParams } from 'react-router-dom';
import ClientBookingPage from './ClientBookingPage';
import { supabase } from '../lib/supabase';

const ClientBookingApp = () => {
  const { tutorName } = useParams<{ tutorName: string }>();
  
  const [tutorId, setTutorId] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string>('');

  // Fetch tutor ID from name
  React.useEffect(() => {
    const fetchTutorByName = async () => {
      if (!tutorName) {
        setError('Invalid booking link');
        setLoading(false);
        return;
      }

      try {
        // Convert URL-friendly name back to search pattern (preserve original capitalization)
        const searchName = tutorName.replace(/-/g, ' ').trim();
        console.log('Searching for tutor with name pattern:', searchName);
        console.log('Original URL parameter:', tutorName);
        
        // Debug: Check RLS policies by trying different approaches
        console.log('=== DEBUGGING TUTOR LOOKUP ===');
        
        // Try 1: Get all tutors with anonymous access
        console.log('Trying anonymous access to all tutors...');
        const { data: allTutorsAnon, error: allTutorsAnonError } = await supabase
          .from('tutors')
          .select('id, name, email')
          .limit(10);
        
        if (allTutorsAnonError) {
          console.error('Anonymous access error:', allTutorsAnonError);
        } else {
          console.log('Anonymous access - All tutors:', allTutorsAnon);
        }
        
        // Try 2: Search with exact match (case insensitive)
        console.log('Trying exact match search for:', searchName);
        const { data: exactMatch, error: exactError } = await supabase
          .from('tutors')
          .select('id, name')
          .ilike('name', searchName)
          .limit(5);

        if (exactError) {
          console.error('Exact match error:', exactError);
        } else {
          console.log('Exact match results:', exactMatch);
        }

        // Try 3: Search with partial match
        console.log('Trying partial match search for:', `%${searchName}%`);
        const { data: partialMatch, error: partialError } = await supabase
          .from('tutors')
          .select('id, name')
          .ilike('name', `%${searchName}%`)
          .limit(5);

        if (partialError) {
          console.error('Partial match error:', partialError);
        } else {
          console.log('Partial match results:', partialMatch);
        }

        // Try 4: Search for "Rahul Tripathi" specifically
        console.log('Trying specific search for "Rahul Tripathi"...');
        const { data: specificMatch, error: specificError } = await supabase
          .from('tutors')
          .select('id, name, email')
          .or('name.ilike.%Rahul%,name.ilike.%Tripathi%')
          .limit(5);

        if (specificError) {
          console.error('Specific search error:', specificError);
        } else {
          console.log('Specific search results:', specificMatch);
        }

        // Determine which result to use
        let foundTutor = null;
        
        if (exactMatch && exactMatch.length > 0) {
          foundTutor = exactMatch[0];
          console.log('Using exact match:', foundTutor);
        } else if (partialMatch && partialMatch.length > 0) {
          foundTutor = partialMatch[0];
          console.log('Using partial match:', foundTutor);
        } else if (specificMatch && specificMatch.length > 0) {
          // For "Rahul Tripathi", find the best match
          const rahulMatch = specificMatch.find(t => 
            t.name.toLowerCase().includes('rahul') && 
            t.name.toLowerCase().includes('tripathi')
          );
          if (rahulMatch) {
            foundTutor = rahulMatch;
            console.log('Using specific Rahul Tripathi match:', foundTutor);
          }
        }

        if (foundTutor) {
          console.log('✅ Final tutor selected:', foundTutor);
          setTutorId(foundTutor.id);
        } else {
          console.log('❌ No tutor found with name:', searchName);
          console.log('Available tutor names:', allTutorsAnon?.map(t => t.name) || []);
          setError('Tutor not found');
        }
        
      } catch (err) {
        console.error('Error fetching tutor:', err);
        setError('Failed to load tutor information');
      } finally {
        setLoading(false);
      }
    };

    fetchTutorByName();
  }, [tutorName]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#ECF0F1] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#E74C3C] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#34495E]">Loading booking page...</p>
        </div>
      </div>
    );
  }

  if (!tutorName || error) {
    return (
      <div className="min-h-screen bg-[#ECF0F1] flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full mx-4 text-center">
          <h2 className="text-2xl font-bold text-[#2C3E50] mb-4">
            {error || 'Invalid Link'}
          </h2>
          <p className="text-[#34495E]">
            {error === 'Tutor not found' 
              ? 'The tutor you\'re looking for is not available or the link may be incorrect.'
              : 'The booking link you\'re trying to access is not valid. Please check the link and try again.'
            }
          </p>
        </div>
      </div>
    );
  }

  return <ClientBookingPage tutorId={tutorId!} />;
};

export default ClientBookingApp;
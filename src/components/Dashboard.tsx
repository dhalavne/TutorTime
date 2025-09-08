import React from 'react';
import { Calendar, Users, DollarSign, Clock, Plus, Settings } from 'lucide-react';
import ShareableLink from './ShareableLink';
import { supabase, type SessionType, type Booking } from '../lib/supabase';

interface DashboardStats {
  upcomingSessions: number;
  totalStudents: number;
  monthlyRevenue: number;
  hoursThisMonth: number;
}

interface UpcomingSession {
  id: string;
  student_name: string;
  subject: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  session_type: string;
}

const Dashboard = () => {
  const [tutorId, setTutorId] = React.useState<string>('');
  const [tutorName, setTutorName] = React.useState<string>('');
  const [stats, setStats] = React.useState<DashboardStats>({
    upcomingSessions: 0,
    totalStudents: 0,
    monthlyRevenue: 0,
    hoursThisMonth: 0
  });
  const [upcomingSessions, setUpcomingSessions] = React.useState<UpcomingSession[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string>('');

  React.useEffect(() => {
    const fetchTutorInfo = async () => {
      try {
        setLoading(true);
        setError('');

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setError('Please sign in to view dashboard');
          return;
        }

        // Fetch tutor info
        const { data: tutorData, error: tutorError } = await supabase
          .from('tutors')
          .select('name, timezone')
          .eq('id', user.id)
          .single();

        if (tutorError) throw tutorError;
        
        setTutorId(user.id);
        setTutorName(tutorData?.name || 'Tutor');

        // Fetch dashboard statistics
        await fetchDashboardStats(user.id);
        await fetchUpcomingSessions(user.id);

      } catch (err: any) {
        console.error('Error fetching tutor info:', err);
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchTutorInfo();
  }, []);

  const fetchDashboardStats = async (userId: string) => {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      const today = now.toISOString().split('T')[0];

      // Get upcoming sessions count (from today onwards)
      const { data: upcomingData, error: upcomingError } = await supabase
        .from('bookings')
        .select('id')
        .eq('tutor_id', userId)
        .eq('status', 'confirmed')
        .gte('booking_date', today);

      if (upcomingError) throw upcomingError;

      // Get unique students count (all time)
      const { data: studentsData, error: studentsError } = await supabase
        .from('bookings')
        .select('student_email')
        .eq('tutor_id', userId)
        .eq('status', 'confirmed');

      if (studentsError) throw studentsError;

      // Count unique students
      const uniqueStudents = new Set(studentsData?.map(booking => booking.student_email) || []).size;

      // Get monthly revenue and hours
      const { data: monthlyData, error: monthlyError } = await supabase
        .from('bookings')
        .select(`
          start_time,
          end_time,
          sessions!inner(price, duration)
        `)
        .eq('tutor_id', userId)
        .eq('status', 'confirmed')
        .gte('booking_date', startOfMonth.toISOString().split('T')[0])
        .lte('booking_date', endOfMonth.toISOString().split('T')[0]);

      if (monthlyError) throw monthlyError;

      // Calculate monthly revenue and hours
      let monthlyRevenue = 0;
      let monthlyHours = 0;

      console.log("Monthly data from bookings", monthlyData);

      monthlyData?.forEach((booking: any) => {
        if (booking.sessions) {
          monthlyRevenue += parseFloat(booking.sessions.price || 0);
          monthlyHours += (booking.sessions.duration || 0) / 60; // Convert minutes to hours
        }
      });

      setStats({
        upcomingSessions: upcomingData?.length || 0,
        totalStudents: uniqueStudents,
        monthlyRevenue: Math.round(monthlyRevenue * 100) / 100, // Round to 2 decimal places
        hoursThisMonth: Math.round(monthlyHours * 10) / 10 // Round to 1 decimal place
      });

    } catch (err: any) {
      console.error('Error fetching dashboard stats:', err);
      setError('Failed to load dashboard statistics');
    }
  };

  const fetchUpcomingSessions = async (userId: string) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          student_name,
          booking_date,
          start_time,
          end_time,
          sessions!inner(subject, session_type)
        `)
        .eq('tutor_id', userId)
        .eq('status', 'confirmed')
        .gte('booking_date', today)
        .order('booking_date')
        .order('start_time')
        .limit(5);

      if (error) throw error;

      const formattedSessions: UpcomingSession[] = (data || []).map((booking: any) => ({
        id: booking.id,
        student_name: booking.student_name,
        subject: booking.sessions?.subject || 'Unknown Subject',
        booking_date: booking.booking_date,
        start_time: booking.start_time,
        end_time: booking.end_time,
        session_type: booking.sessions?.session_type || 'one-on-one'
      }));

      setUpcomingSessions(formattedSessions);

    } catch (err: any) {
      console.error('Error fetching upcoming sessions:', err);
    }
  };

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum === 0 ? 12 : hourNum > 12 ? hourNum - 12 : hourNum;
    return `${displayHour}:${minute} ${ampm}`;
  };

  const getRelativeDate = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    if (dateStr === today) return 'Today';
    if (dateStr === tomorrowStr) return 'Tomorrow';
    
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const statsDisplay = [
    {
      icon: <Calendar className="h-8 w-8 text-[#3498DB]" />,
      title: "Upcoming Sessions",
      value: stats.upcomingSessions.toString(),
      subtitle: "This week"
    },
    {
      icon: <Users className="h-8 w-8 text-[#2ECC71]" />,
      title: "Total Students",
      value: stats.totalStudents.toString(),
      subtitle: "Active learners"
    },
    {
      icon: <DollarSign className="h-8 w-8 text-[#E74C3C]" />,
      title: "Monthly Revenue",
      value: `$${stats.monthlyRevenue.toLocaleString()}`,
      subtitle: "This month"
    },
    {
      icon: <Clock className="h-8 w-8 text-[#F39C12]" />,
      title: "Hours Taught",
      value: stats.hoursThisMonth.toString(),
      subtitle: "This month"
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#ECF0F1] py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#E74C3C] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#34495E]">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#ECF0F1] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#2C3E50]">Dashboard</h1>
            <p className="text-[#34495E] mt-2">Welcome back! Here's your tutoring overview.</p>
          </div>
          <button className="bg-[#E74C3C] hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center space-x-2">
            <Plus className="h-5 w-5" />
            New Session
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsDisplay.map((stat, index) => (
            <div key={index} className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-[#ECF0F1] p-3 rounded-full">
                  {stat.icon}
                </div>
                <Settings className="h-5 w-5 text-[#BDC3C7] hover:text-[#34495E] cursor-pointer transition-colors" />
              </div>
              <h3 className="text-2xl font-bold text-[#2C3E50] mb-1">{stat.value}</h3>
              <p className="text-[#34495E] font-medium mb-1">{stat.title}</p>
              <p className="text-[#7F8C8D] text-sm">{stat.subtitle}</p>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Upcoming Sessions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-[#2C3E50]">Upcoming Sessions</h2>
              <button className="text-[#E74C3C] hover:text-red-600 font-medium transition-colors">
                View All
              </button>
            </div>
            <div className="space-y-4">
              {upcomingSessions.map((session, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-[#ECF0F1] rounded-lg hover:bg-[#D5DBDB] transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="bg-[#3498DB] text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">
                      {session.student_name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#2C3E50]">{session.student_name}</h3>
                      <p className="text-[#34495E] text-sm">{session.subject}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-[#2C3E50]">
                      {formatTime(session.start_time)} - {formatTime(session.end_time)}
                    </p>
                    <p className="text-[#7F8C8D] text-sm">{getRelativeDate(session.booking_date)}</p>
                  </div>
                </div>
              ))}
            </div>
            {upcomingSessions.length === 0 && !loading && (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-[#BDC3C7] mx-auto mb-4" />
                <p className="text-[#7F8C8D]">No upcoming sessions scheduled</p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-[#2C3E50] mb-6">Quick Actions</h2>
            <div className="space-y-4">
              <button className="w-full bg-[#3498DB] hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105">
                Schedule New Session
              </button>
              <button className="w-full bg-[#2ECC71] hover:bg-green-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105">
                View Calendar
              </button>
              <button className="w-full bg-[#F39C12] hover:bg-orange-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105">
                Student Management
              </button>
              <button className="w-full bg-[#9B59B6] hover:bg-purple-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105">
                Payment History
              </button>
            </div>
          </div>
        </div>

        {/* Shareable Link Section */}
        {tutorId && (
          <ShareableLink tutorId={tutorId} tutorName={tutorName} />
        )}
      </div>
    </div>
  );
};

export default Dashboard;
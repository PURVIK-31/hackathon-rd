import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const PLATFORM_COLORS = {
  Instagram: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  LinkedIn: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Twitter: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
  Facebook: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  YouTube: 'bg-red-500/20 text-red-400 border-red-500/30',
  instagram: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  linkedin: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  twitter: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
  facebook: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  youtube: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function ContentCalendarPage() {
  const [posts, setPosts] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      if (user.userId) {
        const res = await api.get(`/scheduled-posts/user/${user.userId}`);
        setPosts(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getPostsForDay = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return posts.filter(p => p.scheduledAt && p.scheduledAt.startsWith(dateStr));
  };

  const today = new Date();
  const isToday = (day) => today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

  const scheduledCount = posts.filter(p => p.status === 'scheduled').length;
  const postedCount = posts.filter(p => p.status === 'posted').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Content Calendar</h1>
          <p className="text-slate-400 text-sm mt-1">Plan and schedule your social media posts</p>
        </div>
        <button onClick={() => navigate('/dashboard/post-generator')}
          className="px-4 py-2.5 bg-brand hover:bg-brand-light text-white rounded-xl text-sm font-medium transition-all flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Create Post
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-4 border border-white/10">
          <p className="text-xs text-slate-400">Total Posts</p>
          <p className="text-2xl font-bold text-white mt-1">{posts.length}</p>
        </div>
        <div className="glass rounded-2xl p-4 border border-white/10">
          <p className="text-xs text-slate-400">Scheduled</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">{scheduledCount}</p>
        </div>
        <div className="glass rounded-2xl p-4 border border-white/10">
          <p className="text-xs text-slate-400">Posted</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{postedCount}</p>
        </div>
      </div>

      {/* Calendar */}
      <div className="glass rounded-2xl border border-white/10 overflow-hidden">
        {/* Month Navigation */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <button onClick={prevMonth} className="p-2 hover:bg-white/5 rounded-lg transition-all">
            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-lg font-semibold text-white">{MONTHS[month]} {year}</h2>
          <button onClick={nextMonth} className="p-2 hover:bg-white/5 rounded-lg transition-all">
            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 border-b border-white/10">
          {DAYS.map(d => (
            <div key={d} className="px-3 py-2.5 text-center text-xs font-medium text-slate-500 uppercase">{d}</div>
          ))}
        </div>

        {/* Calendar Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-7">
            {calendarDays.map((day, i) => {
              const dayPosts = day ? getPostsForDay(day) : [];
              return (
                <div key={i}
                  className={`min-h-[100px] border-r border-b border-white/5 p-2 ${!day ? 'bg-white/[0.02]' : 'hover:bg-white/[0.03] cursor-pointer'} transition-all`}
                  onClick={() => day && navigate('/dashboard/post-generator')}
                >
                  {day && (
                    <>
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-medium ${isToday(day) ? 'bg-brand text-white' : 'text-slate-400'}`}>
                        {day}
                      </span>
                      <div className="mt-1 space-y-1">
                        {dayPosts.slice(0, 3).map((post) => (
                          <div key={post.postId}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-medium truncate border ${PLATFORM_COLORS[post.platform] || 'bg-white/10 text-slate-400 border-white/20'}`}
                          >
                            {post.platform}
                          </div>
                        ))}
                        {dayPosts.length > 3 && (
                          <span className="text-[10px] text-slate-500">+{dayPosts.length - 3} more</span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upcoming Posts */}
      {posts.filter(p => p.status === 'scheduled').length > 0 && (
        <div className="glass rounded-2xl border border-white/10 p-6">
          <h3 className="text-base font-semibold text-white mb-4">Upcoming Scheduled Posts</h3>
          <div className="space-y-3">
            {posts.filter(p => p.status === 'scheduled').slice(0, 5).map(post => (
              <div key={post.postId} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${PLATFORM_COLORS[post.platform] || 'bg-white/10 text-slate-400 border-white/20'}`}>
                  {post.platform}
                </span>
                <p className="flex-1 text-sm text-slate-300 truncate">{post.content}</p>
                <span className="text-xs text-slate-500 shrink-0">
                  {post.scheduledAt ? new Date(post.scheduledAt).toLocaleDateString() : 'No date'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ContentCalendarPage;

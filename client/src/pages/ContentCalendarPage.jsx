import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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

const PLATFORM_ICONS = {
  instagram: '📸', Instagram: '📸',
  facebook: '👥', Facebook: '👥',
  linkedin: '💼', LinkedIn: '💼',
  twitter: '𝕏', Twitter: '𝕏', x: '𝕏',
  youtube: '▶️', YouTube: '▶️',
};

const STATUS_DOT = {
  scheduled: 'bg-amber-400',
  published: 'bg-emerald-400',
  posted: 'bg-emerald-400',
  failed: 'bg-red-400',
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function ContentCalendarPage() {
  const [posts, setPosts] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(null);

  const user = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      // Fetch ALL scheduled posts so calendar always stays in sync
      const res = await api.get('/scheduled-posts');
      setPosts(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
      // Fallback: try user-specific
      try {
        if (user.userId || user.id) {
          const res = await api.get(`/scheduled-posts/user/${user.userId || user.id}`);
          setPosts(res.data.data || []);
        }
      } catch { /* silent */ }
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
  const postedCount = posts.filter(p => p.status === 'posted' || p.status === 'published').length;
  const selectedDayPosts = selectedDay ? getPostsForDay(selectedDay) : [];

  const formatTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  return (
    <div className="space-y-5">
      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Posts', value: posts.length, color: 'text-white' },
          { label: 'Scheduled', value: scheduledCount, color: 'text-amber-400' },
          { label: 'Published', value: postedCount, color: 'text-emerald-400' },
        ].map((s, i) => (
          <div key={i} className="bg-white/[0.03] rounded-xl p-3 border border-white/[0.06]">
            <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">{s.label}</p>
            <p className={`text-xl font-bold mt-0.5 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Calendar */}
      <div className="bg-white/[0.02] rounded-2xl border border-white/[0.06] overflow-hidden">
        {/* Month Nav */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
          <button onClick={prevMonth} className="p-1.5 hover:bg-white/5 rounded-lg transition">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-sm font-semibold text-white">{MONTHS[month]} {year}</h2>
          <button onClick={nextMonth} className="p-1.5 hover:bg-white/5 rounded-lg transition">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-white/[0.04]">
          {DAYS.map(d => (
            <div key={d} className="px-2 py-2 text-center text-[10px] font-semibold text-slate-600 uppercase tracking-wider">{d}</div>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-7">
            {calendarDays.map((day, i) => {
              const dayPosts = day ? getPostsForDay(day) : [];
              const isSelected = selectedDay === day;
              return (
                <div key={i}
                  className={`min-h-[80px] border-r border-b border-white/[0.03] p-1.5 transition-all cursor-pointer ${!day ? 'bg-white/[0.01]'
                      : isSelected ? 'bg-brand/[0.08] border-brand/20'
                        : 'hover:bg-white/[0.04]'
                    }`}
                  onClick={() => day && setSelectedDay(isSelected ? null : day)}
                >
                  {day && (
                    <>
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-medium ${isToday(day) ? 'bg-brand text-white shadow-md shadow-brand/30'
                          : isSelected ? 'text-brand-light font-bold'
                            : 'text-slate-500'
                        }`}>
                        {day}
                      </span>
                      {dayPosts.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-0.5">
                          {dayPosts.slice(0, 3).map((post, idx) => (
                            <span key={idx} className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[post.status] || 'bg-slate-500'}`} title={`${post.platform} - ${post.status}`} />
                          ))}
                          {dayPosts.length > 3 && (
                            <span className="text-[8px] text-slate-600 ml-0.5">+{dayPosts.length - 3}</span>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected day detail */}
      {selectedDay && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-4"
        >
          <p className="text-xs font-semibold text-white mb-3">
            {MONTHS[month]} {selectedDay}, {year}
            <span className="text-slate-500 font-normal ml-2">
              {selectedDayPosts.length} post{selectedDayPosts.length !== 1 ? 's' : ''}
            </span>
          </p>
          {selectedDayPosts.length === 0 ? (
            <p className="text-xs text-slate-600 text-center py-4">No posts scheduled for this day</p>
          ) : (
            <div className="space-y-2">
              {selectedDayPosts.map(post => (
                <div key={post.postId} className="flex items-start gap-3 p-2.5 bg-white/[0.03] rounded-xl border border-white/[0.04]">
                  <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-sm shrink-0">
                    {PLATFORM_ICONS[post.platform] || '📱'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-full border ${PLATFORM_COLORS[post.platform] || 'bg-white/10 text-slate-400 border-white/20'}`}>
                        {post.platform}
                      </span>
                      <span className="text-[10px] text-slate-500">{formatTime(post.scheduledAt)}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{post.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Upcoming posts */}
      {posts.filter(p => p.status === 'scheduled').length > 0 && (
        <div className="bg-white/[0.03] rounded-2xl border border-white/[0.06] p-4">
          <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Upcoming</h3>
          <div className="space-y-2">
            {posts.filter(p => p.status === 'scheduled')
              .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
              .slice(0, 5).map(post => (
                <div key={post.postId} className="flex items-center gap-3 p-2.5 bg-white/[0.02] rounded-xl">
                  <span className="text-sm">{PLATFORM_ICONS[post.platform] || '📱'}</span>
                  <p className="flex-1 text-[12px] text-slate-400 truncate">{post.content}</p>
                  <span className="text-[10px] text-slate-600 shrink-0">
                    {post.scheduledAt ? new Date(post.scheduledAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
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

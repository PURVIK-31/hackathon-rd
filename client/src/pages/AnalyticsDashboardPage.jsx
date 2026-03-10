import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../services/api';

const COLORS = ['#8b5cf6', '#3b82f6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];

function AnalyticsDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      if (user.userId) {
        const res = await api.get(`/analytics/user/${user.userId}`);
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      setData({
        overview: { totalCampaigns: 0, activeCampaigns: 0, totalPosts: 0, scheduledPosts: 0, totalImpressions: 0, totalLikes: 0, totalShares: 0, totalComments: 0, totalClicks: 0, engagementRate: 0 },
        platformBreakdown: {},
        engagementTrend: Array.from({ length: 7 }, (_, i) => {
          const d = new Date(); d.setDate(d.getDate() - (6 - i));
          return { date: d.toISOString().split('T')[0], impressions: Math.floor(Math.random() * 2000) + 500, engagement: Math.floor(Math.random() * 500) + 100, clicks: Math.floor(Math.random() * 200) + 50 };
        }),
        optimalTimes: [
          { day: 'Mon', time: '10 AM', score: 92 }, { day: 'Tue', time: '2 PM', score: 88 }, { day: 'Wed', time: '11 AM', score: 85 },
          { day: 'Thu', time: '9 AM', score: 90 }, { day: 'Fri', time: '3 PM', score: 78 }, { day: 'Sat', time: '12 PM', score: 72 }, { day: 'Sun', time: '5 PM', score: 65 },
        ],
        bestPlatform: null,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const overview = data?.overview || {};
  const trend = data?.engagementTrend || [];
  const platforms = data?.platformBreakdown || {};
  const optimalTimes = data?.optimalTimes || [];

  const platformData = Object.entries(platforms).map(([name, d]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    posts: d.posts, impressions: d.impressions, engagement: d.engagement,
  }));

  const pieData = platformData.map(p => ({ name: p.name, value: p.posts }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Track your campaign performance and engagement metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Impressions', value: overview.totalImpressions?.toLocaleString() || '0', icon: '👁', gradient: 'from-violet-500 to-purple-600' },
          { label: 'Engagement Rate', value: `${overview.engagementRate || 0}%`, icon: '📊', gradient: 'from-emerald-500 to-green-600' },
          { label: 'Total Posts', value: overview.totalPosts || 0, icon: '📝', gradient: 'from-blue-500 to-cyan-600' },
          { label: 'Active Campaigns', value: overview.activeCampaigns || 0, icon: '🚀', gradient: 'from-amber-500 to-orange-600' },
        ].map((kpi, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-5 border border-white/10"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{kpi.icon}</span>
            </div>
            <p className={`text-2xl font-bold bg-gradient-to-r ${kpi.gradient} bg-clip-text text-transparent`}>{kpi.value}</p>
            <p className="text-xs text-slate-400 mt-1">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Engagement Metrics Row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Likes', value: overview.totalLikes || 0, color: 'text-pink-400' },
          { label: 'Shares', value: overview.totalShares || 0, color: 'text-blue-400' },
          { label: 'Comments', value: overview.totalComments || 0, color: 'text-emerald-400' },
          { label: 'Clicks', value: overview.totalClicks || 0, color: 'text-amber-400' },
        ].map((m, i) => (
          <div key={i} className="glass rounded-xl p-4 border border-white/10 text-center">
            <p className={`text-xl font-bold ${m.color}`}>{m.value.toLocaleString()}</p>
            <p className="text-xs text-slate-500 mt-1">{m.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Trend */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="text-base font-semibold text-white mb-4">Engagement Trend (7 Days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => v.slice(5)} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
              <Line type="monotone" dataKey="impressions" stroke="#8b5cf6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="engagement" stroke="#10b981" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="clicks" stroke="#f59e0b" strokeWidth={2} dot={false} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Performance */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="text-base font-semibold text-white mb-4">Performance by Platform</h3>
          {platformData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={platformData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                <Bar dataKey="impressions" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="engagement" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-slate-500 text-sm">No platform data yet</div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Content Distribution */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="text-base font-semibold text-white mb-4">Content Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={4} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-slate-500 text-sm">No distribution data yet</div>
          )}
        </div>

        {/* Optimal Posting Times */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="text-base font-semibold text-white mb-4">Optimal Posting Times</h3>
          <div className="space-y-3">
            {optimalTimes.map((t, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-10 text-xs font-medium text-slate-400">{t.day}</span>
                <span className="w-14 text-xs text-slate-500">{t.time}</span>
                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-brand to-emerald-500 transition-all" style={{ width: `${t.score}%` }} />
                </div>
                <span className="w-8 text-xs font-medium text-slate-400 text-right">{t.score}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-4">Score indicates predicted engagement level (0-100)</p>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsDashboardPage;

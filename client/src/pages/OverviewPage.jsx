import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

function OverviewPage() {
  const [analytics, setAnalytics] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();
  const userId = user.userId || user.id;

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    Promise.all([
      api.get(`/analytics/user/${userId}`).then(r => r.data.data).catch(() => null),
      api.get(`/campaigns/user/${userId}`).then(r => r.data.data).catch(() => []),
      api.get(`/scheduled-posts/user/${userId}`).then(r => r.data.data).catch(() => []),
    ]).then(([analyticsData, campaignsData, postsData]) => {
      setAnalytics(analyticsData);
      setCampaigns(campaignsData || []);
      setPosts(postsData || []);
    }).finally(() => setLoading(false));
  }, [userId]);

  const overview = analytics?.overview || {};
  const trend = analytics?.engagementTrend || [];

  const quickStats = [
    {
      label: 'Active Campaigns',
      value: overview.activeCampaigns || campaigns.filter(c => c.status === 'active').length,
      gradient: 'from-violet-500 to-purple-600',
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>,
    },
    {
      label: 'Scheduled Posts',
      value: overview.scheduledPosts || posts.filter(p => p.status === 'scheduled').length,
      gradient: 'from-amber-500 to-orange-600',
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    },
    {
      label: 'Total Engagement',
      value: ((overview.totalLikes || 0) + (overview.totalShares || 0) + (overview.totalComments || 0)).toLocaleString(),
      gradient: 'from-emerald-500 to-green-600',
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>,
    },
    {
      label: 'Impressions',
      value: (overview.totalImpressions || 0).toLocaleString(),
      gradient: 'from-blue-500 to-cyan-600',
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>,
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-sm text-slate-500 mt-1">Welcome back{user.name ? `, ${user.name}` : ''}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="glass rounded-2xl p-5 border border-white/10"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 rounded-lg bg-white/5">{s.icon}</div>
            </div>
            <p className={`text-2xl font-bold bg-gradient-to-r ${s.gradient} bg-clip-text text-transparent`}>{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/dashboard/campaigns" className="glass rounded-2xl p-5 border border-white/10 hover:border-brand/30 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-violet-500/10 group-hover:bg-violet-500/20 transition-all">
              <svg className="w-5 h-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4v16m8-8H4" /></svg>
            </div>
            <h3 className="text-sm font-semibold text-white">Create Campaign</h3>
          </div>
          <p className="text-xs text-slate-400">Launch a new marketing campaign across platforms</p>
        </Link>
        <Link to="/dashboard/post-generator" className="glass rounded-2xl p-5 border border-white/10 hover:border-brand/30 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-all">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 8h10M7 12h10M7 16h6" /></svg>
            </div>
            <h3 className="text-sm font-semibold text-white">Generate Post</h3>
          </div>
          <p className="text-xs text-slate-400">AI-generate social media content with Gemini</p>
        </Link>
        <Link to="/dashboard/calendar" className="glass rounded-2xl p-5 border border-white/10 hover:border-brand/30 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-amber-500/10 group-hover:bg-amber-500/20 transition-all">
              <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
            <h3 className="text-sm font-semibold text-white">View Calendar</h3>
          </div>
          <p className="text-xs text-slate-400">See your content schedule at a glance</p>
        </Link>
      </div>

      {/* Engagement Trend */}
      {trend.length > 0 && (
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="text-base font-semibold text-white mb-4">Engagement Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trend}>
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => v.slice(5)} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
              <Line type="monotone" dataKey="engagement" stroke="#8b5cf6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="impressions" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Campaigns */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white">Recent Campaigns</h3>
            <Link to="/dashboard/campaigns" className="text-xs text-brand-light hover:text-white transition-colors">View all</Link>
          </div>
          {campaigns.length === 0 ? (
            <p className="text-sm text-slate-500">No campaigns yet. Create one to get started.</p>
          ) : (
            <div className="space-y-3">
              {campaigns.slice(0, 4).map(c => (
                <div key={c.campaignId} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{c.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{c.platforms?.join(', ') || 'No platforms'}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : c.status === 'draft' ? 'bg-slate-500/20 text-slate-300' : 'bg-amber-500/20 text-amber-400'}`}>
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Posts */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white">Recent Posts</h3>
            <Link to="/dashboard/calendar" className="text-xs text-brand-light hover:text-white transition-colors">View all</Link>
          </div>
          {posts.length === 0 ? (
            <p className="text-sm text-slate-500">No posts scheduled. Generate content to fill your calendar.</p>
          ) : (
            <div className="space-y-3">
              {posts.slice(0, 4).map(p => (
                <div key={p.postId} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white truncate">{p.content?.substring(0, 60) || 'Untitled post'}...</p>
                    <p className="text-xs text-slate-500 mt-0.5">{p.platform} · {p.scheduledAt ? new Date(p.scheduledAt).toLocaleDateString() : 'No date'}</p>
                  </div>
                  <span className={`ml-3 px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${p.status === 'posted' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default OverviewPage;

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import PostGeneratorPage from './PostGeneratorPage';
import ContentCalendarPage from './ContentCalendarPage';

const PLATFORMS = ['Instagram', 'LinkedIn', 'Twitter', 'Facebook', 'YouTube'];
const GOALS = ['Brand Awareness', 'Lead Generation', 'Sales', 'Engagement', 'Website Traffic', 'App Downloads'];
const STATUS_COLORS = {
  draft: 'bg-slate-500/20 text-slate-300',
  active: 'bg-emerald-500/20 text-emerald-400',
  paused: 'bg-amber-500/20 text-amber-400',
  completed: 'bg-blue-500/20 text-blue-400',
};

function CampaignManagerPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [activeCampaignId, setActiveCampaignId] = useState(null);
  const [activeTab, setActiveTab] = useState('generate');
  const [form, setForm] = useState({
    name: '', description: '', platforms: [], goal: '', targetAudience: '', budget: '', startDate: '', endDate: '',
  });

  const user = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();
  const userId = user.userId || user.id;

  useEffect(() => {
    fetchCampaigns();
  }, [userId]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      if (userId) {
        const res = await api.get(`/campaigns/user/${userId}`);
        setCampaigns(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId) {
      console.error('Not logged in');
      return;
    }
    try {
      await api.post('/campaigns', { ...form, userId });
      setShowForm(false);
      setForm({ name: '', description: '', platforms: [], goal: '', targetAudience: '', budget: '', startDate: '', endDate: '' });
      fetchCampaigns();
    } catch (err) {
      console.error('Failed to create campaign:', err);
    }
  };

  const togglePlatform = (p) => {
    setForm(prev => ({
      ...prev,
      platforms: prev.platforms.includes(p) ? prev.platforms.filter(x => x !== p) : [...prev.platforms, p],
    }));
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/campaigns/${id}`, { status });
      fetchCampaigns();
    } catch (err) {
      console.error('Failed to update:', err);
    }
  };

  const activeCampaign = campaigns.find(c => c.campaignId === activeCampaignId) || null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Campaigns</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your social media marketing campaigns</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-brand hover:bg-brand-light text-white rounded-xl text-sm font-medium transition-all flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          New Campaign
        </button>
      </div>

      {/* Create Campaign Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-semibold text-white">Create New Campaign</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Campaign Name *</label>
                  <input
                    required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-brand/50"
                    placeholder="e.g. Summer Product Launch"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Goal</label>
                  <select
                    value={form.goal} onChange={e => setForm(p => ({ ...p, goal: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-brand/50"
                  >
                    <option value="">Select goal...</option>
                    {GOALS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Description</label>
                <textarea
                  value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-brand/50 resize-none"
                  placeholder="Brief description of the campaign..."
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Platforms</label>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map(p => (
                    <button key={p} type="button" onClick={() => togglePlatform(p)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${form.platforms.includes(p) ? 'bg-brand/20 text-brand-light border border-brand/30' : 'bg-white/5 text-slate-400 border border-white/10 hover:border-white/20'}`}
                    >{p}</button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Target Audience</label>
                  <input value={form.targetAudience} onChange={e => setForm(p => ({ ...p, targetAudience: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-brand/50"
                    placeholder="e.g. Tech professionals 25-40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Start Date</label>
                  <input type="date" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-brand/50" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">End Date</label>
                  <input type="date" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-brand/50" />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="px-5 py-2.5 bg-brand hover:bg-brand-light text-white rounded-xl text-sm font-medium transition-all">Create Campaign</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-sm font-medium transition-all">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Campaigns', value: campaigns.length, color: 'from-violet-500 to-purple-600' },
          { label: 'Active', value: campaigns.filter(c => c.status === 'active').length, color: 'from-emerald-500 to-green-600' },
          { label: 'Draft', value: campaigns.filter(c => c.status === 'draft').length, color: 'from-slate-500 to-gray-600' },
          { label: 'Completed', value: campaigns.filter(c => c.status === 'completed').length, color: 'from-blue-500 to-cyan-600' },
        ].map((stat, i) => (
          <div key={i} className="glass rounded-2xl p-4 border border-white/10">
            <p className="text-xs text-slate-400 mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Two-column layout: left = campaigns, right = active campaign workspace */}
      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <div className="lg:col-span-2 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
            </div>
          ) : campaigns.length === 0 ? (
            <div className="glass rounded-2xl p-12 border border-white/10 text-center">
              <svg className="w-16 h-16 mx-auto text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
              </svg>
              <h3 className="text-lg font-medium text-white mb-2">No campaigns yet</h3>
              <p className="text-slate-400 text-sm mb-4">Create your first campaign to start managing your social media marketing.</p>
              <button onClick={() => setShowForm(true)} className="px-5 py-2.5 bg-brand hover:bg-brand-light text-white rounded-xl text-sm font-medium transition-all">
                Create Your First Campaign
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {campaigns.map((campaign) => {
                const isActiveCampaign = activeCampaignId === campaign.campaignId;
                return (
                  <motion.div
                    key={campaign.campaignId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`glass rounded-2xl p-5 border transition-all cursor-pointer ${
                      isActiveCampaign ? 'border-brand/40 shadow-md shadow-brand/20' : 'border-white/10 hover:border-white/20'
                    }`}
                    onClick={() => setActiveCampaignId(campaign.campaignId)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-base font-semibold text-white truncate">{campaign.name}</h3>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[campaign.status] || STATUS_COLORS.draft}`}>
                            {campaign.status}
                          </span>
                        </div>
                        {campaign.description && <p className="text-sm text-slate-400 mb-3 line-clamp-2">{campaign.description}</p>}
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          {campaign.goal && (
                            <span className="flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                              </svg>
                              {campaign.goal}
                            </span>
                          )}
                          {campaign.platforms?.length > 0 && (
                            <span className="flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
                              </svg>
                              {campaign.platforms.join(', ')}
                            </span>
                          )}
                          {campaign.startDate && (
                            <span>{campaign.startDate} → {campaign.endDate || '...'}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        {campaign.status === 'draft' && (
                          <button onClick={(e) => { e.stopPropagation(); updateStatus(campaign.campaignId, 'active'); }} className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg text-xs font-medium transition-all">Launch</button>
                        )}
                        {campaign.status === 'active' && (
                          <button onClick={(e) => { e.stopPropagation(); updateStatus(campaign.campaignId, 'paused'); }} className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 rounded-lg text-xs font-medium transition-all">Pause</button>
                        )}
                        {campaign.status === 'paused' && (
                          <button onClick={(e) => { e.stopPropagation(); updateStatus(campaign.campaignId, 'active'); }} className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg text-xs font-medium transition-all">Resume</button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-3">
          {activeCampaign ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Campaign Workspace</p>
                  <h2 className="text-lg font-semibold text-white">{activeCampaign.name}</h2>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Manage content, scheduling, and analytics for this campaign.
                </div>
              </div>

              <div className="flex items-center gap-2 border-b border-white/10 text-xs">
                {[
                  { id: 'generate', label: 'Generate Content' },
                  { id: 'schedule', label: 'Schedule & Calendar' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-t-lg border-b-2 transition-all ${
                      activeTab === tab.id
                        ? 'border-brand text-white'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-white/20'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="glass rounded-2xl border border-white/10 p-4">
                {activeTab === 'generate' ? (
                  <PostGeneratorPage />
                ) : (
                  <ContentCalendarPage />
                )}
              </div>
            </div>
          ) : (
            <div className="glass rounded-2xl border border-dashed border-white/15 p-10 text-center text-sm text-slate-500">
              Select a campaign on the left to open its content workspace.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CampaignManagerPage;

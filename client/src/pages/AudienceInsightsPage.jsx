import { useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import api from '../services/api';

const COLORS = ['#8b5cf6', '#3b82f6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#06b6d4'];

const DEMO_DATA = {
  ageGroups: [
    { range: '18-24', percentage: 22 },
    { range: '25-34', percentage: 35 },
    { range: '35-44', percentage: 24 },
    { range: '45-54', percentage: 12 },
    { range: '55+', percentage: 7 },
  ],
  genderSplit: [
    { name: 'Male', value: 48 },
    { name: 'Female', value: 44 },
    { name: 'Other', value: 8 },
  ],
  platformAudience: [
    { platform: 'Instagram', followers: 12500, growth: 8.2 },
    { platform: 'LinkedIn', followers: 8300, growth: 12.5 },
    { platform: 'Twitter', followers: 5600, growth: 3.4 },
    { platform: 'Facebook', followers: 15200, growth: -1.2 },
    { platform: 'YouTube', followers: 3400, growth: 15.8 },
  ],
  interests: [
    { topic: 'Technology', score: 92 },
    { topic: 'Business', score: 85 },
    { topic: 'Design', score: 72 },
    { topic: 'Marketing', score: 88 },
    { topic: 'Finance', score: 65 },
    { topic: 'AI/ML', score: 95 },
  ],
  engagementByHour: Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    engagement: Math.floor(Math.sin((i - 6) * 0.3) * 40 + 50 + Math.random() * 20),
  })),
  topLocations: [
    { city: 'Mumbai', percentage: 18 },
    { city: 'Bangalore', percentage: 15 },
    { city: 'Delhi', percentage: 14 },
    { city: 'Pune', percentage: 10 },
    { city: 'Hyderabad', percentage: 9 },
    { city: 'Chennai', percentage: 7 },
    { city: 'Others', percentage: 27 },
  ],
};

function AudienceInsightsPage() {
  const [aiRecommendation, setAiRecommendation] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  const getAiRecommendation = async () => {
    setLoadingAi(true);
    try {
      const res = await api.post('/products/generate-post', {
        productId: 'audience-insights',
        brand_name: 'Our Brand',
        platform: 'linkedin',
        tone: 'professional',
        input_text: `Based on this audience data: Primary age group 25-34 (35%), heavily interested in AI/ML (95 score) and Technology (92 score), with strongest growth on YouTube (+15.8%) and LinkedIn (+12.5%). Top locations: Mumbai, Bangalore, Delhi. Generate audience strategy recommendations.`,
      });
      const postContent = res.data?.post?.post?.content || res.data?.post?.content || 'Recommendations generated. Focus on AI/ML and Technology content for the 25-34 demographic. Prioritize LinkedIn and YouTube for maximum growth potential.';
      setAiRecommendation(postContent);
    } catch {
      setAiRecommendation(
        'Based on your audience data:\n\n1. Focus content on AI/ML and Technology topics - these resonate most with your audience (95 and 92 engagement scores)\n2. Prioritize YouTube (+15.8% growth) and LinkedIn (+12.5% growth) for content distribution\n3. Target the 25-34 age demographic with professional, insight-driven content\n4. Post during peak hours (9-11 AM and 2-4 PM) for maximum engagement\n5. Create region-specific content for Mumbai, Bangalore, and Delhi audiences'
      );
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Audience Insights</h1>
        <p className="text-slate-400 text-sm mt-1">Understand your audience demographics, interests, and behavior patterns</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {DEMO_DATA.platformAudience.map((p, i) => (
          <motion.div key={p.platform} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-4 border border-white/10"
          >
            <p className="text-xs text-slate-400">{p.platform}</p>
            <p className="text-xl font-bold text-white mt-1">{(p.followers / 1000).toFixed(1)}k</p>
            <p className={`text-xs mt-1 ${p.growth > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {p.growth > 0 ? '↑' : '↓'} {Math.abs(p.growth)}%
            </p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Age Distribution */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="text-base font-semibold text-white mb-4">Age Distribution</h3>
          <div className="space-y-3">
            {DEMO_DATA.ageGroups.map((ag, i) => (
              <div key={ag.range} className="flex items-center gap-3">
                <span className="w-12 text-xs text-slate-400">{ag.range}</span>
                <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${ag.percentage}%` }} transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="h-full rounded-full" style={{ background: COLORS[i % COLORS.length] }}
                  />
                </div>
                <span className="w-10 text-xs font-medium text-slate-300 text-right">{ag.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Gender Split */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="text-base font-semibold text-white mb-4">Gender Split</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={DEMO_DATA.genderSplit} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={4} dataKey="value">
                {DEMO_DATA.genderSplit.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Top Locations */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="text-base font-semibold text-white mb-4">Top Locations</h3>
          <div className="space-y-2.5">
            {DEMO_DATA.topLocations.map((loc, i) => (
              <div key={loc.city} className="flex items-center gap-3">
                <span className="w-16 text-xs text-slate-400 truncate">{loc.city}</span>
                <div className="flex-1 h-2.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${loc.percentage}%`, background: COLORS[i % COLORS.length] }} />
                </div>
                <span className="w-8 text-xs text-slate-300 text-right">{loc.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interest Clusters - Radar */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="text-base font-semibold text-white mb-4">Interest Clusters</h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={DEMO_DATA.interests}>
              <PolarGrid stroke="#ffffff10" />
              <PolarAngleAxis dataKey="topic" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <PolarRadiusAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Radar name="Score" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Engagement by Hour */}
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="text-base font-semibold text-white mb-4">Engagement by Hour</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={DEMO_DATA.engagementByHour}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="hour" tick={{ fill: '#94a3b8', fontSize: 9 }} interval={2} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
              <Bar dataKey="engagement" radius={[3, 3, 0, 0]}>
                {DEMO_DATA.engagementByHour.map((entry, i) => (
                  <Cell key={i} fill={entry.engagement > 60 ? '#10b981' : entry.engagement > 40 ? '#f59e0b' : '#64748b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="glass rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-white">AI-Powered Audience Recommendations</h3>
          <button onClick={getAiRecommendation} disabled={loadingAi}
            className="px-4 py-2 bg-brand hover:bg-brand-light disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-all flex items-center gap-2"
          >
            {loadingAi ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Analyzing...</>
            ) : (
              <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg> Get AI Insights</>
            )}
          </button>
        </div>
        {aiRecommendation ? (
          <div className="bg-white/5 rounded-xl p-4 text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{aiRecommendation}</div>
        ) : (
          <p className="text-sm text-slate-500">Click "Get AI Insights" to generate personalized audience strategy recommendations using Gemini AI.</p>
        )}
      </div>
    </div>
  );
}

export default AudienceInsightsPage;

// LandingPage.jsx — AI-powered automated social media marketing
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const features = [
  {
    title: 'Auto-Generate Content',
    desc: 'AI creates platform-ready posts, images, and copy so you publish consistently without the grind.',
    icon: (
      <svg className="w-6 h-6 text-brand-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
  },
  {
    title: 'Smart Scheduling',
    desc: 'Schedule posts at optimal times so your content reaches the right audience when they’re most active.',
    icon: (
      <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: 'Audience Insights',
    desc: 'Understand who engages with your brand and how they behave so you can tailor every campaign.',
    icon: (
      <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    title: 'Engagement & Metrics',
    desc: 'Track reach, clicks, and conversions in one place and see what’s working in real time.',
    icon: (
      <svg className="w-6 h-6 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    title: 'Dynamic Optimization',
    desc: 'Campaigns adapt automatically using real-time performance data to improve results over time.',
    icon: (
      <svg className="w-6 h-6 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    title: 'Campaign Management',
    desc: 'Create, manage, and optimize multiple campaigns from a single workspace.',
    icon: (
      <svg className="w-6 h-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
];

const steps = [
  { no: '01', label: 'Create your campaign', desc: 'Set goals, platforms, and audience so the AI knows what to optimize for.' },
  { no: '02', label: 'Generate & schedule', desc: 'AI drafts and schedules content at optimal times—you review and publish.' },
  { no: '03', label: 'Analyze & adapt', desc: 'Track engagement and audience behavior; campaigns adjust automatically.' },
];

const PIPELINE_LABELS = [
  'Post generated',
  'Scheduled for optimal time',
  'Published to feed',
  'Engagement tracked',
  'Performance analyzed',
  'Next content optimized',
];

function LandingPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [pulsePhase, setPulsePhase] = useState(0);
  const [metricValues, setMetricValues] = useState({ reach: 12400, engagement: 8.2, scheduled: 12 });

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % PIPELINE_LABELS.length);
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const pulseTimer = setInterval(() => {
      setPulsePhase((prev) => (prev + 1) % 20);
    }, 180);
    return () => clearInterval(pulseTimer);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setMetricValues((v) => ({
        reach: Math.max(8000, v.reach + Math.floor(Math.random() * 40 - 15)),
        engagement: Math.max(6, Math.min(12, v.engagement + (Math.random() - 0.5) * 0.4)),
        scheduled: Math.max(5, Math.min(20, v.scheduled + (Math.random() > 0.6 ? 1 : 0))),
      }));
    }, 2000);
    return () => clearInterval(t);
  }, []);

  const pipelineSteps = PIPELINE_LABELS.map((label, i) => ({
    label,
    s: i < activeStep ? 'done' : i === activeStep ? 'active' : 'pending',
  }));

  const signalBars = [0, 1, 2, 3, 4].map((i) => {
    const wave = (pulsePhase + i * 3) % 20;
    const base = wave < 10 ? wave : 20 - wave;
    return Math.max(30, base * 7 + 20);
  });

  return (
    <div className="min-h-screen flex flex-col landing-grid">
      <Navbar />

      {/* Hero */}
      <section className="pt-36 pb-24 px-4 text-center max-w-5xl mx-auto w-full relative">
        <div className="hero-orb hero-orb-left" />
        <div className="hero-orb hero-orb-right" />
        <div className="hero-orb hero-orb-bottom" />

        <span className="inline-flex items-center gap-2 mb-6 text-xs font-medium px-4 py-1.5 rounded-full bg-brand/10 border border-brand/20 text-brand-light">
          <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
          AI-Powered Campaign Management
        </span>
        <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight tracking-tight mb-6 animate-fade-slide">
          Automate Social Media{' '}
          <span className="gradient-text">That Performs</span>
        </h1>
        <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in">
          Manage and optimize campaigns with AI that generates content, schedules at optimal times, analyzes audience behavior, and tracks engagement—so you can adjust strategy based on real-time performance.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link to="/signup">
            <button className="btn-primary text-base px-7 py-3 glow-button">Get Started Free</button>
          </Link>
          <Link to="/login">
            <button className="btn-outline text-base px-7 py-3">Sign In</button>
          </Link>
        </div>

        {/* Live pipeline + metrics preview */}
        <div className="mt-14 glass-card simulation-card max-w-2xl mx-auto p-5 text-left">
          <div className="flex items-start justify-between gap-4 mb-4">
            <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
              Campaign pipeline
            </p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-dot" />
              <span className="text-[11px] text-emerald-300 font-medium">Live</span>
            </div>
          </div>
          <div className="space-y-2.5 relative z-10">
            {pipelineSteps.map((item, i) => (
              <div key={item.label} className={`flex items-center gap-3 live-step-row ${item.s === 'active' ? 'live-step-active-row' : ''}`}>
                {item.s === 'done' && (
                  <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {item.s === 'active' && (
                  <span className="w-4 h-4 rounded-full border-2 border-brand flex items-center justify-center shrink-0">
                    <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                  </span>
                )}
                {item.s === 'pending' && (
                  <span className="w-4 h-4 rounded-full border-2 border-slate-700 shrink-0 inline-block" />
                )}
                <span className={`text-sm transition-colors duration-300 ${item.s === 'done' ? 'text-slate-300' : item.s === 'active' ? 'text-white font-medium' : 'text-slate-600'}`}>
                  {item.label}
                </span>
                {item.s === 'active' && (
                  <span className="ml-auto text-xs text-brand-light font-mono live-running">running...</span>
                )}
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-white/10 relative z-10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] text-slate-500 uppercase tracking-wider">This week</span>
              <span className="text-[11px] text-slate-400 font-mono">Real-time</span>
            </div>
            <div className="flex gap-6">
              <div>
                <p className="text-[11px] text-slate-500 uppercase tracking-wider">Reach</p>
                <p className="text-lg font-bold text-white tabular-nums">{metricValues.reach.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 uppercase tracking-wider">Engagement %</p>
                <p className="text-lg font-bold text-brand-light tabular-nums">{metricValues.engagement.toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 uppercase tracking-wider">Scheduled</p>
                <p className="text-lg font-bold text-white tabular-nums">{metricValues.scheduled}</p>
              </div>
            </div>
            <div className="flex items-end gap-1 h-8 mt-3">
              {signalBars.map((h, i) => (
                <span
                  key={`bar-${i}`}
                  className="w-2 rounded-t bg-gradient-to-t from-emerald-600/80 to-brand-light/90 transition-all duration-200"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 max-w-6xl mx-auto w-full">
        <h2 className="text-3xl font-bold text-white text-center mb-4">
          Everything to run campaigns that scale
        </h2>
        <p className="text-slate-400 text-center max-w-xl mx-auto mb-12">
          Generate content, schedule smartly, understand your audience, and improve with real-time data.
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div key={i} className="glass-card p-5 feature-card" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="p-2.5 rounded-lg bg-white/5 w-fit mb-4">{f.icon}</div>
              <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 max-w-4xl mx-auto w-full">
        <h2 className="text-3xl font-bold text-white text-center mb-12">How it works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <div key={i} className="glass-card p-6 text-center step-card" style={{ animationDelay: `${i * 110}ms` }}>
              <div className="text-4xl font-black gradient-text mb-3">{s.no}</div>
              <h3 className="text-base font-semibold text-white mb-2">{s.label}</h3>
              <p className="text-sm text-slate-400">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 text-center">
        <div className="glass-card cta-card max-w-2xl mx-auto p-12">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to automate your social marketing?</h2>
          <p className="text-slate-400 mb-8">Create campaigns, generate content, and optimize with AI—all in one place.</p>
          <Link to="/signup">
            <button className="btn-primary text-base px-8 py-3">Create Free Account</button>
          </Link>
        </div>
      </section>

      <footer className="text-center py-8 text-xs text-slate-600 border-t border-white/5">
        AI-powered social media marketing · Manage, optimize, and scale your campaigns
      </footer>
    </div>
  );
}

export default LandingPage;

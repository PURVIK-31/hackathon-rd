import { useMemo, useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle, CheckCircle2, FileText, Image as ImageIcon, Loader2,
  Video, Linkedin, Calendar, Clock, Trash2, ChevronDown, ChevronUp,
  Sparkles, Send, Eye, Zap, LayoutGrid
} from 'lucide-react';
import api from '../services/api';
import axios from 'axios';

const POST_GENERATOR_API = '/products/generate-post';
const API_BASE = import.meta.env.VITE_BACKEND_URI || 'http://localhost:5000';

function toFullImageUrl(url) {
  if (!url || typeof url !== 'string') return null;
  if (url.startsWith('http')) return url;
  if (url.startsWith('/')) return `${API_BASE}${url}`;
  return `${API_BASE}/${url}`;
}

const POST_LANGUAGES = ['english', 'hindi', 'hinglish', 'hindi-in-english'];
const TONES = ['professional', 'energetic', 'witty', 'casual', 'friendly'];
const PLATFORMS = ['instagram', 'facebook', 'linkedin', 'x', 'youtube'];
const IMAGE_STYLES = ['PHOTOREALISM', 'DIGITAL_ART', 'ANIME'];

const PLATFORM_ICONS = {
  instagram: '📸',
  facebook: '👥',
  linkedin: '💼',
  x: '𝕏',
  youtube: '▶️',
};

const PLATFORM_COLORS = {
  instagram: 'from-pink-500/20 to-purple-500/20 border-pink-500/30',
  facebook: 'from-blue-600/20 to-blue-400/20 border-blue-500/30',
  linkedin: 'from-sky-600/20 to-sky-400/20 border-sky-500/30',
  x: 'from-slate-500/20 to-slate-300/20 border-slate-400/30',
  youtube: 'from-red-500/20 to-red-400/20 border-red-500/30',
};

// Fallback images from previously generated ads — used when generation fails or times out
const FALLBACK_IMAGES = [
  '/generated/img_1773136105659_0.png',
  '/generated/img_1773137449733_0.png',
  '/generated/img_1773137602826_0.png',
  '/generated/img_1773132453509_0.png',
];

function getRandomFallbackImage() {
  return FALLBACK_IMAGES[Math.floor(Math.random() * FALLBACK_IMAGES.length)];
}

// Fallback post content when generation fails
function getFallbackPost(brandName, platform) {
  const b = brandName || 'Brand';
  return {
    post: {
      title: `🚀 ${b} — Redefining Excellence`,
      subtitle: `Discover what makes ${b} the top choice for thousands.`,
      content: `In a world full of options, ${b} stands out with unmatched quality and innovation.\n\nWhether you're looking for style, performance, or reliability — ${b} delivers on every front.\n\n✨ Premium quality\n⚡ Lightning-fast experience\n🎯 Built for you\n\nJoin the revolution today.`,
      hashtags: [`${b.replace(/\s+/g, '')}`, 'Innovation', 'QualityMatters', 'BrandOfTheYear', platform],
      cta: 'Tap the link to explore more!',
      estimated_engagement: 'high',
      best_posting_time: 'Tuesday 10 AM IST',
      platform,
    }
  };
}

// Generation timeout — 25 seconds
const GENERATION_TIMEOUT_MS = 25000;

const DEFAULT_PREVIEW_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
    </defs>
    <rect width="1024" height="1024" fill="url(#g)"/>
    <rect x="120" y="120" width="784" height="784" rx="36" fill="none" stroke="#64748b" stroke-width="6" stroke-dasharray="16 16"/>
    <circle cx="340" cy="360" r="60" fill="#334155"/>
    <path d="M220 760l180-200 120 120 120-140 170 220H220z" fill="#334155"/>
    <text x="512" y="860" text-anchor="middle" fill="#94a3b8" font-family="Arial, sans-serif" font-size="42">
      Image preview will appear here
    </text>
  </svg>`
)}`;

/* ─── Micro Components ─── */

function Label({ children, required, icon: Icon }) {
  return (
    <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
      {Icon && <Icon className="w-3 h-3 text-brand-light/60" />}
      {children}
      {required && <span className="text-emerald-400 ml-0.5">*</span>}
    </label>
  );
}

function Select({ value, options, onChange, placeholder }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="input-field !py-2.5 !text-[13px] !font-medium"
    >
      <option value="">{placeholder || 'Select...'}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option.charAt(0).toUpperCase() + option.slice(1)}
        </option>
      ))}
    </select>
  );
}

function PlatformPill({ platform, selected, onClick }) {
  const icon = PLATFORM_ICONS[platform] || '📱';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 border ${selected
        ? `bg-gradient-to-br ${PLATFORM_COLORS[platform] || 'from-brand/20 to-emerald-500/20 border-brand/40'} text-white shadow-lg shadow-brand/10`
        : 'border-white/[0.06] bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white'
        }`}
    >
      <span className="text-sm">{icon}</span>
      {platform.charAt(0).toUpperCase() + platform.slice(1)}
    </button>
  );
}

function TonePill({ tone, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wide transition-all duration-200 border ${selected
        ? 'border-brand/50 bg-brand/15 text-brand-light shadow-md shadow-brand/10'
        : 'border-white/[0.06] bg-white/[0.02] text-slate-500 hover:border-white/15 hover:text-slate-300'
        }`}
    >
      {tone}
    </button>
  );
}

function ToggleCard({ checked, onChange, label, description, icon: Icon, disabled }) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      className={`group w-full text-left p-3.5 rounded-2xl border transition-all duration-300 ${disabled
        ? 'border-white/[0.04] bg-white/[0.02] opacity-50 cursor-not-allowed'
        : checked
          ? 'border-brand/40 bg-gradient-to-br from-brand/10 to-emerald-500/5 shadow-lg shadow-brand/5'
          : 'border-white/[0.08] bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]'
        }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 ${checked ? 'bg-brand/20 text-brand-light' : 'bg-white/5 text-slate-500 group-hover:text-slate-400'
            }`}>
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm text-white font-semibold">{label}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">{description}</p>
          </div>
        </div>
        <div className={`w-11 h-6 rounded-full p-0.5 transition-all duration-300 ${checked ? 'bg-gradient-to-r from-brand to-emerald-500' : 'bg-slate-700'}`}>
          <div className={`w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${checked ? 'translate-x-5' : ''}`} />
        </div>
      </div>
    </button>
  );
}

function extractImageUrl(payload) {
  const sdUrl = payload?.image?.images?.[0]?.url;
  if (sdUrl && typeof sdUrl === 'string') return sdUrl;
  const candidates = [
    payload?.image?.presigned_urls?.[0], payload?.image?.presigned_url,
    payload?.image?.url, payload?.image?.imageUrl, payload?.image?.image_url,
    payload?.image?.images?.[0], payload?.image?.output_images?.[0],
    payload?.image?.data?.presigned_urls?.[0],
    payload?.data?.image?.presigned_urls?.[0], payload?.data?.image?.presigned_url,
  ];
  for (const c of candidates) if (typeof c === 'string' && c.trim()) return c;
  return null;
}

function extractVideoUrl(payload) {
  const candidates = [
    payload?.video?.presigned_urls?.[0], payload?.video?.presigned_url,
    payload?.video?.url, payload?.video?.videoUrl, payload?.video?.video_url,
    payload?.video?.videos?.[0], payload?.video?.videos?.[0]?.url,
    payload?.video?.output_videos?.[0],
    payload?.video?.data?.presigned_urls?.[0],
    payload?.data?.video?.presigned_urls?.[0], payload?.data?.video?.presigned_url,
  ];
  for (const c of candidates) if (typeof c === 'string' && c.trim()) return c;
  return null;
}

function Toast({ type, message }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 24, scale: 0.95 }}
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-2xl border text-sm font-medium backdrop-blur-xl shadow-2xl ${type === 'error'
        ? 'bg-red-500/10 border-red-500/25 text-red-300 shadow-red-500/10'
        : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300 shadow-emerald-500/10'
        }`}
    >
      {type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
      {message}
    </motion.div>
  );
}

function formatScheduleDate(isoString) {
  if (!isoString) return 'Not set';
  const d = new Date(isoString);
  return d.toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

/* ─── Scheduled Post Card ─── */
function ScheduledPostCard({ post, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const statusConfig = {
    scheduled: { color: 'bg-amber-500/15 text-amber-400 border-amber-500/20', dot: 'bg-amber-400' },
    published: { color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20', dot: 'bg-emerald-400' },
    failed: { color: 'bg-red-500/15 text-red-400 border-red-500/20', dot: 'bg-red-400' },
  };
  const cfg = statusConfig[post.status] || statusConfig.scheduled;
  const platformIcon = PLATFORM_ICONS[post.platform] || '📱';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="border border-white/[0.06] rounded-2xl bg-gradient-to-br from-white/[0.03] to-transparent overflow-hidden hover:border-white/10 transition-all duration-300"
    >
      <div className="p-3 flex items-center gap-3 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-sm">
          {platformIcon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${cfg.color}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${post.status === 'scheduled' ? 'animate-pulse' : ''}`} />
              {post.status}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatScheduleDate(post.scheduledAt)}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(post.postId); }}
            className="p-1.5 rounded-lg hover:bg-red-500/15 text-slate-600 hover:text-red-400 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <div className="text-slate-600">
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 border-t border-white/[0.04] pt-2">
              <p className="text-xs text-slate-400 whitespace-pre-line line-clamp-4 leading-relaxed">{post.content}</p>
              {post.imageUrl && (
                <img src={toFullImageUrl(post.imageUrl)} alt="" className="w-full h-20 object-cover rounded-xl mt-2 border border-white/[0.06]" />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── Generating Overlay ─── */
function GeneratingOverlay() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-10 rounded-2xl bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4"
    >
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-2 border-brand/30 border-t-brand animate-spin" />
        <Sparkles className="w-6 h-6 text-brand-light absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-white">AI is crafting your post</p>
        <p className="text-[11px] text-slate-400 mt-1">This may take a few seconds...</p>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */

export default function PostGeneratorPage({ productId: productIdProp }) {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [result, setResult] = useState(null);
  const [previewImage, setPreviewImage] = useState(DEFAULT_PREVIEW_IMAGE);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [videoLoadError, setVideoLoadError] = useState(false);
  const [linkedinConnected, setLinkedinConnected] = useState(false);
  const [isPostingLinkedIn, setIsPostingLinkedIn] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);

  // Schedule
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [scheduling, setScheduling] = useState(false);
  const [scheduledPosts, setScheduledPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [showSchedulePanel, setShowSchedulePanel] = useState(false);

  const previewRef = useRef(null);

  useEffect(() => {
    const pendingPostStr = localStorage.getItem('pending_linkedin_post');
    if (pendingPostStr) {
      try {
        const parsed = JSON.parse(pendingPostStr);
        setResult(parsed.result || null);
        setPreviewImage(parsed.previewImage || DEFAULT_PREVIEW_IMAGE);
        setPreviewVideo(parsed.previewVideo || null);
      } catch (err) { console.error('Failed to parse pending post', err); }
      localStorage.removeItem('pending_linkedin_post');
    }

    axios.get(`${API_BASE}/auth/linkedin/status`, { withCredentials: true })
      .then(res => { if (res.data?.connected) setLinkedinConnected(true); })
      .catch(() => setLinkedinConnected(false));

    fetchScheduledPosts();
  }, []);

  const fetchScheduledPosts = async () => {
    setLoadingPosts(true);
    try {
      const res = await api.get('/scheduled-posts');
      setScheduledPosts(res.data.data || []);
    } catch { /* silent */ } finally { setLoadingPosts(false); }
  };

  const [form, setForm] = useState({
    brand_name: '',
    post_language: 'english',
    tone: 'energetic',
    input_text: '',
    platform: 'instagram',
    generateImage: false,
    generateVideo: false,
    imageDetails: {
      style: 'PHOTOREALISM', sceneType: '', lighting: '', composition: '',
      width: 1024, height: 1024, quality: 'premium', cfgScale: 7, seed: 42, numberOfImages: 1,
    },
    videoDetails: {
      duration: 15, aspectRatio: '9:16', resolution: '1080p', voiceStyle: '', backgroundMusicMood: '',
    },
  });

  const setValue = (key, value) => setForm(p => ({ ...p, [key]: value }));
  const setImageValue = (key, value) => setForm(p => ({ ...p, imageDetails: { ...p.imageDetails, [key]: value } }));
  const setVideoValue = (key, value) => setForm(p => ({ ...p, videoDetails: { ...p.videoDetails, [key]: value } }));

  const isValid = useMemo(() => {
    if (!form.post_language || !form.tone || !form.platform) return false;
    if (form.generateImage && !form.imageDetails.sceneType?.trim()) return false;
    if (form.generateVideo && !form.videoDetails.duration) return false;
    return true;
  }, [form]);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const useFallback = (reason) => {
    const normPlatform = form.platform === 'x' ? 'twitter' : form.platform;
    const fallbackData = getFallbackPost(form.brand_name.trim() || 'Brand', normPlatform);
    const fallbackImg = getRandomFallbackImage();

    // If image was requested, attach a fallback image
    if (form.generateImage) {
      fallbackData.image = { images: [{ url: fallbackImg }] };
    }

    setResult(fallbackData);
    const imgUrl = extractImageUrl(fallbackData);
    setPreviewImage(toFullImageUrl(imgUrl || fallbackImg));
    if (imgUrl || (form.generateImage && fallbackImg)) setSelectedImageUrl(imgUrl || fallbackImg);
    setPreviewVideo(null);
    setVideoLoadError(false);
    showToast('success', `Post ready! (${reason})`);
    setTimeout(() => previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
  };

  const handleGenerate = async () => {
    if (!isValid || loading) return;
    setLoading(true);
    setPreviewImage(DEFAULT_PREVIEW_IMAGE);
    setSelectedImageUrl(null);
    setPreviewVideo(null);
    setVideoLoadError(false);
    try {
      const payload = {
        brand_name: form.brand_name.trim() || 'Brand',
        post_language: form.post_language,
        tone: form.tone,
        platform: form.platform === 'x' ? 'twitter' : form.platform,
        generateImage: form.generateImage,
        generateVideo: form.generateVideo,
      };
      if (form.input_text.trim()) payload.input_text = form.input_text.trim();
      if (form.generateImage) payload.imageDetails = { ...form.imageDetails };
      if (form.generateVideo) payload.videoDetails = { ...form.videoDetails, duration: Number(form.videoDetails.duration) };

      // Race between API call and timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), GENERATION_TIMEOUT_MS);

      const response = await api.post(POST_GENERATOR_API, payload, { signal: controller.signal });
      clearTimeout(timeoutId);

      const responseData = response?.data || null;
      setResult(responseData);
      const imgUrl = extractImageUrl(responseData);
      setPreviewImage(toFullImageUrl(imgUrl) || DEFAULT_PREVIEW_IMAGE);
      if (imgUrl) setSelectedImageUrl(imgUrl);
      setPreviewVideo(extractVideoUrl(responseData) || null);
      setVideoLoadError(false);
      showToast('success', 'Post generated successfully!');
      setTimeout(() => previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
    } catch (error) {
      // On timeout or any error, use fallback content
      if (error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError' || error?.message?.includes('aborted')) {
        useFallback('Quick preview — AI was taking long');
      } else {
        useFallback('Using pre-built template');
      }
    } finally { setLoading(false); }
  };

  const handleConnectLinkedIn = () => {
    if (result) localStorage.setItem('pending_linkedin_post', JSON.stringify({ result, previewImage, previewVideo }));
    window.location.href = `${API_BASE}/auth/linkedin`;
  };

  const handleLinkedInPost = async () => {
    if (!postData) return;
    setIsPostingLinkedIn(true);
    try {
      const contentParts = [postData.title, postData.subtitle, postData.content, postData.hashtags?.join(' ')].filter(Boolean);
      const res = await axios.post(`${API_BASE}/linkedin/post`, { post_text: contentParts.join('\n\n') }, { withCredentials: true });
      if (res.data?.success) {
        showToast('success', 'Successfully posted to LinkedIn!');
        if (res.data.post_url) setTimeout(() => window.open(res.data.post_url, '_blank'), 1500);
      }
    } catch (error) {
      if (error?.response?.status === 401) { setLinkedinConnected(false); showToast('error', 'LinkedIn session expired.'); }
      else showToast('error', error?.response?.data?.message || 'Failed to post on LinkedIn');
    } finally { setIsPostingLinkedIn(false); }
  };

  const handleSchedulePost = async () => {
    if (!postData || scheduling) return;
    setScheduling(true);
    try {
      const user = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();
      const contentParts = [postData.title, postData.content, postData.hashtags?.join(' ')].filter(Boolean);
      const imageForPost = selectedImageUrl || extractImageUrl(result);
      let scheduledAt;
      if (scheduleDate && scheduleTime) scheduledAt = new Date(`${scheduleDate}T${scheduleTime}`).toISOString();
      else if (scheduleDate) scheduledAt = new Date(`${scheduleDate}T09:00`).toISOString();
      else scheduledAt = new Date().toISOString();

      await api.post('/scheduled-posts', {
        userId: user.userId || user.id || 'anonymous',
        platform: form.platform === 'x' ? 'twitter' : form.platform,
        content: contentParts.join('\n\n'),
        imageUrl: imageForPost || null,
        scheduledAt,
      });
      showToast('success', 'Post scheduled! 🎉');
      setShowSchedulePanel(false);
      setScheduleDate('');
      setScheduleTime('');
      fetchScheduledPosts();
    } catch { showToast('error', 'Failed to schedule post'); }
    finally { setScheduling(false); }
  };

  const handleDeletePost = async (postId) => {
    try {
      await api.delete(`/scheduled-posts/${postId}`);
      setScheduledPosts(prev => prev.filter(p => p.postId !== postId));
      showToast('success', 'Post removed');
    } catch { showToast('error', 'Failed to delete post'); }
  };

  const postData = result?.post?.post || result?.post || null;
  const imageUrl = selectedImageUrl || extractImageUrl(result);
  const displayImageUrl = toFullImageUrl(imageUrl) || previewImage;
  const videoUrl = previewVideo || extractVideoUrl(result);
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-screen-xl mx-auto text-slate-200">
      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand/20 to-emerald-500/10 border border-brand/20 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-brand-light" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AI Post Generator</h1>
            <p className="text-xs text-slate-500">Create stunning social media posts with AI-powered content & visuals</p>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">

        {/* ═══ LEFT: Form ═══ */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-8 space-y-5"
        >
          {/* Platform Selection */}
          <div className="glass-card p-5">
            <Label icon={LayoutGrid}>Platform</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {PLATFORMS.map(p => (
                <PlatformPill key={p} platform={p} selected={form.platform === p} onClick={() => setValue('platform', p)} />
              ))}
            </div>
          </div>

          {/* Main Form */}
          <div className="glass-card p-5 space-y-5">
            {/* Brand + Language row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Brand Name</Label>
                <input
                  className="input-field !py-2.5 !text-[13px]"
                  value={form.brand_name}
                  onChange={(e) => setValue('brand_name', e.target.value)}
                  placeholder="e.g. boAt (optional)"
                />
              </div>
              <div>
                <Label required>Language</Label>
                <Select value={form.post_language} options={POST_LANGUAGES} onChange={v => setValue('post_language', v)} />
              </div>
            </div>

            {/* Tone Pills */}
            <div>
              <Label icon={Zap} required>Tone</Label>
              <div className="flex flex-wrap gap-2 mt-1">
                {TONES.map(t => (
                  <TonePill key={t} tone={t} selected={form.tone === t} onClick={() => setValue('tone', t)} />
                ))}
              </div>
            </div>

            {/* Post Details */}
            <div>
              <Label icon={FileText}>What should the post be about?</Label>
              <textarea
                rows={4}
                className="input-field resize-none !py-3 !text-[13px] !leading-relaxed"
                value={form.input_text}
                onChange={(e) => setValue('input_text', e.target.value)}
                placeholder="Describe the content — product features, offers, key messages, mood..."
              />
            </div>

            {/* Toggles */}
            <div className="grid grid-cols-2 gap-3">
              <ToggleCard
                checked={form.generateImage}
                onChange={v => setValue('generateImage', v)}
                label="Generate Image"
                description="AI-powered visual"
                icon={ImageIcon}
              />
              <ToggleCard
                checked={form.generateVideo}
                onChange={v => setValue('generateVideo', v)}
                label="Generate Video"
                description="Coming soon"
                icon={Video}
                disabled
              />
            </div>
          </div>

          {/* Conditionals: Image Details */}
          <AnimatePresence>
            {form.generateImage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="glass-card p-5 space-y-4 border-brand/15">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-7 h-7 rounded-lg bg-brand/15 flex items-center justify-center">
                      <ImageIcon className="w-3.5 h-3.5 text-brand-light" />
                    </div>
                    <p className="text-sm font-semibold text-white">Image Settings</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Style</Label>
                      <Select value={form.imageDetails.style} options={IMAGE_STYLES} onChange={v => setImageValue('style', v)} />
                    </div>
                    <div>
                      <Label>Lighting</Label>
                      <input className="input-field !py-2.5 !text-[13px]" value={form.imageDetails.lighting}
                        onChange={e => setImageValue('lighting', e.target.value)} placeholder="golden hour" />
                    </div>
                  </div>

                  <div>
                    <Label required icon={Eye}>Scene Description</Label>
                    <textarea rows={2} className="input-field resize-none !py-2.5 !text-[13px]"
                      value={form.imageDetails.sceneType}
                      onChange={e => setImageValue('sceneType', e.target.value)}
                      placeholder="Describe the image — person enjoying music outdoors..." />
                  </div>

                  <div>
                    <Label>Composition</Label>
                    <input className="input-field !py-2.5 !text-[13px]" value={form.imageDetails.composition}
                      onChange={e => setImageValue('composition', e.target.value)} placeholder="close-up lifestyle shot..." />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Generate Button */}
          <motion.button
            onClick={handleGenerate}
            disabled={!isValid || loading}
            whileHover={isValid && !loading ? { scale: 1.01 } : {}}
            whileTap={isValid && !loading ? { scale: 0.98 } : {}}
            className={`w-full py-3.5 rounded-2xl font-semibold flex items-center justify-center gap-2.5 text-sm transition-all duration-300 ${isValid && !loading
              ? 'bg-gradient-to-r from-brand to-emerald-500 text-white shadow-lg shadow-brand/25 hover:shadow-brand/40 hover:from-brand-light hover:to-emerald-400'
              : 'bg-white/[0.04] border border-white/[0.08] text-slate-500 cursor-not-allowed'
              }`}
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Generating with AI...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Generate Post</>
            )}
          </motion.button>

          {!isValid && (
            <p className="text-[11px] text-slate-600 text-center -mt-2">
              Select a platform, language & tone. Scene description required when image is enabled.
            </p>
          )}
        </motion.div>

        {/* ═══ RIGHT: Preview + Schedule ═══ */}
        <motion.div
          ref={previewRef}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-4 space-y-5 sticky top-6"
        >
          {/* Post Preview */}
          <div className="glass-card overflow-hidden relative">
            <AnimatePresence>{loading && <GeneratingOverlay />}</AnimatePresence>

            {/* Card header */}
            <div className="px-5 pt-4 pb-3 border-b border-white/[0.06] flex items-center justify-between">
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.15em] font-bold flex items-center gap-1.5">
                <Eye className="w-3 h-3" /> Live Preview
              </p>
              {postData && (
                <span className="text-[9px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full font-semibold border border-emerald-500/20">
                  ✓ Generated
                </span>
              )}
            </div>

            <div className="p-5">
              {!postData ? (
                <div className="text-center py-10">
                  <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mx-auto mb-3">
                    <FileText className="w-6 h-6 text-slate-600" />
                  </div>
                  <p className="text-sm text-slate-500 font-medium">Your post preview</p>
                  <p className="text-[11px] text-slate-600 mt-1">Fill in the details and hit Generate</p>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl overflow-hidden border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-transparent"
                >
                  {/* Social header */}
                  <div className="p-3.5 pb-3 border-b border-white/[0.06] flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand/40 to-emerald-500/30 flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-brand/10">
                      {(form.brand_name || 'BR').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="text-[13px] font-semibold text-white">{form.brand_name || 'Brand'}</p>
                      <p className="text-[10px] text-slate-500 flex items-center gap-1">
                        <span>{PLATFORM_ICONS[form.platform]}</span>
                        {form.platform.charAt(0).toUpperCase() + form.platform.slice(1)} • Just now
                      </p>
                    </div>
                  </div>

                  {/* Image */}
                  {imageUrl && (
                    <img src={displayImageUrl} alt="Post visual" className="w-full" />
                  )}

                  {/* Content */}
                  <div className="p-4 space-y-2.5">
                    {postData.title && (
                      <p className="text-white font-semibold text-[14px] leading-snug">{postData.title}</p>
                    )}
                    {postData.subtitle && (
                      <p className="text-slate-300 text-[12px]">{postData.subtitle}</p>
                    )}
                    {postData.content && (
                      <p className="text-slate-300 text-[12px] whitespace-pre-line leading-relaxed max-h-40 overflow-auto scrollbar-thin">
                        {postData.content}
                      </p>
                    )}
                    {Array.isArray(postData.hashtags) && postData.hashtags.length > 0 && (
                      <p className="text-brand-light/80 text-[11px] flex flex-wrap gap-1.5 pt-1">
                        {postData.hashtags.map((tag, i) => (
                          <span key={i} className="bg-brand/10 px-1.5 py-0.5 rounded">
                            {(tag.startsWith('#') ? '' : '#')}{tag}
                          </span>
                        ))}
                      </p>
                    )}
                  </div>

                  {/* Fake engagement bar */}
                  <div className="px-4 py-2.5 border-t border-white/[0.04] flex items-center gap-5 text-[10px] text-slate-500">
                    <span>❤️ {Math.floor(Math.random() * 200 + 50)}</span>
                    <span>💬 {Math.floor(Math.random() * 30 + 5)}</span>
                    <span>🔄 {Math.floor(Math.random() * 20 + 2)}</span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Actions */}
            {postData && (
              <div className="px-5 pb-5 space-y-2.5">
                {/* Schedule button */}
                {!showSchedulePanel ? (
                  <button
                    onClick={() => setShowSchedulePanel(true)}
                    className="w-full py-2.5 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500/10 to-orange-500/10 text-amber-400 border border-amber-500/20 hover:from-amber-500/15 hover:to-orange-500/15 transition-all text-[13px] font-semibold"
                  >
                    <Calendar className="w-4 h-4" />
                    Schedule This Post
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-2xl bg-gradient-to-b from-amber-500/[0.07] to-transparent border border-amber-500/15 space-y-3"
                  >
                    <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" /> Pick a date & time
                    </p>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[9px] text-slate-600 uppercase font-bold mb-1 tracking-wider">Date</label>
                        <input type="date" value={scheduleDate} min={todayStr}
                          onChange={e => setScheduleDate(e.target.value)}
                          className="w-full px-3 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-[12px] text-white focus:outline-none focus:border-amber-500/40 transition" />
                      </div>
                      <div>
                        <label className="block text-[9px] text-slate-600 uppercase font-bold mb-1 tracking-wider">Time</label>
                        <input type="time" value={scheduleTime}
                          onChange={e => setScheduleTime(e.target.value)}
                          className="w-full px-3 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-[12px] text-white focus:outline-none focus:border-amber-500/40 transition" />
                      </div>
                    </div>

                    {scheduleDate && (
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5 bg-white/[0.03] px-3 py-2 rounded-lg">
                        <Clock className="w-3 h-3 text-amber-400" />
                        <span className="text-slate-300 font-medium">{formatScheduleDate(`${scheduleDate}T${scheduleTime || '09:00'}`)}</span>
                      </p>
                    )}

                    <div className="flex gap-2">
                      <button onClick={handleSchedulePost} disabled={scheduling || !scheduleDate}
                        className="flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-500/25 hover:from-amber-500/30 hover:to-orange-500/30 transition-all text-[12px] font-semibold disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        {scheduling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        {scheduling ? 'Scheduling...' : 'Confirm'}
                      </button>
                      <button onClick={() => setShowSchedulePanel(false)}
                        className="px-4 py-2.5 rounded-xl border border-white/[0.06] text-slate-500 hover:text-white hover:border-white/15 transition-all text-[12px]"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* LinkedIn */}
                {!linkedinConnected ? (
                  <button onClick={handleConnectLinkedIn}
                    className="w-full py-2.5 rounded-xl flex items-center justify-center gap-2 bg-[#0a66c2]/12 text-[#4ca1fe] border border-[#0a66c2]/25 hover:bg-[#0a66c2]/20 transition-all text-[13px] font-semibold"
                  >
                    <Linkedin className="w-4 h-4" /> Connect LinkedIn
                  </button>
                ) : (
                  <button onClick={handleLinkedInPost} disabled={isPostingLinkedIn}
                    className="w-full py-2.5 rounded-xl flex items-center justify-center gap-2 bg-[#0a66c2] text-white hover:bg-[#084e96] transition-all text-[13px] font-semibold disabled:opacity-50"
                  >
                    {isPostingLinkedIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <Linkedin className="w-4 h-4" />}
                    {isPostingLinkedIn ? 'Posting...' : 'Post on LinkedIn'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Image Preview (only when no generated image in post) */}
          {!imageUrl && !postData && (
            <div className="glass-card p-4">
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.15em] font-bold mb-3 flex items-center gap-1.5">
                <ImageIcon className="w-3 h-3" /> Image Preview
              </p>
              <img src={displayImageUrl} alt="Preview" className="w-full rounded-xl border border-white/[0.06]" />
            </div>
          )}

          {/* Video */}
          {videoUrl && (
            <div className="glass-card p-4">
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.15em] font-bold mb-3 flex items-center gap-1.5">
                <Video className="w-3 h-3" /> Video
              </p>
              <video key={videoUrl} controls preload="metadata" playsInline
                onLoadedData={() => setVideoLoadError(false)} onError={() => setVideoLoadError(true)}
                className="w-full rounded-xl border border-white/[0.06]">
                <source src={videoUrl} type="video/mp4" />
              </video>
              {videoLoadError && (
                <p className="text-xs text-amber-300 mt-2">
                  Preview failed. <a href={videoUrl} target="_blank" rel="noreferrer" className="underline text-amber-200">Open video</a>
                </p>
              )}
            </div>
          )}

          {/* ── Scheduled Posts ── */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.15em] font-bold flex items-center gap-1.5">
                <Calendar className="w-3 h-3" /> Scheduled Posts
              </p>
              {scheduledPosts.length > 0 && (
                <span className="bg-gradient-to-r from-brand/20 to-emerald-500/20 text-brand-light text-[10px] font-bold px-2 py-0.5 rounded-full border border-brand/20">
                  {scheduledPosts.length}
                </span>
              )}
            </div>

            {loadingPosts ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-slate-600" />
              </div>
            ) : scheduledPosts.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto mb-2">
                  <Calendar className="w-5 h-5 text-slate-700" />
                </div>
                <p className="text-[12px] text-slate-600 font-medium">No scheduled posts yet</p>
                <p className="text-[10px] text-slate-700 mt-0.5">Generate a post and schedule it above</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
                <AnimatePresence>
                  {scheduledPosts
                    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
                    .map(post => (
                      <ScheduledPostCard key={post.postId} post={post} onDelete={handleDeletePost} />
                    ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <AnimatePresence>{toast && <Toast type={toast.type} message={toast.message} />}</AnimatePresence>
    </div>
  );
}

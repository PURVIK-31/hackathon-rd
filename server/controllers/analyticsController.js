const Campaign = require('../models/Campaign');
const ScheduledPost = require('../models/ScheduledPost');
const logger = require('../utils/logger');

exports.getOverallAnalytics = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const campaigns = await Campaign.findByUserId(userId);
    const posts = await ScheduledPost.findByUserId(userId);

    const totalImpressions = posts.reduce((s, p) => s + (p.engagementMetrics?.impressions || 0), 0);
    const totalLikes = posts.reduce((s, p) => s + (p.engagementMetrics?.likes || 0), 0);
    const totalShares = posts.reduce((s, p) => s + (p.engagementMetrics?.shares || 0), 0);
    const totalComments = posts.reduce((s, p) => s + (p.engagementMetrics?.comments || 0), 0);
    const totalClicks = posts.reduce((s, p) => s + (p.engagementMetrics?.clicks || 0), 0);
    const engagementRate = totalImpressions > 0
      ? (((totalLikes + totalShares + totalComments) / totalImpressions) * 100).toFixed(2)
      : 0;

    const platformBreakdown = {};
    posts.forEach((p) => {
      if (!platformBreakdown[p.platform]) {
        platformBreakdown[p.platform] = { posts: 0, impressions: 0, engagement: 0 };
      }
      platformBreakdown[p.platform].posts++;
      platformBreakdown[p.platform].impressions += p.engagementMetrics?.impressions || 0;
      platformBreakdown[p.platform].engagement +=
        (p.engagementMetrics?.likes || 0) +
        (p.engagementMetrics?.shares || 0) +
        (p.engagementMetrics?.comments || 0);
    });

    const bestPlatform = Object.entries(platformBreakdown)
      .sort((a, b) => b[1].engagement - a[1].engagement)[0];

    // Generate engagement trend (last 7 days mock)
    const engagementTrend = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: date.toISOString().split('T')[0],
        impressions: Math.floor(Math.random() * 2000) + 500,
        engagement: Math.floor(Math.random() * 500) + 100,
        clicks: Math.floor(Math.random() * 200) + 50,
      };
    });

    // Optimal posting times (mock analysis)
    const optimalTimes = [
      { day: 'Monday', time: '10:00 AM', score: 92 },
      { day: 'Tuesday', time: '2:00 PM', score: 88 },
      { day: 'Wednesday', time: '11:00 AM', score: 85 },
      { day: 'Thursday', time: '9:00 AM', score: 90 },
      { day: 'Friday', time: '3:00 PM', score: 78 },
      { day: 'Saturday', time: '12:00 PM', score: 72 },
      { day: 'Sunday', time: '5:00 PM', score: 65 },
    ];

    res.json({
      success: true,
      data: {
        overview: {
          totalCampaigns: campaigns.length,
          activeCampaigns: campaigns.filter((c) => c.status === 'active').length,
          totalPosts: posts.length,
          scheduledPosts: posts.filter((p) => p.status === 'scheduled').length,
          totalImpressions,
          totalLikes,
          totalShares,
          totalComments,
          totalClicks,
          engagementRate: parseFloat(engagementRate),
        },
        platformBreakdown,
        bestPlatform: bestPlatform ? { name: bestPlatform[0], ...bestPlatform[1] } : null,
        engagementTrend,
        optimalTimes,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getCampaignAnalytics = async (req, res, next) => {
  try {
    const { campaignId } = req.params;
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    const posts = await ScheduledPost.findByCampaignId(campaignId);

    const totalImpressions = posts.reduce((s, p) => s + (p.engagementMetrics?.impressions || 0), 0);
    const totalEngagement = posts.reduce(
      (s, p) =>
        s +
        (p.engagementMetrics?.likes || 0) +
        (p.engagementMetrics?.shares || 0) +
        (p.engagementMetrics?.comments || 0),
      0
    );

    res.json({
      success: true,
      data: {
        campaign,
        postsCount: posts.length,
        totalImpressions,
        totalEngagement,
        engagementRate: totalImpressions > 0
          ? ((totalEngagement / totalImpressions) * 100).toFixed(2)
          : 0,
        posts,
      },
    });
  } catch (error) {
    next(error);
  }
};

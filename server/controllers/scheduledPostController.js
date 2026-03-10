const ScheduledPost = require('../models/ScheduledPost');
const logger = require('../utils/logger');

exports.createPost = async (req, res, next) => {
  try {
    const { userId, campaignId, platform, content, imageUrl, videoUrl, scheduledAt } = req.body;
    if (!userId || !platform || !content) {
      return res.status(400).json({ success: false, message: 'userId, platform, and content are required' });
    }
    const post = await ScheduledPost.create({
      userId, campaignId, platform, content, imageUrl, videoUrl, scheduledAt,
    });
    res.status(201).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

exports.getPostsByUser = async (req, res, next) => {
  try {
    const posts = await ScheduledPost.findByUserId(req.params.userId);
    res.json({ success: true, data: posts, count: posts.length });
  } catch (error) {
    next(error);
  }
};

exports.getPostsByCampaign = async (req, res, next) => {
  try {
    const posts = await ScheduledPost.findByCampaignId(req.params.campaignId);
    res.json({ success: true, data: posts, count: posts.length });
  } catch (error) {
    next(error);
  }
};

exports.getPostById = async (req, res, next) => {
  try {
    const post = await ScheduledPost.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

exports.updatePost = async (req, res, next) => {
  try {
    const updated = await ScheduledPost.updateById(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    await ScheduledPost.deleteById(req.params.id);
    res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getAllPosts = async (req, res, next) => {
  try {
    const posts = await ScheduledPost.findAll();
    res.json({ success: true, data: posts, count: posts.length });
  } catch (error) {
    next(error);
  }
};

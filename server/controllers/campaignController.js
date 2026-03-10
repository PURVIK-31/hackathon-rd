const Campaign = require('../models/Campaign');
const logger = require('../utils/logger');

exports.createCampaign = async (req, res, next) => {
  try {
    const userId = req.userId || req.body.userId;
    const { name, description, platforms, goal, targetAudience, budget, startDate, endDate } = req.body;
    if (!userId || !name) {
      return res.status(400).json({ success: false, message: 'userId and name are required' });
    }
    const campaign = await Campaign.create({
      userId, name, description, platforms, goal, targetAudience, budget, startDate, endDate,
    });
    res.status(201).json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
};

exports.getCampaignsByUser = async (req, res, next) => {
  try {
    const campaigns = await Campaign.findByUserId(req.params.userId);
    res.json({ success: true, data: campaigns, count: campaigns.length });
  } catch (error) {
    next(error);
  }
};

exports.getCampaignById = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
};

exports.updateCampaign = async (req, res, next) => {
  try {
    const updated = await Campaign.updateById(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteCampaign = async (req, res, next) => {
  try {
    await Campaign.deleteById(req.params.id);
    res.json({ success: true, message: 'Campaign deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getAllCampaigns = async (req, res, next) => {
  try {
    const campaigns = await Campaign.findAll();
    res.json({ success: true, data: campaigns, count: campaigns.length });
  } catch (error) {
    next(error);
  }
};

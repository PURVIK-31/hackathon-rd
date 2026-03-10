const LocalDBService = require('../services/localDBService');
const logger = require('../utils/logger');

const db = new LocalDBService('Campaigns');

class Campaign {
  static async create(data) {
    const campaignId = `campaign-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const campaign = {
      campaignId,
      userId: data.userId,
      name: data.name,
      description: data.description || '',
      platforms: data.platforms || [],
      goal: data.goal || '',
      status: data.status || 'draft',
      targetAudience: data.targetAudience || '',
      budget: data.budget || null,
      startDate: data.startDate || null,
      endDate: data.endDate || null,
      metrics: { impressions: 0, engagement: 0, clicks: 0, conversions: 0 },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await db.createItem(campaign);
    logger.info(`Campaign created: ${campaignId}`);
    return campaign;
  }

  static async findById(id) {
    const result = await db.getItem(id, 'campaignId');
    return result.success ? result.data : null;
  }

  static async findByUserId(userId) {
    const result = await db.scan({
      FilterExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
    });
    return result.success ? result.data : [];
  }

  static async findAll() {
    const result = await db.scan();
    return result.success ? result.data : [];
  }

  static async updateById(id, updates) {
    updates.updatedAt = new Date().toISOString();
    const result = await db.updateItem(id, updates, 'campaignId');
    return result.success ? result.data : null;
  }

  static async deleteById(id) {
    return db.deleteItem(id, 'campaignId');
  }
}

module.exports = Campaign;

const LocalDBService = require('../services/localDBService');
const logger = require('../utils/logger');

const db = new LocalDBService('ScheduledPosts');

class ScheduledPost {
  static async create(data) {
    const postId = `post-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const post = {
      postId,
      campaignId: data.campaignId || null,
      userId: data.userId,
      platform: data.platform,
      content: data.content || '',
      imageUrl: data.imageUrl || null,
      videoUrl: data.videoUrl || null,
      scheduledAt: data.scheduledAt || null,
      status: data.status || 'scheduled',
      engagementMetrics: {
        likes: Math.floor(Math.random() * 500),
        shares: Math.floor(Math.random() * 100),
        comments: Math.floor(Math.random() * 80),
        impressions: Math.floor(Math.random() * 5000) + 500,
        clicks: Math.floor(Math.random() * 300),
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await db.createItem(post);
    logger.info(`Scheduled post created: ${postId}`);
    return post;
  }

  static async findById(id) {
    const result = await db.getItem(id, 'postId');
    return result.success ? result.data : null;
  }

  static async findByUserId(userId) {
    const result = await db.scan({
      FilterExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
    });
    return result.success ? result.data : [];
  }

  static async findByCampaignId(campaignId) {
    const result = await db.scan({
      FilterExpression: 'campaignId = :campaignId',
      ExpressionAttributeValues: { ':campaignId': campaignId },
    });
    return result.success ? result.data : [];
  }

  static async findAll() {
    const result = await db.scan();
    return result.success ? result.data : [];
  }

  static async updateById(id, updates) {
    updates.updatedAt = new Date().toISOString();
    const result = await db.updateItem(id, updates, 'postId');
    return result.success ? result.data : null;
  }

  static async deleteById(id) {
    return db.deleteItem(id, 'postId');
  }
}

module.exports = ScheduledPost;

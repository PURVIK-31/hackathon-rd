const express = require('express');
const controller = require('../controllers/analyticsController');

const router = express.Router();

router.get('/user/:userId', controller.getOverallAnalytics);
router.get('/campaign/:campaignId', controller.getCampaignAnalytics);

module.exports = router;

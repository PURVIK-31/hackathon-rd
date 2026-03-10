const express = require('express');
const controller = require('../controllers/campaignController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', controller.getAllCampaigns);
router.get('/user/:userId', controller.getCampaignsByUser);
router.get('/:id', controller.getCampaignById);
router.post('/', authMiddleware, controller.createCampaign);
router.put('/:id', authMiddleware, controller.updateCampaign);
router.delete('/:id', authMiddleware, controller.deleteCampaign);

module.exports = router;

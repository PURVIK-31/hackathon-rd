const express = require('express');
const controller = require('../controllers/scheduledPostController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', controller.getAllPosts);
router.get('/user/:userId', controller.getPostsByUser);
router.get('/campaign/:campaignId', controller.getPostsByCampaign);
router.get('/:id', controller.getPostById);
router.post('/', controller.createPost);
router.put('/:id', authMiddleware, controller.updatePost);
router.delete('/:id', controller.deletePost);

module.exports = router;

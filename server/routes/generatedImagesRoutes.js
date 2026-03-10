const express = require('express');
const controller = require('../controllers/generatedImagesController');

const router = express.Router();
router.get('/', controller.listGeneratedImages);
module.exports = router;

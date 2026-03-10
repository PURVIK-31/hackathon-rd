// AWS routes removed - project migrated to local services
const express = require('express');
const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Local services active - AWS removed' });
});

module.exports = router;

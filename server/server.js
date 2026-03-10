require('dotenv').config();
const express = require('express');
const path = require('path');
const logger = require('./utils/logger');
const { PORT, NODE_ENV } = require('./config/env');
const corsMiddleware = require('./middleware/corsMiddleware');
const errorHandler = require('./middleware/errorHandler');
const cookieParser = require('cookie-parser');

const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const geoRoutes = require('./routes/geoRoutes');
const questionRoutes = require('./routes/questionRoutes');
const evaluationRoutes = require('./routes/evaluationRoutes');
const linkedinRoutes = require('./routes/linkedinRoutes');
const campaignRoutes = require('./routes/campaignRoutes');
const scheduledPostRoutes = require('./routes/scheduledPostRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const { initializeServices, testConnectivity } = require('./services/awsServices');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(corsMiddleware);

// Static files for generated images
app.use('/generated', express.static(path.join(__dirname, 'public', 'generated')));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/geo', geoRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/evaluate', evaluationRoutes);
app.use('/api/sentiment', require('./routes/sentimentRoutes'));
app.use('/api/campaigns', campaignRoutes);
app.use('/api/scheduled-posts', scheduledPostRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/generated-images', require('./routes/generatedImagesRoutes'));
app.use('/', linkedinRoutes);

// Health check
app.get('/api/health', async (req, res) => {
  try {
    const status = await testConnectivity();
    res.status(200).json({
      success: true,
      message: 'Server is running',
      timestamp: new Date().toISOString(),
      services: status,
    });
  } catch (error) {
    res.status(200).json({
      success: true,
      message: 'Server is running',
      timestamp: new Date().toISOString(),
      services: { error: error.message },
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use(errorHandler);

const server = app.listen(PORT, async () => {
  logger.info(`Server running on http://localhost:${PORT} in ${NODE_ENV} mode`);
  try {
    await initializeServices();
  } catch (error) {
    logger.warn(`Service initialization issue: ${error.message}`);
  }
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received: closing server');
  server.close(() => process.exit(0));
});

process.on('SIGINT', () => {
  logger.info('SIGINT received: closing server');
  server.close(() => process.exit(0));
});

module.exports = app;

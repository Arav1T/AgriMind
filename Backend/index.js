const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
require('dotenv').config();
// const dns = require('dns');
// dns.setServers(['8.8.8.8', '8.8.4.4']);
const connectDB = require('./src/db/config');
const config = require('./src/config');
const logger = require('./src/config/logger');
const errorHandler = require('./src/middlewares/errorHandler');
const apiRoutes = require('./src/routes/apiRoutes');
const knowledgeService = require('./src/services/knowledgeService');
const schemeService = require('./src/services/schemeService');
const userRoutes = require('./src/routes/user');
const mainRoutes = require('./src/routes');
const app = express();
connectDB();
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: [config.clientUrl, 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  })
);
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    message: { success: false, message: 'Too many requests' },
  })
);

app.use('/uploads', express.static(uploadsDir));

// Legacy routes (preserved for backward compatibility)
app.use('/user', userRoutes);
app.use('/', mainRoutes);

// New API routes
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  res.json({ success: true, message: 'AgriMind AI Server is Running', data: { version: '2.0.0' } });
});

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'OK', data: { uptime: process.uptime() } });
});

app.use(errorHandler);

const PORT = config.port;

app.listen(PORT, async () => {
  logger.info(`AgriMind AI server running on port ${PORT}`);
  try {
    await knowledgeService.seedDefaults();
    await schemeService.seedDefaults();
    logger.info('Knowledge base and schemes seeded');
  } catch (err) {
    logger.warn('Seed skipped', { error: err.message });
  }
});

module.exports = app;

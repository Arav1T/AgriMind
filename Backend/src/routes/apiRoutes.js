const express = require('express');
const authController = require('../controllers/authController');
const weatherController = require('../controllers/weatherController');
const cropAIController = require('../controllers/cropAIController');
const soilController = require('../controllers/soilController');
const diseaseController = require('../controllers/diseaseController');
const chatController = require('../controllers/chatController');
const knowledgeController = require('../controllers/knowledgeController');
const schemeController = require('../controllers/schemeController');
const notificationController = require('../controllers/notificationController');
const analyticsController = require('../controllers/analyticsController');
const searchController = require('../controllers/searchController');
const { authenticate, authorize, optionalAuth } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const upload = require('../middlewares/upload');
const { registerValidation, loginValidation } = require('../validators/authValidator');

const router = express.Router();

// Auth
router.post('/auth/register', registerValidation, validate, authController.register);
router.post('/auth/login', loginValidation, validate, authController.login);
router.post('/auth/admin/login', loginValidation, validate, authController.adminLogin);
router.post('/auth/admin/register', registerValidation, validate, authController.adminRegister);
router.post('/auth/refresh', authController.refresh);
router.post('/auth/logout', authenticate, authController.logout);
router.get('/auth/me', authenticate, authController.me);
router.patch('/auth/profile', authenticate, authController.updateProfile);
router.patch('/auth/change-password', authenticate, authController.changePassword);

// Weather
router.get('/weather', optionalAuth, weatherController.getWeather);
router.get('/weather/intelligence', authenticate, weatherController.getIntelligence);

// Crop AI
router.post('/crops/recommend', authenticate, authorize('farmer', 'admin'), cropAIController.recommend);
router.get('/crops/recommendations', authenticate, cropAIController.history);
router.post('/crops/yield-predict', authenticate, cropAIController.predictYield);

// Soil
router.post('/soil/analyze', authenticate, upload.single('file'), soilController.analyze);
router.get('/soil/reports', authenticate, soilController.getReports);
router.get('/soil/reports/:id', authenticate, soilController.getReport);

// Disease
router.post('/disease/detect', authenticate, upload.single('file'), diseaseController.detect);
router.get('/disease/reports', authenticate, diseaseController.getReports);
router.get('/disease/reports/:id', authenticate, diseaseController.getReport);

// Chat
router.get('/chat', authenticate, chatController.getConversations);
router.post('/chat', authenticate, chatController.createConversation);
router.get('/chat/:id', authenticate, chatController.getConversation);
router.post('/chat/message', authenticate, chatController.sendMessage);
router.delete('/chat/:id', authenticate, chatController.deleteConversation);

// Knowledge Base
router.get('/knowledge', optionalAuth, knowledgeController.getAll);
router.get('/knowledge/:id', optionalAuth, knowledgeController.getById);
router.post('/knowledge/upload', authenticate, authorize('admin', 'farmer'), upload.single('file'), knowledgeController.upload);
router.delete('/knowledge/:id', authenticate, knowledgeController.delete);

// Government Schemes
router.get('/schemes', optionalAuth, schemeController.getAll);
router.post('/schemes/recommend', authenticate, schemeController.recommend);
router.get('/schemes/:id', optionalAuth, schemeController.getById);
router.post('/schemes', authenticate, authorize('admin'), schemeController.create);
router.put('/schemes/:id', authenticate, authorize('admin'), schemeController.update);
router.delete('/schemes/:id', authenticate, authorize('admin'), schemeController.delete);

// Notifications
router.get('/notifications', authenticate, notificationController.getAll);
router.patch('/notifications/read/:id', authenticate, notificationController.markRead);
router.patch('/notifications/read-all', authenticate, notificationController.markAllRead);
router.delete('/notifications/:id', authenticate, notificationController.delete);

// Analytics
router.get('/analytics/dashboard', authenticate, analyticsController.dashboard);
router.get('/analytics/farm-health', authenticate, analyticsController.farmHealth);
router.get('/analytics/activity', authenticate, analyticsController.activity);

// Search
router.get('/search', optionalAuth, searchController.globalSearch);
router.get('/search/marketplace/:id', optionalAuth, searchController.marketplaceInsights);

module.exports = router;

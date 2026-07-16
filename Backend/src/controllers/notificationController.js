const notificationService = require('../services/notificationService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const notifications = await notificationService.getAll(req.user.id, req.query);
  const unreadCount = await notificationService.getUnreadCount(req.user.id);
  return ApiResponse.success(res, 'Notifications retrieved', notifications, { unreadCount });
});

exports.markRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markRead(req.user.id, req.params.id);
  return ApiResponse.success(res, 'Notification marked as read', notification);
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.user.id);
  return ApiResponse.success(res, 'All notifications marked as read');
});

exports.delete = asyncHandler(async (req, res) => {
  await notificationService.delete(req.user.id, req.params.id);
  return ApiResponse.success(res, 'Notification deleted');
});

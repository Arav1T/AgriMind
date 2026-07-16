const Notification = require('../models/Notification');

class NotificationService {
  async create(userId, { type, title, message, data }) {
    return Notification.create({ userId, type, title, message, data });
  }

  async getAll(userId, { unreadOnly = false } = {}) {
    const filter = { userId, status: 'active' };
    if (unreadOnly) filter.isRead = false;
    return Notification.find(filter).sort({ createdAt: -1 }).limit(50);
  }

  async markRead(userId, notificationId) {
    return Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { isRead: true },
      { new: true }
    );
  }

  async markAllRead(userId) {
    await Notification.updateMany({ userId, isRead: false }, { isRead: true });
  }

  async delete(userId, notificationId) {
    await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { status: 'archived' }
    );
  }

  async getUnreadCount(userId) {
    return Notification.countDocuments({ userId, isRead: false, status: 'active' });
  }
}

module.exports = new NotificationService();

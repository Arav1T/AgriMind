const ActivityLog = require('../models/ActivityLog');

const logActivity = (action, module = 'system') => async (req, res, next) => {
  res.on('finish', async () => {
    if (res.statusCode >= 400) return;
    try {
      await ActivityLog.create({
        userId: req.user?.id,
        action,
        module,
        method: req.method,
        path: req.originalUrl,
        ip: req.ip,
        metadata: { body: req.method !== 'GET' ? req.body : undefined },
      });
    } catch {
      // non-blocking activity logging
    }
  });
  next();
};

module.exports = logActivity;

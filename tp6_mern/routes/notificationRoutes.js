const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const authorize = require('../middlewares/authorize');

// GET /api/notifications - Get user notifications
router.get('/', authorize(), async (req, res, next) => {
    try {
        const notifications = await Notification.find({ user: req.user.userId })
            .sort({ createdAt: -1 })
            .limit(50);
        res.json({ success: true, data: notifications });
    } catch (err) {
        next(err);
    }
});

// PUT /api/notifications/:id/read - Mark as read
router.put('/:id/read', authorize(), async (req, res, next) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, user: req.user.userId },
            { read: true },
            { new: true }
        );
        res.json({ success: true, data: notification });
    } catch (err) {
        next(err);
    }
});

// PUT /api/notifications/read-all - Mark all as read
router.put('/read-all', authorize(), async (req, res, next) => {
    try {
        await Notification.updateMany({ user: req.user.userId, read: false }, { read: true });
        res.json({ success: true, message: 'All marked as read' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;

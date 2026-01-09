const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const User = require('../models/User');
const authorize = require('../middlewares/authorize');
const dayjs = require('dayjs');

router.get('/', authorize(['coordinateur', 'superAdmin', 'user']), async (req, res) => {
    try {
        const totalTasks = await Task.countDocuments();
        const paidTasks = await Task.countDocuments({ remuneration: true });
        const unpaidTasks = totalTasks - paidTasks;

        // Tasks per Status
        const statusStats = await Task.aggregate([
            { $group: { _id: "$taskStatus", count: { $sum: 1 } } }
        ]);

        // Tasks per User (Equity)
        const userStats = await Task.aggregate([
            { $match: { assignedTo: { $exists: true, $not: { $size: 0 } } } },
            { $unwind: "$assignedTo" },
            { $group: { _id: "$assignedTo", count: { $sum: 1 } } },
            { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
            { $unwind: "$user" },
            { $project: { username: "$user.username", count: 1 } }
        ]);

        // Global Hourly Volume
        const tasks = await Task.find({}, 'startDate endDate assignedTo');
        let totalHours = 0;
        tasks.forEach(t => {
            if (t.startDate && t.endDate) {
                // Calculation based on inclusive days * 8h
                const diffDays = dayjs(t.endDate).diff(dayjs(t.startDate), 'day') + 1;
                const dailyHours = 8;
                const assigneesCount = Array.isArray(t.assignedTo) ? t.assignedTo.length : (t.assignedTo ? 1 : 0);
                totalHours += diffDays * dailyHours * assigneesCount;
            }
        });

        // Equity Indicators (Variance & Standard Deviation)
        const counts = userStats.map(u => u.count);
        let variance = 0;
        let stdDev = 0;
        if (counts.length > 0) {
            const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
            variance = counts.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / counts.length;
            stdDev = Math.sqrt(variance);
        }

        res.json({
            success: true,
            data: {
                totalTasks,
                paidTasks,
                unpaidTasks,
                statusStats,
                userStats,
                totalHours,
                equity: {
                    variance: variance.toFixed(2),
                    stdDev: stdDev.toFixed(2),
                    message: stdDev < 2 ? "Distribution Équitable" : "Déséquilibre détecté"
                }
            }
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

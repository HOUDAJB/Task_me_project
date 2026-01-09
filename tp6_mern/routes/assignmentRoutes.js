const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const User = require('../models/User');
const dayjs = require('dayjs');
const History = require('../models/History');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');
const authorize = require('../middlewares/authorize');


// Helper: Check for time overlap
// Returns true if there is an overlap
const checkOverlap = async (userId, startDate, endDate, excludeTaskId = null) => {
    const query = {
        assignedTo: userId,
        taskStatus: { $ne: 'terminée' }, // Ignorer les tâches terminées ? (Spec: "périodes interférées" -> on suppose tâches actives)
        $or: [
            { startDate: { $lt: endDate }, endDate: { $gt: startDate } } // Overlap logic
        ]
    };
    if (excludeTaskId) {
        query._id = { $ne: excludeTaskId };
    }
    const conflictingTask = await Task.findOne(query);
    return !!conflictingTask;
};

// 1. Manuel Assignment
// PUT /api/assignments/:taskId/assign
router.put('/:taskId/assign', authorize(['coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const { userIds, justification } = req.body; // array of IDs
        const { taskId } = req.params;

        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({ message: 'Veuillez sélectionner au moins un auditeur.' });
        }

        if (userIds.length > task.places) {
            return res.status(400).json({ message: `Trop d'auditeurs sélectionnés. Places disponibles: ${task.places}` });
        }

        // Check availability for all
        for (const userId of userIds) {
            const isOverlap = await checkOverlap(userId, task.startDate, task.endDate, taskId);
            if (isOverlap) {
                const user = await User.findById(userId);
                return res.status(400).json({ message: `L'auditeur ${user?.username || userId} a déjà une tâche sur cette période.` });
            }
        }

        task.assignedTo = userIds;
        task.mode = 'manuel'; // Or semi-auto if selected from proposals
        task.taskStatus = 'distribuée';
        task.assignedAt = Date.now();
        task.assignmentJustification = justification;
        await task.save();

        await History.create({
            task: task._id,
            user: req.user.userId,
            action: 'assignment_manual',
            details: `Assigned to users: ${userIds.join(', ')}. Justification: ${justification}`
        });

        // Notifications
        for (const userId of userIds) {
            const notif = await Notification.create({
                user: userId,
                message: `Vous avez été affecté à la tâche: ${task.taskName}`,
                type: 'assignment',
                link: `/tasks/${task._id}`
            });
            if (req.io) req.io.to(userId).emit('notification', notif);
        }

        res.json({ success: true, data: task });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. Semi-Automated Proposal
// GET /api/assignments/:taskId/propose
router.get('/:taskId/propose', authorize(['coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const { taskId } = req.params;
        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        const requiredSpecialties = task.specialites || [];
        const allowedGrades = task.grades || [];

        let users = await User.find({ role: 'user', active: true });

        const candidates = [];

        for (const user of users) {
            if (requiredSpecialties.length > 0) {
                const hasSpecialty = requiredSpecialties.some(s => user.specialites.includes(s));
                if (!hasSpecialty) continue;
            }

            if (allowedGrades.length > 0) {
                if (!allowedGrades.includes(user.grade)) continue;
            }

            const isOverlap = await checkOverlap(user._id, task.startDate, task.endDate);
            if (isOverlap) continue;

            const remuneratedCount = await Task.countDocuments({
                assignedTo: user._id,
                remuneration: true
            });

            // Scoring simple pour le semi-auto
            const score = (100 - (remuneratedCount * 10)) + (user.anciennete ? (Date.now() - new Date(user.anciennete).getTime()) / (1000 * 60 * 60 * 24 * 365) : 0);

            candidates.push({
                user,
                score,
                remuneratedCount,
                reason: `${remuneratedCount} tâches rémunérées, ${user.grade ? 'Grade ' + user.grade : ''}`
            });
        }

        candidates.sort((a, b) => b.score - a.score);

        res.json({ success: true, data: candidates });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 3. Respond to Assignment (Auditor Action)
router.put('/:taskId/response', authorize('user'), async (req, res) => {
    try {
        const { taskId } = req.params;
        const { status, justification } = req.body;

        if (!['acceptée', 'refusée'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status.' });
        }

        if (status === 'refusée' && !justification) {
            return res.status(400).json({ message: 'Motif de refus obligatoire.' });
        }

        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        if (!task.assignedTo || !task.assignedTo.includes(req.user.userId)) {
            return res.status(403).json({ message: 'Not your task.' });
        }

        task.taskStatus = status;
        if (status === 'refusée') {
            task.refusalReason = justification;
        }

        await task.save();

        await History.create({
            task: task._id,
            user: req.user.userId,
            action: status === 'acceptée' ? 'response_accepted' : 'response_refused',
            details: `Task status changed to ${status}. ${justification ? 'Reason: ' + justification : ''}`
        });

        res.json({ success: true, data: task });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delegate Task (Simplified for first user in array for now, or specific)
router.put('/:taskId/delegate', authorize('user'), async (req, res) => {
    try {
        const { taskId } = req.params;
        const { targetUserId } = req.body;

        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        if (!task.assignedTo.includes(req.user.userId)) {
            return res.status(403).json({ message: 'Not your task to delegate.' });
        }

        const targetUser = await User.findById(targetUserId);
        if (!targetUser) return res.status(404).json({ message: 'Target user not found' });

        task.delegation = {
            targetUser: targetUserId,
            fromUser: req.user.userId,
            status: 'pending',
            delegatedAt: Date.now()
        };

        task.taskStatus = 'en délégation';
        await task.save();

        await History.create({
            task: task._id,
            user: req.user.userId,
            action: 'delegation_request',
            details: `Delegated to ${targetUser.username}`
        });

        const notif = await Notification.create({
            user: targetUserId,
            message: `Demande de délégation pour la tâche: ${task.taskName}`,
            type: 'delegation',
            link: `/tasks/${task._id}`
        });
        if (req.io) req.io.to(targetUserId).emit('notification', notif);

        res.json({ success: true, message: 'Delegation requested', data: task });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Respond to Delegation
router.put('/:taskId/delegate-response', authorize('user'), async (req, res) => {
    try {
        const { taskId } = req.params;
        const { status } = req.body;

        const task = await Task.findById(taskId);
        if (!task || !task.delegation || task.delegation.targetUser.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'Not delegated to you.' });
        }

        if (status === 'accepted') {
            // Replace original user with target user in assignedTo array
            const index = task.assignedTo.indexOf(task.delegation.fromUser);
            if (index > -1) {
                task.assignedTo[index] = req.user.userId;
            } else {
                task.assignedTo.push(req.user.userId);
            }
            task.assignedAt = Date.now();
            task.taskStatus = 'acceptée';
            task.delegation = undefined;
        } else {
            task.taskStatus = 'refusée';
            task.refusalReason = "Délégation refusée par l'auditeur proposé.";
            if (task.delegation) task.delegation.status = 'refused';
        }

        await task.save();

        await History.create({
            task: task._id,
            user: req.user.userId,
            action: `delegation_${status}`,
            details: `Delegation ${status}`
        });

        res.json({ success: true, data: task });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

const selectionService = require('../services/selectionService');

// 4. (Renamed) Automated Selection Proposal logic is handled in service for semi-auto
// The automated validation/invalidation routes have been removed.

module.exports = router;

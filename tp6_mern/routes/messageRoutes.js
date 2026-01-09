const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const authorize = require('../middlewares/authorize');

// GET /api/messages - Récupérer tous les messages du chat général
router.get('/', authorize(['user', 'coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const messages = await Message.find({ taskId: null })
            .populate('sender', 'username role')
            .sort({ createdAt: -1 })
            .limit(100); // Limiter à 100 messages récents

        res.json({ success: true, data: messages.reverse() }); // Inverser pour afficher du plus ancien au plus récent
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/messages/task/:taskId - Récupérer les messages d'une tâche spécifique
router.get('/task/:taskId', authorize(['user', 'coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const messages = await Message.find({ taskId: req.params.taskId })
            .populate('sender', 'username role')
            .sort({ createdAt: 1 }); // Du plus ancien au plus récent

        res.json({ success: true, data: messages });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/messages - Créer un nouveau message
router.post('/', authorize(['user', 'coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const { content, taskId } = req.body;

        if (!content || content.trim() === '') {
            return res.status(400).json({ message: 'Le contenu du message est requis' });
        }

        const message = new Message({
            sender: req.user.userId,
            content: content.trim(),
            taskId: taskId || null
        });

        await message.save();

        // Populate sender info before returning
        await message.populate('sender', 'username role');

        res.status(201).json({ success: true, data: message });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/messages/:id - Supprimer un message (seulement son propre message ou admin)
router.delete('/:id', authorize(['user', 'coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const message = await Message.findById(req.params.id);

        if (!message) {
            return res.status(404).json({ message: 'Message non trouvé' });
        }

        // Vérifier que l'utilisateur est l'auteur ou un admin
        if (message.sender.toString() !== req.user.userId &&
            req.user.role !== 'coordinateur' &&
            req.user.role !== 'superAdmin') {
            return res.status(403).json({ message: 'Non autorisé à supprimer ce message' });
        }

        await Message.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Message supprimé' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

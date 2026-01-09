const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authorize = require('../middlewares/authorize');
const bcrypt = require('bcrypt');

// GET /api/users - List all users
router.get('/', authorize(['coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const users = await User.find().select('-password'); // Exclude password
        res.json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/users/:id - Update user profile
router.put('/:id', authorize(['coordinateur', 'superAdmin']), async (req, res) => {
    try {
        const { username, role, specialites, grade, diplomes, formations, password } = req.body;

        // Check if target user exists
        const targetUser = await User.findById(req.params.id);
        if (!targetUser) return res.status(404).json({ message: 'User not found' });

        // Role-based access control: coordinateur cannot edit superAdmin
        if (req.user.role === 'coordinateur' && targetUser.role === 'superAdmin') {
            return res.status(403).json({ message: 'Coordinateurs cannot modify superAdmin users' });
        }

        const updateData = { username, role, specialites, grade, diplomes, formations };

        // Handle password update if provided
        if (password) {
            // Note: passwordHash middleware only runs on .save(). 
            // For update, we must hash manually if not using .save()
            // Or fetch user, update fields, and .save()
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(password, salt);
        }

        const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({ success: true, data: user });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', authorize(['coordinateur', 'superAdmin']), async (req, res) => {
    try {
        // Check if target user exists
        const targetUser = await User.findById(req.params.id);
        if (!targetUser) return res.status(404).json({ message: 'User not found' });

        // Role-based access control: coordinateur cannot delete superAdmin
        if (req.user.role === 'coordinateur' && targetUser.role === 'superAdmin') {
            return res.status(403).json({ message: 'Coordinateurs cannot delete superAdmin users' });
        }

        await User.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

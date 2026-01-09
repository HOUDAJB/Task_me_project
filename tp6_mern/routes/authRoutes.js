const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// REGISTER

// Ajout du champ role lors de l'inscription
router.post('/register', async (req, res) => {
  const { username, password, role, specialite, grade, diplomes, formations } = req.body;

  try {
    console.log('Registering user with body:', req.body);
    let userExists = await User.findOne({ username });
    if (userExists) {
      console.log('User already exists:', username);
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const user = new User({
      username,
      password,
      role: role || 'user',
      specialites: specialite ? [specialite] : [],
      grade: grade || 'C',
      diplomes: diplomes || [],
      formations: formations || []
    });

    console.log('Saving user...');
    await user.save();
    console.log('User saved successfully');

    const token = jwt.sign(
      { username: user.username, role: user.role, userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.status(201).json({ success: true, token });

  } catch (err) {
    console.error('Registration error detail:', err);
    res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
});

// LOGIN

// Login avec payload JWT enrichi
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    if (!user) {
      console.log(`Login failed: User '${username}' not found`);
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log(`Login failed: Password mismatch for user '${username}'`);
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if user is active
    if (user.active === false) {
      console.log(`Login failed: User '${username}' is inactive`);
      return res.status(400).json({ success: false, message: 'Account disabled' });
    }

    // Générer le token avec username et role
    const token = jwt.sign(
      { username: user.username, role: user.role, userId: user._id }, // Added userId to token
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.json({ success: true, token });

  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const passwordHash = require('../middlewares/passwordHash');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['user', 'coordinateur', 'superAdmin'],
    default: 'user',
    required: true
  },
  specialites: {
    type: [String], // ["pedagogique", "financier", ...]
    default: []
  },
  anciennete: {
    type: Date,
    default: Date.now
  },
  grade: {
    type: String,
    enum: ['A', 'B', 'C'],
    default: 'C'
  },
  commune: {
    type: Boolean,
    default: false
  },
  diplomes: {
    type: [String],
    default: []
  },
  formations: {
    type: [String],
    default: []
  },
  active: {
    type: Boolean,
    default: true
  }
});

// hash password
userSchema.pre('save', passwordHash);

// comparer les mots de passe
userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);

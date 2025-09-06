const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  googleId: { type: String, required: true, unique: true },
  familyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Family' },
  role: { type: String, enum: ['admin', 'member'], default: 'member' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);

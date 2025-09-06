const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  type: { type: String, required: true }, // e.g., savings, credit, upi
  institution: { type: String },
  mask: { type: String, required: true }, // last 4 digits
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Account', accountSchema);

const mongoose = require('mongoose');

const familySchema = new mongoose.Schema({
  name: { type: String, required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  budgets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Budget' }],
  goals: { type: mongoose.Schema.Types.Mixed }, // can be expanded later
}, { timestamps: true });

module.exports = mongoose.model('Family', familySchema);

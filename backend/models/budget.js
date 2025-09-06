const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  familyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Family', required: true },
  category: { type: String, required: true }, // e.g., groceries, dining, bills
  allocation: { type: Number, required: true },
  spent: { type: Number, default: 0 },
  envelope: { type: String }, // optional, for future envelope budgeting
}, { timestamps: true });

module.exports = mongoose.model('Budget', budgetSchema);

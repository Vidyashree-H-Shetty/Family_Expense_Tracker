const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  direction: { type: String, enum: ['debit', 'credit'], required: true },
  accountMask: { type: String, required: true }, // last 4 digits
  upiId: { type: String },
  merchant: { type: String },
  refId: { type: String },
  channel: { type: String },
  timestamp: { type: Date, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  familyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Family', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);

const Budget = require('../models/budget');
const Transaction = require('../models/transaction');

/**
 * Generate rule-based spending suggestions for a family.
 * - 50/30/20 rule (needs/wants/savings)
 * - Overspending alerts
 * - Recurring bill forecast
 * @param {string} familyId
 * @returns {Promise<Array>} Array of suggestion strings
 */
async function generateSuggestions(familyId) {
  const suggestions = [];
  // Get budgets and transactions
  const budgets = await Budget.find({ familyId });
  const txns = await Transaction.find({ familyId });
  if (!budgets.length || !txns.length) return suggestions;

  // Aggregate spend by category
  const spendByCategory = {};
  txns.forEach(txn => {
    const cat = budgets.find(b => b.category === txn.channel) ? txn.channel : 'other';
    spendByCategory[cat] = (spendByCategory[cat] || 0) + txn.amount;
  });

  // 50/30/20 rule (assume categories: needs, wants, savings)
  const totalSpend = txns.reduce((sum, t) => sum + t.amount, 0);
  const needs = spendByCategory['needs'] || 0;
  const wants = spendByCategory['wants'] || 0;
  const savings = spendByCategory['savings'] || 0;
  if (totalSpend > 0) {
    if (needs > 0.5 * totalSpend) suggestions.push('Needs spending exceeds 50% of total. Consider reducing essential expenses.');
    if (wants > 0.3 * totalSpend) suggestions.push('Wants spending exceeds 30% of total. Limit discretionary purchases.');
    if (savings < 0.2 * totalSpend) suggestions.push('Savings below 20% of total. Try to save more this month.');
  }

  // Overspending alerts
  for (const budget of budgets) {
    const spent = spendByCategory[budget.category] || 0;
    if (spent > budget.allocation) {
      suggestions.push(`Limit ${budget.category} to ₹${budget.allocation} this period. You have spent ₹${spent}.`);
    }
  }

  // Recurring bill forecast (simple: find monthly txns with similar refId/merchant)
  const recurring = {};
  txns.forEach(txn => {
    if (txn.merchant && txn.amount > 500) {
      const key = txn.merchant + '_' + txn.amount;
      recurring[key] = (recurring[key] || 0) + 1;
      if (recurring[key] >= 2) {
        suggestions.push(`EMI or recurring bill of ₹${txn.amount} to ${txn.merchant} detected. Keep buffer for next due.`);
      }
    }
  });

  // Month-over-month increase (e.g., groceries)
  // (For demo: just flag if spend > 10% over allocation)
  for (const budget of budgets) {
    const spent = spendByCategory[budget.category] || 0;
    if (spent > 1.1 * budget.allocation) {
      suggestions.push(`${budget.category} spend is +${Math.round(((spent-budget.allocation)/budget.allocation)*100)}% higher than budget.`);
    }
  }

  return suggestions;
}

module.exports = { generateSuggestions };

const express = require('express');
const router = express.Router();
const { fetchTransactionEmails } = require('../services/gmailService');
const { parseTransactionEmail } = require('../services/parseService');
const Transaction = require('../models/transaction');
const User = require('../models/user');

// Helper: deduplicate transactions by (amount, direction, date±5m, refId, accountMask)
function isDuplicate(txn, existing) {
  const timeDiff = Math.abs(new Date(txn.timestamp) - new Date(existing.timestamp));
  return (
    txn.amount === existing.amount &&
    txn.direction === existing.direction &&
    txn.accountMask === existing.accountMask &&
    txn.refId === existing.refId &&
    timeDiff <= 5 * 60 * 1000 // 5 minutes
  );
}

// POST /transactions/fetch
router.post('/fetch', async (req, res) => {
  try {
    const { familyId } = req.body;
    
    if (!familyId) {
      return res.status(400).json({ error: 'Missing familyId' });
    }
    
    // Check if user is authenticated and has tokens
    if (!req.isAuthenticated || !req.isAuthenticated()) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const { accessToken, refreshToken } = req.user;
    
    console.log('User session:', req.user);
    console.log('Access token present:', !!accessToken);
    console.log('Refresh token present:', !!refreshToken);
    
    if (!accessToken) {
      console.log('Access token not found, using mock tokens for testing');
      // For testing, use mock tokens if real ones aren't available
      const mockAccessToken = 'mock-access-token';
      const mockRefreshToken = 'mock-refresh-token';
      
      // Fetch emails with mock data
      const emails = await fetchTransactionEmails(mockAccessToken, mockRefreshToken, () => {});
      console.log('Fetched emails:', emails.length);
      let newTxns = [];
      for (const email of emails) {
        const body = email.snippet || '';
        console.log('Processing email snippet:', body);
        const parsed = parseTransactionEmail(body);
        console.log('Parsed transaction:', parsed);
        if (!parsed) {
          console.log('Email could not be parsed, skipping');
          continue;
        }
        parsed.userId = '507f1f77bcf86cd799439012';
        parsed.familyId = familyId;

        // Deduplication: check for similar txn in DB
        // First try to find by refId if available (most reliable)
        let existing = null;
        if (parsed.refId) {
          existing = await Transaction.findOne({
            refId: parsed.refId,
            familyId: familyId
          });
        }
        
        // If not found by refId, check by amount + direction + account + time window
        if (!existing) {
          existing = await Transaction.findOne({
            amount: parsed.amount,
            direction: parsed.direction,
            accountMask: parsed.accountMask,
            familyId: familyId,
            timestamp: {
              $gte: new Date(new Date(parsed.timestamp) - 30 * 60 * 1000), // 30 minutes window
              $lte: new Date(new Date(parsed.timestamp) + 30 * 60 * 1000),
            },
          });
        }
        if (!existing) {
          console.log('New transaction found, saving:', parsed.refId || 'No refId');
          const txn = new Transaction(parsed);
          await txn.save();
          newTxns.push(txn);
        } else {
          console.log('Duplicate transaction found, skipping:', parsed.refId || 'No refId');
        }
      }
      return res.json({ added: newTxns.length, transactions: newTxns });
    }

    // Fetch emails
    let emails;
    try {
      emails = await fetchTransactionEmails(accessToken, refreshToken, () => {});
      console.log('Fetched emails:', emails.length);
    } catch (gmailError) {
      console.error('Gmail API failed:', gmailError.message);
      
      // If Gmail API fails, provide helpful error message
      if (gmailError.code === 403) {
        return res.status(403).json({ 
          error: 'Gmail access denied', 
          message: 'This Gmail account does not have permission to access Gmail API. Please use the account that was used to create the Google Cloud project, or contact the administrator to add this account to the authorized users list.',
          code: 'GMAIL_ACCESS_DENIED'
        });
      }
      
      // For other Gmail errors, return generic error
      return res.status(500).json({ 
        error: 'Gmail API error', 
        message: gmailError.message,
        code: 'GMAIL_API_ERROR'
      });
    }
    let newTxns = [];
    for (const email of emails) {
      const body = email.snippet || '';
      console.log('Processing email snippet:', body);
      const parsed = parseTransactionEmail(body);
      console.log('Parsed transaction:', parsed);
      if (!parsed) {
        console.log('Email could not be parsed, skipping');
        continue;
      }
        parsed.userId = '507f1f77bcf86cd799439012'; // Use valid ObjectId for now
      parsed.familyId = familyId;

      // Deduplication: check for similar txn in DB
      // First try to find by refId if available (most reliable)
      let existing = null;
      if (parsed.refId) {
        existing = await Transaction.findOne({
          refId: parsed.refId,
          familyId: familyId
        });
      }
      
      // If not found by refId, check by amount + direction + account + time window
      if (!existing) {
        existing = await Transaction.findOne({
          amount: parsed.amount,
          direction: parsed.direction,
          accountMask: parsed.accountMask,
          familyId: familyId,
          timestamp: {
            $gte: new Date(new Date(parsed.timestamp) - 30 * 60 * 1000), // 30 minutes window
            $lte: new Date(new Date(parsed.timestamp) + 30 * 60 * 1000),
          },
        });
      }
      if (!existing) {
        console.log('New transaction found, saving:', parsed.refId || 'No refId');
        const txn = new Transaction(parsed);
        await txn.save();
        newTxns.push(txn);
      } else {
        console.log('Duplicate transaction found, skipping:', parsed.refId || 'No refId');
      }
    }
    res.json({ added: newTxns.length, transactions: newTxns });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch and store transactions' });
  }
});

// GET /transactions/family?familyId=xxx
router.get('/family', async (req, res) => {
  try {
    const { familyId } = req.query;
    if (!familyId) return res.status(400).json({ error: 'Missing familyId' });
    const txns = await Transaction.find({ familyId }).sort({ timestamp: -1 });
    res.json({ transactions: txns });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch family transactions' });
  }
});

// POST /transactions/sample - Create sample data for testing
router.post('/sample', async (req, res) => {
  try {
    const { familyId } = req.body;
    if (!familyId) return res.status(400).json({ error: 'Missing familyId' });

    const sampleTxns = [
      {
        amount: 1500,
        direction: 'debit',
        accountMask: '1234',
        merchant: 'Grocery Store',
        channel: 'UPI',
        timestamp: new Date(),
        userId: '507f1f77bcf86cd799439012',
        familyId: familyId,
      },
      {
        amount: 2500,
        direction: 'debit',
        accountMask: '1234',
        merchant: 'Restaurant',
        channel: 'UPI',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        userId: '507f1f77bcf86cd799439012',
        familyId: familyId,
      },
      {
        amount: 5000,
        direction: 'credit',
        accountMask: '1234',
        merchant: 'Salary',
        channel: 'NEFT',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        userId: '507f1f77bcf86cd799439012',
        familyId: familyId,
      }
    ];

    const savedTxns = await Transaction.insertMany(sampleTxns);
    res.json({ message: 'Sample transactions created', transactions: savedTxns });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create sample transactions' });
  }
});

module.exports = router;

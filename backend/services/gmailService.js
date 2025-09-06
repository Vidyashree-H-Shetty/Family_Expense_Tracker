const { google } = require('googleapis');

/**
 * Fetch transaction-related emails from Gmail using OAuth2 tokens.
 * @param {string} accessToken - User's OAuth2 access token
 * @param {string} refreshToken - User's OAuth2 refresh token
 * @param {function} setNewAccessToken - Callback to update access token if refreshed
 * @returns {Promise<Array>} - Array of email message objects
 */
async function fetchTransactionEmails(accessToken, refreshToken, setNewAccessToken) {
  // For testing with mock tokens, return sample email data
  if (accessToken === 'mock-access-token') {
    console.log('Using mock Gmail data for testing');
    return [
      {
        snippet: 'Dear Customer, Your account ending 1234 has been debited with ₹1,500.00 at Grocery Store via UPI on 2024-01-15. Reference: TXN123456789',
        id: 'mock-email-1'
      },
      {
        snippet: 'Dear Customer, Your account ending 1234 has been credited with ₹5,000.00 from Salary via NEFT on 2024-01-14. Reference: TXN987654321',
        id: 'mock-email-2'
      },
      {
        snippet: 'Dear Customer, Your account ending 1234 has been debited with ₹2,500.00 at Restaurant via UPI on 2024-01-13. Reference: TXN456789123',
        id: 'mock-email-3'
      }
    ];
  }

  console.log('Fetching emails with real Gmail API...');

  try {
    const oAuth2Client = new google.auth.OAuth2();
    const credentials = { access_token: accessToken };
    if (refreshToken) {
      credentials.refresh_token = refreshToken;
    }
    oAuth2Client.setCredentials(credentials);

    // Set up Gmail API
    const gmail = google.gmail({ version: 'v1', auth: oAuth2Client });

    // Search for transaction-related emails in the last 7 days
    // First try with txn-alerts label, then fallback to broader search
    let query = 'label:txn-alerts newer_than:7d';
    console.log('Gmail query (with label):', query);
    
    let res = await gmail.users.messages.list({
      userId: 'me',
      q: query,
      maxResults: 50,
    });
    
    // If no results with label, try broader search for transaction keywords
    if (!res.data.messages || res.data.messages.length === 0) {
      console.log('No emails found with txn-alerts label, trying broader search...');
      query = '(₹ OR "debited" OR "credited" OR "transaction" OR "payment") newer_than:7d';
      console.log('Gmail query (broader):', query);
      
      res = await gmail.users.messages.list({
        userId: 'me',
        q: query,
        maxResults: 50,
      });
    }

    console.log('Gmail API response:', res.data);
    const messages = res.data.messages || [];
    console.log('Found messages:', messages.length);

    const emailData = [];

    for (const msg of messages) {
      const msgRes = await gmail.users.messages.get({ userId: 'me', id: msg.id });
      emailData.push(msgRes.data);
    }

    console.log('Retrieved email data:', emailData.length);
    return emailData;
  } catch (error) {
    console.error('Gmail API error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      status: error.status,
      response: error.response?.data
    });
    
    // Check for specific error types
    if (error.code === 403) {
      console.error('Gmail API access denied. Possible causes:');
      console.error('1. User has not granted gmail.readonly permission');
      console.error('2. Google Cloud project is restricted to specific users');
      console.error('3. Gmail API is not enabled for this project');
    } else if (error.code === 404) {
      console.error('Gmail API not found. Check if Gmail API is enabled in Google Cloud Console');
    }
    
    throw error;
  }
}

module.exports = { fetchTransactionEmails };

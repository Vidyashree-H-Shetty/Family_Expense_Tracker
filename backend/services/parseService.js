/**
 * Parse transaction email text for Indian banking fields.
 * @param {string} emailText
 * @returns {Object|null} Parsed transaction data or null if not matched
 */
function parseTransactionEmail(emailText) {
  // Amount: ₹1,23,456.78 or Rs. 1,23,456 or INR 1,23,456
  const amountRegex = /(?:₹|Rs\.?|INR)\s?([\d,]+\.?\d{0,2})/i;
  // Direction: debit/credit
  const directionRegex = /(debited|credited|spent|received)/i;
  // Account last 4: x1234, XX1234, A/c No. XXXX1234, ending 1234
  const accountRegex = /(?:x{1,2}|X{1,2}|A\/c\s*No\.?\s*X{0,4}|ending)\s*(\d{4})/i;
  // UPI ID
  const upiRegex = /[\w.-]+@[\w]+/i;
  // Merchant - look for "at" or "from" before merchant name
  const merchantRegex = /(?:at|from)\s+([\w\s&.-]+?)(?:\s+via|\s+on|$)/i;
  // Ref ID
  const refIdRegex = /Ref(?:erence)?\s*[:#]?\s*([\w\d-]+)/i;
  // Channel
  const channelRegex = /(UPI|IMPS|NEFT|ATM|POS|NETBANKING)/i;
  // Timestamp: fallback to now, or extract if present
  const timestamp = new Date();

  const amountMatch = emailText.match(amountRegex);
  const directionMatch = emailText.match(directionRegex);
  const accountMatch = emailText.match(accountRegex);
  const upiMatch = emailText.match(upiRegex);
  const merchantMatch = emailText.match(merchantRegex);
  const refIdMatch = emailText.match(refIdRegex);
  const channelMatch = emailText.match(channelRegex);

  console.log('Regex matches:', {
    amount: amountMatch,
    direction: directionMatch,
    account: accountMatch,
    merchant: merchantMatch,
    channel: channelMatch
  });

  if (!amountMatch || !directionMatch || !accountMatch) {
    console.log('Missing required fields for parsing');
    return null;
  }

  return {
    amount: parseFloat(amountMatch[1].replace(/,/g, '')),
    direction: /debit|spent/i.test(directionMatch[1]) ? 'debit' : 'credit',
    accountMask: accountMatch[1],
    upiId: upiMatch ? upiMatch[0] : undefined,
    merchant: merchantMatch ? merchantMatch[1].trim() : undefined,
    refId: refIdMatch ? refIdMatch[1] : undefined,
    channel: channelMatch ? channelMatch[1] : undefined,
    timestamp,
  };
}

module.exports = { parseTransactionEmail };

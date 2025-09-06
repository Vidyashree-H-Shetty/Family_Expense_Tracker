import React, { useEffect, useState } from 'react';
import { fetchTransactions } from '../api';

const familyId = '507f1f77bcf86cd799439011'; // TODO: Replace with real familyId from session/user

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const txRes = await fetchTransactions(familyId);
      setTransactions(txRes.transactions || []);
      setLoading(false);
    }
    loadData();
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Transactions</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="min-w-full border">
          <thead>
            <tr>
              <th className="border px-2 py-1">Amount</th>
              <th className="border px-2 py-1">Direction</th>
              <th className="border px-2 py-1">Channel</th>
              <th className="border px-2 py-1">Merchant</th>
              <th className="border px-2 py-1">Date</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(txn => (
              <tr key={txn._id}>
                <td className="border px-2 py-1">₹{txn.amount}</td>
                <td className="border px-2 py-1">{txn.direction}</td>
                <td className="border px-2 py-1">{txn.channel || '-'}</td>
                <td className="border px-2 py-1">{txn.merchant || '-'}</td>
                <td className="border px-2 py-1">{new Date(txn.timestamp).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Transactions;

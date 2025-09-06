import React, { useEffect, useState } from 'react';
import { fetchTransactions, fetchBudgets } from '../api';
// import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'; // Uncomment when using charts

const familyId = '507f1f77bcf86cd799439011'; // TODO: Replace with real familyId from session/user

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const txRes = await fetchTransactions(familyId);
      const budRes = await fetchBudgets(familyId);
      setTransactions(txRes.transactions || []);
      setBudgets(budRes.budgets || []);
      setLoading(false);
    }
    loadData();
  }, []);

  const totalSpend = transactions.reduce((sum, t) => sum + t.amount, 0);
  const totalBudget = budgets.reduce((sum, b) => sum + b.allocation, 0);

  const loadSampleData = async () => {
    try {
      await fetch('http://localhost:5000/transactions/sample', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ familyId }),
      });
      await fetch('http://localhost:5000/budgets/sample', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ familyId }),
      });
      // Reload data
      const txRes = await fetchTransactions(familyId);
      const budRes = await fetchBudgets(familyId);
      setTransactions(txRes.transactions || []);
      setBudgets(budRes.budgets || []);
    } catch (err) {
      console.error('Failed to load sample data:', err);
    }
  };

  const fetchGmailData = async () => {
    try {
      const res = await fetch('http://localhost:5000/transactions/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ familyId }),
      });
      const data = await res.json();
      console.log('Gmail fetch result:', data);
      
      if (data.error) {
        if (data.code === 'GMAIL_ACCESS_DENIED') {
          alert('Gmail Access Denied:\n\n' + data.message + '\n\nPlease use the Gmail account that was used to create the Google Cloud project, or contact the administrator.');
        } else if (data.code === 'GMAIL_API_ERROR') {
          alert('Gmail API Error:\n\n' + data.message);
        } else {
          alert('Error: ' + data.error);
        }
        return;
      }
      
      // Reload data to show new transactions
      const txRes = await fetchTransactions(familyId);
      setTransactions(txRes.transactions || []);
      alert(`Fetched ${data.added || 0} new transactions from Gmail!`);
    } catch (err) {
      console.error('Failed to fetch Gmail data:', err);
      alert('Failed to fetch Gmail data. Please try again.');
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Family Dashboard</h1>
      <div className="mb-4 space-x-2">
        <button
          onClick={loadSampleData}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Load Sample Data
        </button>
        <button
          onClick={fetchGmailData}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Fetch from Gmail
        </button>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <>
          <div className="mb-4">Total Spend: ₹{totalSpend}</div>
          <div className="mb-4">Total Budget: ₹{totalBudget}</div>
          {/* <PieChart width={400} height={300}> ... </PieChart> */}
          <div className="mb-4">[Pie chart by category will appear here]</div>
          <h2 className="text-xl font-semibold mt-6 mb-2">Recent Transactions</h2>
          <ul>
            {transactions.slice(0, 5).map(txn => (
              <li key={txn._id} className="border-b py-2">
                ₹{txn.amount} {txn.direction} ({txn.channel || 'other'}) on {new Date(txn.timestamp).toLocaleString()}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default Dashboard;

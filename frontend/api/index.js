const API_BASE = 'http://localhost:5000';

export async function getLoginStatus() {
  const res = await fetch(`${API_BASE}/auth/status`, { credentials: 'include' });
  return res.json();
}

export async function fetchTransactions(familyId) {
  const res = await fetch(`${API_BASE}/transactions/family?familyId=${familyId}`, { credentials: 'include' });
  return res.json();
}

export async function fetchBudgets(familyId) {
  const res = await fetch(`${API_BASE}/budgets?familyId=${familyId}`, { credentials: 'include' });
  return res.json();
}

export async function postBudget({ familyId, category, allocation }) {
  const res = await fetch(`${API_BASE}/budgets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ familyId, category, allocation }),
  });
  return res.json();
}

export async function fetchSuggestions(familyId) {
  const res = await fetch(`${API_BASE}/suggestions?familyId=${familyId}`, { credentials: 'include' });
  return res.json();
}

export function getTotalsByType(ledger) {
  const totals = {
    send: 0,
    receive: 0,
    withdraw: 0,
    airtime: 0,
  };

  for (const tx of ledger.transactions) {
    if (totals[tx.type] !== undefined) {
      totals[tx.type] += tx.amount;
    }
  }

  return totals;
}

export function getMonthlySummary(ledger) {
  const monthly = {};

  for (const tx of ledger.transactions) {
    const month = tx.date.slice(0, 7);

    if (!monthly[month]) {
      monthly[month] = {
        send: 0,
        receive: 0,
        withdraw: 0,
        airtime: 0,
        count: 0,
      };
    }

    monthly[month][tx.type] += tx.amount;
    monthly[month].count += 1;
  }

  return monthly;
}

export function getTopContacts(ledger, limit = 5) {
  const contacts = {};

  for (const tx of ledger.transactions) {
    if (!tx.contact) continue;

    contacts[tx.contact] =
      (contacts[tx.contact] || 0) + tx.amount;
  }

  return Object.entries(contacts)
    .map(([contact, total]) => ({ contact, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

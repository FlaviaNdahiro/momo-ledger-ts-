import { calculateFee } from "./fees.js";

export function addTransaction(ledger, tx) {
  const fee = calculateFee(tx.amount, tx.type);

  const newTx = {
    id: String(Date.now()),
    date: tx.date || new Date().toISOString(),
    fee,
    ...tx,
  };

  ledger.transactions.push(newTx);

  ledger.balance +=
    tx.type === "receive"
      ? tx.amount
      : -tx.amount - fee;

  return newTx;
}

export function getAllTransactions(ledger) {
  return ledger.transactions;
}

export function getByContact(ledger, contact) {
  return ledger.transactions.filter(
    (t) =>
      t.contact &&
      t.contact.toLowerCase() === contact.toLowerCase()
  );
}

export function getByType(ledger, type) {
  return ledger.transactions.filter(
    (t) => t.type === type
  );
}

export function getRecentTransactions(ledger, limit = 5) {
  return [...ledger.transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, limit);
}

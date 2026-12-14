
import { calculateFee } from "./fees.js";
import type {
  Ledger,
  NewTransaction,
  Transaction,
  TransactionType,
} from "./types.js";

function createTransaction(
  tx: NewTransaction,
  fee: number
): Transaction {
  const id = crypto.randomUUID();
  const date = tx.date ?? new Date().toISOString();

  switch (tx.type) {
    case "send":
      return {
        id,
        date,
        fee,
        amount: tx.amount,
        type: "send",
        contact: tx.contact,
        note: tx.note,
      };

    case "receive":
      return {
        id,
        date,
        fee,
        amount: tx.amount,
        type: "receive",
        contact: tx.contact,
        note: tx.note,
      };

    case "withdraw":
      return {
        id,
        date,
        fee,
        amount: tx.amount,
        type: "withdraw",
        agentCode: tx.agentCode,
        note: tx.note,
      };

    case "airtime":
      return {
        id,
        date,
        fee,
        amount: tx.amount,
        type: "airtime",
        phone: tx.phone,
        note: tx.note,
      };
  }
}

export function addTransaction(
  ledger: Ledger,
  tx: NewTransaction
): Transaction {
  const fee = calculateFee(tx.amount, tx.type);
  const newTx = createTransaction(tx, fee);

  ledger.transactions.push(newTx);

  ledger.balance +=
    newTx.type === "receive"
      ? newTx.amount
      : -newTx.amount - newTx.fee;

  return newTx;
}

export function getAllTransactions(
  ledger: Ledger
): Transaction[] {
  return ledger.transactions;
}

export function getByContact(
  ledger: Ledger,
  contact: string
): Transaction[] {
  return ledger.transactions.filter(
    (tx) =>
      "contact" in tx &&
      tx.contact.toLowerCase() === contact.toLowerCase()
  );
}

export function getByType(
  ledger: Ledger,
  type: TransactionType
): Transaction[] {
  return ledger.transactions.filter(
    (tx) => tx.type === type
  );
}

export function getRecentTransactions(
  ledger: Ledger,
  limit = 5
): Transaction[] {
  return [...ledger.transactions]
    .sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    )
    .slice(0, limit);
}

import type { Ledger, TransactionType } from "./types.js";

export type TransactionTotals = Record<TransactionType, number>;

export type MonthlySummary = TransactionTotals & {
  count: number;
};

export type TopContact = {
  contact: string;
  total: number;
};

export function getTotalsByType(
  ledger: Ledger
): TransactionTotals {
  const totals: TransactionTotals = {
    send: 0,
    receive: 0,
    withdraw: 0,
    airtime: 0,
  };

  for (const tx of ledger.transactions) {
    totals[tx.type] += tx.amount;
  }

  return totals;
}

export function getMonthlySummary(
  ledger: Ledger
): Record<string, MonthlySummary> {
  const monthly: Record<string, MonthlySummary> = {};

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

export function getTopContacts(
  ledger: Ledger,
  limit = 5
): TopContact[] {
  const contacts: Record<string, number> = {};

  for (const tx of ledger.transactions) {
    if (!("contact" in tx)) {
      continue;
    }

    contacts[tx.contact] =
      (contacts[tx.contact] ?? 0) + tx.amount;
  }

  return Object.entries(contacts)
    .map(([contact, total]) => ({ contact, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

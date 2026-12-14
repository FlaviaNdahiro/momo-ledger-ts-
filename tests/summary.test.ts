import { describe, expect, it } from "vitest";
import {
  getTotalsByType,
  getMonthlySummary,
  getTopContacts,
} from "../src/summary.js";
import type { Ledger } from "../src/types.js";

function createLedger(): Ledger {
  return {
    owner: "Flavia",
    balance: 140000,
    transactions: [
      {
        id: "1",
        type: "send",
        amount: 5000,
        fee: 100,
        date: "2026-12-10T10:00:00.000Z",
        contact: "Alice",
      },
      {
        id: "2",
        type: "receive",
        amount: 10000,
        fee: 0,
        date: "2026-12-11T10:00:00.000Z",
        contact: "Bob",
      },
      {
        id: "3",
        type: "send",
        amount: 3000,
        fee: 100,
        date: "2026-11-15T10:00:00.000Z",
        contact: "Alice",
      },
      {
        id: "4",
        type: "withdraw",
        amount: 2000,
        fee: 100,
        date: "2026-12-12T10:00:00.000Z",
        agentCode: "AGENT01",
      },
    ],
  };
}

describe("financial summaries", () => {
  it("calculates totals by transaction type", () => {
    expect(getTotalsByType(createLedger())).toEqual({
      send: 8000,
      receive: 10000,
      withdraw: 2000,
      airtime: 0,
    });
  });

  it("groups transactions by month", () => {
    const summary = getMonthlySummary(createLedger());

    expect(summary["2026-12"]).toEqual({
      send: 5000,
      receive: 10000,
      withdraw: 2000,
      airtime: 0,
      count: 3,
    });

    expect(summary["2026-11"]).toEqual({
      send: 3000,
      receive: 0,
      withdraw: 0,
      airtime: 0,
      count: 1,
    });
  });

  it("calculates top contacts by transaction amount", () => {
    expect(getTopContacts(createLedger())).toEqual([
      { contact: "Alice", total: 8000 },
      { contact: "Bob", total: 10000 },
    ].sort((a, b) => b.total - a.total));
  });

  it("respects the requested top contacts limit", () => {
    expect(getTopContacts(createLedger(), 1)).toHaveLength(1);
  });

  it("returns an empty list when no contacts exist", () => {
    const ledger = createLedger();
    ledger.transactions = ledger.transactions.filter(
      (transaction) => !("contact" in transaction)
    );

    expect(getTopContacts(ledger)).toEqual([]);
  });
});

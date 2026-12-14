import { describe, expect, it } from "vitest";
import {
  addTransaction,
  getAllTransactions,
  getByContact,
  getByType,
  getRecentTransactions,
} from "../src/ledger.js";
import type { Ledger } from "../src/types.js";

function createLedger(): Ledger {
  return {
    owner: "Flavia",
    balance: 150000,
    transactions: [],
  };
}

describe("transaction management", () => {
  it("adds a send transaction and deducts amount plus fee", () => {
    const ledger = createLedger();

    const transaction = addTransaction(ledger, {
      type: "send",
      amount: 5000,
      contact: "Alice",
    });

    expect(transaction.type).toBe("send");
    expect(transaction.amount).toBe(5000);
    expect(transaction.fee).toBe(100);
    expect(ledger.balance).toBe(144900);
    expect(ledger.transactions).toHaveLength(1);
  });

  it("adds a received transaction without charging a fee", () => {
    const ledger = createLedger();

    addTransaction(ledger, {
      type: "receive",
      amount: 10000,
      contact: "Bob",
    });

    expect(ledger.balance).toBe(160000);
    expect(ledger.transactions[0].fee).toBe(0);
  });

  it("returns all transactions", () => {
    const ledger = createLedger();

    addTransaction(ledger, {
      type: "send",
      amount: 5000,
      contact: "Alice",
    });

    expect(getAllTransactions(ledger)).toHaveLength(1);
  });

  it("finds transactions by contact without case sensitivity", () => {
    const ledger = createLedger();

    addTransaction(ledger, {
      type: "send",
      amount: 5000,
      contact: "Alice",
    });

    expect(getByContact(ledger, "alice")).toHaveLength(1);
  });

  it("filters transactions by type", () => {
    const ledger = createLedger();

    addTransaction(ledger, {
      type: "send",
      amount: 5000,
      contact: "Alice",
    });

    addTransaction(ledger, {
      type: "receive",
      amount: 10000,
      contact: "Bob",
    });

    expect(getByType(ledger, "send")).toHaveLength(1);
    expect(getByType(ledger, "receive")).toHaveLength(1);
  });

  it("returns recent transactions without changing the original order", () => {
    const ledger = createLedger();

    addTransaction(ledger, {
      type: "send",
      amount: 1000,
      contact: "Alice",
      date: "2026-12-10T10:00:00.000Z",
    });

    addTransaction(ledger, {
      type: "send",
      amount: 2000,
      contact: "Bob",
      date: "2026-12-12T10:00:00.000Z",
    });

    const recent = getRecentTransactions(ledger, 1);

    expect(recent).toHaveLength(1);
    expect(recent[0].contact).toBe("Bob");
    expect(ledger.transactions[0].contact).toBe("Alice");
  });
});

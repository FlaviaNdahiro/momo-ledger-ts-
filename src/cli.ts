import { resolve } from "node:path";
import { loadLedger, saveLedger } from "./storage.js";
import {
  addTransaction,
  getAllTransactions,
} from "./ledger.js";
import {
  getTotalsByType,
  getMonthlySummary,
  getTopContacts,
} from "./summary.js";
import {
  formatMoney,
  formatDate,
} from "./format.js";
import type {
  Ledger,
  NewTransaction,
  Transaction,
  TransactionType,
} from "./types.js";

const DATA_FILE = resolve("data/transactions.json");

const TRANSACTION_TYPES: readonly TransactionType[] = [
  "send",
  "receive",
  "withdraw",
  "airtime",
];

function isTransactionType(value: string): value is TransactionType {
  return TRANSACTION_TYPES.includes(value as TransactionType);
}

function showHelp(): void {
  console.log(`
MOMO LEDGER - Mobile Money Transaction Manager

Commands:

  npm run list
  npm run summary

  Add transactions:

  npm start -- add send 5000 Alice
  npm start -- add receive 10000 Alice
  npm start -- add withdraw 2000 AGENT01
  npm start -- add airtime 1000 0788123456

  npm start -- help

Transaction types:
  send, receive, withdraw, airtime
`);
}

function showTransaction(tx: Transaction): void {
  console.log("----------------------------------------");
  console.log(`ID:       ${tx.id}`);
  console.log(`Type:     ${tx.type}`);
  console.log(`Amount:   ${formatMoney(tx.amount)}`);
  console.log(`Fee:      ${formatMoney(tx.fee)}`);
  console.log(`Date:     ${formatDate(tx.date)}`);

  if ("contact" in tx) {
    console.log(`Contact:  ${tx.contact}`);
  }

  if ("agentCode" in tx) {
    console.log(`Agent:    ${tx.agentCode}`);
  }

  if ("phone" in tx) {
    console.log(`Phone:    ${tx.phone}`);
  }

  if (tx.note) {
    console.log(`Note:     ${tx.note}`);
  }
}

function listTransactions(ledger: Ledger): void {
  const transactions = getAllTransactions(ledger);

  console.log("\n========== TRANSACTIONS ==========");

  if (transactions.length === 0) {
    console.log("No transactions found.");
  } else {
    transactions.forEach(showTransaction);
  }

  console.log("----------------------------------------");
  console.log(`Current balance: ${formatMoney(ledger.balance)}`);
}

function showSummary(ledger: Ledger): void {
  const totals = getTotalsByType(ledger);
  const monthly = getMonthlySummary(ledger);
  const contacts = getTopContacts(ledger);

  console.log("\n========== FINANCIAL SUMMARY ==========");

  console.log(`Owner: ${ledger.owner}`);
  console.log(`Balance: ${formatMoney(ledger.balance)}`);
  console.log(`Total transactions: ${ledger.transactions.length}`);

  console.log("\n--- TOTALS BY TYPE ---");

  for (const [type, amount] of Object.entries(totals)) {
    console.log(`${type}: ${formatMoney(amount)}`);
  }

  console.log("\n--- MONTHLY SUMMARY ---");

  for (const [month, data] of Object.entries(monthly)) {
    console.log(`\n${month}`);

    for (const type of TRANSACTION_TYPES) {
      console.log(`  ${type}: ${formatMoney(data[type])}`);
    }

    console.log(`  Transactions: ${data.count}`);
  }

  console.log("\n--- TOP CONTACTS ---");

  if (contacts.length === 0) {
    console.log("No contacts found.");
  } else {
    contacts.forEach((item, index) => {
      console.log(
        `${index + 1}. ${item.contact}: ${formatMoney(item.total)}`
      );
    });
  }
}

function createNewTransaction(
  type: TransactionType,
  amount: number,
  recipient: string
): NewTransaction {
  switch (type) {
    case "send":
      return { type, amount, contact: recipient };

    case "receive":
      return { type, amount, contact: recipient };

    case "withdraw":
      return { type, amount, agentCode: recipient };

    case "airtime":
      return { type, amount, phone: recipient };
  }
}

async function addNewTransaction(
  ledger: Ledger,
  args: string[]
): Promise<void> {
  const typeInput = args[1];
  const amountInput = args[2];
  const recipient = args[3];

  if (!typeInput || !amountInput || !recipient) {
    throw new Error("Missing transaction information.");
  }

  if (!isTransactionType(typeInput)) {
    throw new Error("Invalid transaction type.");
  }

  const amount = Number(amountInput);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Amount must be a positive number.");
  }

  const tx = createNewTransaction(typeInput, amount, recipient);
  const newTransaction = addTransaction(ledger, tx);

  await saveLedger(DATA_FILE, ledger);

  console.log("\nTransaction added successfully!");
  showTransaction(newTransaction);

  console.log(`\nNew balance: ${formatMoney(ledger.balance)}`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0] || "help";

  if (command === "help") {
    showHelp();
    return;
  }

  const ledger = await loadLedger(DATA_FILE);

  switch (command) {
    case "list":
      listTransactions(ledger);
      break;

    case "summary":
      showSummary(ledger);
      break;

    case "add":
      await addNewTransaction(ledger, args);
      break;

    default:
      console.error(`Unknown command: ${command}`);
      showHelp();
      process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : "An unexpected error occurred.";

  console.error("Error:", message);
  process.exitCode = 1;
});

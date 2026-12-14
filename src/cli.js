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

const DATA_FILE = resolve("data/transactions.json");

function showHelp() {
  console.log(`
MOMO LEDGER - Mobile Money Transaction Manager

Commands:

  node src/cli.js list
  node src/cli.js summary

  Add transactions:

  node src/cli.js add send 5000 Alice
  node src/cli.js add receive 10000 Alice
  node src/cli.js add withdraw 2000 AGENT01
  node src/cli.js add airtime 1000 0788123456

  node src/cli.js help

Transaction types:
  send, receive, withdraw, airtime
`);
}

function showTransaction(tx) {
  console.log("----------------------------------------");
  console.log(`ID:       ${tx.id}`);
  console.log(`Type:     ${tx.type}`);
  console.log(`Amount:   ${formatMoney(tx.amount)}`);
  console.log(`Fee:      ${formatMoney(tx.fee)}`);
  console.log(`Date:     ${formatDate(tx.date)}`);

  if (tx.contact) {
    console.log(`Contact:  ${tx.contact}`);
  }

  if (tx.agentCode) {
    console.log(`Agent:    ${tx.agentCode}`);
  }

  if (tx.phone) {
    console.log(`Phone:    ${tx.phone}`);
  }

  if (tx.note) {
    console.log(`Note:     ${tx.note}`);
  }
}

async function listTransactions(ledger) {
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

async function showSummary(ledger) {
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

    for (const [type, amount] of Object.entries(data)) {
      console.log(`  ${type}: ${formatMoney(amount)}`);
    }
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

async function addNewTransaction(ledger, args) {
  const type = args[1];
  const amount = args[2];
  const recipient = args[3];

  if (!type || !amount || !recipient) {
    throw new Error("Missing transaction information.");
  }

  if (!["send", "receive", "withdraw", "airtime"].includes(type)) {
    throw new Error("Invalid transaction type.");
  }

  const tx = {
    type,
    amount,
    ...(type === "withdraw"
      ? { agentCode: recipient }
      : type === "airtime"
        ? { phone: recipient }
        : { contact: recipient }),
  };

  const newTransaction = addTransaction(ledger, tx);

  await saveLedger(DATA_FILE, ledger);

  console.log("\nTransaction added successfully!");
  showTransaction(newTransaction);

  console.log(`\nNew balance: ${formatMoney(ledger.balance)}`);
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || "help";

  const ledger = await loadLedger(DATA_FILE);

  switch (command) {
    case "list":
      await listTransactions(ledger);
      break;

    case "summary":
      await showSummary(ledger);
      break;

    case "add":
      await addNewTransaction(ledger, args);
      break;

    case "help":
      showHelp();
      break;

    default:
      console.log(`Unknown command: ${command}`);
      showHelp();
      process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exitCode = 1;
});

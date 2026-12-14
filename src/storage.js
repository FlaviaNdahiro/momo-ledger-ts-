import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

export async function loadLedger(file) {
  try {
    const content = await readFile(file, "utf8");

    // PowerShell 5.1 may write a UTF-8 BOM.
    const data = JSON.parse(content.replace(/^\uFEFF/, ""));

    return data;
  } catch (error) {
    if (error.code === "ENOENT") {
      return {
        owner: "me",
        balance: 0,
        transactions: [],
      };
    }

    throw error;
  }
}

export async function saveLedger(file, ledger) {
  await mkdir(dirname(file), { recursive: true });

  await writeFile(
    file,
    JSON.stringify(ledger, null, 2),
    "utf8"
  );
}

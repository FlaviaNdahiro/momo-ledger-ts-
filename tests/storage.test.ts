import { describe, expect, it } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadLedger, saveLedger } from "../src/storage.js";
import type { Ledger } from "../src/types.js";

describe("ledger storage", () => {
  it("saves and loads a ledger", async () => {
    const directory = await mkdtemp(join(tmpdir(), "momo-ledger-"));
    const file = join(directory, "ledger.json");

    try {
      const ledger: Ledger = {
        owner: "Flavia",
        balance: 150000,
        transactions: [],
      };

      await saveLedger(file, ledger);

      await expect(loadLedger(file)).resolves.toEqual(ledger);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("creates a new empty ledger when the file does not exist", async () => {
    const directory = await mkdtemp(join(tmpdir(), "momo-ledger-"));
    const file = join(directory, "missing.json");

    try {
      await expect(loadLedger(file)).resolves.toEqual({
        owner: "me",
        balance: 0,
        transactions: [],
      });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("rejects malformed JSON", async () => {
    const directory = await mkdtemp(join(tmpdir(), "momo-ledger-"));
    const file = join(directory, "invalid.json");

    try {
      const { writeFile } = await import("node:fs/promises");
      await writeFile(file, "{ invalid json", "utf8");

      await expect(loadLedger(file)).rejects.toThrow();
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("rejects invalid ledger structures", async () => {
    const directory = await mkdtemp(join(tmpdir(), "momo-ledger-"));
    const file = join(directory, "invalid-ledger.json");

    try {
      const { writeFile } = await import("node:fs/promises");
      await writeFile(
        file,
        JSON.stringify({
          owner: "Flavia",
          balance: "150000",
          transactions: [],
        }),
        "utf8"
      );

      await expect(loadLedger(file)).rejects.toThrow(
        "Ledger file contains invalid data."
      );
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});


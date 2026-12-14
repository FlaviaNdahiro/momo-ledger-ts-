import { describe, expect, it } from "vitest";
import { calculateFee } from "../src/fees.js";

describe("calculateFee", () => {
  it("charges 20 RWF for amounts up to 1,000", () => {
    expect(calculateFee(500, "send")).toBe(20);
    expect(calculateFee(1000, "send")).toBe(20);
  });

  it("charges 100 RWF for amounts up to 10,000", () => {
    expect(calculateFee(5000, "send")).toBe(100);
    expect(calculateFee(10000, "send")).toBe(100);
  });

  it("charges 250 RWF for amounts up to 150,000", () => {
    expect(calculateFee(50000, "send")).toBe(250);
    expect(calculateFee(150000, "send")).toBe(250);
  });

  it("charges 1,500 RWF for amounts above 150,000", () => {
    expect(calculateFee(200000, "send")).toBe(1500);
  });

  it("does not charge a fee for received money", () => {
    expect(calculateFee(10000, "receive")).toBe(0);
  });

  it("rejects invalid amounts for outgoing transactions", () => {
    expect(() => calculateFee(0, "send")).toThrow(
      "Transaction amount must be a positive number."
    );

    expect(() => calculateFee(-100, "send")).toThrow(
      "Transaction amount must be a positive number."
    );

    expect(() => calculateFee(Infinity, "send")).toThrow(
      "Transaction amount must be a positive number."
    );
  });
});

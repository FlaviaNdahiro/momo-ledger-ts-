import type { TransactionType } from "./types.js";

type FeeBand = {
  max: number;
  fee: number;
};

const BANDS: readonly FeeBand[] = [
  { max: 1000, fee: 20 },
  { max: 10000, fee: 100 },
  { max: 150000, fee: 250 },
  { max: Infinity, fee: 1500 },
];

export function calculateFee(
  amount: number,
  type: TransactionType
): number {
  if (type === "receive") {
    return 0;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Transaction amount must be a positive number.");
  }

  const band = BANDS.find((item) => amount <= item.max);

  return band ? band.fee : 0;
}

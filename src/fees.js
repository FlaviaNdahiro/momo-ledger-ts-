
const BANDS = [
  { max: 1000, fee: 20 },
  { max: 10000, fee: 100 },
  { max: 150000, fee: 250 },
  { max: Infinity, fee: 1500 },
];

export function calculateFee(amount, type) {
  if (type === "receive") return 0;

  const band = BANDS.find((b) => amount <= b.max);

  return band ? band.fee : 0;
}

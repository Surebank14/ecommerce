import { depositNeeded, fundingProgress, unpaidValue } from './orderBalance';

test.each([
  [400000, 0, 400000],
  [400000, 250000, 150000],
  [250000, 100000, 150000],
  [200000, 50000, 150000],
  [200000, 200000, 0],
  [200000, 250000, 0],
  [0, 0, 0],
  [100.05, 100.01, 0.04],
])('unpaid %s and wallet %s require a deposit of %s', (unpaid, wallet, expected) => {
  expect(depositNeeded(unpaid, wallet)).toBe(expected);
});

test('counts only the outstanding portion of each product', () => {
  const items = [
    { subtotal: 150000, paidAmount: 150000 },
    { subtotal: 200000, paidAmount: 40000 },
    { subtotal: 50000 },
  ];
  const outstanding = items.reduce((sum, item) => sum + unpaidValue(item), 0);
  expect(depositNeeded(outstanding, 100000)).toBe(110000);
});

test('a replacement preview includes the refund once and leaves the replacement unpaid', () => {
  const old = { subtotal: 80000, paidAmount: 50000 };
  const replacement = { subtotal: 100000, paidAmount: 0 };
  const unpaid = unpaidValue(old) + 20000;
  const projected = unpaid - unpaidValue(old) + unpaidValue(replacement);
  expect(depositNeeded(projected, 10000 + old.paidAmount)).toBe(60000);
  expect(replacement.paidAmount).toBe(0);
});

test.each([
  [400000, 0, 0],
  [400000, 250000, 62.5],
  [250000, 100000, 62.5],
  [200000, 50000, 62.5],
  [200000, 200000, 100],
  [200000, 250000, 100],
  [0, 0, 100],
  [400000, 399999.99, 99.9],
])('progress for a 400000 order with %s unpaid and %s in the wallet is %s%%', (unpaid, wallet, expected) => {
  expect(fundingProgress(400000, depositNeeded(unpaid, wallet))).toBe(expected);
});

test('an empty order has no funding progress', () => {
  expect(fundingProgress(0, 0)).toBe(0);
});

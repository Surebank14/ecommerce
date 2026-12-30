const kobo = value => Math.max(0, Math.round(Number(value || 0) * 100));

export const unpaidValue = item =>
  Math.max(0, kobo(item?.subtotal) - kobo(item?.paidAmount)) / 100;

// This is the deposit still needed. Wallet funds remain available until the customer pays.
export const depositNeeded = (unpaidTotal, walletBalance) =>
  Math.max(0, kobo(unpaidTotal) - kobo(walletBalance)) / 100;

// Reserve 100% for orders that need no further deposit.
export const fundingProgress = (activeTotal, remainingBalance) => {
  const total = kobo(activeTotal);
  const remaining = kobo(remainingBalance);
  if (!total) return 0;
  if (!remaining) return 100;
  return Math.min(99.9, Math.round(1000 * Math.max(0, total - remaining) / total) / 10);
};

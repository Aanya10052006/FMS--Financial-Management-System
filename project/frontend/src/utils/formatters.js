export function formatINR(num = 0) {
  const value = Number(num) || 0;
  const abs = Math.abs(Math.round(value));
  const prefix = value < 0 ? '-₹' : '₹';

  if (abs >= 10000000) return `${prefix}${(abs / 10000000).toFixed(2)} Cr`;
  if (abs >= 100000) return `${prefix}${(abs / 100000).toFixed(2)} L`;
  return `${prefix}${abs.toLocaleString('en-IN')}`;
}


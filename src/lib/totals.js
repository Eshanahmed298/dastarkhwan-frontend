/** Preview of the bill. The server calculates the real total again when the order is placed. */
export function calcTotals(lines, taxRate) {
  const sub = lines.reduce((sum, l) => sum + l.item.price * l.qty, 0);
  const tax = Math.round((sub * taxRate) / 100);
  return { sub, tax, total: sub + tax };
}

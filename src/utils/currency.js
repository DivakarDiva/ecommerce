/**
 * ShopSphere - Indian Rupee (INR) Currency Formatter
 */

export function formatINR(amount) {
  const num = Number(amount);
  const safeValue = Number.isFinite(num) ? num : 0;
  return `₹${safeValue.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export default formatINR;

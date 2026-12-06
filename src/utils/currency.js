/**
 * Currency Utility for MNC LifeStyle
 * Formats prices in Indian Rupees (INR) using Indian numbering system (Lakhs / Crores).
 */

/**
 * Cached Intl.NumberFormat singleton for high-performance currency formatting
 */
const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

export const formatINR = (amount) => {
  if (
    amount === undefined ||
    amount === null ||
    (typeof amount === 'string' && amount.trim() === '')
  ) {
    return '₹0';
  }

  const num = Number(amount);
  if (!Number.isFinite(num)) {
    return '₹0';
  }

  // Eliminate IEEE-754 float noise (e.g. 593.4000000000005) and -0 while preserving exact paise decimals.
  const roundedPaise = Math.round(num * 100) / 100;
  const safePaise = roundedPaise === 0 ? 0 : roundedPaise;
  if (Math.abs(safePaise - Math.round(safePaise)) < 1e-6) {
    const whole = Math.round(safePaise);
    return inrWholeFormatter.format(whole === 0 ? 0 : whole);
  }

  return inrDecimalFormatter.format(safePaise);
};

export const calculateDiscountPercent = (price, originalPrice) => {
  const selling = Number(price);
  const original = Number(originalPrice);
  if (!Number.isFinite(selling) || selling <= 0 || !Number.isFinite(original) || original <= selling) {
    return 0;
  }
  return Math.round(((original - selling) / original) * 100);
};

export const calculateDiscount = (price, originalPrice) => {
  const discount = calculateDiscountPercent(price, originalPrice);
  if (discount <= 0) return null;
  return `${discount}% OFF`;
};


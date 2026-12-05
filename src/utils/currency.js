/**
 * Currency Utility for MNC LifeStyle
 * Formats prices in Indian Rupees (INR) using Indian numbering system (Lakhs / Crores).
 */

/**
 * Cached Intl.NumberFormat singleton for high-performance currency formatting
 */
const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

export const formatINR = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }

  return inrFormatter.format(amount);
};

export const calculateDiscountPercent = (price, originalPrice) => {
  const selling = Number(price);
  const original = Number(originalPrice);
  if (!Number.isFinite(selling) || selling <= 0 || !Number.isFinite(original) || original <= selling) {
    return 0;
  }
  return Math.round(((original - selling) / selling) * 100);
};

export const calculateDiscount = (price, originalPrice) => {
  const discount = calculateDiscountPercent(price, originalPrice);
  if (discount <= 0) return null;
  return `${discount}% OFF`;
};


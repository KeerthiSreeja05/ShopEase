/**
 * Formats a numeric price into the Indian Rupee (INR) currency format.
 * Examples:
 *   formatINR(135)    => "₹135.00"
 *   formatINR(1499)   => "₹1,499.00"
 *   formatINR(12999)  => "₹12,999.00"
 *   formatINR(19990)  => "₹19,990.00"
 */
export const formatINR = (amount) => {
  const numeric = typeof amount === 'number' ? amount : parseFloat(amount || 0);
  if (isNaN(numeric)) return '₹0.00';
  return (
    '₹' +
    numeric.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
};

export default formatINR;

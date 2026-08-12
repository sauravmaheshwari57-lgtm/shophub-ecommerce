export const toINR = (usd) => {
  if (!usd && usd !== 0) return '₹0'
  const inr = Math.round(Number(usd) * 83)
  return '₹' + inr.toLocaleString('en-IN')
}

export const FREE_DELIVERY_MIN = 500 // INR
export const RETURN_DAYS = 7

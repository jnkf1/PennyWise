// The currencies a transaction can be saved in.
export const currencies = ["USD", "EUR", "LBP"];

// How many units of each currency equal 1 US dollar.
// These are fixed sample rates: they do not update on their own.
export const ratesPerUsd = {
  USD: 1,
  EUR: 0.91,
  LBP: 89500,
};

// Convert an amount in any supported currency to US dollars.
export function toUsd(amount, currency) {
  const rate = ratesPerUsd[currency];
  // An unknown currency is counted as dollars instead of breaking the totals
  if (rate === undefined) {
    return amount;
  }
  return amount / rate;
}

// Convert an amount from one supported currency to another, going through dollars.
export function convert(amount, fromCurrency, toCurrency) {
  if (fromCurrency === toCurrency) {
    return amount;
  }
  const rate = ratesPerUsd[toCurrency];
  if (rate === undefined) {
    return amount;
  }
  return toUsd(amount, fromCurrency) * rate;
}

// How each currency is written on screen.
export const currencyInfo = {
  USD: { name: "US Dollar", symbol: "$", decimals: 2 },
  EUR: { name: "Euro", symbol: "€", decimals: 2 },
  LBP: { name: "Lebanese Pound", symbol: "L£", decimals: 0 },
};

// Show an amount in its own currency, for example €320.00 or -L£25,000,000.
export function formatAmount(amount, currency) {
  const info = currencyInfo[currency];
  // An unknown currency is shown as a plain number followed by its code
  if (info === undefined) {
    return amount.toFixed(2) + " " + currency;
  }
  const text = Math.abs(amount).toFixed(info.decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (amount < 0) {
    return "-" + info.symbol + text;
  }
  return info.symbol + text;
}

// Show a dollar amount with two decimals, for example $1,240.50 or -$45.20.
export function formatUsd(amount) {
  const text = Math.abs(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (amount < 0) {
    return "-$" + text;
  }
  return "$" + text;
}

export const currencies = ["USD", "EUR", "LBP"];

export const ratesPerUsd = {
  USD: 1,
  EUR: 0.91,
  LBP: 89500,
};

export function toUsd(amount, currency) {
  const rate = ratesPerUsd[currency];
  if (rate === undefined) {
    return amount;
  }
  return amount / rate;
}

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

export const currencyInfo = {
  USD: { name: "US Dollar", symbol: "$", decimals: 2 },
  EUR: { name: "Euro", symbol: "€", decimals: 2 },
  LBP: { name: "Lebanese Pound", symbol: "L£", decimals: 0 },
};

export function formatAmount(amount, currency) {
  const info = currencyInfo[currency];
  if (info === undefined) {
    return amount.toFixed(2) + " " + currency;
  }
  const text = Math.abs(amount).toFixed(info.decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (amount < 0) {
    return "-" + info.symbol + text;
  }
  return info.symbol + text;
}

export function formatUsd(amount) {
  const text = Math.abs(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (amount < 0) {
    return "-$" + text;
  }
  return "$" + text;
}

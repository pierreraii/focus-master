import { ExchangeRates, Currency } from '../types';

export const CURRENCIES: Currency[] = [
  { label: 'US Dollar', value: 'USD', symbol: '$' },
  { label: 'British Pound', value: 'GBP', symbol: '£' },
  { label: 'Euro', value: 'EUR', symbol: '€' },
];

export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  exchangeRates: ExchangeRates
): number {
  if (fromCurrency === toCurrency) return amount;
  
  // Convert to USD first, then to target currency
  const usdAmount = amount / (exchangeRates[fromCurrency] || 1);
  const convertedAmount = usdAmount * (exchangeRates[toCurrency] || 1);
  const roundedAmount = Math.round(convertedAmount);
  return roundedAmount;
}

export function formatCurrency(amount: number, currency: string): string {
  const currencyInfo = CURRENCIES.find(c => c.value === currency);
  const symbol = currencyInfo?.symbol || currency;
  
  return `${symbol}${Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function getCurrencySymbol(currency: string): string {
  const currencyInfo = CURRENCIES.find(c => c.value === currency);
  return currencyInfo?.symbol || currency;
}

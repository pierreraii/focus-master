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
  
  console.log('Converting:', { amount, fromCurrency, toCurrency, exchangeRates });
  
  // Handle the case where exchange rates might be empty or incomplete
  if (!exchangeRates || Object.keys(exchangeRates).length === 0) {
    console.log('No exchange rates available, returning original amount');
    return amount;
  }
  
  // The API provides rates where the base currency rates are provided
  // For example, if USD is base: { "gbp": 0.79, "eur": 0.85 }
  // This means 1 USD = 0.79 GBP, so to convert GBP to USD: amount / 0.79
  
  const fromRate = exchangeRates[fromCurrency.toLowerCase()] || 1;
  const toRate = exchangeRates[toCurrency.toLowerCase()] || 1;
  
  console.log('Rates:', { fromRate, toRate });
  
  // Convert from source currency to base currency, then to target currency
  let convertedAmount;
  if (fromCurrency.toUpperCase() === 'USD') {
    // Converting from USD to another currency
    convertedAmount = amount * toRate;
  } else if (toCurrency.toUpperCase() === 'USD') {
    // Converting from another currency to USD
    convertedAmount = amount / fromRate;
  } else {
    // Converting between two non-USD currencies
    const usdAmount = amount / fromRate;
    convertedAmount = usdAmount * toRate;
  }
  
  const roundedAmount = Math.round(convertedAmount);
  console.log('Conversion result:', roundedAmount);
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

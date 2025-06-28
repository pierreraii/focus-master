import { Item, Group, ExchangeRates } from '../types';
import { convertCurrency } from './currency';

export interface PortfolioSummary {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  assetsByType: { [key: string]: number };
  assetsByGroup: { [key: string]: number };
}

export function calculatePortfolioSummary(
  items: Item[],
  groups: Group[],
  primaryCurrency: string,
  exchangeRates: ExchangeRates
): PortfolioSummary {
  let totalAssets = 0;
  let totalLiabilities = 0;
  const assetsByType: { [key: string]: number } = {};
  const assetsByGroup: { [key: string]: number } = {};

  items.forEach(item => {
    const convertedValue = convertCurrency(
      item.value,
      item.currency,
      primaryCurrency,
      exchangeRates
    );

    if (item.type === 'Debt') {
      totalLiabilities += convertedValue;
    } else {
      totalAssets += convertedValue;
    }

    // Group by type
    if (!assetsByType[item.type]) {
      assetsByType[item.type] = 0;
    }
    assetsByType[item.type] += convertedValue;

    // Group by account
    const group = groups.find(g => g.id === item.group);
    const groupName = group?.name || 'Unknown';
    if (!assetsByGroup[groupName]) {
      assetsByGroup[groupName] = 0;
    }
    assetsByGroup[groupName] += convertedValue;
  });

  return {
    totalAssets,
    totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
    assetsByType,
    assetsByGroup,
  };
}

export function getAssetTypeColor(type: string): string {
  const colors: { [key: string]: string } = {
    Cash: '#10B981',      // Green
    Savings: '#3B82F6',   // Blue
    Shares: '#8B5CF6',    // Purple
    Crypto: '#F59E0B',    // Amber
    Item: '#6B7280',      // Gray
    Other: '#EC4899',     // Pink
    Debt: '#EF4444',      // Red
  };
  
  return colors[type] || '#6B7280';
}

export function prepareChartData(data: { [key: string]: number }) {
  return Object.entries(data)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({
      name,
      value: Math.abs(value),
      color: getAssetTypeColor(name),
      legendFontColor: '#374151',
      legendFontSize: 12,
    }));
}

import { Group, Item, ExchangeRates } from '../types';
import { convertCurrency } from './currency';
import { COLORS } from '../theme/colors';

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
  const colors: Record<string, string> = {
    Cash: COLORS.brightCyan,
    Savings: COLORS.darkTeal,
    Shares: COLORS.mediumTeal,
    Crypto: COLORS.peach,
    Item: COLORS.lightTeal,
    Other: COLORS.lightBeige,
    Debt: COLORS.rust,
  };

  return colors[type] || COLORS.burgundy;
}

export function prepareChartData(data: { [key: string]: number }) {
  return Object.entries(data)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({
      name,
      value: Math.abs(value),
      color: getAssetTypeColor(name),
      legendFontColor: COLORS.offBlack,
      legendFontSize: 12,
    }));
}

export function prepareChartDataWithPercentages(data: { [key: string]: number }) {
  const filteredEntries = Object.entries(data).filter(([_, value]) => value > 0);
  const total = filteredEntries.reduce((sum, [_, value]) => sum + Math.abs(value), 0);
  
  return filteredEntries.map(([name, value]) => {
    const absValue = Math.abs(value);
    const percentage = total > 0 ? (absValue / total) * 100 : 0;
    
    return {
      name: `${name} (${percentage.toFixed(1)}%)`,
      value: absValue,
      color: getAssetTypeColor(name),
      legendFontColor: COLORS.offBlack,
      legendFontSize: 12,
      legendFontWeight: '600', // semibold
    };
  });
}

export interface ConcentrationSummary {
  investments: {
    public: number;
    private: number;
  };
  personal: {
    shortTerm: number;
    longTerm: number;
  };
}

export function calculateConcentrationSummary(
  items: Item[],
  groups: Group[],
  primaryCurrency: string,
  exchangeRates: ExchangeRates
): ConcentrationSummary {
  const summary: ConcentrationSummary = {
    investments: {
      public: 0,
      private: 0,
    },
    personal: {
      shortTerm: 0,
      longTerm: 0,
    },
  };

  items.forEach(item => {
    // Skip debt items for concentration analysis
    if (item.type === 'Debt') return;

    const convertedValue = convertCurrency(
      item.value,
      item.currency,
      primaryCurrency,
      exchangeRates
    );

    const group = groups.find(g => g.id === item.group);
    const groupType = group?.type || 'other';

    // Categorize based on the new logic
    if (item.type === 'Shares') {
      if (groupType === 'broker') {
        summary.investments.public += convertedValue;
      } else {
        summary.investments.private += convertedValue;
      }
    } else if (item.type === 'Crypto') {
      summary.investments.public += convertedValue;
    } else if ((item.type === 'Cash' || item.type === 'Savings') && groupType === 'broker') {
      summary.investments.public += convertedValue;
    } else if (groupType === 'pension') {
      // Pension goes to both public investments and personal categories
      summary.investments.public += convertedValue;
      // For personal, we'll categorize pension as long term
      summary.personal.longTerm += convertedValue;
    } else if (item.type === 'Cash' || item.type === 'Savings') {
      // Cash and savings outside broker groups go to personal short term
      summary.personal.shortTerm += convertedValue;
    } else {
      // Other items (like physical assets) go to personal long term
      summary.personal.longTerm += convertedValue;
    }
  });

  return summary;
}

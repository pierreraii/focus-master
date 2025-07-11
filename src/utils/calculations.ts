import { Group, Item, ExchangeRates } from "../types";
import { convertCurrency } from "./currency";
import { COLORS } from "../theme/colors";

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

    if (item.type === "Debt") {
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
    const groupName = group?.name || "Unknown";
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

export function prepareAccountChartData(data: { [key: string]: number }) {
  const entries = Object.entries(data)
    .filter(([_, value]) => value > 0)
    .sort(([_, a], [__, b]) => b - a); // Sort by value descending

  let chartData;
  if (entries.length > 7) {
    // Take top 7 accounts
    const topAccounts = entries.slice(0, 7);
    // Combine the rest into "Other"
    const otherValue = entries
      .slice(7)
      .reduce((sum, [_, value]) => sum + Math.abs(value), 0);

    chartData = [
      ...topAccounts.map(([name, value], index) => ({
        name,
        value: Math.abs(value),
        // Use a different color for each account
        color: COLORS.usage.chart[index % COLORS.usage.chart.length],
      })),
      {
        name: "Other",
        value: otherValue,
        // Use the next available color in the palette
        color: COLORS.usage.chart[7 % COLORS.usage.chart.length],
      },
    ];
  } else {
    chartData = entries.map(([name, value], index) => ({
      name,
      value: Math.abs(value),
      // Use a different color for each account
      color: COLORS.usage.chart[index % COLORS.usage.chart.length],
    }));
  }

  return chartData.map(item => ({
    ...item,
    legendFontColor: COLORS.offBlack,
    legendFontSize: 12,
  }));
}

export function prepareChartDataWithPercentages(data: {
  [key: string]: number;
}) {
  const filteredEntries = Object.entries(data).filter(
    ([_, value]) => value > 0
  );
  const total = filteredEntries.reduce(
    (sum, [_, value]) => sum + Math.abs(value),
    0
  );

  return filteredEntries.map(([name, value]) => {
    const absValue = Math.abs(value);
    const percentage = total > 0 ? (absValue / total) * 100 : 0;

    return {
      name: `${name} (${percentage.toFixed(1)}%)`,
      value: absValue,
      color: getAssetTypeColor(name),
      legendFontColor: COLORS.offBlack,
      legendFontSize: 12,
      legendFontWeight: "600", // semibold
    };
  });
}

export function prepareTypeChartDataWithPercentages(
  data: { [key: string]: number },
  isAccountChart = false
) {
  const filteredEntries = Object.entries(data).filter(
    ([_, value]) => value > 0
  );
  const total = filteredEntries.reduce(
    (sum, [_, value]) => sum + Math.abs(value),
    0
  );

  // Sort entries by value (descending) for consistent color assignment
  const sortedEntries = [...filteredEntries].sort((a, b) => b[1] - a[1]);

  return sortedEntries.map(([name, value], index) => {
    const absValue = Math.abs(value);
    const percentage = total > 0 ? (absValue / total) * 100 : 0;

    // For account charts, use the chart color palette directly
    // For type charts, use the asset type colors
    const color = isAccountChart
      ? COLORS.usage.chart[index % COLORS.usage.chart.length]
      : getAssetTypeColor(name);

    return {
      name: `${name} (${percentage.toFixed(1)}%)`,
      value: absValue,
      color,
      legendFontColor: COLORS.offBlack,
      legendFontSize: 12,
      legendFontWeight: "600", // semibold
      // Add a custom label that only shows name and percentage
      label: `${name} (${percentage.toFixed(1)}%)`,
      // Ensure the value is still passed for calculations but not shown in the label
      absoluteValue: absValue,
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
    const convertedValue = convertCurrency(
      item.value,
      item.currency,
      primaryCurrency,
      exchangeRates
    );

    const group = groups.find(g => g.id === item.group);
    const groupType = group?.type || "other";

    // Categorize based on the new logic
    if (item.type === "Shares") {
      if (groupType === "broker") {
        summary.investments.public += convertedValue;
      } else {
        summary.investments.private += convertedValue;
      }
    } else if (item.type === "Crypto") {
      summary.investments.public += convertedValue;
    } else if (
      (item.type === "Cash" || item.type === "Savings") &&
      groupType === "broker"
    ) {
      summary.investments.public += convertedValue;
    } else if (item.type === "Debt" && groupType === "broker") {
      summary.investments.public -= convertedValue;
    } else if (item.type === "Debt" && groupType === "bank") {
      summary.personal.shortTerm -= convertedValue;
    } else if (groupType === "pension") {
      // Pension goes to both public investments and personal categories
      summary.investments.public += convertedValue;
    } else if (item.type === "Cash" || item.type === "Savings") {
      // Cash and savings outside broker groups go to personal short term
      summary.personal.shortTerm += convertedValue;
    } else {
      // Other items (like physical assets) go to personal long term
      summary.personal.longTerm += convertedValue;
    }
  });

  return summary;
}

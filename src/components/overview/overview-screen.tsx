import React, { useState, useEffect } from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { Text, PageTitle, SectionTitle, CurrencyLarge, BodyText, CaptionText } from '@/components/ui';
import { PieChart, LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { Card } from '../ui/Card';
import { dataService } from '../../services/data-service';
import { calculatePortfolioSummary, prepareChartData, prepareChartDataWithPercentages, calculateConcentrationSummary, ConcentrationSummary } from '../../utils/calculations';
import { formatCurrency, convertCurrency } from '../../utils/currency';
import { Group, Item, ExchangeRates } from '../../types';
import { PageWrapper } from '../layout/page-wrapper';
import { historyService, NetWorthHistoryEntry } from '../../services/history-service';
import { CurrencyText } from '../ui/Text';
import { COLORS } from '../../theme/colors';
import { Separator } from '../ui/Separator';
import BreakdownCard from '../ui/BreakdownCard';

const screenWidth = Dimensions.get('window').width;

type ViewMode = 'overview' | 'breakdown' | 'concentration';

export function OverviewScreen() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [primaryCurrency, setPrimaryCurrency] = useState<string>('USD');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>({});
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [netWorthHistory, setNetWorthHistory] = useState<NetWorthHistoryEntry[]>([]);

  const loadData = async () => {
    try {
      // Initialize app data (save today's net worth if not present)
      await dataService.initializeAppData();

      const [groupsData, itemsData, currency, rates, history] = await Promise.all([
        dataService.getGroups(),
        dataService.getItems(),
        dataService.getPrimaryCurrency(),
        dataService.getExchangeRates(),
        historyService.getNetWorthHistory(),
      ]);

      setGroups(groupsData);
      setItems(itemsData);
      setPrimaryCurrency(currency);
      setExchangeRates(rates);
      setNetWorthHistory(history);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Fetch fresh exchange rates on refresh
    await dataService.fetchExchangeRates();
    await loadData();
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const summary = calculatePortfolioSummary(items, groups, primaryCurrency, exchangeRates);
  const assetTypeChartData = prepareChartDataWithPercentages(summary.assetsByType);
  const assetGroupChartData = prepareChartData(summary.assetsByGroup);
  const concentrationSummary = calculateConcentrationSummary(items, groups, primaryCurrency, exchangeRates);

  const chartConfig = {
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  };

  // Helper function to fill missing days with previous day's value
  function fillMissingDays(history: NetWorthHistoryEntry[]): NetWorthHistoryEntry[] {
    if (history.length === 0) return [];

    // Sort history by date
    const sortedHistory = [...history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const filledHistory: NetWorthHistoryEntry[] = [];
    const startDate = new Date(sortedHistory[0].date);
    const endDate = new Date(sortedHistory[sortedHistory.length - 1].date);

    let currentDate = new Date(startDate);
    let historyIndex = 0;
    let lastKnownValue = sortedHistory[0];

    while (currentDate <= endDate) {
      const currentDateStr = currentDate.toISOString().split('T')[0];

      // Check if we have data for this date
      if (historyIndex < sortedHistory.length && sortedHistory[historyIndex].date === currentDateStr) {
        // Use actual data
        lastKnownValue = sortedHistory[historyIndex];
        filledHistory.push(lastKnownValue);
        historyIndex++;
      } else {
        // Fill with previous day's value
        filledHistory.push({
          date: currentDateStr,
          netWorth: lastKnownValue.netWorth,
          currency: lastKnownValue.currency
        });
      }

      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return filledHistory;
  }

  // Helper function to fill missing months with previous month's value
  function fillMissingMonths(monthlyData: { date: Date; netWorth: number; currency: string }[]): { date: Date; netWorth: number; currency: string }[] {
    if (monthlyData.length === 0) return [];

    const filledMonthlyData: { date: Date; netWorth: number; currency: string }[] = [];
    const startDate = new Date(monthlyData[0].date);
    const endDate = new Date(monthlyData[monthlyData.length - 1].date);

    let currentDate = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
    let dataIndex = 0;
    let lastKnownValue = monthlyData[0];

    while (currentDate <= endDate) {
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth();

      // Check if we have data for this month
      if (dataIndex < monthlyData.length) {
        const dataDate = monthlyData[dataIndex].date;
        if (dataDate.getFullYear() === currentYear && dataDate.getMonth() === currentMonth) {
          // Use actual data
          lastKnownValue = monthlyData[dataIndex];
          filledMonthlyData.push(lastKnownValue);
          dataIndex++;
        } else {
          // Fill with previous month's value
          filledMonthlyData.push({
            date: new Date(currentYear, currentMonth, 1),
            netWorth: lastKnownValue.netWorth,
            currency: lastKnownValue.currency
          });
        }
      } else {
        // Fill with previous month's value
        filledMonthlyData.push({
          date: new Date(currentYear, currentMonth, 1),
          netWorth: lastKnownValue.netWorth,
          currency: lastKnownValue.currency
        });
      }

      // Move to next month
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    return filledMonthlyData;
  }

  function renderNetWorthHistoryChart() {
    if (netWorthHistory.length < 2) {
      return null; // Need at least 2 data points for a meaningful chart
    }

    // Fill missing days with previous day's value
    const filledHistory = fillMissingDays(netWorthHistory);

    // Group data by month and take the last entry for each month
    const monthlyData = new Map<string, { date: Date; netWorth: number; currency: string }>();

    filledHistory.forEach(entry => {
      const date = new Date(entry.date);
      const monthKey = `${date.getFullYear()}-${date.getMonth()}`;

      // Keep the latest entry for each month
      if (!monthlyData.has(monthKey) || date > monthlyData.get(monthKey)!.date) {
        monthlyData.set(monthKey, {
          date,
          netWorth: entry.netWorth,
          currency: entry.currency
        });
      }
    });

    // Convert to array and sort by date
    const sortedMonthlyData = Array.from(monthlyData.values())
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    // Fill missing months with previous month's value
    const filledMonthlyData = fillMissingMonths(sortedMonthlyData)
      .slice(-12); // Show last 12 months

    if (filledMonthlyData.length < 2) {
      return null;
    }

    const chartData = {
      labels: filledMonthlyData.map(entry => {
        return (entry.date.getMonth() + 1).toString(); // Just the month number
      }),
      datasets: [
        {
          data: filledMonthlyData.map(entry => entry.netWorth),
          color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`, // Green color
          strokeWidth: 2,
        },
      ],
    };

    const lineChartConfig = {
      backgroundColor: 'transparent',
      backgroundGradientFrom: COLORS.paperWhite,
      backgroundGradientTo: COLORS.paperWhite,
      decimalPlaces: 0,
      color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
      labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
      style: {
        borderRadius: 16,
      },
      propsForDots: {
        r: '4',
        strokeWidth: '2',
        stroke: COLORS.trueTurquoise,
      },
      formatYLabel: (value: string) => {
        const currency = filledMonthlyData[0]?.currency || primaryCurrency;
        const currencySymbol = currency === 'USD' ? '$' : currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : currency;
        return `${currencySymbol}${Math.round(parseFloat(value) / 1000)}k`;
      },
    };

    // Get the year range for display
    const years = [...new Set(filledMonthlyData.map(entry => entry.date.getFullYear()))];
    const yearDisplay = years.length === 1 ? years[0].toString() : `${Math.min(...years)}-${Math.max(...years)}`;

    return (
      <Card>
        <Text variant="h6">
          Net Worth History
        </Text>
        <View className="items-center">
          <LineChart
            data={chartData}
            width={screenWidth - 64}
            height={220}
            chartConfig={lineChartConfig}
            bezier
            style={{
              marginVertical: 8,
              borderRadius: 16,
            }}
          />
        </View>
        <CaptionText className="text-center">
          Monthly data • {yearDisplay}
        </CaptionText>
      </Card>
    );
  }

  function renderChip(mode: ViewMode, label: string) {
    const isActive = viewMode === mode;
    return (
      <TouchableOpacity
        onPress={() => setViewMode(mode)}
        className={`px-4 py-2 rounded-full ${isActive
          ? 'bg-true-turquoise'
          : 'bg-light-beige'
          }`}
        accessibilityRole="button"
        accessibilityLabel={`Switch to ${label} view`}
        accessibilityState={{ selected: isActive }}
      >
        <Text variant="body" color={isActive ? 'light' : 'primary'}>
          {label}
        </Text>

      </TouchableOpacity>
    );
  }

  function renderBreakdownView() {
    const groupsWithItems = groups.map(group => {
      const groupItems = items.filter(item => item.group === group.id);
      const groupTotal = groupItems.reduce((total, item) => {
        const convertedValue = convertCurrency(item.value, item.currency, primaryCurrency, exchangeRates);
        // Subtract debt values from total
        return item.type === 'Debt' ? total - convertedValue : total + convertedValue;
      }, 0);

      return {
        ...group,
        items: groupItems,
        total: groupTotal
      };
    }).filter(group => group.items.length > 0);

    return (
      <View className="gap-4">
        {groupsWithItems.map(group => (
          <Card key={group.id}>
            <SectionTitle>
              {group.name}
            </SectionTitle>

            <View className="gap-3">
              {group.items.map(item => {
                const convertedValue = convertCurrency(item.value, item.currency, primaryCurrency, exchangeRates);
                const isDebt = item.type === 'Debt';
                const displayValue = isDebt ? -convertedValue : convertedValue;

                return (
                  <View key={item.id} className="flex-row justify-between items-center">
                    <BodyText color="secondary">
                      {item.label || item.type}
                    </BodyText>
                    <CurrencyText className={`font-semibold ${isDebt ? 'text-rust' : (convertedValue >= 0 ? 'text-bright-cyan' : 'text-rust')
                      }`}>
                      {formatCurrency(displayValue, primaryCurrency)}
                    </CurrencyText>
                  </View>
                );
              })}

              <Separator />
              <View className="flex-row justify-between items-center">
                <SectionTitle>Total</SectionTitle>
                <CurrencyLarge className={`font-bold ${group.total >= 0 ? 'text-bright-cyan' : 'text-rust'
                  }`}>
                  {formatCurrency(group.total, primaryCurrency)}
                </CurrencyLarge>
              </View>
            </View>
          </Card>
        ))}

        {groupsWithItems.length === 0 && (
          <Card>
            <View className="px-4 py-8">
              <SectionTitle className="mb-3 text-center" color="secondary">
                No accounts with assets found
              </SectionTitle>
              <BodyText className="leading-6 text-center" color="secondary">
                Add accounts and assets in the Manage tab to see the breakdown here.
              </BodyText>
            </View>
          </Card>
        )}
      </View>
    );
  }

  function renderConcentrationView() {
    const investmentTotal = concentrationSummary.investments.public + concentrationSummary.investments.private;
    const personalTotal = concentrationSummary.personal.shortTerm + concentrationSummary.personal.longTerm;
    const grandTotal = investmentTotal + personalTotal;

    const investmentPercentage = grandTotal > 0 ? (investmentTotal / grandTotal) * 100 : 0;
    const personalPercentage = grandTotal > 0 ? (personalTotal / grandTotal) * 100 : 0;

    return (
      <Card>
        <Text variant="h6">
          Portfolio Concentration
        </Text>

        <View className="gap-4">
          {/* Investments Section */}
          <View>
            <View className="flex-row justify-between items-center">
              <Text variant="h6">Investments</Text>
              <Text variant="body">
                {formatCurrency(investmentTotal, primaryCurrency)} ({investmentPercentage.toFixed(1)}%)
              </Text>
            </View>

            <View className="gap-2 ml-4">
              <View className="flex-row justify-between items-center">
                <Text color="secondary">• Public</Text>
                <Text variant="body">
                  {formatCurrency(concentrationSummary.investments.public, primaryCurrency)}
                </Text>
              </View>
              <Text variant="caption" color="secondary" className="ml-4">
                Shares, cash & savings in brokerages, crypto, pension
              </Text>

              <View className="flex-row justify-between items-center">
                <Text color="secondary">• Private</Text>
                <Text variant="body">
                  {formatCurrency(concentrationSummary.investments.private, primaryCurrency)}
                </Text>
              </View>
              <Text variant="caption" color="secondary" className="ml-4">
                Shares in other account types
              </Text>
            </View>
          </View>

          {/* Personal Section */}
          <View>
            <View className="flex-row justify-between items-center">
              <Text variant="h6">Personal</Text>
              <Text variant="body">
                {formatCurrency(personalTotal, primaryCurrency)} ({personalPercentage.toFixed(1)}%)
              </Text>
            </View>

            <View className="gap-2 ml-4">
              <View className="flex-row justify-between items-center">
                <Text color="secondary">• Short Term</Text>
                <Text variant="body">
                  {formatCurrency(concentrationSummary.personal.shortTerm, primaryCurrency)}
                </Text>
              </View>
              <Text variant="caption" color="secondary" className="ml-4">
                Cash & savings outside brokerages, pension
              </Text>

              <View className="flex-row justify-between items-center">
                <Text color="secondary">• Long Term</Text>
                <Text variant="body">
                  {formatCurrency(concentrationSummary.personal.longTerm, primaryCurrency)}
                </Text>
              </View>
              <Text variant="caption" color="secondary" className="ml-4">
                Physical assets, other personal items, pension
              </Text>
            </View>
          </View>

          {/* Total */}
          <Separator />
          <View className="flex-row justify-between items-center">
            <Text variant="h5">Total Assets</Text>
            <Text variant="h5">
              {formatCurrency(grandTotal, primaryCurrency)}
            </Text>
          </View>
        </View>
      </Card>
    );
  }

  return (
    <PageWrapper
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View className="gap-6">
        <View className="gap-4">
          {/* Header */}
          <PageTitle>Portfolio Overview</PageTitle>

          {/* View Mode Chips */}
          <View className="flex-row gap-3">
            {renderChip('overview', 'Overview')}
            {renderChip('breakdown', 'Breakdown')}
            {renderChip('concentration', 'Concentration')}
          </View>
        </View>

        {/* Conditional Content Based on View Mode */}
        {viewMode === 'overview' ? (
          <>
            {/* Net Worth Summary */}
            <BreakdownCard
              title="Portfolio Summary"
              rows={[
                {
                  label: "Total Assets",
                  value: formatCurrency(summary.totalAssets, primaryCurrency),
                  isHighlight: true,
                },
                {
                  label: "Total Liabilities",
                  value: formatCurrency(summary.totalLiabilities, primaryCurrency),
                },
                {
                  label: "Net Worth",
                  value: formatCurrency(summary.netWorth, primaryCurrency),
                  isHighlight: true,
                },
              ]}
            />

            {/* Asset Distribution by Type */}
            {assetTypeChartData.length > 0 && (
              <Card>
                <Text variant="h3">
                  Assets by Type
                </Text>
                <View className="items-center">
                  <PieChart
                    data={assetTypeChartData}
                    width={screenWidth - 64}
                    height={220}
                    chartConfig={chartConfig}
                    accessor="value"
                    backgroundColor="transparent"
                    paddingLeft="15"
                    absolute
                  />
                </View>
              </Card>
            )}

            {/* Asset Distribution by Account */}
            {assetGroupChartData.length > 0 && (
              <Card>
                <Text variant="h3">
                  Assets by Account
                </Text>
                <View className="items-center">
                  <PieChart
                    data={assetGroupChartData}
                    width={screenWidth - 64}
                    height={220}
                    chartConfig={chartConfig}
                    accessor="value"
                    backgroundColor="transparent"
                    paddingLeft="15"
                    absolute
                  />
                </View>
              </Card>
            )}

            {/* Net Worth History Chart */}
            {renderNetWorthHistoryChart()}

            {/* Quick Stats */}
            <Card>
              <Text variant="h3">
                Quick Stats
              </Text>

              <View className="gap-3">
                <View className="flex-row justify-between items-center">
                  <Text color="secondary">Total Accounts</Text>
                  <Text className="font-semibold">{groups.length}</Text>
                </View>

                <View className="flex-row justify-between items-center">
                  <Text color="secondary">Total Items</Text>
                  <Text className="font-semibold">{items.length}</Text>
                </View>

                <View className="flex-row justify-between items-center">
                  <Text color="secondary">Primary Currency</Text>
                  <Text className="font-semibold">{primaryCurrency}</Text>
                </View>
              </View>
            </Card>

            {/* Empty State */}
            {groups.length === 0 && items.length === 0 && (
              <Card>
                <View className="gap-2 px-4 py-8">
                  <Text variant="h6">
                    Welcome to WealthSpot!
                  </Text>
                  <Text variant="body">
                    Start by adding your first account and assets in the Manage tab to see your portfolio overview here.
                  </Text>
                </View>
              </Card>
            )}
          </>
        ) : viewMode === 'concentration' ? (
          renderConcentrationView()
        ) : (
          renderBreakdownView()
        )}
      </View>
    </PageWrapper>
  );
}

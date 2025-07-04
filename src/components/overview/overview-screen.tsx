import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { Card } from '../ui/card';
import { dataService } from '../../services/data-service';
import { calculatePortfolioSummary, prepareChartData } from '../../utils/calculations';
import { formatCurrency } from '../../utils/currency';
import { Group, Item, ExchangeRates } from '../../types';
import { PageWrapper } from '../layout/page-wrapper';

const screenWidth = Dimensions.get('window').width;

export function OverviewScreen() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [primaryCurrency, setPrimaryCurrency] = useState<string>('USD');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>({});
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [groupsData, itemsData, currency, rates] = await Promise.all([
        dataService.getGroups(),
        dataService.getItems(),
        dataService.getPrimaryCurrency(),
        dataService.getExchangeRates(),
      ]);

      setGroups(groupsData);
      setItems(itemsData);
      setPrimaryCurrency(currency);
      setExchangeRates(rates);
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
  const assetTypeChartData = prepareChartData(summary.assetsByType);
  const assetGroupChartData = prepareChartData(summary.assetsByGroup);

  const chartConfig = {
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  };

  return (
    <PageWrapper
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <Text className="mb-4 text-2xl font-bold">Portfolio Overview</Text>

      {/* Net Worth Summary */}
      <Card>
        <Text className="mb-4 text-lg font-semibold">
          Portfolio Summary
        </Text>

        <View className="gap-3">
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-400">Total Assets</Text>
            <Text className="font-semibold text-green-600">
              {formatCurrency(summary.totalAssets, primaryCurrency)}
            </Text>
          </View>

          <View className="flex-row justify-between items-center">
            <Text className="text-gray-400">Total Liabilities</Text>
            <Text className="font-semibold text-red-600">
              {formatCurrency(summary.totalLiabilities, primaryCurrency)}
            </Text>
          </View>

          <View className="pt-3 mt-3 border-t border-gray-200">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-semibold">Net Worth</Text>
              <Text className={`text-lg font-bold ${summary.netWorth >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                {formatCurrency(summary.netWorth, primaryCurrency)}
              </Text>
            </View>
          </View>
        </View>
      </Card>

      {/* Asset Distribution by Type */}
      {assetTypeChartData.length > 0 && (
        <Card className="mt-4">
          <Text className="mb-4 text-lg font-semibold">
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
        <Card className="mt-4">
          <Text className="mb-4 text-lg font-semibold">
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

      {/* Quick Stats */}
      <Card className="mt-4">
        <Text className="mb-4 text-lg font-semibold">
          Quick Stats
        </Text>

        <View className="gap-3">
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-400">Total Accounts</Text>
            <Text className="font-semibold">{groups.length}</Text>
          </View>

          <View className="flex-row justify-between items-center">
            <Text className="text-gray-400">Total Items</Text>
            <Text className="font-semibold">{items.length}</Text>
          </View>

          <View className="flex-row justify-between items-center">
            <Text className="text-gray-400">Primary Currency</Text>
            <Text className="font-semibold">{primaryCurrency}</Text>
          </View>
        </View>
      </Card>

      {/* Empty State */}
      {groups.length === 0 && items.length === 0 && (
        <Card className="mt-4">
          <View className="px-4 py-8">
            <Text className="mb-3 text-lg text-center text-gray-500">
              Welcome to WealthSpot!
            </Text>
            <Text className="leading-6 text-center text-gray-400">
              Start by adding your first account and assets in the Manage tab to see your portfolio overview here.
            </Text>
          </View>
        </Card>
      )}
    </PageWrapper>
  );
}

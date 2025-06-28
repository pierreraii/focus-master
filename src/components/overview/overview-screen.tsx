import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PieChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { Card } from '../ui/card';
import { dataService } from '../../services/data-service';
import { calculatePortfolioSummary, prepareChartData } from '../../utils/calculations';
import { formatCurrency } from '../../utils/currency';
import { Group, Item, ExchangeRates } from '../../types';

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
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View className="p-4 space-y-4">
          {/* Header */}
          <Text className="mb-4 text-2xl font-bold text-gray-900">Portfolio Overview</Text>
          
          {/* Net Worth Summary */}
          <Card>
            <Text className="mb-4 text-lg font-semibold text-gray-900">
              Portfolio Summary
            </Text>
            
            <View className="space-y-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-gray-600">Total Assets</Text>
                <Text className="font-semibold text-green-600">
                  {formatCurrency(summary.totalAssets, primaryCurrency)}
                </Text>
              </View>
              
              <View className="flex-row justify-between items-center">
                <Text className="text-gray-600">Total Liabilities</Text>
                <Text className="font-semibold text-red-600">
                  {formatCurrency(summary.totalLiabilities, primaryCurrency)}
                </Text>
              </View>
              
              <View className="pt-3 mt-3 border-t border-gray-200">
                <View className="flex-row justify-between items-center">
                  <Text className="text-lg font-semibold text-gray-900">Net Worth</Text>
                  <Text className={`text-lg font-bold ${
                    summary.netWorth >= 0 ? 'text-green-600' : 'text-red-600'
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
              <Text className="mb-4 text-lg font-semibold text-gray-900">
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
              <Text className="mb-4 text-lg font-semibold text-gray-900">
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
            <Text className="mb-4 text-lg font-semibold text-gray-900">
              Quick Stats
            </Text>
            
            <View className="space-y-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-gray-600">Total Accounts</Text>
                <Text className="font-semibold text-gray-900">{groups.length}</Text>
              </View>
              
              <View className="flex-row justify-between items-center">
                <Text className="text-gray-600">Total Items</Text>
                <Text className="font-semibold text-gray-900">{items.length}</Text>
              </View>
              
              <View className="flex-row justify-between items-center">
                <Text className="text-gray-600">Primary Currency</Text>
                <Text className="font-semibold text-gray-900">{primaryCurrency}</Text>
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
        </View>
      </ScrollView>
  );
}

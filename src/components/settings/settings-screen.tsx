import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity, ActionSheetIOS, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { dataService } from '../../services/data-service';
import { CURRENCIES } from '../../utils/currency';
import { PageWrapper } from '../layout/page-wrapper';

export function SettingsScreen() {
  const [primaryCurrency, setPrimaryCurrency] = useState<string>('USD');

  const loadSettings = async () => {
    try {
      const currency = await dataService.getPrimaryCurrency();
      setPrimaryCurrency(currency);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const showCurrencyPicker = () => {
    const options = CURRENCIES.map(curr => `${curr.label} (${curr.symbol})`);
    const cancelButtonIndex = options.length;

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: [...options, 'Cancel'],
          cancelButtonIndex,
        },
        (buttonIndex) => {
          if (buttonIndex !== cancelButtonIndex) {
            handleCurrencyChange(CURRENCIES[buttonIndex].value);
          }
        }
      );
    } else {
      Alert.alert(
        'Select Currency',
        '',
        [
          ...CURRENCIES.map((curr) => ({
            text: `${curr.label} (${curr.symbol})`,
            onPress: () => handleCurrencyChange(curr.value),
          })),
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    }
  };

  const handleCurrencyChange = async (currency: string) => {
    try {
      await dataService.setPrimaryCurrency(currency);
      setPrimaryCurrency(currency);
    } catch (error) {
      console.error('Error saving currency:', error);
      Alert.alert('Error', 'Failed to save currency setting');
    }
  };

  const handleBackupData = async () => {
    try {
      const [groups, items, currency, rates] = await Promise.all([
        dataService.getGroups(),
        dataService.getItems(),
        dataService.getPrimaryCurrency(),
        dataService.getExchangeRates(),
      ]);

      const backupData = {
        groups,
        items,
        primaryCurrency: currency,
        exchangeRates: rates,
        exportDate: new Date().toISOString(),
      };

      // In a real app, you would save this to a file or cloud storage
      console.log('Backup Data:', JSON.stringify(backupData, null, 2));

      Alert.alert(
        'Data Exported',
        'Your data has been exported to the console. In a production app, this would be saved to a file or cloud storage.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error backing up data:', error);
      Alert.alert('Error', 'Failed to backup data');
    }
  };

  const handleGenerateSampleHistory = async () => {
    try {
      await dataService.generateSampleHistory();
      Alert.alert('Success', 'Sample net worth history data has been generated. You can now see the chart in the Overview tab.');
    } catch (error) {
      console.error('Error generating sample history:', error);
      Alert.alert('Error', 'Failed to generate sample history data');
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your accounts, items, and settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All Data',
          style: 'destructive',
          onPress: async () => {
            try {
              await dataService.clearAllData();
              setPrimaryCurrency('USD');
              Alert.alert('Success', 'All data has been cleared');
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
      ]
    );
  };

  return (
    <PageWrapper>
      <View className="gap-4">
        {/* Header */}
        <Text className="text-2xl font-bold">Settings</Text>

        {/* Currency Settings */}
        <Card>
          <Text className="mb-6 text-lg font-semibold">
            Currency Settings
          </Text>

          <View className="gap-4">
            <Text className="font-medium text-gray-400">Primary Currency</Text>
            <TouchableOpacity
              className="bg-white rounded-lg border border-gray-300 p-4 flex-row justify-between items-center"
              onPress={showCurrencyPicker}
            >
              <Text className="text-base">
                {CURRENCIES.find(c => c.value === primaryCurrency)?.label} ({CURRENCIES.find(c => c.value === primaryCurrency)?.symbol})
              </Text>
              <MaterialCommunityIcons name="chevron-down" size={20} color="#9CA3AF" />
            </TouchableOpacity>
            <Text className="text-sm leading-5 text-gray-500">
              This currency will be used for portfolio calculations and as the default for new items.
            </Text>
          </View>
        </Card>

        {/* Data Management */}
        <Card>
          <Text className="mb-6 text-lg font-semibold">
            Data Management
          </Text>

          <View className="gap-4">
            <View>
              <Button
                title="Export Data"
                onPress={handleBackupData}
                variant="secondary"
                className="w-full"
              />
              <Text className="mt-2 text-sm leading-5 text-gray-500">
                Export all your data for backup or transfer to another device.
              </Text>
            </View>

            <View>
              <Button
                title="Generate Sample History"
                onPress={handleGenerateSampleHistory}
                variant="secondary"
                className="w-full"
              />
              <Text className="mt-2 text-sm leading-5 text-gray-500">
                Generate 30 days of sample net worth history data for testing the chart.
              </Text>
            </View>

            <View>
              <Button
                title="Clear All Data"
                onPress={handleClearData}
                variant="danger"
                className="w-full"
              />
              <Text className="mt-2 text-sm leading-5 text-gray-500">
                Permanently delete all accounts, items, and settings. This cannot be undone.
              </Text>
            </View>
          </View>
        </Card>
      </View>
    </PageWrapper>
  );
}

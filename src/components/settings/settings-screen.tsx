import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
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
            <View className="bg-white rounded-lg border border-gray-300">
              <Picker
                selectedValue={primaryCurrency}
                onValueChange={handleCurrencyChange}
                style={{ height: 50 }}
              >
                {CURRENCIES.map(currency => (
                  <Picker.Item
                    key={currency.value}
                    label={`${currency.label} (${currency.symbol})`}
                    value={currency.value}
                  />
                ))}
              </Picker>
            </View>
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

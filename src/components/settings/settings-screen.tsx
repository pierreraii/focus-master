import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { dataService } from '../../services/data-service';
import { CURRENCIES } from '../../utils/currency';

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
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        <View className="p-4 space-y-4">
          {/* Header */}
          <Text className="text-2xl font-bold text-gray-900">Settings</Text>

          {/* Currency Settings */}
          <Card>
            <Text className="text-lg font-semibold text-gray-900 mb-6">
              Currency Settings
            </Text>
            
            <View className="space-y-4">
              <Text className="text-gray-600 font-medium">Primary Currency</Text>
              <View className="border border-gray-300 rounded-lg bg-white">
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
              <Text className="text-sm text-gray-500 leading-5">
                This currency will be used for portfolio calculations and as the default for new items.
              </Text>
            </View>
          </Card>

          {/* Data Management */}
          <Card>
            <Text className="text-lg font-semibold text-gray-900 mb-6">
              Data Management
            </Text>
            
            <View className="space-y-4">
              <View>
                <Button
                  title="Export Data"
                  onPress={handleBackupData}
                  variant="secondary"
                  className="w-full"
                />
                <Text className="text-sm text-gray-500 mt-2 leading-5">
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
                <Text className="text-sm text-gray-500 mt-2 leading-5">
                  Permanently delete all accounts, items, and settings. This cannot be undone.
                </Text>
              </View>
            </View>
          </Card>


        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

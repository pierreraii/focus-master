import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { dataService } from '@/services/data-service';
import { formatCurrency, convertCurrency } from '@/utils/currency';
import { Group, Item, ExchangeRates } from '@/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageWrapper } from '@/components/layout/page-wrapper';

export default function ManageScreen() {
  const router = useRouter();
  const [groups, setGroups] = useState<Group[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [primaryCurrency, setPrimaryCurrency] = useState<string>('USD');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>({});
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = async (noRefresh?: boolean) => {
    try {
      if (!noRefresh) {
        setIsRefreshing(true);
      }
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
      Alert.alert('Error', 'Failed to load data. Please try again.');
    } finally {
      setIsRefreshing(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData(true);
      console.log('Exchange rates:', exchangeRates);
    }, [])
  );

  const handleDeleteGroup = (group: Group) => {
    const groupItems = items.filter(item => item.group === group.id);
    const message = groupItems.length > 0
      ? `This will delete "${group.name}" and ${groupItems.length} associated items. Are you sure?`
      : `Are you sure you want to delete "${group.name}"?`;

    Alert.alert(
      'Delete Account',
      message,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await dataService.deleteGroup(group.id);
              await loadData();
            } catch (error) {
              console.error('Error deleting group:', error);
              Alert.alert('Error', 'Failed to delete account. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleDeleteItem = (item: Item) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete this ${item.type.toLowerCase()}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await dataService.deleteItem(item.id);
            loadData();
          },
        },
      ]
    );
  };

  const handleAddGroup = () => {
    router.push('/(manage)/group-form');
  };

  const handleEditGroup = (group: Group) => {
    router.push(`/(manage)/group-form?groupId=${group.id}`);
  };

  const handleAddItem = () => {
    router.push('/(manage)/item-form');
  };

  const handleEditItem = (item: Item) => {
    router.push(`/(manage)/item-form?itemId=${item.id}`);
  };

  const getGroupItems = (groupId: string) => {
    return items.filter(item => item.group === groupId);
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
      broker: 'chart-line',
      bank: 'bank',
      pension: 'account-cash',
      other: 'folder',
    };
    return icons[type] || 'help-circle';
  };

  return (
    <PageWrapper 
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={loadData}
          colors={['#3B82F6']}
          tintColor="#3B82F6"
        />
      }
    >
      <View className="gap-2">
        {/* Accounts Section */}
        <View>
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-bold">Accounts</Text>
            <Button
              onPress={handleAddGroup}
              size="sm"
            >
              <View className="flex-row gap-1 items-center">
                <MaterialCommunityIcons name="plus" size={16} color="white" />
                <Text className="font-semibold text-white">Add Account</Text>
              </View>
            </Button>
          </View>

          {/* Groups List */}
          <View className="gap-3">
            {groups.length === 0 ? (
              <Card className="p-4">
                <Text className="text-center text-gray-500">No accounts yet. Add your first account to get started.</Text>
              </Card>
            ) : (
              groups.map((group) => {
                const groupItems = getGroupItems(group.id);
                const groupTotal = groupItems.reduce((sum, item) => {
                  const convertedValue = convertCurrency(item.value, item.currency, primaryCurrency, exchangeRates);
                  console.log(`Converting ${item.value} ${item.currency} to ${primaryCurrency}: ${convertedValue}`, exchangeRates);
                  return item.type === 'Debt' ? sum - convertedValue : sum + convertedValue;
                }, 0);

                return (
                  <Card key={group.id} className="p-4">
                    <View className="flex-row justify-between items-center">
                      <View className="flex-row gap-3 items-center">
                        <View className="p-2 bg-blue-100 rounded-lg">
                          <MaterialCommunityIcons 
                            name={getTypeIcon(group.type)} 
                            size={24} 
                            color="#3B82F6" 
                          />
                        </View>
                        <View>
                          <Text className="font-medium">{group.name}</Text>
                          <Text className="text-sm text-gray-500">
                            {groupItems.length} {groupItems.length === 1 ? 'item' : 'items'}
                          </Text>
                        </View>
                      </View>
                      <View className="flex-row gap-2 items-center">
                        <Text className={`font-medium ${groupTotal < 0 ? 'text-red-500' : ''}`}>
                          {formatCurrency(groupTotal, primaryCurrency)}
                        </Text>
                        <TouchableOpacity
                          onPress={() => handleEditGroup(group)}
                          className="p-1.5 rounded-full hover:bg-gray-100"
                        >
                          <MaterialCommunityIcons name="pencil" size={18} color="#6B7280" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleDeleteGroup(group)}
                          className="p-1.5 rounded-full hover:bg-gray-100"
                        >
                          <MaterialCommunityIcons name="trash-can-outline" size={18} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Card>
                );
              })
            )}
          </View>
        </View>

        {/* All Items */}
        <View className="mt-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-bold">All Items</Text>
            <Button
              onPress={handleAddItem}
              size="sm"
              variant="secondary"
            >
              <View className="flex-row gap-1 items-center">
                <MaterialCommunityIcons name="plus" size={16} color="#4B5563" />
                <Text className="font-semibold text-gray-700">Add Item</Text>
              </View>
            </Button>
          </View>
          <View className="gap-3">
            {items.length === 0 ? (
              <Card className="p-4">
                <Text className="text-center text-gray-500">No items yet. Add your first item to get started.</Text>
              </Card>
            ) : (
              items.map((item) => {
                const group = groups.find(g => g.id === item.group);
                return (
                  <Card key={item.id} className="p-4">
                    <View className="flex-row justify-between items-center">
                      <View>
                        <Text className="font-medium">
                          {item.label || `${item.type} - ${group?.name || 'Unknown'}`}
                        </Text>
                        <Text className={`text-sm ${item.type === 'Debt' || item.value < 0 ? 'text-red-500' : 'text-gray-500'}`}>
                          {item.type === 'Debt' ? `-${formatCurrency(item.value, item.currency)}` : formatCurrency(item.value, item.currency)}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleEditItem(item)}
                        className="p-1.5 rounded-full hover:bg-gray-100"
                      >
                        <MaterialCommunityIcons name="pencil" size={18} color="#6B7280" />
                      </TouchableOpacity>
                    </View>
                  </Card>
                );
              })
            )}
          </View>
        </View>
      </View>
    </PageWrapper>
  );
}

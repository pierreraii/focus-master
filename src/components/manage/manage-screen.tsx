import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { GroupForm } from './group-form';
import { ItemForm } from './item-form';
import { dataService } from '../../services/data-service';
import { formatCurrency } from '../../utils/currency';
import { Group, Item } from '../../types';

export function ManageScreen() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  const loadData = async () => {
    try {
      const [groupsData, itemsData] = await Promise.all([
        dataService.getGroups(),
        dataService.getItems(),
      ]);
      setGroups(groupsData);
      setItems(itemsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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
            await dataService.deleteGroup(group.id);
            loadData();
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

  const handleGroupFormSubmit = async () => {
    setShowGroupForm(false);
    setEditingGroup(null);
    loadData();
  };

  const handleItemFormSubmit = async () => {
    setShowItemForm(false);
    setEditingItem(null);
    loadData();
  };

  const getGroupItems = (groupId: string) => {
    return items.filter(item => item.group === groupId);
  };

  const getTypeIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      broker: 'chart-line',
      bank: 'bank',
      pension: 'account-supervisor',
      other: 'folder',
    };
    return icons[type] || 'folder';
  };

  const getItemTypeIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      Cash: 'cash',
      Savings: 'piggy-bank',
      Shares: 'chart-areaspline',
      Crypto: 'bitcoin',
      Item: 'package-variant',
      Other: 'help-circle',
      Debt: 'credit-card-minus',
    };
    return icons[type] || 'help-circle';
  };

  if (showGroupForm) {
    return (
      <GroupForm
        group={editingGroup}
        onSubmit={handleGroupFormSubmit}
        onCancel={() => {
          setShowGroupForm(false);
          setEditingGroup(null);
        }}
      />
    );
  }

  if (showItemForm) {
    return (
      <ItemForm
        item={editingItem}
        groups={groups}
        onSubmit={handleItemFormSubmit}
        onCancel={() => {
          setShowItemForm(false);
          setEditingItem(null);
        }}
      />
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        <View className="p-4 space-y-4">
          {/* Header */}
          <Text className="mb-4 text-2xl font-bold text-gray-900">Manage Accounts</Text>
          
          {/* Action Buttons */}
          <View className="flex-row mb-4 space-x-3">
            <Button
              title="Add Account"
              onPress={() => setShowGroupForm(true)}
              className="flex-1"
            />
            <Button
              title="Add Item"
              onPress={() => setShowItemForm(true)}
              variant="secondary"
              className="flex-1"
            />
          </View>

          {/* Groups and Items */}
          <View className="gap-4">
            {groups.map((group) => {
              const groupItems = items.filter(item => item.group === group.id);
              const groupTotal = groupItems.reduce((sum, item) => sum + item.value, 0);

              return (
                <Card key={group.id}>
                  <View className="flex-row justify-between items-center mb-3">
                    <View className="flex-1">
                      <Text className="text-lg font-semibold text-gray-900">{group.name}</Text>
                      <Text className="text-sm text-gray-500 capitalize">{group.type}</Text>
                    </View>
                    <View className="flex-row items-center space-x-2">
                      <Text className="text-lg font-bold text-gray-900">
                        {formatCurrency(groupTotal, 'USD')}
                      </Text>
                      <View className="flex-row space-x-1">
                        <TouchableOpacity
                          onPress={() => {
                            setEditingGroup(group);
                            setShowGroupForm(true);
                          }}
                          className="p-2"
                        >
                          <MaterialCommunityIcons name="pencil" size={20} color="#6B7280" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleDeleteGroup(group)}
                          className="p-2"
                        >
                          <MaterialCommunityIcons name="delete" size={20} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>

                  {/* Group Items */}
                  {groupItems.length > 0 && (
                    <View className="pt-3 space-y-2 border-t border-gray-200">
                      {groupItems.map((item) => (
                        <View key={item.id} className="flex-row justify-between items-center py-2">
                          <View className="flex-1">
                            <Text className="font-medium text-gray-900">
                              {item.label || item.type}
                            </Text>
                            <Text className="text-sm text-gray-500">{item.type}</Text>
                          </View>
                          <View className="flex-row items-center space-x-2">
                            <Text className="font-semibold text-gray-900">
                              {formatCurrency(item.value, item.currency)}
                            </Text>
                            <View className="flex-row space-x-1">
                              <TouchableOpacity
                                onPress={() => {
                                  setEditingItem(item);
                                  setShowItemForm(true);
                                }}
                                className="p-1"
                              >
                                <MaterialCommunityIcons name="pencil" size={16} color="#6B7280" />
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => handleDeleteItem(item)}
                                className="p-1"
                              >
                                <MaterialCommunityIcons name="delete" size={16} color="#EF4444" />
                              </TouchableOpacity>
                            </View>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </Card>
              );
            })}

            {/* Empty State */}
            {groups.length === 0 && (
              <Card>
                <View className="px-4 py-8">
                  <Text className="mb-3 text-lg text-center text-gray-500">
                    No accounts yet
                  </Text>
                  <Text className="leading-6 text-center text-gray-400">
                    Create your first account to start tracking your finances.
                  </Text>
                </View>
              </Card>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

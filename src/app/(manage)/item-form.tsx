import React, { useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, TextInput, Platform, ActionSheetIOS } from 'react-native';
import { Text, PageTitle, SectionTitle, BodyText, CaptionText, Button } from '@/components/ui';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { PageWrapper } from '@/components/layout/page-wrapper';
import { dataService, CURRENCIES } from '@/services/data-service';
import { Group, Item } from '@/types';
import { COLORS } from '@/theme/colors';

export default function ItemForm() {
  const router = useRouter();
  const { itemId } = useLocalSearchParams<{ itemId?: string }>();

  const [groups, setGroups] = useState<Group[]>([]);
  const [groupId, setGroupId] = useState('');
  const [value, setValue] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [type, setType] = useState<Item['type']>('Cash');
  const [label, setLabel] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [discountRate, setDiscountRate] = useState('');
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [groupsData, itemsData] = await Promise.all([
          dataService.getGroups(),
          dataService.getItems(),
        ]);
        setGroups(groupsData);

        if (itemId) {
          const item = itemsData.find(i => i.id === itemId);
          if (item) {
            setGroupId(item.group);
            setValue(item.value.toString());
            setCurrency(item.currency);
            setType(item.type);
            setLabel(item.label || '');
            setInterestRate(item.interestRate?.toString() || '');
            setDiscountRate(item.discountRate?.toString() || '');
            setIsEditing(true);
          }
        } else if (groupsData.length > 0) {
          setGroupId(groupsData[0].id);
        }
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();
  }, [itemId]);

  const getTypeLabel = (type: Item['type']) => {
    const typeLabels: { [key in Item['type']]: string } = {
      Cash: 'Cash',
      Savings: 'Savings',
      Shares: 'Shares',
      Crypto: 'Cryptocurrency',
      Item: 'Physical Item',
      Other: 'Other Asset',
      Debt: 'Debt',
    };
    return typeLabels[type];
  };

  const showAccountPicker = () => {
    const options = groups.map(group => group.name);
    const cancelButtonIndex = options.length;

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: [...options, 'Cancel'],
          cancelButtonIndex,
        },
        (buttonIndex) => {
          if (buttonIndex !== cancelButtonIndex) {
            setGroupId(groups[buttonIndex].id);
          }
        }
      );
    } else {
      Alert.alert(
        'Select Account',
        '',
        [
          ...groups.map((group, index) => ({
            text: group.name,
            onPress: () => setGroupId(group.id),
          })),
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    }
  };

  const showTypePicker = () => {
    const types: { label: string; value: Item['type'] }[] = [
      { label: 'Cash', value: 'Cash' },
      { label: 'Savings', value: 'Savings' },
      { label: 'Shares', value: 'Shares' },
      { label: 'Cryptocurrency', value: 'Crypto' },
      { label: 'Physical Item', value: 'Item' },
      { label: 'Other Asset', value: 'Other' },
      { label: 'Debt', value: 'Debt' },
    ];

    const options = types.map(t => t.label);
    const cancelButtonIndex = options.length;

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: [...options, 'Cancel'],
          cancelButtonIndex,
        },
        (buttonIndex) => {
          if (buttonIndex !== cancelButtonIndex) {
            setType(types[buttonIndex].value);
          }
        }
      );
    } else {
      Alert.alert(
        'Select Type',
        '',
        [
          ...types.map((typeItem) => ({
            text: typeItem.label,
            onPress: () => setType(typeItem.value),
          })),
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    }
  };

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
            setCurrency(CURRENCIES[buttonIndex].value);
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
            onPress: () => setCurrency(curr.value),
          })),
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    }
  };

  const handleSubmit = async () => {
    if (!groupId || !value.trim() || isNaN(Number(value))) {
      return;
    }

    setLoading(true);
    try {
      const itemData: Item = {
        id: itemId || dataService.generateId(),
        group: groupId,
        value: Number(value),
        currency,
        type,
        label: label.trim() || undefined,
        interestRate: interestRate ? Number(interestRate) : undefined,
        discountRate: discountRate ? Number(discountRate) : undefined,
      };

      const items = await dataService.getItems();
      let updatedItems: Item[];

      if (isEditing && itemId) {
        updatedItems = items.map(i => i.id === itemId ? itemData : i);
      } else {
        updatedItems = [...items, itemData];
      }

      await dataService.saveItems(updatedItems);
      router.back();
    } catch (error) {
      console.error('Error saving item:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const getGroupName = (id: string) => {
    return groups.find(g => g.id === id)?.name || 'Select Account';
  };

  return (
    <PageWrapper>
      <Card>
        <PageTitle className="mb-6">
          {isEditing ? 'Edit Item' : 'Add New Item'}
        </PageTitle>

        <View className="gap-3">
          {/* Account Selection */}
          <View className="gap-1">
            <BodyText className="mb-2 font-medium" color="secondary">
              Account
            </BodyText>
            <TouchableOpacity
              onPress={showAccountPicker}
              className="flex-row justify-between items-center p-3 bg-white rounded-lg border border-gray-300"
            >
              <BodyText>
                {getGroupName(groupId)}
              </BodyText>
              <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.offBlack} />
            </TouchableOpacity>
          </View>

          {/* Type Selection */}
          <View className="gap-1">
            <BodyText className="mb-2 font-medium" color="secondary">
              Type
            </BodyText>
            <TouchableOpacity
              onPress={showTypePicker}
              className="flex-row justify-between items-center px-3 py-3 bg-white rounded-lg border border-gray-300"
            >
              <BodyText>
                {getTypeLabel(type)}
              </BodyText>
              <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.offBlack} />
            </TouchableOpacity>
          </View>

          {/* Value Input */}
          <View className="gap-1">
            <BodyText className="mb-2 font-medium" color="secondary">
              Value
            </BodyText>
            <TextInput
              value={value}
              onChangeText={setValue}
              placeholder="0"
              keyboardType="numeric"
              className="px-3 py-3 text-base rounded-lg border border-gray-300"
            />
          </View>

          {/* Currency Selection */}
          <View className="gap-1">
            <BodyText className="mb-2 font-medium" color="secondary">
              Currency
            </BodyText>
            <TouchableOpacity
              onPress={showCurrencyPicker}
              className="flex-row justify-between items-center px-3 py-3 bg-white rounded-lg border border-gray-300"
            >
              <BodyText>
                {CURRENCIES.find(c => c.value === currency)?.label || 'USD'} ({CURRENCIES.find(c => c.value === currency)?.symbol || '$'})
              </BodyText>
              <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.offBlack} />
            </TouchableOpacity>
          </View>

          {/* Label Input */}
          <View className="gap-1">
            <BodyText className="mb-2 font-medium" color="secondary">
              Label (Optional)
            </BodyText>
            <TextInput
              value={label}
              onChangeText={setLabel}
              placeholder="Custom name for this item"
              className="px-3 py-3 text-base rounded-lg border border-gray-300"
            />
          </View>

          {/* Interest Rate (for Savings) */}
          {type === 'Savings' && (
            <View>
              <BodyText className="mb-2 font-medium" color="secondary">
                Interest Rate (%)
              </BodyText>
              <TextInput
                value={interestRate}
                onChangeText={setInterestRate}
                placeholder="0.0"
                keyboardType="numeric"
                className="px-3 py-3 text-base rounded-lg border border-gray-300"
              />
            </View>
          )}

          {/* Discount Rate (for Debt) */}
          {type === 'Debt' && (
            <View>
              <BodyText className="mb-2 font-medium" color="secondary">
                Interest Rate (%)
              </BodyText>
              <TextInput
                value={discountRate}
                onChangeText={setDiscountRate}
                placeholder="0.0"
                keyboardType="numeric"
                className="px-3 py-3 text-base rounded-lg border border-gray-300"
              />
            </View>
          )}

          {/* Buttons */}
          <View className="flex-row gap-3 pt-4">
            <Button
              title="Cancel"
              onPress={handleCancel}
              variant="secondary"
              className="flex-1"
            />
            <Button
              title={loading ? 'Saving...' : (isEditing ? 'Update' : 'Add')}
              onPress={handleSubmit}
              disabled={!groupId || !value.trim() || isNaN(Number(value)) || loading}
              className="flex-1"
            />
          </View>
        </View>
      </Card>
    </PageWrapper>
  );
};

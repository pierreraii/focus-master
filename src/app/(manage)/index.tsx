import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import {
  Text,
  PageTitle,
  Button,
  SectionTitle,
  BodyText,
  CaptionText,
} from "@/components/ui";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { dataService } from "@/services/data-service";
import { formatCurrency, convertCurrency } from "@/utils/currency";
import { Group, Item, ExchangeRates } from "@/types";
import { Card } from "@/components/ui/Card";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { COLORS } from "@/theme/colors";

export default function ManageScreen() {
  const router = useRouter();
  const [groups, setGroups] = useState<Group[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [primaryCurrency, setPrimaryCurrency] = useState<string>("USD");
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
      console.error("Error loading data:", error);
      Alert.alert("Error", "Failed to load data. Please try again.");
    } finally {
      setIsRefreshing(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData(true);
    }, [])
  );

  const handleDeleteGroup = (group: Group) => {
    const groupItems = items.filter(item => item.group === group.id);
    const message =
      groupItems.length > 0
        ? `This will delete "${group.name}" and ${groupItems.length} associated items. Are you sure?`
        : `Are you sure you want to delete "${group.name}"?`;

    Alert.alert("Delete Account", message, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await dataService.deleteGroup(group.id);
            await loadData();
          } catch (error) {
            console.error("Error deleting group:", error);
            Alert.alert("Error", "Failed to delete account. Please try again.");
          }
        },
      },
    ]);
  };

  const handleDeleteItem = (item: Item) => {
    Alert.alert(
      "Delete Item",
      `Are you sure you want to delete this ${item.type.toLowerCase()}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await dataService.deleteItem(item.id);
            loadData();
          },
        },
      ]
    );
  };

  const handleAddGroup = () => {
    router.push("/(manage)/group-form");
  };

  const handleEditGroup = (group: Group) => {
    router.push(`/(manage)/group-form?groupId=${group.id}`);
  };

  const handleAddItem = () => {
    router.push("/(manage)/item-form");
  };

  const handleEditItem = (item: Item) => {
    router.push(`/(manage)/item-form?itemId=${item.id}`);
  };

  const getGroupItems = (groupId: string) => {
    return items.filter(item => item.group === groupId);
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> =
      {
        broker: "chart-line",
        bank: "bank",
        pension: "account-cash",
        other: "folder",
      };
    return icons[type] || "help-circle";
  };

  return (
    <PageWrapper
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={loadData}
          colors={[COLORS.trueTurquoise]}
          tintColor={COLORS.trueTurquoise}
        />
      }
    >
      <View className="gap-2">
        {/* Accounts Section */}
        <View>
          <View className="flex-row justify-between items-center mb-4">
            <SectionTitle>Accounts</SectionTitle>
            <Button onPress={handleAddGroup} size="sm">
              <View className="flex-row gap-1 items-center">
                <MaterialCommunityIcons
                  name="plus"
                  size={16}
                  color={COLORS.paperWhite}
                />
                <Text color="onDark">Add Account</Text>
              </View>
            </Button>
          </View>

          {/* Groups List */}
          <View className="gap-3">
            {groups.length === 0 ? (
              <Card className="p-4">
                <BodyText className="text-center" color="secondary">
                  No accounts yet. Add your first account to get started.
                </BodyText>
              </Card>
            ) : (
              groups.map(group => {
                const groupItems = getGroupItems(group.id);
                const groupTotal = groupItems.reduce((sum, item) => {
                  const convertedValue = convertCurrency(
                    item.value,
                    item.currency,
                    primaryCurrency,
                    exchangeRates
                  );
                  return item.type === "Debt"
                    ? sum - convertedValue
                    : sum + convertedValue;
                }, 0);

                return (
                  <Card key={group.id} className="p-4">
                    <View className="flex-row justify-between items-center">
                      <View className="flex-row gap-3 items-center">
                        <View className="p-2 rounded-lg bg-light-teal/20">
                          <MaterialCommunityIcons
                            name={getTypeIcon(group.type)}
                            size={24}
                            color={COLORS.trueTurquoise}
                          />
                        </View>
                        <View>
                          <SectionTitle>{group.name}</SectionTitle>
                          <View className="flex-row gap-2 items-center align-middle">
                            <CaptionText
                              color={groupTotal < 0 ? "error" : "primary"}
                            >
                              {formatCurrency(groupTotal, primaryCurrency)}
                            </CaptionText>

                            <View className="w-[1px] h-4 bg-primary" />
                            <CaptionText color="secondary">
                              {groupItems.length}{" "}
                              {groupItems.length === 1 ? "item" : "items"}
                            </CaptionText>
                          </View>
                        </View>
                      </View>
                      <View className="flex-row gap-2 items-center">
                        <TouchableOpacity
                          onPress={() => handleEditGroup(group)}
                          className="p-1.5 rounded-full hover:bg-light-beige"
                        >
                          <MaterialCommunityIcons
                            name="pencil"
                            size={18}
                            color={COLORS.offBlack}
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleDeleteGroup(group)}
                          className="p-1.5 rounded-full hover:bg-light-beige"
                        >
                          <MaterialCommunityIcons
                            name="trash-can-outline"
                            size={18}
                            color={COLORS.rust}
                          />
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
            <SectionTitle>All Items</SectionTitle>
            <Button onPress={handleAddItem} size="sm" variant="primary">
              <View className="flex-row gap-1 items-center">
                <MaterialCommunityIcons
                  name="plus"
                  size={16}
                  color={COLORS.paperWhite}
                />
                <Text color="onDark">Add Item</Text>
              </View>
            </Button>
          </View>
          <View className="gap-3">
            {items.length === 0 ? (
              <Card className="p-4">
                <BodyText className="text-center" color="secondary">
                  No items yet. Add your first item to get started.
                </BodyText>
              </Card>
            ) : (
              items.map(item => {
                const group = groups.find(g => g.id === item.group);
                return (
                  <Card key={item.id} className="p-4">
                    <View className="flex-row justify-between items-center">
                      <View>
                        <SectionTitle>
                          {item.label
                            ? `${item.label} - ${group?.name || "Unknown"}`
                            : `${item.type} - ${group?.name || "Unknown"}`}
                        </SectionTitle>
                        <CaptionText
                          color={
                            item.type === "Debt" || item.value < 0
                              ? "error"
                              : "primary"
                          }
                        >
                          {formatCurrency(item.value, item.currency)}
                        </CaptionText>
                      </View>
                      <View className="flex-row gap-2 items-center">
                        <TouchableOpacity
                          onPress={() => handleEditItem(item)}
                          className="p-1.5 rounded-full hover:bg-light-beige"
                        >
                          <MaterialCommunityIcons
                            name="pencil"
                            size={18}
                            color={COLORS.offBlack}
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleDeleteItem(item)}
                          className="p-1.5 rounded-full hover:bg-light-beige"
                        >
                          <MaterialCommunityIcons
                            name="trash-can-outline"
                            size={18}
                            color={COLORS.rust}
                          />
                        </TouchableOpacity>
                      </View>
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

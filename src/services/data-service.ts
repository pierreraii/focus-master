import AsyncStorage from "@react-native-async-storage/async-storage";
import { Group, Item, Currency, ExchangeRates } from "../types";
import { historyService } from "./history-service";
import { calculatePortfolioSummary } from "../utils/calculations";

const STORAGE_KEYS = {
  GROUPS: "wealthspot_groups",
  ITEMS: "wealthspot_items",
  PRIMARY_CURRENCY: "wealthspot_primary_currency",
  EXCHANGE_RATES: "wealthspot_exchange_rates",
};

export const CURRENCIES: Currency[] = [
  { label: "US Dollar", value: "USD", symbol: "$" },
  { label: "British Pound", value: "GBP", symbol: "£" },
  { label: "Euro", value: "EUR", symbol: "€" },
];

// Sample data for first-time users
const SAMPLE_GROUPS: Group[] = [
  { id: "1", name: "Chase UK", type: "bank" },
  { id: "2", name: "IBKR US", type: "broker" },
  { id: "3", name: "Pension Fund", type: "pension" },
];

const SAMPLE_ITEMS: Item[] = [
  { id: "1", group: "1", value: 5000, currency: "GBP", type: "Cash" },
  {
    id: "2",
    group: "1",
    value: 15000,
    currency: "GBP",
    type: "Savings",
    interestRate: 2.5,
  },
  { id: "3", group: "2", value: 25000, currency: "USD", type: "Shares" },
  { id: "4", group: "2", value: 3000, currency: "USD", type: "Crypto" },
  {
    id: "5",
    group: "3",
    value: 45000,
    currency: "GBP",
    type: "Other",
    label: "Pension Pot",
  },
];

export const dataService = {
  // Groups
  async getGroups(): Promise<Group[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.GROUPS);
      if (data) {
        return JSON.parse(data);
      }
      // Return empty array instead of sample data
      return [];
    } catch (error) {
      console.error("Error getting groups:", error);
      return [];
    }
  },

  async saveGroups(groups: Group[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
    } catch (error) {
      console.error("Error saving groups:", error);
    }
  },

  async addGroup(group: Group): Promise<void> {
    const groups = await this.getGroups();
    groups.push(group);
    await this.saveGroups(groups);
    await this.saveNetWorthHistory();
  },

  async updateGroup(updatedGroup: Group): Promise<void> {
    const groups = await this.getGroups();
    const index = groups.findIndex(g => g.id === updatedGroup.id);
    if (index !== -1) {
      groups[index] = updatedGroup;
      await this.saveGroups(groups);
      await this.saveNetWorthHistory();
    }
  },

  async deleteGroup(groupId: string): Promise<void> {
    const groups = await this.getGroups();
    const filteredGroups = groups.filter(g => g.id !== groupId);
    await this.saveGroups(filteredGroups);

    // Also delete all items in this group
    const items = await this.getItems();
    const filteredItems = items.filter(i => i.group !== groupId);
    await this.saveItems(filteredItems);
    await this.saveNetWorthHistory();
  },

  // Items
  async getItems(): Promise<Item[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.ITEMS);
      if (data) {
        return JSON.parse(data);
      }
      // Return empty array instead of sample data
      return [];
    } catch (error) {
      console.error("Error getting items:", error);
      return [];
    }
  },

  async saveItems(items: Item[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    } catch (error) {
      console.error("Error saving items:", error);
    }
  },

  async addItem(item: Item): Promise<void> {
    const items = await this.getItems();
    items.push(item);
    await this.saveItems(items);
    await this.saveNetWorthHistory();
  },

  async updateItem(updatedItem: Item): Promise<void> {
    const items = await this.getItems();
    const index = items.findIndex(i => i.id === updatedItem.id);
    if (index !== -1) {
      items[index] = updatedItem;
      await this.saveItems(items);
      await this.saveNetWorthHistory();
    }
  },

  async deleteItem(itemId: string): Promise<void> {
    const items = await this.getItems();
    const filteredItems = items.filter(i => i.id !== itemId);
    await this.saveItems(filteredItems);
    await this.saveNetWorthHistory();
  },

  // Currency
  async getPrimaryCurrency(): Promise<string> {
    try {
      const currency = await AsyncStorage.getItem(
        STORAGE_KEYS.PRIMARY_CURRENCY
      );
      return currency || "USD";
    } catch (error) {
      console.error("Error getting primary currency:", error);
      return "USD";
    }
  },

  async setPrimaryCurrency(currency: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PRIMARY_CURRENCY, currency);
    } catch (error) {
      console.error("Error setting primary currency:", error);
    }
  },

  // Exchange Rates
  async fetchExchangeRates(): Promise<ExchangeRates | null> {
    try {
      const primaryCurrency = await this.getPrimaryCurrency();
      const response = await fetch(
        `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${primaryCurrency.toLowerCase()}.json`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch exchange rates");
      }

      const rates = await response.json();

      // The API returns rates nested under the currency code, e.g., { "date": "...", "usd": { ... } }
      const exchangeRates = rates[primaryCurrency.toLowerCase()];

      if (exchangeRates) {
        await this.saveExchangeRates(exchangeRates);
        console.log("Exchange rates updated successfully.");
        return exchangeRates;
      } else {
        console.warn("No exchange rates found for the primary currency.");
        return null;
      }
    } catch (error) {
      console.error("Error updating exchange rates:", error);
      return null;
    }
  },

  async getExchangeRates(): Promise<ExchangeRates> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.EXCHANGE_RATES);
      if (data) {
        return JSON.parse(data);
      }

      // Try to fetch fresh rates if none exist in storage
      console.log(
        "No stored exchange rates found, attempting to fetch fresh rates..."
      );
      const freshRates = await this.fetchExchangeRates();
      if (freshRates) {
        return freshRates;
      }

      // Only use defaults as last resort
      console.log("Using default exchange rates as fallback");
      const defaultRates = { USD: 1, GBP: 0.79, EUR: 0.85 };
      await this.saveExchangeRates(defaultRates);
      return defaultRates;
    } catch (error) {
      console.error("Error getting exchange rates:", error);
      return { USD: 1, GBP: 0.79, EUR: 0.85 };
    }
  },

  async saveExchangeRates(rates: ExchangeRates): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.EXCHANGE_RATES,
        JSON.stringify(rates)
      );
    } catch (error) {
      console.error("Error saving exchange rates:", error);
    }
  },

  // Helper function to save net worth history after data changes
  async saveNetWorthHistory(): Promise<void> {
    try {
      const [groups, items, primaryCurrency, exchangeRates] = await Promise.all(
        [
          this.getGroups(),
          this.getItems(),
          this.getPrimaryCurrency(),
          this.getExchangeRates(),
        ]
      );

      const summary = calculatePortfolioSummary(
        items,
        groups,
        primaryCurrency,
        exchangeRates
      );
      await historyService.saveNetWorthForToday(
        summary.netWorth,
        primaryCurrency
      );
    } catch (error) {
      console.error("Error saving net worth history:", error);
    }
  },

  // Utility functions
  generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  },

  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    } catch (error) {
      console.error("Error clearing data:", error);
    }
  },

  async initializeAppData(): Promise<void> {
    try {
      // Load current data to calculate net worth
      const groups = await this.getGroups();
      const items = await this.getItems();
      const currency = await this.getPrimaryCurrency();
      const exchangeRates = await this.getExchangeRates();

      // Calculate current net worth
      const summary = calculatePortfolioSummary(
        items,
        groups,
        currency,
        exchangeRates
      );

      // Save today's net worth if it doesn't exist
      await historyService.saveNetWorthForTodayIfNotExists(
        summary.netWorth,
        currency
      );
    } catch (error) {
      console.error("Error initializing app data:", error);
    }
  },

  async generateSampleHistory(): Promise<void> {
    try {
      await historyService.generateSampleData();
    } catch (error) {
      console.error("Error generating sample history:", error);
      throw error;
    }
  },
};

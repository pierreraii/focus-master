import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NetWorthHistoryEntry {
  date: string; // YYYY-MM-DD format
  netWorth: number;
  currency: string;
}

const HISTORY_STORAGE_KEY = 'net_worth_history';

class HistoryService {
  async getNetWorthHistory(): Promise<NetWorthHistoryEntry[]> {
    try {
      const historyData = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
      if (!historyData) return [];
      
      const history = JSON.parse(historyData) as NetWorthHistoryEntry[];
      // Sort by date to ensure chronological order
      return history.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } catch (error) {
      console.error('Error loading net worth history:', error);
      return [];
    }
  }

  async hasTodayEntry(): Promise<boolean> {
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
      const history = await this.getNetWorthHistory();
      return history.some(entry => entry.date === today);
    } catch (error) {
      console.error('Error checking today\'s net worth history:', error);
      return false;
    }
  }

  async saveNetWorthForTodayIfNotExists(netWorth: number, currency: string): Promise<void> {
    try {
      const hasToday = await this.hasTodayEntry();
      if (!hasToday) {
        await this.saveNetWorthForToday(netWorth, currency);
      }
    } catch (error) {
      console.error('Error saving net worth for today if not exists:', error);
    }
  }

  async saveNetWorthForToday(netWorth: number, currency: string): Promise<void> {
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
      const history = await this.getNetWorthHistory();
      
      // Check if entry for today already exists
      const existingEntryIndex = history.findIndex(entry => entry.date === today);
      
      const newEntry: NetWorthHistoryEntry = {
        date: today,
        netWorth,
        currency
      };
      
      if (existingEntryIndex >= 0) {
        // Update existing entry for today
        history[existingEntryIndex] = newEntry;
      } else {
        // Add new entry for today
        history.push(newEntry);
      }
      
      // Keep only last 365 days to prevent unlimited growth
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      const filteredHistory = history.filter(entry => 
        new Date(entry.date) >= oneYearAgo
      );
      
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(filteredHistory));
    } catch (error) {
      console.error('Error saving net worth history:', error);
    }
  }

  async clearHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing net worth history:', error);
    }
  }

  // Generate sample data for testing (30 days of simulated net worth history)
  async generateSampleData(): Promise<void> {
    try {
      const sampleData: NetWorthHistoryEntry[] = [];
      const today = new Date();
      const baseNetWorth = 75000; // Starting net worth
      
      // Generate 30 days of sample data with realistic fluctuations
      for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        // Create realistic fluctuations: trend upward with some volatility
        const trendGrowth = (29 - i) * 100; // Gradual upward trend
        const volatility = (Math.random() - 0.5) * 2000; // Random fluctuation ±1000
        const weekendEffect = date.getDay() === 0 || date.getDay() === 6 ? -200 : 0; // Slight weekend dip
        
        const netWorth = Math.round(baseNetWorth + trendGrowth + volatility + weekendEffect);
        
        sampleData.push({
          date: date.toISOString().split('T')[0],
          netWorth,
          currency: 'USD'
        });
      }
      
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(sampleData));
      console.log('Sample net worth history data generated successfully');
    } catch (error) {
      console.error('Error generating sample data:', error);
    }
  }
}

export const historyService = new HistoryService();

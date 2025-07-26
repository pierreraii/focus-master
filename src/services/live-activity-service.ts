import { Platform } from "react-native";
import {
  areActivitiesEnabled,
  startActivity,
  updateActivity,
  endActivity,
} from "react-native-widget-extension";

export interface PortfolioData {
  portfolioValue: number;
  todayChange: number;
  todayChangePercent: number;
  accountName: string;
  currency: string;
  timerValue: string;
}

export class LiveActivityService {
  private currentActivityId: string | null = null;
  private currentPortfolioData: PortfolioData | null = null;

  /**
   * Check if Live Activities are supported and enabled
   */
  static isSupported(): boolean {
    return Platform.OS === "ios" && areActivitiesEnabled();
  }

  /**
   * Start a new Live Activity for portfolio tracking
   */
  async startPortfolioActivity(data: PortfolioData): Promise<string | null> {
    if (!LiveActivityService.isSupported()) {
      console.warn("Live Activities are not supported on this device");
      return null;
    }

    try {
      // The native function returns the actual iOS activity ID, but TypeScript types are wrong
      const activityId = (startActivity as any)(
        data.portfolioValue,
        data.todayChange,
        data.todayChangePercent,
        data.accountName,
        data.currency,
        data.timerValue
      ) as string | null;

      if (activityId) {
        this.currentActivityId = activityId;
        this.currentPortfolioData = { ...data }; // Store current data
        console.log("Live Activity started with ID:", activityId);
        return activityId;
      } else {
        console.error("Failed to start Live Activity: No activity ID returned");
        return null;
      }
    } catch (error) {
      console.error("Failed to start Live Activity:", error);
      return null;
    }
  }

  /**
   * Update the current Live Activity with new portfolio data
   * Note: ActivityKit requires full state updates, so all current values must be provided
   */
  async updatePortfolioActivity(data: PortfolioData): Promise<boolean> {
    if (!this.currentActivityId) {
      console.warn("No active Live Activity to update");
      return false;
    }

    if (!LiveActivityService.isSupported()) {
      return false;
    }

    try {
      // The native function is async and returns boolean - requires all values
      const success = await (updateActivity as any)(
        this.currentActivityId,
        data.portfolioValue,
        data.todayChange,
        data.todayChangePercent,
        data.timerValue
      );

      if (success) {
        this.currentPortfolioData = { ...data }; // Update stored data
        console.log("Live Activity updated successfully");
        return true;
      } else {
        console.warn(
          "Live Activity update returned false - activity may not exist"
        );
        return false;
      }
    } catch (error) {
      console.error("Failed to update Live Activity:", error);
      return false;
    }
  }

  /**
   * End the current Live Activity
   */
  async endPortfolioActivity(): Promise<boolean> {
    if (!this.currentActivityId) {
      console.warn("No active Live Activity to end");
      return false;
    }

    if (!LiveActivityService.isSupported()) {
      return false;
    }

    try {
      // The native function is async and returns boolean
      const success = await (endActivity as any)(this.currentActivityId);

      if (success) {
        console.log("Live Activity ended successfully");
        this.currentActivityId = null;
        this.currentPortfolioData = null; // Clear stored data
        return true;
      } else {
        console.warn(
          "Live Activity end returned false - activity may not exist or already ended"
        );
        // Still clear our local reference since the activity is likely gone
        this.currentActivityId = null;
        this.currentPortfolioData = null; // Clear stored data
        return false;
      }
    } catch (error) {
      console.error("Failed to end Live Activity:", error);
      return false;
    }
  }

  /**
   * Update the current Live Activity with partial data (convenience method)
   */
  async updatePortfolioActivityPartial(
    partialData: Partial<PortfolioData>
  ): Promise<boolean> {
    if (!this.currentPortfolioData) {
      console.warn(
        "No current portfolio data stored. Use updatePortfolioActivity with full data first."
      );
      return false;
    }

    // Merge partial data with current stored data
    const fullData: PortfolioData = {
      ...this.currentPortfolioData,
      ...partialData,
    };

    return this.updatePortfolioActivity(fullData);
  }

  /**
   * Update only the timer value of the current Live Activity
   */
  async updateTimer(timerValue: string): Promise<boolean> {
    if (!this.currentPortfolioData) {
      console.warn("No current portfolio data stored for timer update");
      return false;
    }

    return this.updatePortfolioActivityPartial({ timerValue });
  }

  /**
   * Get the current activity ID
   */
  getCurrentActivityId(): string | null {
    return this.currentActivityId;
  }

  /**
   * Check if there's an active Live Activity
   */
  hasActiveActivity(): boolean {
    return this.currentActivityId !== null;
  }
}

// Export a singleton instance for convenience
export const liveActivityService = new LiveActivityService();

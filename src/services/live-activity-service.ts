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
}

export class LiveActivityService {
  private currentActivityId: string | null = null;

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
        data.currency
      ) as string | null;

      if (activityId) {
        this.currentActivityId = activityId;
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
   */
  async updatePortfolioActivity(
    data: Partial<PortfolioData>
  ): Promise<boolean> {
    if (!this.currentActivityId) {
      console.warn("No active Live Activity to update");
      return false;
    }

    if (!LiveActivityService.isSupported()) {
      return false;
    }

    try {
      // The native function is async and returns boolean
      const success = await (updateActivity as any)(
        this.currentActivityId,
        data.portfolioValue ?? 0,
        data.todayChange ?? 0,
        data.todayChangePercent ?? 0
      );

      if (success) {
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
        return true;
      } else {
        console.warn(
          "Live Activity end returned false - activity may not exist or already ended"
        );
        // Still clear our local reference since the activity is likely gone
        this.currentActivityId = null;
        return false;
      }
    } catch (error) {
      console.error("Failed to end Live Activity:", error);
      return false;
    }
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

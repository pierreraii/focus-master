import { Platform } from "react-native";
import {
  areActivitiesEnabled,
  startActivity,
  endActivity,
} from "react-native-widget-extension";

export interface TaskData {
  topTitle: string;
  taskTitle: string;
  taskSubtitle: string;
  maxTimeLimit: number; // in seconds
  timerValue: string;
  timerSeconds: number;
}

export class LiveActivityService {
  private currentActivityId: string | null = null;
  private currentTaskData: TaskData | null = null;

  /**
   * Check if Live Activities are supported and enabled
   */
  static isSupported(): boolean {
    return Platform.OS === "ios" && areActivitiesEnabled();
  }

  /**
   * Start a new Live Activity for task tracking
   */
  async startTaskActivity(data: TaskData): Promise<string | null> {
    if (!LiveActivityService.isSupported()) {
      console.warn("Live Activities are not supported on this device");
      return null;
    }

    try {
      // The native function returns the actual iOS activity ID, but TypeScript types are wrong
      const activityId = (startActivity as any)(
        data.topTitle,
        data.taskTitle,
        data.taskSubtitle,
        data.maxTimeLimit
      ) as string | null;

      if (activityId) {
        this.currentActivityId = activityId;
        this.currentTaskData = { ...data }; // Store current data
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
   * Refresh the current Live Activity (triggers UI updates)
   */
  async refreshActivity(): Promise<boolean> {
    if (!this.currentActivityId) {
      console.warn("No active Live Activity to refresh");
      return false;
    }

    if (!LiveActivityService.isSupported()) {
      return false;
    }

    try {
      // Use the refreshActivity function to trigger UI updates
      const { refreshActivity } = require("react-native-widget-extension");
      const success = await refreshActivity(this.currentActivityId);

      if (success) {
        console.log("Live Activity refreshed successfully");
        return true;
      } else {
        console.warn("Live Activity refresh returned false");
        return false;
      }
    } catch (error) {
      console.error("Failed to refresh Live Activity:", error);
      return false;
    }
  }

  /**
   * End the current Live Activity
   */
  async endTaskActivity(): Promise<boolean> {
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
        this.currentTaskData = null; // Clear stored data
        return true;
      } else {
        console.warn(
          "Live Activity end returned false - activity may not exist or already ended"
        );
        // Still clear our local reference since the activity is likely gone
        this.currentActivityId = null;
        this.currentTaskData = null; // Clear stored data
        return false;
      }
    } catch (error) {
      console.error("Failed to end Live Activity:", error);
      return false;
    }
  }

  /**
   * Update the status of the current Live Activity (e.g., "Complete", "Paused")
   */
  async updateStatus(status: string): Promise<boolean> {
    if (!this.currentActivityId) {
      console.warn("No active Live Activity to update status");
      return false;
    }

    if (!LiveActivityService.isSupported()) {
      return false;
    }

    try {
      // Use the native updateActivityStatus function to update status
      const { updateActivityStatus } = require("react-native-widget-extension");
      const success = await updateActivityStatus(
        this.currentActivityId,
        status
      );

      if (success) {
        console.log(`Live Activity status updated to: ${status}`);
        return true;
      } else {
        console.warn("Live Activity status update returned false");
        return false;
      }
    } catch (error) {
      console.error("Failed to update Live Activity status:", error);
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

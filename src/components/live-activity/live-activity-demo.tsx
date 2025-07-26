import * as React from "react";
import { useState, useEffect } from "react";
import { Alert, Platform, AppState } from "react-native";
import { View } from "../ui/View";
import { Text } from "../ui/Text";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Heading1 } from "../ui/Heading";
import {
  liveActivityService,
  TaskData,
} from "../../services/live-activity-service";

export function LiveActivityDemo() {
  const [hasActiveActivity, setHasActiveActivity] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [taskData, setTaskData] = useState<TaskData>({
    topTitle: "Task Tracker",
    taskTitle: "Focus Session",
    taskSubtitle: "Deep work on project",
    maxTimeLimit: 1800, // 30 minutes in seconds
    timerValue: "00:00",
    timerSeconds: 0,
  });

  // Timer state
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [currentSeconds, setCurrentSeconds] = useState(0);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Check if Live Activities are supported
    setIsSupported(Platform.OS === "ios"); // Simplified check for demo
    setHasActiveActivity(liveActivityService.hasActiveActivity());
  }, []);

  // Timer useEffect - starts automatically when activity is active
  useEffect(() => {
    if (hasActiveActivity && startTime) {
      timerRef.current = setInterval(() => {
        const now = new Date();
        const elapsedSeconds = Math.floor(
          (now.getTime() - startTime.getTime()) / 1000
        );

        // Don't exceed max time limit
        const clampedSeconds = Math.min(elapsedSeconds, taskData.maxTimeLimit);
        setCurrentSeconds(clampedSeconds);

        const minutes = Math.floor(clampedSeconds / 60);
        const seconds = clampedSeconds % 60;
        const timerString = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

        // Update live activity with current timer value
        liveActivityService.updateTimer(timerString, clampedSeconds);

        // Auto-end when time limit reached
        if (clampedSeconds >= taskData.maxTimeLimit) {
          endLiveActivity();
        }
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [hasActiveActivity, startTime, taskData.maxTimeLimit]);

  // Handle app state changes for background/foreground
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === "active" && hasActiveActivity && startTime) {
        // Recalculate when app comes back to foreground
        const now = new Date();
        const elapsedSeconds = Math.floor(
          (now.getTime() - startTime.getTime()) / 1000
        );
        const clampedSeconds = Math.min(elapsedSeconds, taskData.maxTimeLimit);
        setCurrentSeconds(clampedSeconds);
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );
    return () => subscription?.remove();
  }, [hasActiveActivity, startTime, taskData.maxTimeLimit]);

  const startLiveActivity = async () => {
    try {
      // Set start time immediately
      const now = new Date();
      setStartTime(now);
      setCurrentSeconds(0);

      const activityId = await liveActivityService.startTaskActivity(taskData);

      if (activityId) {
        setHasActiveActivity(true);
        Alert.alert(
          "Success",
          "Live Activity started! Timer is running automatically."
        );
      } else {
        Alert.alert(
          "Error",
          "Failed to start Live Activity. Make sure Live Activities are enabled in Settings."
        );
        // Reset start time if failed
        setStartTime(null);
      }
    } catch (error) {
      Alert.alert("Error", `Failed to start Live Activity: ${error}`);
      setStartTime(null);
    }
  };

  const updateLiveActivity = async () => {
    if (!startTime) {
      Alert.alert("Error", "No active timer to update.");
      return;
    }

    // Simulate adding 1 minute to the timer by adjusting start time
    const newStartTime = new Date(startTime.getTime() - 60000); // Subtract 1 minute from start time
    setStartTime(newStartTime);

    Alert.alert(
      "Success",
      "Added 1 minute to the timer! Live Activity will update automatically."
    );
  };

  const endLiveActivity = async () => {
    try {
      const success = await liveActivityService.endTaskActivity();

      if (success) {
        setHasActiveActivity(false);
        setStartTime(null); // Reset timer
        setCurrentSeconds(0);
        Alert.alert("Success", "Live Activity ended.");
      } else {
        Alert.alert("Error", "Failed to end Live Activity.");
      }
    } catch (error) {
      Alert.alert("Error", `Failed to end Live Activity: ${error}`);
    }
  };

  if (!isSupported) {
    return (
      <Card className="p-6 m-4">
        <Text className="text-center text-gray-600">
          Live Activities are only supported on iOS devices.
        </Text>
      </Card>
    );
  }

  return (
    <Card className="p-6 m-4">
      <Heading1 className="text-center mb-6">Live Activity Demo</Heading1>

      {/* Current Status */}
      <View className="mb-6 p-4 bg-gray-50 rounded-lg">
        <Text className="text-sm font-medium mb-2">Current Status:</Text>
        <Text
          className={`text-sm ${hasActiveActivity ? "text-green-600" : "text-gray-600"}`}
        >
          {hasActiveActivity ? "Active" : "Inactive"}
        </Text>
      </View>

      {/* Task Information */}
      <View className="mb-6 p-4 bg-blue-50 rounded-lg">
        <Text className="text-lg font-semibold mb-2">{taskData.taskTitle}</Text>
        <Text className="text-sm text-gray-600 mb-2">
          {taskData.taskSubtitle}
        </Text>
        <Text className="text-xs text-gray-500 mt-1">
          Max Time: {Math.floor(taskData.maxTimeLimit / 60)} minutes
        </Text>
      </View>

      {/* Control Buttons */}
      <View className="space-y-3">
        {!hasActiveActivity ? (
          <Button onPress={startLiveActivity} className="w-full">
            <Text className="text-white font-medium">Start Live Activity</Text>
          </Button>
        ) : (
          <>
            <Button onPress={updateLiveActivity} className="w-full bg-blue-600">
              <Text className="text-white font-medium">
                Update Task (+1 min)
              </Text>
            </Button>

            <Button onPress={endLiveActivity} className="w-full bg-red-600">
              <Text className="text-white font-medium">End Live Activity</Text>
            </Button>
          </>
        )}

        {/* Timer Status */}
        {hasActiveActivity && (
          <View className="mt-4 pt-4 border-t border-gray-200">
            <Text className="text-sm font-medium mb-3">Timer Status:</Text>
            <Text className="text-center text-lg font-mono mb-3">
              {Math.floor(currentSeconds / 60)
                .toString()
                .padStart(2, "0")}
              :{(currentSeconds % 60).toString().padStart(2, "0")}
              {" / "}
              {Math.floor(taskData.maxTimeLimit / 60)
                .toString()
                .padStart(2, "0")}
              :{(taskData.maxTimeLimit % 60).toString().padStart(2, "0")}
            </Text>
            <Text className="text-center text-sm text-gray-600">
              Timer runs automatically with Live Activity
            </Text>
          </View>
        )}
      </View>

      {/* Instructions */}
      <View className="mt-6 p-4 bg-blue-50 rounded-lg">
        <Text className="text-sm text-blue-800 font-medium mb-2">
          Instructions:
        </Text>
        <Text className="text-xs text-blue-700 leading-relaxed">
          1. Tap "Start Live Activity" to begin tracking your task on the Lock
          Screen{"\n"}
          2. Use timer controls to start/stop/reset the timer{"\n"}
          3. Check your Lock Screen and Dynamic Island to see the progress bar
          and timer{"\n"}
          4. Use "Update Task (+1 min)" to simulate progress updates{"\n"}
          5. Tap "End Live Activity" when done
        </Text>
      </View>
    </Card>
  );
}

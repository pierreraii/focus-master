import * as React from "react";
import { useState, useEffect } from "react";
import { Alert, Platform } from "react-native";
import { View } from "../ui/View";
import { Text } from "../ui/Text";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Heading1 } from "../ui/Heading";
import {
  liveActivityService,
  PortfolioData,
} from "../../services/live-activity-service";

export function LiveActivityDemo() {
  const [hasActiveActivity, setHasActiveActivity] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [portfolioData, setPortfolioData] = useState<PortfolioData>({
    portfolioValue: 125430.5,
    todayChange: 2341.23,
    todayChangePercent: 1.89,
    accountName: "Main Portfolio",
    currency: "USD",
  });

  useEffect(() => {
    // Check if Live Activities are supported
    setIsSupported(Platform.OS === "ios"); // Simplified check for demo
    setHasActiveActivity(liveActivityService.hasActiveActivity());
  }, []);

  const startLiveActivity = async () => {
    try {
      const activityId =
        await liveActivityService.startPortfolioActivity(portfolioData);

      if (activityId) {
        setHasActiveActivity(true);
        Alert.alert(
          "Success",
          "Live Activity started! Check your Lock Screen and Dynamic Island."
        );
      } else {
        Alert.alert(
          "Error",
          "Failed to start Live Activity. Make sure Live Activities are enabled in Settings."
        );
      }
    } catch (error) {
      Alert.alert("Error", `Failed to start Live Activity: ${error}`);
    }
  };

  const updateLiveActivity = async () => {
    // Simulate portfolio value changes
    const newData = {
      portfolioValue:
        portfolioData.portfolioValue + (Math.random() - 0.5) * 1000,
      todayChange: portfolioData.todayChange + (Math.random() - 0.5) * 200,
      todayChangePercent:
        portfolioData.todayChangePercent + (Math.random() - 0.5) * 0.5,
    };

    setPortfolioData(prev => ({ ...prev, ...newData }));

    try {
      const success =
        await liveActivityService.updatePortfolioActivity(newData);

      if (success) {
        Alert.alert(
          "Success",
          "Live Activity updated with new portfolio data!"
        );
      } else {
        Alert.alert("Error", "Failed to update Live Activity.");
      }
    } catch (error) {
      Alert.alert("Error", `Failed to update Live Activity: ${error}`);
    }
  };

  const endLiveActivity = async () => {
    try {
      const success = await liveActivityService.endPortfolioActivity();

      if (success) {
        setHasActiveActivity(false);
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
        <Heading1 className="mb-4">Live Activities</Heading1>
        <Text className="text-center text-gray-600">
          Live Activities are only available on iOS 16.2 and later.
        </Text>
      </Card>
    );
  }

  return (
    <Card className="p-6 m-4">
      <Heading1 className="mb-4">Portfolio Live Activity</Heading1>

      {/* Current Portfolio Data */}
      <View className="mb-6 p-4 bg-gray-50 rounded-lg">
        <Text className="text-sm text-gray-600 mb-2">
          Current Portfolio Data
        </Text>
        <Text className="text-2xl font-bold mb-1">
          $
          {portfolioData.portfolioValue.toLocaleString("en-US", {
            minimumFractionDigits: 2,
          })}
        </Text>
        <Text
          className={`text-sm ${portfolioData.todayChange >= 0 ? "text-green-600" : "text-red-600"}`}
        >
          {portfolioData.todayChange >= 0 ? "+" : ""}$
          {portfolioData.todayChange.toLocaleString("en-US", {
            minimumFractionDigits: 2,
          })}
          ({portfolioData.todayChangePercent >= 0 ? "+" : ""}
          {portfolioData.todayChangePercent.toFixed(2)}%)
        </Text>
        <Text className="text-xs text-gray-500 mt-1">
          Account: {portfolioData.accountName} • Currency:{" "}
          {portfolioData.currency}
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
                Update Portfolio Data
              </Text>
            </Button>

            <Button onPress={endLiveActivity} className="w-full bg-red-600">
              <Text className="text-white font-medium">End Live Activity</Text>
            </Button>
          </>
        )}
      </View>

      {/* Instructions */}
      <View className="mt-6 p-4 bg-blue-50 rounded-lg">
        <Text className="text-sm text-blue-800 font-medium mb-2">
          Instructions:
        </Text>
        <Text className="text-xs text-blue-700 leading-relaxed">
          1. Tap "Start Live Activity" to begin tracking your portfolio on the
          Lock Screen{"\n"}
          2. Use "Update Portfolio Data" to simulate real-time updates{"\n"}
          3. Check your Lock Screen and Dynamic Island to see the live updates
          {"\n"}
          4. Tap "End Live Activity" when done
        </Text>
      </View>

      {hasActiveActivity && (
        <View className="mt-4 p-3 bg-green-50 rounded-lg">
          <Text className="text-sm text-green-800 text-center">
            ✅ Live Activity is currently active! Check your Lock Screen.
          </Text>
        </View>
      )}
    </Card>
  );
}

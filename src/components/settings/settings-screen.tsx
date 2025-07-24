import { useState, useEffect } from "react";
import {
  View,
  Alert,
  TouchableOpacity,
  ActionSheetIOS,
  Platform,
} from "react-native";
import {
  PageTitle,
  SectionTitle,
  BodyText,
  CaptionText,
} from "@/components/ui";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { dataService } from "../../services/data-service";
import { CURRENCIES } from "../../utils/currency";
import { PageWrapper } from "../layout/page-wrapper";
import { COLORS } from "../../theme/colors";
import { useTheme } from "../../theme/theme-context";
import { clsx } from "clsx";
import { LiveActivityDemo } from "../live-activity/live-activity-demo";

// Global variable to hide the appearance card
const HIDE_APPEARANCE_CARD = true;

export function SettingsScreen() {
  const [primaryCurrency, setPrimaryCurrency] = useState<string>("USD");
  const { themeMode, isDark, setThemeMode } = useTheme();

  const loadSettings = async () => {
    try {
      const currency = await dataService.getPrimaryCurrency();
      setPrimaryCurrency(currency);
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const showCurrencyPicker = () => {
    const options = CURRENCIES.map(curr => `${curr.label} (${curr.symbol})`);
    const cancelButtonIndex = options.length;

    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: [...options, "Cancel"],
          cancelButtonIndex,
        },
        buttonIndex => {
          if (buttonIndex !== cancelButtonIndex) {
            handleCurrencyChange(CURRENCIES[buttonIndex].value);
          }
        }
      );
    } else {
      Alert.alert("Select Currency", "", [
        ...CURRENCIES.map(curr => ({
          text: `${curr.label} (${curr.symbol})`,
          onPress: () => handleCurrencyChange(curr.value),
        })),
        { text: "Cancel", style: "cancel" },
      ]);
    }
  };

  const handleCurrencyChange = async (currency: string) => {
    try {
      await dataService.setPrimaryCurrency(currency);
      setPrimaryCurrency(currency);
    } catch (error) {
      console.error("Error saving currency:", error);
      Alert.alert("Error", "Failed to save currency setting");
    }
  };

  const handleBackupData = async () => {
    try {
      const [groups, items, currency, rates] = await Promise.all([
        dataService.getGroups(),
        dataService.getItems(),
        dataService.getPrimaryCurrency(),
        dataService.getExchangeRates(),
      ]);

      const backupData = {
        groups,
        items,
        primaryCurrency: currency,
        exchangeRates: rates,
        exportDate: new Date().toISOString(),
      };

      // In a real app, you would save this to a file or cloud storage
      console.log("Backup Data:", JSON.stringify(backupData, null, 2));

      Alert.alert(
        "Data Exported",
        "Your data has been exported to the console. In a production app, this would be saved to a file or cloud storage.",
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("Error backing up data:", error);
      Alert.alert("Error", "Failed to backup data");
    }
  };

  const handleGenerateSampleHistory = async () => {
    try {
      await dataService.generateSampleHistory();
      Alert.alert(
        "Success",
        "Sample net worth history data has been generated. You can now see the chart in the Overview tab."
      );
    } catch (error) {
      console.error("Error generating sample history:", error);
      Alert.alert("Error", "Failed to generate sample history data");
    }
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all your accounts, items, and settings. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All Data",
          style: "destructive",
          onPress: async () => {
            try {
              await dataService.clearAllData();
              setPrimaryCurrency("USD");
              Alert.alert("Success", "All data has been cleared");
            } catch (error) {
              console.error("Error clearing data:", error);
              Alert.alert("Error", "Failed to clear data");
            }
          },
        },
      ]
    );
  };

  const showThemePicker = () => {
    const options = ["Light", "Dark", "System"];
    const cancelButtonIndex = options.length;

    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: [...options, "Cancel"],
          cancelButtonIndex,
        },
        buttonIndex => {
          if (buttonIndex !== cancelButtonIndex) {
            const modes = ["light", "dark", "system"] as const;
            handleThemeChange(modes[buttonIndex]);
          }
        }
      );
    } else {
      Alert.alert("Select Theme", "", [
        { text: "Light", onPress: () => handleThemeChange("light") },
        { text: "Dark", onPress: () => handleThemeChange("dark") },
        { text: "System", onPress: () => handleThemeChange("system") },
        { text: "Cancel", style: "cancel" },
      ]);
    }
  };

  const handleThemeChange = (mode: "light" | "dark" | "system") => {
    setThemeMode(mode);
  };

  return (
    <PageWrapper>
      <View className="gap-4">
        {/* Header */}
        <PageTitle>Settings</PageTitle>

        {/* Appearance Settings */}
        {!HIDE_APPEARANCE_CARD && (
          <Card>
            <SectionTitle className="mb-6">Appearance</SectionTitle>

            <View className="gap-4">
              <BodyText className="font-medium" color="secondary">
                Theme
              </BodyText>
              <TouchableOpacity
                className={clsx(
                  "flex-row justify-between items-center p-4 rounded-lg border",
                  isDark
                    ? "bg-dark-card border-dark-border"
                    : "bg-white border-gray-300"
                )}
                onPress={showThemePicker}
              >
                <BodyText>
                  {themeMode === "light"
                    ? "Light"
                    : themeMode === "dark"
                      ? "Dark"
                      : "System"}
                </BodyText>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={20}
                  color={isDark ? COLORS.darkTextPrimary : COLORS.offBlack}
                />
              </TouchableOpacity>
              <CaptionText className="leading-5" color="secondary">
                Choose your preferred theme. System will follow your
                device&apos;s appearance setting.
              </CaptionText>
            </View>
          </Card>
        )}

        {/* Currency Settings */}
        <Card>
          <SectionTitle className="mb-6">Currency Settings</SectionTitle>

          <View className="gap-4">
            <BodyText className="font-medium" color="secondary">
              Primary Currency
            </BodyText>
            <TouchableOpacity
              className={clsx(
                "flex-row justify-between items-center p-4 rounded-lg border",
                isDark
                  ? "bg-dark-card border-dark-border"
                  : "bg-white border-gray-300"
              )}
              onPress={showCurrencyPicker}
            >
              <BodyText>
                {CURRENCIES.find(c => c.value === primaryCurrency)?.label} (
                {CURRENCIES.find(c => c.value === primaryCurrency)?.symbol})
              </BodyText>
              <MaterialCommunityIcons
                name="chevron-down"
                size={20}
                color={isDark ? COLORS.darkTextPrimary : COLORS.offBlack}
              />
            </TouchableOpacity>
            <CaptionText className="leading-5" color="secondary">
              This currency will be used for portfolio calculations and as the
              default for new items.
            </CaptionText>
          </View>
        </Card>

        {/* Data Management */}
        <Card className="gap-2">
          <SectionTitle className="mb-6">Data Management</SectionTitle>

          <View className="gap-4">
            <View className="gap-2">
              <Button
                title="Export Data"
                onPress={handleBackupData}
                variant="primary"
                className="w-full"
              />
              <CaptionText color="secondary">
                Export all your data for backup or transfer to another device.
              </CaptionText>
            </View>
            {/* 
            <View className="gap-2">
              <Button
                title="Generate Sample History"
                onPress={handleGenerateSampleHistory}
                variant="primary"
                className="w-full"
              />
              <CaptionText color="secondary">
                Generate 30 days of sample net worth history data for testing the chart.
              </CaptionText>
            </View> */}

            <View className="gap-2">
              <Button
                title="Clear All Data"
                onPress={handleClearData}
                variant="danger"
                className="w-full"
              />
              <CaptionText color="secondary">
                Permanently delete all accounts, items, and settings. This
                cannot be undone.
              </CaptionText>
            </View>
          </View>
        </Card>
      </View>
      <LiveActivityDemo />
    </PageWrapper>
  );
}

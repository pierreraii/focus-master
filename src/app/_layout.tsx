import { Tabs } from "expo-router";
import "../../global.css";
import * as React from "react";
import { useEffect } from "react";
import { dataService } from "../services/data-service";
import { StatusBar } from "expo-status-bar";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { COLORS } from "@/theme/colors";
import { ThemeProvider, useTheme } from "@/theme/theme-context";

function TabLayout() {
  const { isDark } = useTheme();

  return (
    <React.Fragment>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: isDark
            ? COLORS.darkAccent
            : COLORS.trueTurquoise,
          tabBarInactiveTintColor: isDark
            ? COLORS.darkTextSecondary
            : COLORS.offBlack,
          tabBarStyle: {
            backgroundColor: isDark ? COLORS.darkSurface : COLORS.creamWhite,
            borderTopColor: isDark ? COLORS.darkBorder : COLORS.lightBeige,
          },
          headerStyle: {
            backgroundColor: isDark ? COLORS.darkSurface : COLORS.creamWhite,
          },
        }}
        backBehavior="order"
      >
        <Tabs.Screen
          name="(home)"
          options={{
            title: "Overview",
            headerShown: false,
            tabBarLabel: "Overview",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="view-dashboard"
                size={size}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="(manage)"
          options={{
            title: "Manage",
            headerShown: false,
            tabBarLabel: "Manage",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="wallet" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(tasks)"
          options={{
            title: "Tasks",
            headerShown: false,
            tabBarLabel: "Tasks",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="format-list-checks"
                size={size}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: "Settings",
            headerShown: false,
            tabBarLabel: "Settings",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="cog" size={size} color={color} />
            ),
          }}
        />
        {__DEV__ && (
          <Tabs.Screen
            name="design-system"
            options={{
              title: "Design System",
              headerShown: false,
              tabBarLabel: "Design System",
              tabBarIcon: ({ color, size }) => (
                <MaterialCommunityIcons
                  name="palette-swatch-outline"
                  size={size}
                  color={color}
                />
              ),
            }}
          />
        )}
      </Tabs>
    </React.Fragment>
  );
}

export default function RootLayout() {
  useEffect(() => {
    dataService.fetchExchangeRates();
  }, []);

  return (
    <ThemeProvider>
      <TabLayout />
    </ThemeProvider>
  );
}

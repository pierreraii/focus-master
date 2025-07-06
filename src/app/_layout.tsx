import { Tabs } from "expo-router";
import "../../global.css";
import React, { useEffect } from "react";
import { dataService } from "../services/data-service";
import { StatusBar } from "expo-status-bar";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { COLORS } from '@/theme/colors';

export default function RootLayout() {
  useEffect(() => {
    dataService.fetchExchangeRates();
  }, []);

  return (
    <React.Fragment>
      <StatusBar style="auto" />
      <Tabs
        screenOptions={{ 
          tabBarActiveTintColor: COLORS.trueTurquoise,
          tabBarInactiveTintColor: COLORS.offBlack,
          tabBarStyle: {
            backgroundColor: COLORS.creamWhite,
            borderTopColor: COLORS.lightBeige,
          },
          headerStyle: {
            backgroundColor: COLORS.creamWhite,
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
              <MaterialCommunityIcons
                name="wallet"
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
              <MaterialCommunityIcons
                name="cog"
                size={size}
                color={color}
              />
            ),
          }}
        />
      </Tabs>
    </React.Fragment>
  );
}

import { ModalClose } from "@/components/ui/modal-close";
import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ title: "Manage" }} />
      <Stack.Screen
        name="item-form"
        options={{
          title: "Add Item",
          presentation: "modal",
          headerLeft: () => <ModalClose />,
        }}
      />
      <Stack.Screen
        name="group-form"
        options={{
          title: "Add Account",
          presentation: "modal",
          headerLeft: () => <ModalClose />,
        }}
      />
    </Stack>
  );
}

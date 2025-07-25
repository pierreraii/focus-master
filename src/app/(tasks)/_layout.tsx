import { ModalClose } from "@/components/ui/modal-close";
import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ title: "Tasks" }} />
      <Stack.Screen
        name="task-form"
        options={{
          title: "Add Task",
          presentation: "modal",
          headerLeft: () => <ModalClose />,
        }}
      />
    </Stack>
  );
}

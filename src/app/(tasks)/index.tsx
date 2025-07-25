import * as React from "react";
import { useState } from "react";
import { View, TouchableOpacity, Alert, RefreshControl } from "react-native";
import { Text, Button, SectionTitle, BodyText } from "@/components/ui";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Card } from "@/components/ui/Card";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { COLORS } from "@/theme/colors";
import { Task } from "@/types";
import { taskService } from "@/services/task-service";

export default function TasksScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadTasks = async () => {
    setIsRefreshing(true);
    try {
      const fetchedTasks = await taskService.getTasks();
      setTasks(fetchedTasks);
    } catch (error) {
      Alert.alert("Error", "Failed to load tasks." + error);
    } finally {
      setIsRefreshing(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadTasks();
    }, [])
  );

  const handleAddTask = () => {
    router.push("/(tasks)/task-form");
  };

  const handleEditTask = (task: Task) => {
    router.push(`/(tasks)/task-form?taskId=${task.id}`);
  };

  const handleDeleteTask = (task: Task) => {
    Alert.alert(
      "Delete Task",
      `Are you sure you want to delete "${task.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await taskService.deleteTask(task.id);
            await loadTasks();
          },
        },
      ]
    );
  };

  const toggleTaskCompletion = async (task: Task) => {
    const updatedTask = { ...task, completed: !task.completed };
    await taskService.updateTask(updatedTask);
    await loadTasks();
  };

  return (
    <PageWrapper
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={loadTasks}
          colors={[COLORS.trueTurquoise]}
          tintColor={COLORS.trueTurquoise}
        />
      }
    >
      <View className="gap-2">
        <View>
          <View className="flex-row justify-between items-center mb-4">
            <SectionTitle>All Tasks</SectionTitle>
            <Button onPress={handleAddTask} size="sm">
              <View className="flex-row gap-1 items-center">
                <MaterialCommunityIcons
                  name="plus"
                  size={16}
                  color={COLORS.paperWhite}
                />
                <Text color="onDark">Add Task</Text>
              </View>
            </Button>
          </View>

          <View className="gap-3">
            {tasks.length === 0 ? (
              <Card className="p-4">
                <BodyText className="text-center" color="secondary">
                  No tasks yet. Add your first task to get started.
                </BodyText>
              </Card>
            ) : (
              tasks.map(task => (
                <Card key={task.id} className="p-4">
                  <View className="flex-row justify-between items-center">
                    <TouchableOpacity
                      onPress={() => toggleTaskCompletion(task)}
                      className="flex-row items-center gap-3 flex-1"
                    >
                      <MaterialCommunityIcons
                        name={
                          task.completed
                            ? "checkbox-marked-circle-outline"
                            : "checkbox-blank-circle-outline"
                        }
                        size={24}
                        color={
                          task.completed
                            ? COLORS.trueTurquoise
                            : COLORS.offBlack
                        }
                      />
                      <BodyText
                        className={`${task.completed ? "line-through" : ""} flex-1`}
                      >
                        {task.title}
                      </BodyText>
                    </TouchableOpacity>
                    <View className="flex-row gap-2 items-center">
                      <TouchableOpacity
                        onPress={() => handleEditTask(task)}
                        className="p-1.5 rounded-full hover:bg-light-beige"
                      >
                        <MaterialCommunityIcons
                          name="pencil"
                          size={18}
                          color={COLORS.offBlack}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleDeleteTask(task)}
                        className="p-1.5 rounded-full hover:bg-light-beige"
                      >
                        <MaterialCommunityIcons
                          name="trash-can-outline"
                          size={18}
                          color={COLORS.rust}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </View>
        </View>
      </View>
    </PageWrapper>
  );
}

import * as React from "react";
import { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ScrollView,
  Modal,
  TextInput,
} from "react-native";
import { Text, Button, SectionTitle, BodyText } from "@/components/ui";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Card } from "@/components/ui/Card";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { COLORS } from "@/theme/colors";
import { Task } from "@/types";
import { taskService } from "@/services/task-service";
import { useLiveActivity, TaskInfo } from "@/hooks/useLiveActivity";

export default function TasksScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeSession, setActiveSession] = useState<{
    id: string;
    tasks: TaskInfo[];
    duration: number;
  } | null>(null);
  const [showDurationModal, setShowDurationModal] = useState(false);

  // --- Fix: Use string state for input value, and only parse/validate on confirm ---
  const [customSessionDurationInput, setCustomSessionDurationInput] =
    useState("25");
  const [pendingTaskIds, setPendingTaskIds] = useState<string[]>([]);
  const liveActivity = useLiveActivity();

  const loadTasks = async () => {
    setIsRefreshing(true);
    try {
      const fetchedTasks = await taskService.getTasks();
      const tasksWithStatus = fetchedTasks.map(t => ({
        ...t,
        status: t.status || "todo",
      }));
      setTasks(tasksWithStatus);
    } catch (error) {
      Alert.alert(
        "Error",
        "Failed to load tasks: " +
          (error instanceof Error ? error.message : String(error))
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadTasks();
    }, [])
  );

  useEffect(() => {
    if (
      liveActivity.liveActivityId &&
      liveActivity.activeActivities.length > 0
    ) {
      setActiveSession(prev =>
        prev ? { ...prev, id: liveActivity.liveActivityId! } : null
      );
    } else {
      setActiveSession(null);
    }
  }, [liveActivity.liveActivityId, liveActivity.activeActivities]);

  useEffect(() => {
    if (activeSession) {
      const sessionTasks = activeSession.tasks.map(t => t.id);
      const allSessionTasksCompleted = tasks
        .filter(t => sessionTasks.includes(t.id))
        .every(t => t.status === "completed");

      if (allSessionTasksCompleted) {
        endSession();
      }
    }
  }, [tasks, activeSession]);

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
            if (activeSession?.id) {
              await liveActivity.endActivity(activeSession.id);
            }
            await taskService.deleteTask(task.id);
            await loadTasks();
          },
        },
      ]
    );
  };

  const handleUpdateTaskStatus = async (
    task: Task,
    newStatus: Task["status"]
  ) => {
    const updatedTask = { ...task, status: newStatus };
    await taskService.updateTask(updatedTask);
    await loadTasks();
  };

  const startSession = async (
    selectedTaskIds: string[],
    customDuration?: number
  ) => {
    if (selectedTaskIds.length === 0) {
      Alert.alert("Error", "Please select at least one task for the session.");
      return;
    }

    if (selectedTaskIds.length > 5) {
      Alert.alert("Error", "You can only select up to 5 tasks for a session.");
      return;
    }

    const selectedTasks = tasks.filter(task =>
      selectedTaskIds.includes(task.id)
    );

    const sessionDuration =
      customDuration ||
      selectedTasks.reduce(
        (total, task) => total + (task.sessionDuration || 25),
        0
      );

    const activityName =
      selectedTasks.length === 1
        ? selectedTasks[0].title
        : `${selectedTasks.length} tasks session`;

    try {
      const activityId = await liveActivity.startActivity({
        activityName,
        tasks: selectedTasks.map(task => ({
          id: task.id,
          title: task.title,
          duration: task.sessionDuration,
        })),
        sessionDuration,
      });

      if (activityId) {
        setActiveSession({
          id: activityId,
          tasks: selectedTasks.map(task => ({
            id: task.id,
            title: task.title,
            duration: task.sessionDuration,
          })),
          duration: sessionDuration,
        });

        const updatedTasks = tasks.map(
          (task): Task =>
            selectedTaskIds.includes(task.id)
              ? { ...task, status: "inProgress" }
              : task
        );
        setTasks(updatedTasks);

        for (const task of updatedTasks.filter(t =>
          selectedTaskIds.includes(t.id)
        )) {
          await taskService.updateTask({
            ...task,
            status: "inProgress",
          });
        }
      }
    } catch (error) {
      console.error("Error starting session:", error);
      Alert.alert("Error", "Failed to start session.");
    }
  };

  const pauseSession = async () => {
    if (!activeSession?.id) return;
    try {
      await liveActivity.pauseActivity(activeSession.id);
    } catch (error) {
      console.error("Error pausing session:", error);
      Alert.alert("Error", "Failed to pause session.");
    }
  };

  const resumeSession = async () => {
    if (!activeSession?.id) return;
    try {
      await liveActivity.resumeActivity(activeSession.id);
    } catch (error) {
      console.error("Error resuming session:", error);
      Alert.alert("Error", "Failed to resume session.");
    }
  };

  const endSession = async () => {
    if (!activeSession?.id) return;

    try {
      await liveActivity.endActivity(activeSession.id);
      setActiveSession(null);
      await loadTasks();
    } catch (error) {
      console.error("Error ending session:", error);
      Alert.alert("Error", "Failed to end session.");
    }
  };

  const groupTasksByDate = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const groups: { [key: string]: { title: string; tasks: Task[] } } = {
      "no-date": { title: "Backlog", tasks: [] },
      today: { title: "Today", tasks: [] },
      upcoming: { title: "Upcoming", tasks: [] },
      "past-due": { title: "Past Due", tasks: [] },
    };

    tasks.forEach(task => {
      if (!task.dueDate) {
        groups["no-date"].tasks.push(task);
      } else {
        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0, 0, 0, 0);

        if (dueDate.getTime() === today.getTime()) {
          groups["today"].tasks.push(task);
        } else if (dueDate > today) {
          const dateStr = dueDate.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          });

          if (!groups[dateStr]) {
            groups[dateStr] = { title: dateStr, tasks: [] };
          }
          groups[dateStr].tasks.push(task);
        } else {
          groups["past-due"].tasks.push(task);
        }
      }
    });

    return Object.entries(groups)
      .filter(([_, group]) => group.tasks.length > 0)
      .map(([key, group]) => ({ key, ...group }));
  };

  const taskGroups = groupTasksByDate();

  const handleStartSessionWithCustomDuration = (selectedTaskIds: string[]) => {
    if (selectedTaskIds.length === 0) {
      Alert.alert("Error", "Please select at least one task for the session.");
      return;
    }
    setPendingTaskIds(selectedTaskIds);
    const selected = tasks.filter(task => selectedTaskIds.includes(task.id));
    const suggestedDuration = selected.reduce(
      (total, task) => total + (task.sessionDuration || 25),
      0
    );
    setCustomSessionDurationInput(suggestedDuration.toString());
    setShowDurationModal(true);
  };

  const confirmCustomDuration = () => {
    // Validate and parse input
    const num = parseInt(customSessionDurationInput, 10);
    if (
      isNaN(num) ||
      num < 1 ||
      num > 480 ||
      !/^\d+$/.test(customSessionDurationInput)
    ) {
      Alert.alert(
        "Invalid Duration",
        "Please enter a number between 1 and 480."
      );
      return;
    }
    setShowDurationModal(false);
    startSession(pendingTaskIds, num);
    setPendingTaskIds([]);
  };

  const cancelCustomDuration = () => {
    setShowDurationModal(false);
    setPendingTaskIds([]);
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

          {activeSession && (
            <Card className="p-4 mb-4">
              <View className="flex-row justify-between items-center">
                <BodyText className="font-bold">Active Session</BodyText>
                <View className="flex-row gap-2">
                  {liveActivity.timerStatus.state === "active" ? (
                    <Button
                      title="Pause"
                      size="sm"
                      variant="secondary"
                      onPress={pauseSession}
                    />
                  ) : (
                    <Button
                      title="Resume"
                      size="sm"
                      variant="primary"
                      onPress={resumeSession}
                    />
                  )}
                  <Button
                    title="End Session"
                    size="sm"
                    variant="danger"
                    onPress={endSession}
                  />
                </View>
              </View>
            </Card>
          )}

          {taskGroups.length === 0 ? (
            <Card className="p-4">
              <BodyText className="text-center" color="secondary">
                No tasks yet. Add your first task to get started.
              </BodyText>
            </Card>
          ) : (
            <ScrollView>
              {taskGroups.map(group => (
                <View key={group.key} className="mb-6">
                  <View className="flex-row justify-between items-center mb-3">
                    <SectionTitle>{group.title}</SectionTitle>
                    {group.tasks.length > 0 && (
                      <Button
                        title="Start Session"
                        size="sm"
                        variant="primary"
                        disabled={!!activeSession}
                        onPress={() =>
                          handleStartSessionWithCustomDuration(
                            group.tasks.map(t => t.id)
                          )
                        }
                      />
                    )}
                  </View>
                  <View className="gap-3">
                    {group.tasks.map(task => (
                      <Card key={task.id} className="p-4">
                        <View className="flex-row justify-between items-center">
                          <View className="flex-row items-center gap-3 flex-1">
                            <TouchableOpacity
                              onPress={() => {
                                const newStatus =
                                  task.status === "completed"
                                    ? "todo"
                                    : "completed";
                                handleUpdateTaskStatus(task, newStatus);
                              }}
                              disabled={task.status === "inProgress"}
                            >
                              <MaterialCommunityIcons
                                name={
                                  task.status === "completed"
                                    ? "check-circle"
                                    : task.status === "inProgress"
                                      ? "timer-sand"
                                      : "circle-outline"
                                }
                                size={24}
                                color={
                                  task.status === "completed"
                                    ? COLORS.trueTurquoise
                                    : task.status === "inProgress"
                                      ? COLORS.darkAccent
                                      : COLORS.offBlack
                                }
                              />
                            </TouchableOpacity>
                            <View className="flex-1">
                              <BodyText
                                className={`${
                                  task.status === "completed"
                                    ? "line-through"
                                    : ""
                                }`}
                              >
                                {task.title}
                              </BodyText>
                            </View>
                          </View>

                          <View className="flex-row gap-2 items-center">
                            <TouchableOpacity
                              onPress={() => handleEditTask(task)}
                              className="p-1.5"
                            >
                              <MaterialCommunityIcons
                                name="pencil-outline"
                                size={18}
                                color={COLORS.offBlack}
                              />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </Card>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      </View>

      <Modal
        visible={showDurationModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={cancelCustomDuration}
      >
        <View className="flex-1 bg-white dark:bg-gray-900 p-4">
          <View className="flex-row justify-between items-center mb-4">
            <BodyText className="text-lg font-bold dark:text-white">
              Set Session Duration
            </BodyText>
            <TouchableOpacity onPress={cancelCustomDuration}>
              <MaterialCommunityIcons name="close" size={24} color="black" />
            </TouchableOpacity>
          </View>

          <View className="gap-4">
            <View>
              <BodyText className="mb-2">Session Duration (minutes)</BodyText>
              <TextInput
                value={customSessionDurationInput}
                onChangeText={text => {
                  // Only allow digits, or empty string
                  if (/^\d*$/.test(text)) {
                    setCustomSessionDurationInput(text);
                  }
                }}
                keyboardType="numeric"
                className="px-3 py-3 text-base rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                placeholder="Enter duration in minutes"
                maxLength={3}
              />
              <BodyText color="secondary" className="text-xs mt-1">
                Maximum: 480 minutes (8 hours)
              </BodyText>
            </View>

            <View className="flex-row gap-3 mt-6">
              <Button
                onPress={cancelCustomDuration}
                variant="secondary"
                className="flex-1"
              >
                <BodyText>Cancel</BodyText>
              </Button>
              <Button onPress={confirmCustomDuration} className="flex-1">
                <BodyText color="onDark">Start Session</BodyText>
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </PageWrapper>
  );
}

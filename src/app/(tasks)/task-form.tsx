import * as React from "react";
import { useState, useEffect } from "react";
import { View, TextInput, Alert, TouchableOpacity, Modal } from "react-native";
import { Button, Heading3, BodyText } from "@/components/ui";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Card } from "@/components/ui/Card";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { taskService } from "@/services/task-service";
import { Task } from "@/types";
import { Calendar } from "react-native-calendars";

export default function TaskForm() {
  const router = useRouter();
  const { taskId } = useLocalSearchParams<{ taskId?: string }>();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState<string | null>(null);
  const [sessionDuration, setSessionDuration] = useState<number>(25); // Default 25 minutes
  const [showCalendar, setShowCalendar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [task, setTask] = useState<Task | null>(null);

  useEffect(() => {
    if (taskId) {
      setIsEditing(true);
      const loadTask = async () => {
        const tasks = await taskService.getTasks();
        const foundTask = tasks.find(t => t.id === taskId);
        if (foundTask) {
          setTitle(foundTask.title);
          setDescription(foundTask.description || "");
          setDueDate(foundTask.dueDate || null);
          setSessionDuration(foundTask.sessionDuration || 25);
          setTask(foundTask);
        }
      };
      loadTask();
    }
  }, [taskId]);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Task title cannot be empty.");
      return;
    }

    setLoading(true);
    try {
      const taskData = {
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate: dueDate || undefined,
        sessionDuration: sessionDuration,
        status: (task?.status || "todo") as "todo" | "inProgress" | "completed",
      };

      if (isEditing && task) {
        await taskService.updateTask({ ...task, ...taskData });
      } else {
        await taskService.addTask(taskData);
      }
      router.back();
    } catch (error) {
      console.error("Error saving task:", error);
      Alert.alert("Error", "Failed to save task.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const onDayPress = (day: any) => {
    setDueDate(day.dateString);
    setShowCalendar(false);
  };

  const clearDate = () => {
    setDueDate(null);
  };

  const markedDates = dueDate
    ? {
        [dueDate]: { selected: true, selectedColor: "#007AFF" },
      }
    : {};

  // Duration options in minutes
  const durationOptions = [5, 10, 15, 20, 25, 30, 45, 60];

  return (
    <PageWrapper>
      <Card className="gap-4">
        <Heading3>{isEditing ? "Edit Task" : "Add New Task"}</Heading3>
        <View className="gap-3">
          <View className="gap-2">
            <BodyText color="secondary">Task Title</BodyText>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Enter task title"
              className="px-3 py-3 text-base rounded-lg border border-gray-300"
            />
          </View>

          <View className="gap-2">
            <BodyText color="secondary">Description (Optional)</BodyText>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Enter task description"
              multiline
              numberOfLines={3}
              className="px-3 py-3 text-base rounded-lg border border-gray-300 h-24"
            />
          </View>

          <View className="gap-2">
            <BodyText color="secondary">Due Date (Optional)</BodyText>
            <View className="flex-row items-center gap-2">
              <Button
                onPress={() => setShowCalendar(true)}
                variant="secondary"
                size="sm"
                className="flex-1"
              >
                <BodyText>
                  {dueDate ? new Date(dueDate).toDateString() : "Select Date"}
                </BodyText>
              </Button>
              {dueDate && (
                <TouchableOpacity onPress={clearDate} className="p-2">
                  <MaterialCommunityIcons name="close" size={20} color="gray" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View className="gap-2">
            <BodyText color="secondary">Session Duration (minutes)</BodyText>
            <View className="flex-row flex-wrap gap-2">
              {durationOptions.map(duration => (
                <Button
                  key={duration}
                  title={duration.toString()}
                  size="sm"
                  variant={
                    sessionDuration === duration ? "primary" : "secondary"
                  }
                  onPress={() => setSessionDuration(duration)}
                />
              ))}
            </View>
            <View className="flex-row items-center gap-2 mt-2">
              <TextInput
                value={sessionDuration.toString()}
                onChangeText={text => {
                  const num = parseInt(text);
                  if (!isNaN(num) && num >= 1 && num <= 120) {
                    setSessionDuration(num);
                  }
                }}
                keyboardType="numeric"
                className="px-3 py-2 text-base rounded-lg border border-gray-300 flex-1"
              />
              <BodyText>minutes</BodyText>
            </View>
          </View>

          <Modal
            visible={showCalendar}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setShowCalendar(false)}
          >
            <View className="flex-1 bg-white dark:bg-gray-900 p-4">
              <View className="flex-row justify-between items-center mb-4">
                <BodyText className="text-lg font-bold dark:text-white">
                  Select Due Date
                </BodyText>
                <TouchableOpacity onPress={() => setShowCalendar(false)}>
                  <MaterialCommunityIcons
                    name="close"
                    size={24}
                    color="black"
                  />
                </TouchableOpacity>
              </View>
              <Calendar
                onDayPress={onDayPress}
                markedDates={markedDates}
                theme={{
                  backgroundColor: "#ffffff",
                  calendarBackground: "#ffffff",
                  textSectionTitleColor: "#000000",
                  selectedDayBackgroundColor: "#007AFF",
                  selectedDayTextColor: "#ffffff",
                  todayTextColor: "#007AFF",
                  dayTextColor: "#000000",
                  textDisabledColor: "#d9e1e8",
                  dotColor: "#007AFF",
                  selectedDotColor: "#ffffff",
                  arrowColor: "#007AFF",
                  monthTextColor: "#000000",
                  textDayFontFamily: "System",
                  textMonthFontFamily: "System",
                  textDayHeaderFontFamily: "System",
                  textDayFontWeight: "300",
                  textMonthFontWeight: "bold",
                  textDayHeaderFontWeight: "500",
                  textDayFontSize: 16,
                  textMonthFontSize: 16,
                  textDayHeaderFontSize: 14,
                }}
              />
              <View className="mt-4">
                <Button
                  onPress={() => setShowCalendar(false)}
                  variant="secondary"
                >
                  <BodyText>Cancel</BodyText>
                </Button>
              </View>
            </View>
          </Modal>

          <View className="flex-row gap-3 pt-4">
            <Button
              onPress={handleCancel}
              variant="secondary"
              className="flex-1"
            >
              <BodyText>Cancel</BodyText>
            </Button>
            <Button
              onPress={handleSubmit}
              disabled={!title.trim() || loading}
              className="flex-1"
            >
              <BodyText color="onDark">
                {loading ? "Saving..." : isEditing ? "Update Task" : "Add Task"}
              </BodyText>
            </Button>
          </View>
        </View>
      </Card>
    </PageWrapper>
  );
}

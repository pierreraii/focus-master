import * as React from "react";
import { useState, useEffect } from "react";
import { View, TextInput, Alert } from "react-native";
import { Button, Heading3, BodyText } from "@/components/ui";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Card } from "@/components/ui/Card";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { taskService } from "@/services/task-service";
import { Task } from "@/types";

export default function TaskForm() {
  const router = useRouter();
  const { taskId } = useLocalSearchParams<{ taskId?: string }>();

  const [title, setTitle] = useState("");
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
      if (isEditing && task) {
        await taskService.updateTask({ ...task, title: title.trim() });
      } else {
        await taskService.addTask({ title: title.trim(), completed: false });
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

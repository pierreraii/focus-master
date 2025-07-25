import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task } from "../types";

const STORAGE_KEY = "wealthspot_tasks";

const SAMPLE_TASKS: Task[] = [
  { id: "1", title: "Review investment portfolio", completed: false },
  { id: "2", title: "Pay credit card bill", completed: true },
  { id: "3", title: "Set up a monthly savings plan", completed: false },
];

export const taskService = {
  async getTasks(): Promise<Task[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
      // Initialize with sample data if no tasks are stored
      await this.saveTasks(SAMPLE_TASKS);
      return SAMPLE_TASKS;
    } catch (error) {
      console.error("Error getting tasks:", error);
      return [];
    }
  },

  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error("Error saving tasks:", error);
    }
  },

  async addTask(task: Omit<Task, "id">): Promise<Task> {
    const tasks = await this.getTasks();
    const newTask = { ...task, id: this.generateId() };
    tasks.push(newTask);
    await this.saveTasks(tasks);
    return newTask;
  },

  async updateTask(updatedTask: Task): Promise<void> {
    const tasks = await this.getTasks();
    const index = tasks.findIndex(t => t.id === updatedTask.id);
    if (index !== -1) {
      tasks[index] = updatedTask;
      await this.saveTasks(tasks);
    }
  },

  async deleteTask(taskId: string): Promise<void> {
    const tasks = await this.getTasks();
    const filteredTasks = tasks.filter(t => t.id !== taskId);
    await this.saveTasks(filteredTasks);
  },

  generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  },
};

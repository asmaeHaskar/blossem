export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  date: string; // ISO Date string YYYY-MM-DD
  priority: Priority;
  category: string;
}

export interface Habit {
  id: string;
  title: string;
  streak: number;
  completedDates: string[]; // Array of ISO date strings YYYY-MM-DD
  icon: string; // Emoji
}

export enum View {
  Tasks = 'tasks',
  Calendar = 'calendar',
  Habits = 'habits',
}

export interface AIAssistantResponse {
  suggestion: string;
  items?: string[];
}

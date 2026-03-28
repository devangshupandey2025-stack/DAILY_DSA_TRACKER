const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

// Auth
export async function signup(name: string, email: string, password: string) {
  return fetchApi<{ user: User; token: string }>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export async function login(email: string, password: string) {
  return fetchApi<{ user: User; token: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function getMe() {
  return fetchApi<User>('/auth/me');
}

// Problems
export async function logProblem(url: string) {
  return fetchApi<{
    problem: Problem;
    solvedAt: string;
    streak: { current: number; longest: number; updated: boolean };
  }>('/problems/log', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
}

export async function getProblems(limit = 20, offset = 0) {
  return fetchApi<{
    problems: SolvedProblem[];
    pagination: { total: number; limit: number; offset: number };
  }>(`/problems?limit=${limit}&offset=${offset}`);
}

// Dashboard
export async function getDashboard() {
  return fetchApi<DashboardData>('/dashboard');
}

// Concepts
export async function getConceptBreakdown() {
  return fetchApi<ConceptBreakdown>('/problems/concepts');
}

// Profile
export async function getProfile(id: string) {
  return fetchApi<ProfileData>(`/profile/${id}`);
}

// Reminders
export async function getReminderSettings() {
  return fetchApi<ReminderSettings>('/reminders/settings');
}

export async function updateReminderSettings(settings: Partial<ReminderSettings>) {
  return fetchApi<ReminderSettings>('/reminders/settings', {
    method: 'PUT',
    body: JSON.stringify({
      enabled: settings.reminderEnabled,
      time: settings.reminderTime,
      timezone: settings.timezone
    }),
  });
}

export async function sendTestReminder() {
  return fetchApi<{ message: string }>('/reminders/test', {
    method: 'POST',
  });
}

// Types
export interface User {
  id: string;
  name: string;
  email: string;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate?: string;
  createdAt: string;
}

export interface ReminderSettings {
  reminderEnabled: boolean;
  reminderTime: string;
  timezone: string;
}

export interface Problem {
  id: string;
  title: string;
  platform: string;
  url: string;
  category?: string;
  subcategory?: string;
  difficulty?: string;
  concepts?: string[];
}

export interface SolvedProblem {
  id: string;
  problem: Problem;
  solvedAt: string;
}

export interface HeatmapEntry {
  date: string;
  count: number;
}

export interface CategoryData {
  name: string;
  count: number;
  subcategories: Array<{ name: string; count: number }>;
}

export interface ConceptBreakdown {
  totalProblems: number;
  categories: CategoryData[];
  difficulty: { Easy: number; Medium: number; Hard: number };
  topConcepts: Array<{ name: string; count: number }>;
  availableCategories: Record<string, string[]>;
}

export interface DashboardData {
  stats: {
    currentStreak: number;
    longestStreak: number;
    todayCount: number;
    totalSolved: number;
  };
  heatmap: HeatmapEntry[];
  recentProblems: Array<{
    id: string;
    title: string;
    platform: string;
    url: string;
    solvedAt: string;
  }>;
  platformBreakdown: Record<string, number>;
}

export interface ProfileData {
  user: {
    id: string;
    name: string;
    currentStreak: number;
    longestStreak: number;
    memberSince: string;
    daysSinceJoined: number;
  };
  stats: {
    totalSolved: number;
    platformBreakdown: Record<string, number>;
  };
  platformAccounts: Array<{ platformName: string; username: string }>;
  heatmap: HeatmapEntry[];
}

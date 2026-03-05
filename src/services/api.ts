import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

// Helper for optimistic updates
export const api = {
  async getTasks(date: string) {
    const res = await fetch(`/api/tasks?date=${date}`);
    return res.json();
  },
  
  async addTask(task: any) {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    });
    return res.json();
  },

  async updateTask(id: string, task: any) {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    });
    return res.json();
  },

  async deleteTask(id: string) {
    const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    return res.json();
  },

  async logTask(taskId: string, log: any) {
    const res = await fetch(`/api/tasks/${taskId}/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(log)
    });
    return res.json();
  },

  async saveFocusSession(session: any) {
    const res = await fetch('/api/focus', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(session)
    });
    return res.json();
  },

  async getAnalytics() {
    const res = await fetch('/api/analytics');
    return res.json();
  },

  async getAiInsights(language: string, analyticsData: any) {
    const res = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language, analyticsData })
    });
    return res.json();
  },

  async getCachedInsight() {
    const res = await fetch('/api/ai/insights');
    return res.json();
  },

  async getUserSettings() {
    const res = await fetch('/api/user');
    return res.json();
  },

  async updateUserSettings(settings: any) {
    const res = await fetch('/api/user/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    return res.json();
  }
};

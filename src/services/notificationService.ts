import { Notification } from '../types';
import api from './api';

export const notificationService = {
  getNotifications: async (): Promise<Notification[]> => {
    try {
      const response = await api.get('/notifications');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get notifications');
    }
  },

  markAsRead: async (id: string): Promise<void> => {
    try {
      await api.put(`/notifications/${id}/read`);
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to mark notification as read');
    }
  },

  markAllAsRead: async (): Promise<void> => {
    try {
      await api.put('/notifications/read-all');
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to mark all notifications as read');
    }
  },

  createNotification: async (notification: Omit<Notification, 'id' | 'seen'>): Promise<Notification> => {
    try {
      const response = await api.post('/notifications', notification);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to create notification');
    }
  }
};
import { Budget, Expense, Income } from '../types';
import api from './api';

export const budgetService = {
  getBudgets: async (): Promise<Budget[]> => {
    try {
      const response = await api.get('/budgets');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get budgets');
    }
  },

  getExpenses: async (): Promise<Expense[]> => {
    try {
      const response = await api.get('/expenses');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get expenses');
    }
  },

  getIncome: async (): Promise<Income[]> => {
    try {
      const response = await api.get('/income');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get income');
    }
  },

  createBudget: async (budget: Omit<Budget, 'id'>): Promise<Budget> => {
    try {
      const response = await api.post('/budgets', budget);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to create budget');
    }
  },

  createExpense: async (expense: Omit<Expense, 'id'>): Promise<Expense> => {
    try {
      const response = await api.post('/expenses', expense);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to create expense');
    }
  },

  createIncome: async (income: Omit<Income, 'id'>): Promise<Income> => {
    try {
      const response = await api.post('/income', income);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to create income');
    }
  },

  updateBudget: async (id: string, budget: Partial<Budget>): Promise<Budget> => {
    try {
      const response = await api.put(`/budgets/${id}`, budget);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to update budget');
    }
  },

  deleteBudget: async (id: string): Promise<void> => {
    try {
      await api.delete(`/budgets/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to delete budget');
    }
  },

  deleteExpense: async (id: string): Promise<void> => {
    try {
      await api.delete(`/expenses/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to delete expense');
    }
  },

  deleteIncome: async (id: string): Promise<void> => {
    try {
      await api.delete(`/income/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to delete income');
    }
  }
};
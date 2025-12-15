import React, { createContext, useContext, useState, useEffect } from 'react';
import { Budget, Expense, Income } from '../types';
import { budgetService } from '../services/budgetService';
import { useAuth } from './AuthContext';

interface BudgetContextType {
  budgets: Budget[];
  expenses: Expense[];
  income: Income[];
  addBudget: (budget: Omit<Budget, 'id'>) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  addIncome: (income: Omit<Income, 'id'>) => Promise<void>;
  updateBudget: (id: string, budget: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  deleteIncome: (id: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

export const useBudget = () => {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return context;
};

export const BudgetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);
  const { user } = useAuth();

  const refreshData = async () => {
    if (user) {
      try {
        const [budgetsData, expensesData, incomeData] = await Promise.all([
          budgetService.getBudgets(),
          budgetService.getExpenses(),
          budgetService.getIncome()
        ]);
        setBudgets(budgetsData);
        setExpenses(expensesData);
        setIncome(incomeData);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    }
  };

  useEffect(() => {
    refreshData();
  }, [user]);

  const addBudget = async (budget: Omit<Budget, 'id'>) => {
    const newBudget = await budgetService.createBudget(budget);
    setBudgets(prev => [...prev, newBudget]);
  };

  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    const newExpense = await budgetService.createExpense(expense);
    setExpenses(prev => [...prev, newExpense]);
  };

  const addIncome = async (income: Omit<Income, 'id'>) => {
    const newIncome = await budgetService.createIncome(income);
    setIncome(prev => [...prev, newIncome]);
  };

  const updateBudget = async (id: string, budget: Partial<Budget>) => {
    const updatedBudget = await budgetService.updateBudget(id, budget);
    setBudgets(prev => prev.map(b => b.id === id ? updatedBudget : b));
  };

  const deleteBudget = async (id: string) => {
    await budgetService.deleteBudget(id);
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  const deleteExpense = async (id: string) => {
    await budgetService.deleteExpense(id);
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const deleteIncome = async (id: string) => {
    await budgetService.deleteIncome(id);
    setIncome(prev => prev.filter(i => i.id !== id));
  };

  return (
    <BudgetContext.Provider value={{
      budgets,
      expenses,
      income,
      addBudget,
      addExpense,
      addIncome,
      updateBudget,
      deleteBudget,
      deleteExpense,
      deleteIncome,
      refreshData
    }}>
      {children}
    </BudgetContext.Provider>
  );
};
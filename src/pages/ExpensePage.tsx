import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Receipt, Filter } from 'lucide-react';
import { useBudget } from '../contexts/BudgetContext';
import { useAuth } from '../contexts/AuthContext';
import ExpenseForm from '../components/ExpenseForm';
import { Expense } from '../types';

const ExpensePage: React.FC = () => {
  const { expenses, deleteExpense, budgets } = useBudget();
  const currency = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(n) || 0);
  const { user } = useAuth();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterMonth, setFilterMonth] = useState('');

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const handleDelete = async (expenseId: string) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      await deleteExpense(expenseId);
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingExpense(null);
  };

  // Filter expenses
  const filteredExpenses = expenses.filter(expense => {
    const matchesCategory = !filterCategory || expense.category === filterCategory;
    const matchesMonth = !filterMonth || expense.date.startsWith(filterMonth);
    return matchesCategory && matchesMonth;
  });

  // Get unique categories for filter
  const categories = Array.from(new Set(budgets.map(b => b.category)));

  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Expense Tracking</h1>
          <p className="text-slate-300">Track and manage your expenses</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Expense</span>
        </button>
      </div>

      {/* Summary */}
      <div className="glass rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-300">Total Expenses</p>
            <p className="text-3xl font-extrabold text-white tabular-nums tracking-tight max-w-[200px] sm:max-w-[240px] overflow-hidden text-ellipsis whitespace-nowrap">{currency(totalExpenses)}</p>
          </div>
          <Receipt className="h-12 w-12 text-red-500" />
        </div>
      </div>

      {/* Filters */}
      <div className="glass rounded-xl p-6">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-slate-300" />
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="category-filter" className="block text-sm font-medium text-slate-300 mb-1">
                Filter by Category
              </label>
              <select
                id="category-filter"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="month-filter" className="block text-sm font-medium text-slate-300 mb-1">
                Filter by Month
              </label>
              <input
                type="month"
                id="month-filter"
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Expenses table */}
      <div className="glass rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-extrabold text-white">Recent Expenses</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Notes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredExpenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-white/5">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-200">
                      {new Date(expense.date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-white">{expense.category}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-200">${expense.amount.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-slate-200 max-w-xs truncate">{expense.notes}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(expense)}
                        className="text-brand-400 hover:text-brand-300 transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredExpenses.length === 0 && (
          <div className="text-center py-8">
            <Receipt className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-300">No expenses found.</p>
            <p className="text-sm text-slate-400 mt-1">
              {expenses.length === 0 ? 'Add your first expense to get started!' : 'Try adjusting your filters.'}
            </p>
          </div>
        )}
      </div>

      {/* Expense form modal */}
      {isFormOpen && (
        <ExpenseForm
          expense={editingExpense}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default ExpensePage;
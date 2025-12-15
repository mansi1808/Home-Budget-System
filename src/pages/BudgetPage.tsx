import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Target } from 'lucide-react';
import { useBudget } from '../contexts/BudgetContext';
import BudgetForm from '../components/BudgetForm';
import { Budget } from '../types';

const BudgetPage: React.FC = () => {
  const { budgets, deleteBudget } = useBudget();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const currency = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(n) || 0);

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setIsFormOpen(true);
  };

  const handleDelete = async (budgetId: string) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      await deleteBudget(budgetId);
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingBudget(null);
  };

  const getBudgetStatus = (budget: Budget) => {
    const percentage = (budget.spent / budget.amount) * 100;
    if (percentage >= 90) return { status: 'danger', color: 'text-red-600' };
    if (percentage >= 70) return { status: 'warning', color: 'text-yellow-600' };
    return { status: 'good', color: 'text-green-600' };
  };

  const totalBudget = budgets.reduce((sum, budget) => sum + Number(budget.amount || 0), 0);
  const totalSpent = budgets.reduce((sum, budget) => sum + Number(budget.spent || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Budget Management</h1>
          <p className="text-slate-300">Manage your yearly budget allocations</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Budget</span>
        </button>
      </div>

      {/* Budget summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-300">Total Budget</p>
              <p className="text-2xl font-extrabold text-white tabular-nums tracking-tight max-w-[180px] sm:max-w-[220px] overflow-hidden text-ellipsis whitespace-nowrap">{currency(totalBudget)}</p>
            </div>
            <Target className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="glass rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-300">Total Spent</p>
              <p className="text-2xl font-extrabold text-white tabular-nums tracking-tight max-w-[180px] sm:max-w-[220px] overflow-hidden text-ellipsis whitespace-nowrap">{currency(totalSpent)}</p>
            </div>
            <div className="h-8 w-8 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">$</span>
            </div>
          </div>
        </div>
        
        <div className="glass rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-medium text-slate-300`}>Remaining</p>
              <p className={`text-2xl font-extrabold ${totalBudget - totalSpent >= 0 ? 'text-green-300' : 'text-rose-300'} tabular-nums tracking-tight max-w-[180px] sm:max-w-[220px] overflow-hidden text-ellipsis whitespace-nowrap`}>
                {currency(totalBudget - totalSpent)}
              </p>
            </div>
            <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
              totalBudget - totalSpent >= 0 ? 'bg-green-500' : 'bg-red-500'
            }`}>
              <span className="text-white text-sm font-bold">$</span>
            </div>
          </div>
        </div>
      </div>

      {/* Budget list */}
      <div className="glass rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-extrabold text-white">Budget Categories</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Budget
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Spent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Progress
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {budgets.map((budget) => {
                const progress = (budget.spent / budget.amount) * 100;
                const status = getBudgetStatus(budget);
                
                return (
                  <tr key={budget.id} className="hover:bg-white/5">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-white">{budget.category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-200">${budget.amount.toLocaleString()}</div>
                      <div className="text-xs text-slate-400">${budget.monthlyAllocation}/month</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-200">${budget.spent.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            progress >= 90 ? 'bg-red-500' : progress >= 70 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                      <div className="text-xs text-slate-400 mt-1">{progress.toFixed(1)}%</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-sm font-medium ${status.color.replace('600','300')}`}>
                        {status.status === 'danger' ? 'Over Budget' : 
                         status.status === 'warning' ? 'Warning' : 'On Track'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(budget)}
                          className="text-brand-400 hover:text-brand-300 transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(budget.id)}
                          className="text-rose-400 hover:text-rose-300 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {budgets.length === 0 && (
          <div className="text-center py-8">
            <Target className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-300">No budgets created yet.</p>
            <p className="text-sm text-slate-400 mt-1">Create your first budget to start managing your finances!</p>
          </div>
        )}
      </div>

      {/* Budget form modal */}
      {isFormOpen && (
        <BudgetForm
          budget={editingBudget}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default BudgetPage;
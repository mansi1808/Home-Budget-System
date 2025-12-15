import React, { useState } from 'react';
import { Plus, Edit2, Trash2, TrendingUp, Filter } from 'lucide-react';
import { useBudget } from '../contexts/BudgetContext';
import IncomeForm from '../components/IncomeForm';
import { Income } from '../types';

const IncomePage: React.FC = () => {
  const { income, deleteIncome } = useBudget();
  const currency = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(n) || 0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [filterSource, setFilterSource] = useState('');
  const [filterMonth, setFilterMonth] = useState('');

  const handleEdit = (income: Income) => {
    setEditingIncome(income);
    setIsFormOpen(true);
  };

  const handleDelete = async (incomeId: string) => {
    if (window.confirm('Are you sure you want to delete this income?')) {
      await deleteIncome(incomeId);
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingIncome(null);
  };

  // Filter income
  const filteredIncome = income.filter(inc => {
    const matchesSource = !filterSource || inc.source === filterSource;
    const matchesMonth = !filterMonth || inc.date.startsWith(filterMonth);
    return matchesSource && matchesMonth;
  });

  // Get unique sources for filter
  const sources = Array.from(new Set(income.map(i => i.source)));

  const totalIncome = filteredIncome.reduce((sum, inc) => sum + Number(inc.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Income Tracking</h1>
          <p className="text-slate-300">Track and manage your income sources</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Income</span>
        </button>
      </div>

      {/* Summary */}
      <div className="glass rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-300">Total Income</p>
            <p className="text-3xl font-extrabold text-white tabular-nums tracking-tight max-w-[200px] sm:max-w-[240px] overflow-hidden text-ellipsis whitespace-nowrap">{currency(totalIncome)}</p>
          </div>
          <TrendingUp className="h-12 w-12 text-green-500" />
        </div>
      </div>

      {/* Filters */}
      <div className="glass rounded-xl p-6">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-slate-300" />
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="source-filter" className="block text-sm font-medium text-slate-300 mb-1">
                Filter by Source
              </label>
              <select
                id="source-filter"
                value={filterSource}
                onChange={(e) => setFilterSource(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none"
              >
                <option value="">All Sources</option>
                {sources.map(source => (
                  <option key={source} value={source}>{source}</option>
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

      {/* Income table */}
      <div className="glass rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-extrabold text-white">Income Records</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Source
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredIncome.map((inc) => (
                <tr key={inc.id} className="hover:bg-white/5">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-200">
                      {new Date(inc.date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-white">{inc.source}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-emerald-300 font-semibold">+${inc.amount.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(inc)}
                        className="text-brand-400 hover:text-brand-300 transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(inc.id)}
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
        
        {filteredIncome.length === 0 && (
          <div className="text-center py-8">
            <TrendingUp className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-300">No income records found.</p>
            <p className="text-sm text-slate-400 mt-1">
              {income.length === 0 ? 'Add your first income to get started!' : 'Try adjusting your filters.'}
            </p>
          </div>
        )}
      </div>

      {/* Income form modal */}
      {isFormOpen && (
        <IncomeForm
          income={editingIncome}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default IncomePage;
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useBudget } from '../contexts/BudgetContext';
import { useAuth } from '../contexts/AuthContext';
import { Income } from '../types';

interface IncomeFormProps {
  income?: Income | null;
  onClose: () => void;
}

const IncomeForm: React.FC<IncomeFormProps> = ({ income, onClose }) => {
  const { addIncome } = useBudget();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    source: income?.source || '',
    amount: income?.amount || 0,
    date: income?.date || new Date().toISOString().split('T')[0]
  });
  const [customSource, setCustomSource] = useState('');

  const sources = [
    'Salary',
    'Freelance',
    'Business',
    'Commission',
    'Interest',
    'Dividend',
    'Rental',
    'Bonus',
    'Gift',
    'Refund',
    'Other'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const finalSource = formData.source === 'Other' && customSource.trim()
        ? customSource.trim()
        : formData.source;
      const incomeData = {
        ...formData,
        source: finalSource,
        userId: user?.id || '',
        createdAt: new Date().toISOString()
      };

      await addIncome(incomeData);
      onClose();
    } catch (error) {
      console.error('Error saving income:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' ? Number(value) : value
    }));
  };

  // Close on Escape for better UX
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-gradient-to-b from-white/10 to-white/5 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="text-lg font-extrabold text-white">
            {income ? 'Edit Income' : 'Add Income'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="text-slate-300 hover:text-white transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
          <div>
            <label htmlFor="source" className="block text-sm font-medium text-slate-300 mb-1">
              Source
            </label>
            <select
              id="source"
              name="source"
              value={formData.source}
              onChange={handleChange}
              required
              autoFocus
              className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-brand-400/50"
            >
              <option value="">Select a source</option>
              {sources.map(source => (
                <option key={source} value={source}>{source}</option>
              ))}
            </select>
            {formData.source === 'Other' && (
              <div className="mt-2">
                <label htmlFor="customSource" className="block text-xs font-medium text-slate-400 mb-1">
                  Custom source
                </label>
                <input
                  id="customSource"
                  type="text"
                  value={customSource}
                  onChange={(e) => setCustomSource(e.target.value)}
                  placeholder="Enter custom source"
                  required={!formData.source || formData.source === 'Other'}
                  className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/10 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400/50"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-slate-300 mb-1">
              Amount
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-300">$</span>
              <input
                type="number"
                id="amount"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                className="w-full pl-7 pr-3 py-2 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
              />
            </div>
          </div>

          <div>
            <label htmlFor="date" className="block text-sm font-medium text-slate-300 mb-1">
              Date
            </label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-brand-400/50"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md text-slate-200 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 rounded-md bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors"
            >
              {isLoading ? 'Saving...' : income ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default IncomeForm;
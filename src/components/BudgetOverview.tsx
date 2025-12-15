import React from 'react';
import { useBudget } from '../contexts/BudgetContext';

const BudgetOverview: React.FC = () => {
  const { budgets } = useBudget();

  const getBudgetProgress = (budget: any) => {
    const percentage = (budget.spent / budget.amount) * 100;
    return Math.min(percentage, 100);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="glass rounded-xl p-6">
      <h2 className="text-xl font-extrabold text-white mb-4">Budget Overview</h2>
      
      <div className="space-y-4">
        {budgets.map((budget) => {
          const progress = getBudgetProgress(budget);
          const remaining = budget.amount - budget.spent;
          
          return (
            <div key={budget.id} className="border-b border-white/10 pb-4 last:border-b-0">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-semibold text-white">{budget.category}</h3>
                <span className="text-sm text-slate-300">
                  ${budget.spent.toLocaleString()} / ${budget.amount.toLocaleString()}
                </span>
              </div>
              
              <div className="w-full bg-white/10 rounded-full h-2 mb-2 overflow-hidden">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(progress)}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              
              <div className="flex justify-between text-xs text-slate-300">
                <span>{progress.toFixed(1)}% used</span>
                <span className={remaining >= 0 ? 'text-green-300' : 'text-red-300'}>
                  ${Math.abs(remaining).toLocaleString()} {remaining >= 0 ? 'remaining' : 'over budget'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      
      {budgets.length === 0 && (
        <div className="text-center py-8">
          <p className="text-slate-300">No budgets set up yet.</p>
          <p className="text-sm text-slate-400 mt-1">Create your first budget to get started!</p>
        </div>
      )}
    </div>
  );
};

export default BudgetOverview;
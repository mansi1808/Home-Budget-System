import React from 'react';
import { useBudget } from '../contexts/BudgetContext';

const CategoryBreakdownChart: React.FC = () => {
  const { budgets } = useBudget();

  const totalSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0);
  
  const chartData = budgets.map((budget, index) => ({
    category: budget.category,
    amount: budget.spent,
    budget: budget.amount,
    percentage: totalSpent > 0 ? (budget.spent / totalSpent) * 100 : 0,
    color: getColor(index)
  }));

  function getColor(index: number) {
    const colors = [
      '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', 
      '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6B7280'
    ];
    return colors[index % colors.length];
  }

  return (
    <div className="glass rounded-xl p-6">
      <h2 className="text-lg font-extrabold text-white mb-4">Category Breakdown</h2>
      {totalSpent > 0 ? (
        <div className="space-y-4">
          <div className="space-y-3">
            {chartData.map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-white">{item.category}</span>
                  <span className="text-sm text-slate-300">
                    ${item.amount.toLocaleString()} / ${item.budget.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-3 rounded-full transition-all duration-500"
                    style={{ width: `${(item.amount / item.budget) * 100}%`, backgroundColor: item.color }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>{item.percentage.toFixed(1)}% of total spending</span>
                  <span>{((item.amount / item.budget) * 100).toFixed(1)}% of budget</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-slate-300">No spending data available.</p>
          <p className="text-sm text-slate-400 mt-1">Start logging expenses to see your category breakdown!</p>
        </div>
      )}
    </div>
  );
};

export default CategoryBreakdownChart;
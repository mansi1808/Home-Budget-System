import React from 'react';
import { useBudget } from '../contexts/BudgetContext';

const SpendingChart: React.FC = () => {
  const { budgets } = useBudget();

  const totalSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0);
  
  const chartData = budgets.map(budget => ({
    category: budget.category,
    amount: budget.spent,
    percentage: totalSpent > 0 ? (budget.spent / totalSpent) * 100 : 0,
    color: getRandomColor()
  }));

  function getRandomColor() {
    const colors = [
      '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', 
      '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6B7280'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Spending by Category</h2>
      
      {totalSpent > 0 ? (
        <div className="space-y-4">
          {/* Pie chart representation */}
          <div className="relative w-48 h-48 mx-auto">
            <svg viewBox="0 0 42 42" className="w-full h-full">
              <circle
                cx="21"
                cy="21"
                r="15.915"
                fill="transparent"
                stroke="#e5e7eb"
                strokeWidth="3"
              />
              {chartData.reduce((acc, item, index) => {
                const strokeDasharray = `${item.percentage * 0.01 * 100} ${100 - item.percentage * 0.01 * 100}`;
                const strokeDashoffset = acc.offset;
                acc.offset -= item.percentage * 0.01 * 100;
                
                return {
                  ...acc,
                  elements: [
                    ...acc.elements,
                    <circle
                      key={index}
                      cx="21"
                      cy="21"
                      r="15.915"
                      fill="transparent"
                      stroke={item.color}
                      strokeWidth="3"
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      transform="rotate(-90 21 21)"
                    />
                  ]
                };
              }, { offset: 0, elements: [] as React.ReactElement[] }).elements}
            </svg>
          </div>
          
          {/* Legend */}
          <div className="space-y-2">
            {chartData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-gray-900">{item.category}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-gray-900">
                    ${item.amount.toLocaleString()}
                  </span>
                  <span className="text-xs text-gray-500 ml-2">
                    ({item.percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-500">No spending data available.</p>
          <p className="text-sm text-gray-400 mt-1">Start logging expenses to see your spending breakdown!</p>
        </div>
      )}
    </div>
  );
};

export default SpendingChart;
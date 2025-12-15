import React from 'react';
import { useBudget } from '../contexts/BudgetContext';

const MonthlyTrendsChart: React.FC = () => {
  const { budgets, expenses, income } = useBudget();

  // Generate monthly data for the last 12 months
  const generateMonthlyData = () => {
    const months = [];
    const now = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = month.toISOString().slice(0, 7);
      
      const monthlyExpenses = expenses
        .filter(expense => expense.date.startsWith(monthKey))
        .reduce((sum, expense) => sum + expense.amount, 0);
      
      const monthlyIncome = income
        .filter(inc => inc.date.startsWith(monthKey))
        .reduce((sum, inc) => sum + inc.amount, 0);
      
      const monthlyBudget = budgets.reduce((sum, budget) => sum + budget.monthlyAllocation, 0);
      
      months.push({
        month: month.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        budget: monthlyBudget,
        spent: monthlyExpenses,
        income: monthlyIncome
      });
    }
    
    return months;
  };

  const monthlyData = generateMonthlyData();
  const maxValue = Math.max(...monthlyData.map(data => Math.max(data.budget, data.spent, data.income)));

  return (
    <div className="glass rounded-xl p-6">
      <h2 className="text-lg font-extrabold text-white mb-4">Monthly Trends</h2>
      <div className="space-y-4">
        {/* Legend */}
        <div className="flex items-center gap-4 text-xs text-slate-300">
          <div className="flex items-center gap-2"><span className="w-3 h-3 bg-blue-500 rounded-full" /> <span>Budget</span></div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 bg-rose-500 rounded-full" /> <span>Spent</span></div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 bg-emerald-500 rounded-full" /> <span>Income</span></div>
        </div>
        {/* Chart */}
        <div className="space-y-3">
          {monthlyData.map((data, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-300">{data.month}</span>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-emerald-300">+${data.income.toLocaleString()}</span>
                  <span className="text-rose-300">-${data.spent.toLocaleString()}</span>
                </div>
              </div>
              <div className="relative h-6 bg-white/5 border border-white/10 rounded-full">
                <div className="absolute top-0 left-0 h-2 rounded-full bg-blue-500" style={{ width: `${(data.budget / maxValue) * 100}%` }} />
                <div className="absolute top-2 left-0 h-2 rounded-full bg-rose-500" style={{ width: `${(data.spent / maxValue) * 100}%` }} />
                <div className="absolute top-4 left-0 h-2 rounded-full bg-emerald-500" style={{ width: `${(data.income / maxValue) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      {monthlyData.length === 0 && (
        <div className="text-center py-8">
          <p className="text-slate-300">No data available for monthly trends.</p>
        </div>
      )}
    </div>
  );
};

export default MonthlyTrendsChart;
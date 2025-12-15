import React from 'react';
import { useBudget } from '../contexts/BudgetContext';

const YearlyComparisonChart: React.FC = () => {
  const { budgets, expenses, income } = useBudget();

  // Generate yearly comparison data
  const generateYearlyData = () => {
    const years = [2022, 2023, 2024];
    
    return years.map(year => {
      const yearlyExpenses = expenses
        .filter(expense => expense.date.startsWith(year.toString()))
        .reduce((sum, expense) => sum + expense.amount, 0);
      
      const yearlyIncome = income
        .filter(inc => inc.date.startsWith(year.toString()))
        .reduce((sum, inc) => sum + inc.amount, 0);
      
      const yearlyBudget = budgets
        .filter(budget => budget.year === year)
        .reduce((sum, budget) => sum + budget.amount, 0);
      
      return {
        year,
        budget: yearlyBudget,
        spent: yearlyExpenses,
        income: yearlyIncome,
        savings: yearlyIncome - yearlyExpenses
      };
    });
  };

  const yearlyData = generateYearlyData();
  const maxValue = Math.max(...yearlyData.map(data => Math.max(data.budget, data.spent, data.income)));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Yearly Comparison</h2>
      
      <div className="space-y-6">
        {/* Legend */}
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Budget</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Spent</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Income</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <span>Savings</span>
          </div>
        </div>

        {/* Chart */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {yearlyData.map((data, index) => (
            <div key={index} className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 text-center">{data.year}</h3>
              
              <div className="space-y-3">
                {/* Budget */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Budget</span>
                  <span className="text-sm font-medium">${data.budget.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 bg-blue-500 rounded-full"
                    style={{ width: `${(data.budget / maxValue) * 100}%` }}
                  />
                </div>
                
                {/* Spent */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Spent</span>
                  <span className="text-sm font-medium">${data.spent.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 bg-red-500 rounded-full"
                    style={{ width: `${(data.spent / maxValue) * 100}%` }}
                  />
                </div>
                
                {/* Income */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Income</span>
                  <span className="text-sm font-medium">${data.income.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 bg-green-500 rounded-full"
                    style={{ width: `${(data.income / maxValue) * 100}%` }}
                  />
                </div>
                
                {/* Savings */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Savings</span>
                  <span className={`text-sm font-medium ${data.savings >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${data.savings.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${data.savings >= 0 ? 'bg-purple-500' : 'bg-red-500'}`}
                    style={{ width: `${(Math.abs(data.savings) / maxValue) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default YearlyComparisonChart;
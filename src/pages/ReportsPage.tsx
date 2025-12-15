import React, { useState } from 'react';
import { Download, TrendingUp, Calendar, DollarSign } from 'lucide-react';
import { useBudget } from '../contexts/BudgetContext';
import MonthlyTrendsChart from '../components/MonthlyTrendsChart';
import CategoryBreakdownChart from '../components/CategoryBreakdownChart';
import YearlyComparisonChart from '../components/YearlyComparisonChart';
import KeyMetricCard from '../components/KeyMetricCard';

const ReportsPage: React.FC = () => {
  const { budgets, income } = useBudget();
  const [selectedYear, setSelectedYear] = useState(2024);
  const [selectedMonth, setSelectedMonth] = useState('');

  const currency = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(n) || 0);

  const totalBudget = budgets.reduce((sum, budget) => sum + Number(budget.amount || 0), 0);
  const totalSpent = budgets.reduce((sum, budget) => sum + Number(budget.spent || 0), 0);
  const totalIncome = income.reduce((sum, inc) => sum + Number(inc.amount || 0), 0);

  const budgetUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalSpent) / totalIncome) * 100 : 0;

  const generateReport = () => {
    const reportData = {
      period: selectedMonth || `Year ${selectedYear}`,
      totalBudget,
      totalSpent,
      totalIncome,
      budgetUtilization,
      savingsRate,
      categoryBreakdown: budgets.map(budget => ({
        category: budget.category,
        budget: budget.amount,
        spent: budget.spent,
        remaining: budget.amount - budget.spent
      }))
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financial-report-${selectedMonth || selectedYear}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Financial Reports</h1>
            <p className="text-slate-300">Analyze your financial performance and trends</p>
          </div>
          <button onClick={generateReport} className="btn-primary flex items-center gap-2 self-start md:self-auto">
            <Download size={20} />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass rounded-xl p-6">
        <h2 className="text-lg font-extrabold text-white mb-4">Filters</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="year-select" className="block text-sm font-medium text-slate-300 mb-1">Year</label>
            <select id="year-select" value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))} className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none">
              <option value={2024}>2024</option>
              <option value={2023}>2023</option>
              <option value={2022}>2022</option>
            </select>
          </div>
          <div>
            <label htmlFor="month-select" className="block text-sm font-medium text-slate-300 mb-1">Month (optional)</label>
            <input type="month" id="month-select" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none" />
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KeyMetricCard title="Budget Utilization" value={`${budgetUtilization.toFixed(1)}%`} trend={Number(budgetUtilization.toFixed(1))} icon={<DollarSign className="h-6 w-6" />} />
        <KeyMetricCard title="Savings Rate" value={`${savingsRate.toFixed(1)}%`} trend={Number(savingsRate.toFixed(1))} icon={<TrendingUp className="h-6 w-6" />} />
        <KeyMetricCard title="Total Budget" value={currency(totalBudget)} icon={<DollarSign className="h-6 w-6" />} />
        <KeyMetricCard title="Net Income" value={currency(totalIncome - totalSpent)} icon={<Calendar className="h-6 w-6" />} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryBreakdownChart />
        <MonthlyTrendsChart />
      </div>

      <div className="grid grid-cols-1 gap-6">
        <YearlyComparisonChart />
      </div>
    </div>
  );
};

export default ReportsPage;
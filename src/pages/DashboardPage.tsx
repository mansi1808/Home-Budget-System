import React from 'react';
import { DollarSign, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { useBudget } from '../contexts/BudgetContext';
import { useAuth } from '../contexts/AuthContext';
import BudgetOverview from '../components/BudgetOverview';
import QuickActions from '../components/QuickActions';
import MonthlyIncomeExpensesChart from '../components/MonthlyIncomeExpensesChart';
import BudgetVsActualBarChart from '../components/BudgetVsActualBarChart';
import CategoryDonutChart from '../components/CategoryDonutChart';
import TransactionsTable from '../components/TransactionsTable';
import KeyMetricCard from '../components/KeyMetricCard';

const DashboardPage: React.FC = () => {
  const { budgets, income } = useBudget();
  const { user } = useAuth();

  const toNum = (v: any) => (v === null || v === undefined ? 0 : Number(v));
  const currency = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n || 0);

  const totalBudget = budgets.reduce((sum, budget) => sum + toNum(budget.amount), 0);
  const totalSpent = budgets.reduce((sum, budget) => sum + toNum(budget.spent), 0);
  const totalIncome = income.reduce((sum, inc) => sum + toNum(inc.amount), 0);
  const remainingBudget = totalBudget - totalSpent;

  const utilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  const savingRate = (totalIncome + totalBudget) > 0 ? ((totalIncome - totalSpent) / Math.max(1, totalIncome)) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Welcome + Quick actions */}
      <div className="glass rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Welcome back, {user?.name}!</h1>
            <p className="text-slate-300 mt-1">Here is your monthly financial overview.</p>
          </div>
          <div className="w-full lg:w-auto"><QuickActions /></div>
        </div>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KeyMetricCard title="Total Budget" value={currency(totalBudget)} trend={Number(utilization.toFixed(1))} icon={<DollarSign className="h-6 w-6" />} />
        <KeyMetricCard title="Total Spent" value={currency(totalSpent)} trend={Number(utilization.toFixed(1))} icon={<TrendingDown className="h-6 w-6" />} />
        <KeyMetricCard title="Total Income" value={currency(totalIncome)} trend={Number(savingRate.toFixed(1))} icon={<TrendingUp className="h-6 w-6" />} />
        <KeyMetricCard title="Remaining Budget" value={currency(remainingBudget)} trend={Number((100 - utilization).toFixed(1))} icon={<AlertTriangle className="h-6 w-6" />} />
      </div>

      {/* Charts area */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <MonthlyIncomeExpensesChart />
          <BudgetVsActualBarChart />
        </div>
        <div className="xl:col-span-1">
          <CategoryDonutChart />
        </div>
      </div>

      {/* Overview + Recent transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TransactionsTable />
        </div>
        <div className="space-y-6">
          <BudgetOverview />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
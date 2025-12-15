import React, { useMemo } from 'react';
import { useBudget } from '../contexts/BudgetContext';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { motion } from 'framer-motion';

const MonthlyIncomeExpensesChart: React.FC = () => {
  const { expenses, income } = useBudget();

  const data = useMemo(() => {
    const months: { label: string; key: string }[] = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toISOString().slice(0, 7);
      months.push({
        label: d.toLocaleDateString('en-US', { month: 'short' }),
        key
      });
    }
    return months.map(({ label, key }) => ({
      name: label,
      income: income.filter(i => i.date.startsWith(key)).reduce((s, i) => s + i.amount, 0),
      expenses: expenses.filter(e => e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0),
    }));
  }, [expenses, income]);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="glass rounded-xl p-6">
      <h2 className="text-xl font-extrabold text-white mb-4">Monthly Income vs Expenses</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
            <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.7)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.7)' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} labelStyle={{ color: 'white' }} />
            <Line type="monotone" dataKey="income" stroke="#34d399" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="expenses" stroke="#f472b6" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default MonthlyIncomeExpensesChart;




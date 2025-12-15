import React, { useMemo } from 'react';
import { useBudget } from '../contexts/BudgetContext';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { motion } from 'framer-motion';

const BudgetVsActualBarChart: React.FC = () => {
  const { budgets } = useBudget();

  const data = useMemo(() => budgets.map(b => ({
    name: b.category,
    budget: b.amount,
    spent: b.spent,
  })), [budgets]);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="glass rounded-xl p-6">
      <h2 className="text-xl font-extrabold text-white mb-4">Budget vs Actual Spending</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
            <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.7)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.7)' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} labelStyle={{ color: 'white' }} />
            <Legend wrapperStyle={{ color: 'white' }} />
            <Bar dataKey="budget" fill="#60a5fa" radius={[8,8,0,0]} />
            <Bar dataKey="spent" fill="#f87171" radius={[8,8,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default BudgetVsActualBarChart;




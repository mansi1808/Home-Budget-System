import React, { useMemo } from 'react';
import { useBudget } from '../contexts/BudgetContext';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { motion } from 'framer-motion';

const COLORS = ['#60a5fa', '#34d399', '#f59e0b', '#f472b6', '#a78bfa', '#22d3ee', '#84cc16', '#fb7185'];

const CategoryDonutChart: React.FC = () => {
  const { budgets } = useBudget();

  const data = useMemo(() => {
    const total = budgets.reduce((s, b) => s + b.spent, 0);
    return budgets.map((b, i) => ({ name: b.category, value: b.spent, pct: total ? (b.spent / total) * 100 : 0, color: COLORS[i % COLORS.length] }));
  }, [budgets]);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="glass rounded-xl p-6">
      <h2 className="text-xl font-extrabold text-white mb-4">Expense Categories</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} labelStyle={{ color: 'white' }} />
            <Legend wrapperStyle={{ color: 'white' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default CategoryDonutChart;




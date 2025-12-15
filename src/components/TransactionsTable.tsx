import React, { useMemo, useState } from 'react';
import { useBudget } from '../contexts/BudgetContext';
import { motion } from 'framer-motion';

const PAGE_SIZE = 8;

const TransactionsTable: React.FC = () => {
  const { expenses, income } = useBudget();
  const [page, setPage] = useState(1);
  const [type, setType] = useState<'all' | 'income' | 'expense'>('all');
  const [query, setQuery] = useState('');

  const all = useMemo(() => {
    const list = [
      ...expenses.map(e => ({ id: e.id, date: e.date, title: e.category, amount: -e.amount, type: 'expense' as const })),
      ...income.map(i => ({ id: i.id, date: i.date, title: i.source, amount: i.amount, type: 'income' as const })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return list;
  }, [expenses, income]);

  const filtered = useMemo(() =>
    all.filter(t =>
      (type === 'all' || t.type === type) &&
      (query === '' || t.title.toLowerCase().includes(query.toLowerCase()))
    ), [all, type, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const view = filtered.slice(start, start + PAGE_SIZE);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="glass rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-extrabold text-white">Recent Transactions</h2>
        <div className="flex items-center gap-2">
          <input
            value={query}
            onChange={e => { setPage(1); setQuery(e.target.value); }}
            placeholder="Search..."
            className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-white placeholder-slate-300 focus:outline-none"
          />
          <select value={type} onChange={e => { setPage(1); setType(e.target.value as any); }} className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-white">
            <option value="all">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-slate-300 border-b border-white/10">
              <th className="py-2 pr-4">Date</th>
              <th className="py-2 pr-4">Title</th>
              <th className="py-2 pr-4 text-right">Amount</th>
              <th className="py-2 pr-4">Type</th>
            </tr>
          </thead>
          <tbody>
            {view.map(t => (
              <tr key={t.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="py-2 pr-4 text-slate-200">{new Date(t.date).toLocaleDateString()}</td>
                <td className="py-2 pr-4 text-white">{t.title}</td>
                <td className={`py-2 pr-4 text-right font-semibold ${t.amount >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{t.amount >= 0 ? '+' : ''}${Math.abs(t.amount).toLocaleString()}</td>
                <td className="py-2 pr-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${t.amount >= 0 ? 'bg-emerald-500/20 text-emerald-200' : 'bg-rose-500/20 text-rose-200'}`}>{t.type}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4 text-slate-300">
        <p className="text-xs">Page {page} of {totalPages}</p>
        <div className="flex gap-2">
          <button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-1 rounded-lg bg-white/10 border border-white/10 text-white disabled:opacity-40">Prev</button>
          <button disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-3 py-1 rounded-lg bg-white/10 border border-white/10 text-white disabled:opacity-40">Next</button>
        </div>
      </div>
    </motion.div>
  );
};

export default TransactionsTable;




import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useBudget } from '../contexts/BudgetContext';

const RecentTransactions: React.FC = () => {
  const { expenses, income } = useBudget();

  // Combine and sort transactions
  const allTransactions = [
    ...expenses.map(expense => ({
      ...expense,
      type: 'expense' as const,
      title: expense.category,
      description: expense.notes
    })),
    ...income.map(inc => ({
      ...inc,
      type: 'income' as const,
      title: inc.source,
      description: 'Income received'
    }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  return (
    <div className="glass rounded-xl p-6">
      <h2 className="text-xl font-extrabold text-white mb-4">Recent Transactions</h2>
      
      <div className="space-y-4">
        {allTransactions.map((transaction) => (
          <div key={transaction.id} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-full ${
                transaction.type === 'income' ? 'bg-green-500/20' : 'bg-red-500/20'
              }`}> 
                {transaction.type === 'income' ? (
                  <ArrowUpRight className="h-4 w-4 text-green-300" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 text-red-300" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{transaction.title}</p>
                <p className="text-xs text-slate-300">{transaction.description}</p>
              </div>
            </div>
            
            <div className="text-right">
              <p className={`text-sm font-semibold ${
                transaction.type === 'income' ? 'text-green-300' : 'text-red-300'
              }`}>
                {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toLocaleString()}
              </p>
              <p className="text-xs text-slate-400">
                {new Date(transaction.date).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>
      
      {allTransactions.length === 0 && (
        <div className="text-center py-8">
          <p className="text-slate-300">No transactions yet.</p>
          <p className="text-sm text-slate-400 mt-1">Start by adding income or expenses!</p>
        </div>
      )}
    </div>
  );
};

export default RecentTransactions;
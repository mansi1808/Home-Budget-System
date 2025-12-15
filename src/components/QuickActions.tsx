import React from 'react';
import { Plus, Target, CreditCard, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const QuickActions: React.FC = () => {
  const actions = [
    {
      title: 'Add Expense',
      description: 'Log a new expense',
      icon: CreditCard,
      href: '/expenses',
      color: 'bg-red-500'
    },
    {
      title: 'Add Income',
      description: 'Record new income',
      icon: TrendingUp,
      href: '/income',
      color: 'bg-green-500'
    },
    {
      title: 'Set Budget',
      description: 'Create budget categories',
      icon: Target,
      href: '/budget',
      color: 'bg-blue-500'
    },
    {
      title: 'View Reports',
      description: 'Analyze your finances',
      icon: Plus,
      href: '/reports',
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="glass rounded-xl p-6">
      <h2 className="text-xl font-extrabold text-white mb-4">Quick Actions</h2>
      
      <div className="grid grid-cols-2 gap-4">
        {actions.map((action, index) => (
          <Link
            key={index}
            to={action.href}
            className="p-4 glass-muted rounded-lg hover:bg-white/10 transition-colors group"
          >
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-full ${action.color} group-hover:scale-110 transition-transform`}>
                <action.icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">{action.title}</h3>
                <p className="text-xs text-slate-300">{action.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
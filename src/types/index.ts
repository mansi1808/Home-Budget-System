export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  year: number;
  amount: number;
  spent: number;
  monthlyAllocation: number;
  createdAt: string;
}

export interface Expense {
  id: string;
  userId: string;
  date: string;
  category: string;
  amount: number;
  notes: string;
  receiptUrl?: string;
  createdAt: string;
}

export interface Income {
  id: string;
  userId: string;
  source: string;
  amount: number;
  date: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'warning' | 'info' | 'success' | 'error';
  seen: boolean;
  createdAt: string;
}

export interface BudgetAnalytics {
  totalBudget: number;
  totalSpent: number;
  totalIncome: number;
  categoryBreakdown: Array<{
    category: string;
    budget: number;
    spent: number;
    percentage: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    budget: number;
    spent: number;
    income: number;
  }>;
}

export interface Investment {
  id: string;
  userId: string;
  symbol: string;
  name: string;
  type: 'stock' | 'etf' | 'crypto' | 'bond' | 'mutual_fund' | 'real_estate';
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
  purchaseDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description?: string;
  totalValue: number;
  totalCost: number;
  dayChange: number;
  dayChangePercent: number;
  totalReturn: number;
  totalReturnPercent: number;
  createdAt: string;
  updatedAt: string;
}

export interface InvestmentTransaction {
  id: string;
  userId: string;
  investmentId: string;
  type: 'buy' | 'sell' | 'dividend';
  quantity: number;
  price: number;
  totalAmount: number;
  date: string;
  notes?: string;
  createdAt: string;
}

export interface MarketData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  lastUpdated: string;
}

export interface PortfolioAnalytics {
  totalValue: number;
  totalCost: number;
  totalReturn: number;
  totalReturnPercent: number;
  dayChange: number;
  dayChangePercent: number;
  assetAllocation: Array<{
    type: string;
    value: number;
    percentage: number;
  }>;
  topPerformers: Array<{
    symbol: string;
    name: string;
    return: number;
    returnPercent: number;
  }>;
  recentTransactions: InvestmentTransaction[];
}
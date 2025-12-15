import api from './api';
import { Investment, PortfolioAnalytics, InvestmentTransaction } from '../types';

export interface InvestmentsAnalyticsResponse {
  holdings: Investment[];
  analytics: PortfolioAnalytics;
}

// Helpers to map snake_case from API to camelCase types
const mapInvestmentFromApi = (i: any): Investment => ({
  id: String(i.id),
  userId: String(i.user_id),
  symbol: i.symbol,
  name: i.name,
  type: i.type,
  quantity: Number(i.quantity),
  purchasePrice: Number(i.purchase_price),
  currentPrice: Number(i.current_price),
  purchaseDate: i.purchase_date,
  notes: i.notes ?? undefined,
  createdAt: i.created_at,
  updatedAt: i.updated_at ?? i.created_at,
});

export const investmentService = {
  async list(): Promise<Investment[]> {
    const { data } = await api.get('/investments');
    return (data as any[]).map(mapInvestmentFromApi);
  },

  async create(payload: Partial<Investment>): Promise<Investment> {
    const { data } = await api.post('/investments', payload);
    return mapInvestmentFromApi(data);
  },

  async update(id: string, payload: Partial<Investment>): Promise<Investment> {
    const { data } = await api.put(`/investments/${id}`, payload);
    return mapInvestmentFromApi(data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/investments/${id}`);
  },

  async analytics(): Promise<InvestmentsAnalyticsResponse> {
    try {
      const { data } = await api.get('/investments-analytics');
      return {
        holdings: (data.holdings as any[]).map(mapInvestmentFromApi),
        analytics: data.analytics as PortfolioAnalytics,
      };
    } catch (err) {
      // Fallback: compute analytics client-side from holdings
      const holdings = await this.list();
      const totalValue = holdings.reduce((s, h) => s + (h.quantity || 0) * (h.currentPrice || 0), 0);
      const totalCost = holdings.reduce((s, h) => s + (h.quantity || 0) * (h.purchasePrice || 0), 0);
      const totalReturn = totalValue - totalCost;
      const dayChange = 0; // Unknown without prev_close; keep 0
      const byType: Record<string, number> = {};
      for (const h of holdings) {
        const v = (h.quantity || 0) * (h.currentPrice || 0);
        byType[h.type] = (byType[h.type] || 0) + v;
      }
      const assetAllocation = Object.entries(byType).map(([type, value]) => ({
        type,
        value,
        percentage: totalValue > 0 ? (value / totalValue) * 100 : 0,
      }));
      return {
        holdings,
        analytics: {
          totalValue,
          totalCost,
          totalReturn,
          totalReturnPercent: totalCost > 0 ? (totalReturn / totalCost) * 100 : 0,
          dayChange,
          dayChangePercent: 0,
          assetAllocation,
          topPerformers: [],
          recentTransactions: [],
        } as PortfolioAnalytics,
      };
    }
  },

  async listTransactions(investmentId: string): Promise<InvestmentTransaction[]> {
    const { data } = await api.get(`/investments/${investmentId}/transactions`);
    return data as InvestmentTransaction[];
  },

  async addTransaction(
    investmentId: string,
    payload: Omit<InvestmentTransaction, 'id' | 'userId' | 'investmentId' | 'createdAt'>
  ): Promise<InvestmentTransaction> {
    const { data } = await api.post(`/investments/${investmentId}/transactions`, payload);
    return data as InvestmentTransaction;
  },
};

export default investmentService;

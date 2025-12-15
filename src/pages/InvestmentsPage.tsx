import React, { useEffect, useState } from 'react';
import { TrendingUp, LineChart, Plus, DollarSign, Pencil, Trash2, Check, X } from 'lucide-react';
import KeyMetricCard from '../components/KeyMetricCard';
import investmentService, { InvestmentsAnalyticsResponse } from '../services/investmentService';
import { Investment } from '../types';

const currency = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);

const defaultForm: Partial<Investment> = {
  symbol: '',
  name: '',
  type: 'stock',
  quantity: 0,
  purchasePrice: 0,
  currentPrice: 0,
  purchaseDate: new Date().toISOString().slice(0, 10),
};

const InvestmentsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [holdings, setHoldings] = useState<Investment[]>([]);
  const [metrics, setMetrics] = useState<InvestmentsAnalyticsResponse['analytics'] | null>(null);
  const [form, setForm] = useState<Partial<Investment>>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<Investment>>({});

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      // Always fetch holdings directly so the list works even if analytics fails
      const list = await investmentService.list();
      setHoldings(list);
      // Try analytics, but don't block if it fails
      investmentService
        .analytics()
        .then(({ analytics }) => setMetrics(analytics))
        .catch(() => {
          // No-op: metrics will remain null; the list still shows
        });
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'Failed to load investments');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (h: Investment) => {
    setEditingId(h.id);
    setEditDraft({
      quantity: h.quantity,
      currentPrice: h.currentPrice,
      purchasePrice: h.purchasePrice,
      notes: h.notes,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft({});
  };

  const saveEdit = async (id: string) => {
    try {
      setSubmitting(true);
      await investmentService.update(id, editDraft);
      cancelEdit();
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'Failed to update investment');
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id: string) => {
    try {
      setSubmitting(true);
      await investmentService.remove(id);
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'Failed to delete investment');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const totalHoldings = holdings.length;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError(null);
      const payload = { ...form } as Partial<Investment>;
      if (!payload.symbol || !payload.name) throw new Error('Symbol and Name are required');
      if (payload.currentPrice === 0) payload.currentPrice = payload.purchasePrice;
      await investmentService.create(payload);
      setForm(defaultForm);
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'Failed to add investment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Investments</h1>
          <p className="text-slate-300">Track portfolio performance and allocations</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KeyMetricCard title="Portfolio Value" value={currency(metrics?.totalValue || 0)} trend={Number((metrics?.totalReturnPercent || 0).toFixed(2))} icon={<DollarSign className="h-6 w-6" />} />
        <KeyMetricCard title="Day Change" value={`${(metrics?.dayChangePercent || 0).toFixed(2)}%`} trend={Number((metrics?.dayChangePercent || 0).toFixed(2))} icon={<LineChart className="h-6 w-6" />} />
        <KeyMetricCard title="Holdings" value={String(totalHoldings)} icon={<TrendingUp className="h-6 w-6" />} />
      </div>

      {/* Allocation overview */}
      <div className="glass rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold text-white">Asset Allocation</h2>
          <span className="text-xs text-slate-300">Based on current values</span>
        </div>
        {metrics?.assetAllocation && metrics.assetAllocation.length > 0 && (metrics.totalValue || 0) > 0 ? (
          <>
            <div className="w-full h-4 rounded-full overflow-hidden border border-white/10 bg-white/5 flex">
              {metrics.assetAllocation
                .filter(a => a.value > 0)
                .map((a, idx) => (
                  <div
                    key={a.type}
                    className="h-full"
                    style={{
                      width: `${a.percentage}%`,
                      background:
                        [
                          'linear-gradient(90deg, #34d39966, #10b98166)',
                          'linear-gradient(90deg, #60a5fa66, #3b82f666)',
                          'linear-gradient(90deg, #f8717166, #ef444466)',
                          'linear-gradient(90deg, #fbbf2466, #f59e0b66)',
                          'linear-gradient(90deg, #a78bfa66, #8b5cf666)',
                          'linear-gradient(90deg, #f472b666, #ec489966)',
                        ][idx % 6],
                    }}
                    title={`${a.type} ${a.percentage.toFixed(1)}%`}
                  />
                ))}
            </div>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
              {metrics.assetAllocation.filter(a => a.value > 0).map((a, idx) => (
                <div key={a.type} className="flex items-center gap-2 text-sm">
                  <span
                    className="inline-block w-3 h-3 rounded"
                    style={{
                      background:
                        [
                          'linear-gradient(90deg, #34d39966, #10b98166)',
                          'linear-gradient(90deg, #60a5fa66, #3b82f666)',
                          'linear-gradient(90deg, #f8717166, #ef444466)',
                          'linear-gradient(90deg, #fbbf2466, #f59e0b66)',
                          'linear-gradient(90deg, #a78bfa66, #8b5cf666)',
                          'linear-gradient(90deg, #f472b666, #ec489966)',
                        ][idx % 6],
                    }}
                  />
                  <span className="text-slate-300 capitalize">{a.type}</span>
                  <span className="ml-auto text-white/90 font-semibold">{a.percentage.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="text-slate-300 text-sm">Add investments to see your allocation.</p>
        )}
      </div>

      {/* Add investment */}
      <div className="glass rounded-xl p-6">
        <h2 className="text-lg font-extrabold text-white mb-4">Add Investment</h2>
        {error && (
          <div className="mb-4 text-rose-300 text-sm">{error}</div>
        )}
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-300 mb-1">Symbol</label>
            <input className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" placeholder="AAPL" value={form.symbol || ''} onChange={(e) => setForm((f) => ({ ...f, symbol: e.target.value.toUpperCase() }))} />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs text-slate-300 mb-1">Name</label>
            <input className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" placeholder="Apple Inc." value={form.name || ''} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-300 mb-1">Type</label>
            <select className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as any }))}>
              <option value="stock">Stock</option>
              <option value="etf">ETF</option>
              <option value="crypto">Crypto</option>
              <option value="bond">Bond</option>
              <option value="mutual_fund">Mutual Fund</option>
              <option value="real_estate">Real Estate</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-300 mb-1">Quantity</label>
            <input type="number" step="0.000001" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" placeholder="0" value={form.quantity ?? 0} onChange={(e) => setForm((f) => ({ ...f, quantity: Number(e.target.value) }))} />
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs text-slate-300 mb-1">Avg Cost</label>
            <input type="number" step="0.000001" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" placeholder="0" value={form.purchasePrice ?? 0} onChange={(e) => setForm((f) => ({ ...f, purchasePrice: Number(e.target.value) }))} />
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs text-slate-300 mb-1">Price</label>
            <input type="number" step="0.000001" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" placeholder="0" value={form.currentPrice ?? 0} onChange={(e) => setForm((f) => ({ ...f, currentPrice: Number(e.target.value) }))} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-300 mb-1">Purchase Date</label>
            <input type="date" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" value={form.purchaseDate as string} onChange={(e) => setForm((f) => ({ ...f, purchaseDate: e.target.value }))} />
          </div>
          <div className="md:col-span-1">
            <button type="submit" disabled={submitting} className="w-full bg-brand-500 hover:bg-brand-400 text-white rounded-lg px-4 py-2 flex items-center gap-2 justify-center disabled:opacity-60">
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
        </form>
      </div>

      {/* Holdings table */}
      <div className="glass rounded-xl p-6">
        <h2 className="text-lg font-extrabold text-white mb-4">Holdings</h2>
        {loading ? (
          <p className="text-slate-300">Loading...</p>
        ) : holdings.length === 0 ? (
          <div className="text-slate-300 text-sm flex items-center justify-between flex-wrap gap-3">
            <p>No holdings yet. Use the form above to add your first investment.</p>
            <button onClick={() => setForm(defaultForm)} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10">Reset Form</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="sticky top-0 bg-slate-900/70 backdrop-blur z-10">
                <tr className="text-left text-slate-300">
                  <th className="py-2 pr-4">Symbol</th>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4 text-right">Qty</th>
                  <th className="py-2 pr-4 text-right">Avg Cost</th>
                  <th className="py-2 pr-4 text-right">Price</th>
                  <th className="py-2 pr-4 text-right">Value</th>
                  <th className="py-2 pr-4 text-right">P/L</th>
                  <th className="py-2 pr-0 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-white/90">
                {holdings.map((h) => {
                  const value = (h.quantity || 0) * (h.currentPrice || 0);
                  const cost = (h.quantity || 0) * (h.purchasePrice || 0);
                  const pl = value - cost;
                  const plPct = cost > 0 ? (pl / cost) * 100 : 0;
                  const isEditing = editingId === h.id;
                  return (
                    <tr key={h.id} className="border-t border-white/10 hover:bg-white/[0.03] transition-colors">
                      <td className="py-2 pr-4 font-bold">{h.symbol}</td>
                      <td className="py-2 pr-4">{h.name}</td>
                      <td className="py-2 pr-4 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.000001"
                            className="w-28 bg-white/5 border border-white/10 rounded px-2 py-1 text-right"
                            value={editDraft.quantity ?? 0}
                            onChange={(e) => setEditDraft((d) => ({ ...d, quantity: Number(e.target.value) }))}
                          />
                        ) : (
                          (h.quantity || 0).toFixed(4)
                        )}
                      </td>
                      <td className="py-2 pr-4 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.000001"
                            className="w-28 bg-white/5 border border-white/10 rounded px-2 py-1 text-right"
                            value={editDraft.purchasePrice ?? 0}
                            onChange={(e) => setEditDraft((d) => ({ ...d, purchasePrice: Number(e.target.value) }))}
                          />
                        ) : (
                          currency(h.purchasePrice || 0)
                        )}
                      </td>
                      <td className="py-2 pr-4 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.000001"
                            className="w-28 bg-white/5 border border-white/10 rounded px-2 py-1 text-right"
                            value={editDraft.currentPrice ?? 0}
                            onChange={(e) => setEditDraft((d) => ({ ...d, currentPrice: Number(e.target.value) }))}
                          />
                        ) : (
                          currency(h.currentPrice || 0)
                        )}
                      </td>
                      <td className="py-2 pr-4 text-right">{currency(value)}</td>
                      <td className={`py-2 pr-4 text-right ${pl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{currency(pl)} ({plPct.toFixed(2)}%)</td>
                      <td className="py-2 pr-0 text-right">
                        {isEditing ? (
                          <div className="flex items-center justify-end gap-2">
                            <button disabled={submitting} onClick={() => saveEdit(h.id)} className="px-2 py-1 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30">
                              <Check className="h-4 w-4" />
                            </button>
                            <button disabled={submitting} onClick={cancelEdit} className="px-2 py-1 rounded bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10">
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <button disabled={submitting} onClick={() => startEdit(h)} className="px-2 py-1 rounded bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10">
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button disabled={submitting} onClick={() => remove(h.id)} className="px-2 py-1 rounded bg-rose-500/20 border border-rose-400/40 text-rose-200 hover:bg-rose-500/30">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvestmentsPage;




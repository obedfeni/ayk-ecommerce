import { useState } from 'react';
import { Phone, Check, X, Package } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { COLORS, BUSINESS } from '@/lib/constants';
import { useOrders, useUpdateOrderStatus } from '@/hooks/useOrders';


const STATUS_VARIANT: Record<string, any> = { pending: 'warning', approved: 'info', completed: 'success', cancelled: 'error' };

export function OrderManager() {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const { data: orders, refetch } = useOrders();
  const updateStatus = useUpdateOrderStatus();

  const filtered = (orders?.data || []).filter((o: any) => {
    if (filter !== 'all' && o.status?.toLowerCase() !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return o.customerName?.toLowerCase().includes(q) || o.phone?.includes(search) || o.reference?.toLowerCase().includes(q);
    }
    return true;
  });

  const update = async (id: number, status: string) => { await updateStatus.mutateAsync({ id, status }); refetch(); };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4">
        <Input label="" placeholder="Search by name, phone, or reference…" value={search} onChange={e => setSearch(e.target.value)} className="md:w-96" />
        <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-3 rounded-xl border border-ayk-border bg-white text-sm font-medium text-ayk-text">
          {['all','pending','approved','completed','cancelled'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>
      {filtered.length === 0 && <div className="text-center py-12 text-ayk-text-muted">No orders found.</div>}
      <div className="space-y-4">
        {filtered.map((o: any) => (
          <Card key={o.id} className="p-4">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-lg" style={{ color: COLORS.text }}>{o.items?.[0]?.productName || 'Unknown Product'}</h4>
                  <Badge variant={STATUS_VARIANT[o.status?.toLowerCase()] || 'primary'}>{o.status}</Badge>
                </div>
                <p className="text-sm text-gray-600">👤 {o.customerName} • 📱 {o.phone}</p>
                <p className="text-sm text-gray-600">📍 {o.location} • 🕐 {new Date(o.timestamp).toLocaleString()}</p>
                <p className="text-xs font-mono mt-1 text-gray-500">Ref: {o.reference}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-2xl font-bold font-serif" style={{ color: COLORS.danger }}>{BUSINESS.currency}{o.amount}</p>
                <div className="flex gap-2 mt-2 justify-end flex-wrap">
                  {o.status === 'Pending' && (
                    <>
                      <Button size="sm" onClick={() => update(o.id, 'Approved')}><Check className="w-4 h-4 mr-1" />Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => update(o.id, 'Cancelled')}><X className="w-4 h-4 mr-1" />Cancel</Button>
                    </>
                  )}
                  {o.status === 'Approved' && <Button size="sm" onClick={() => update(o.id, 'Completed')}><Package className="w-4 h-4 mr-1" />Complete</Button>}
                  <a href={`tel:${o.phone}`}><Button size="sm" variant="secondary"><Phone className="w-4 h-4" /></Button></a>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

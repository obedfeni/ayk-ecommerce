import { useState } from 'react';
import { LayoutDashboard, Package, ShoppingBag, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { COLORS } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';
import { useProducts } from '@/hooks/useProducts';
import { useOrders } from '@/hooks/useOrders';
import { ProductManager } from './ProductManager';
import { OrderManager } from './OrderManager';

interface DashboardProps { onLogout: () => void; }

const TABS = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'products', icon: Package, label: 'Products' },
  { id: 'orders', icon: ShoppingBag, label: 'Orders' },
] as const;

type Tab = typeof TABS[number]['id'];

export function Dashboard({ onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const { logout } = useAuth();
  const { data: products } = useProducts();
  const { data: orders } = useOrders();

  const stats = {
    totalProducts: products?.data?.length || 0,
    totalOrders: orders?.data?.length || 0,
    pendingOrders: orders?.data?.filter((o: any) => o.status === 'Pending').length || 0,
    revenue: orders?.data?.reduce((sum: number, o: any) => sum + (o.amount || 0), 0) || 0,
  };

  const handleLogout = () => { logout(); onLogout(); };

  return (
    <div className="min-h-screen" style={{ background: COLORS.bg }}>
      <nav className="bg-white border-b sticky top-0 z-40" style={{ borderColor: COLORS.border }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <span className="font-serif font-bold text-xl" style={{ color: COLORS.text }}>AYK Admin</span>
              <div className="hidden md:flex gap-1">
                {TABS.map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? 'text-white' : 'hover:bg-gray-100'}`} style={activeTab === tab.id ? { background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark})` } : { color: COLORS.text }}>
                    <tab.icon className="w-4 h-4" />{tab.label}
                  </button>
                ))}
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="w-4 h-4 mr-2" />Logout</Button>
          </div>
          {/* Mobile tabs */}
          <div className="flex md:hidden gap-1 pb-3">
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-lg text-xs font-medium transition-all ${activeTab === tab.id ? 'text-white' : ''}`} style={activeTab === tab.id ? { background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark})` } : { color: COLORS.text }}>
                <tab.icon className="w-4 h-4" />{tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <h2 className="text-2xl font-serif font-bold" style={{ color: COLORS.text }}>Overview</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Products', value: stats.totalProducts, color: COLORS.primary },
                { label: 'Total Orders', value: stats.totalOrders, color: COLORS.primary },
                { label: 'Pending', value: stats.pendingOrders, color: COLORS.accent },
                { label: 'Revenue (GHS)', value: stats.revenue.toLocaleString(), color: COLORS.danger },
              ].map((stat, i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border" style={{ borderColor: COLORS.border }}>
                  <p className="text-sm font-medium mb-1" style={{ color: COLORS.textMuted }}>{stat.label}</p>
                  <p className="text-3xl font-bold font-serif" style={{ color: stat.color }}>{stat.value}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
        {activeTab === 'products' && <ProductManager />}
        {activeTab === 'orders' && <OrderManager />}
      </main>
    </div>
  );
}

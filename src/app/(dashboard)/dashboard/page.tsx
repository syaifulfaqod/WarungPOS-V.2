'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TopNavbar } from '@/components/layout/TopNavbar';
import { StatCard } from '@/components/shared/StatCard';
import { 
  TrendingUp, 
  AlertTriangle, 
  WalletCards, 
  Building2,
  History,
  Package,
  Receipt,
  ArrowDownToLine
} from 'lucide-react';
import { dashboardService, transactionService, authService, activityService } from '@/services';
import { DashboardStats, Transaction, ActivityLog } from '@/types';
import { formatRupiah } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<{name: string, total: number}[]>([]);
  const [recentTrx, setRecentTrx] = useState<Transaction[]>([]);
  const [recentActivities, setRecentActivities] = useState<ActivityLog[]>([]);
  const [userRole, setUserRole] = useState<string>('');

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user?.role === 'Cashier') {
      router.push('/kasir');
      return;
    }
    setUserRole(user?.role || '');

    setStats(dashboardService.getStats());
    setRecentTrx(transactionService.getRecent(5));
    setRecentActivities(activityService.getAll().slice(0, 5));
    setChartData(transactionService.getMonthlySalesChartData(new Date().getFullYear()));
  }, [router]);

  if (!stats) return null;

  return (
    <>
      <TopNavbar title="Overview Dashboard" subtitle="Ringkasan operasional toko Anda hari ini." />
      
      <div className="p-8">
        <div data-tour="dashboard-stats" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div onClick={() => router.push('/laporan')} className="cursor-pointer transition-transform hover:scale-[1.02]">
            <StatCard
              title="PENJUALAN HARI INI"
              value={formatRupiah(stats.totalSalesToday)}
              icon={TrendingUp}
              subtitle="Lihat Laporan"
            />
          </div>
          
          <div onClick={() => router.push('/laporan')} className="cursor-pointer transition-transform hover:scale-[1.02]">
            <StatCard
              title="TRANSAKSI HARI INI"
              value={`${stats.transactionsToday} Struk`}
              icon={Receipt}
              subtitle="Lihat Laporan"
            />
          </div>

          <div onClick={() => router.push('/inventaris?filter=low-stock')} className="cursor-pointer transition-transform hover:scale-[1.02]">
            <StatCard
              title="STOK MENIPIS"
              value={`${stats.lowStockItemsCount} Item`}
              icon={AlertTriangle}
              variant="danger"
              subtitle="Klik untuk Restock"
            />
          </div>
          
          <div onClick={() => router.push('/utang')} className="cursor-pointer transition-transform hover:scale-[1.02]">
            <StatCard
              title="HUTANG AKTIF"
              value={formatRupiah(stats.activeDebtsTotal)}
              icon={WalletCards}
              subtitle="Klik ke Buku Hutang"
            />
          </div>
          
          {userRole === 'Owner' && (
            <div onClick={() => router.push('/laporan')} className="cursor-pointer transition-transform hover:scale-[1.02]">
              <StatCard
                title="ESTIMASI PROFIT"
                value={formatRupiah(stats.estimatedProfit)}
                icon={Building2}
                variant="primary"
                subtitle="Berdasarkan HPP (Kotor)"
              />
            </div>
          )}

          {userRole === 'Owner' && (
            <div onClick={() => router.push('/utang')} className="cursor-pointer transition-transform hover:scale-[1.02]">
              <StatCard
                title="TOTAL CICILAN MASUK"
                value={formatRupiah(stats.totalInstallments)}
                icon={ArrowDownToLine}
                subtitle="Total Uang Masuk"
              />
            </div>
          )}

          <div onClick={() => router.push('/inventaris')} className="cursor-pointer transition-transform hover:scale-[1.02]">
            <StatCard
              title="TOTAL PRODUK"
              value={`${stats.totalProducts} SKU`}
              icon={Package}
              subtitle="Data Inventaris"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2 shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-gray-800">Grafik Penjualan Bulanan ({new Date().getFullYear()})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#888', fontSize: 12 }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#888', fontSize: 12 }}
                      tickFormatter={(val) => `Rp ${val/1000}k`}
                    />
                    <Tooltip 
                      formatter={(value: any) => [formatRupiah(Number(value)), "Total"]}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="total" 
                      stroke="#006d5b" 
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#006d5b', strokeWidth: 0 }}
                      activeDot={{ r: 6, fill: '#006d5b' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="shadow-sm border-gray-100">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base font-bold text-gray-800">5 Transaksi Terakhir</CardTitle>
                <a href="/laporan" className="text-xs font-semibold text-primary hover:underline">Lihat Semua</a>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentTrx.length > 0 ? (
                    recentTrx.map((trx) => {
                      const date = new Date(trx.date);
                      const timeString = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
                      
                      return (
                        <div key={trx.id} className="flex justify-between items-center pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                          <div>
                            <p className="font-semibold text-gray-800 text-sm">{trx.transactionId}</p>
                            <p className="text-xs text-gray-500">{timeString}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-800 text-sm">{formatRupiah(trx.totalAmount)}</p>
                            <span className="inline-block mt-1 px-1.5 py-0.5 bg-gray-100 text-gray-600 text-[9px] font-bold rounded-sm uppercase tracking-wider">
                              {trx.paymentMethod}
                            </span>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-xs text-gray-500 text-center py-4">Belum ada transaksi</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-gray-100">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base font-bold text-gray-800">Aktivitas Terkini</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.length > 0 ? (
                    recentActivities.map((act) => {
                      const date = new Date(act.createdAt);
                      const timeString = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
                      
                      return (
                        <div key={act.id} className="flex justify-between items-start pb-3 border-b border-gray-50 last:border-0 last:pb-0 gap-3">
                          <History className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                          <div className="flex-1">
                            <p className="font-medium text-gray-800 text-xs leading-relaxed">
                              <span className="font-bold">{act.userName}</span> {act.description.toLowerCase()}
                            </p>
                            <p className="text-[10px] text-gray-500 mt-1">{timeString} • {act.module}</p>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-xs text-gray-500 text-center py-4">Belum ada aktivitas</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

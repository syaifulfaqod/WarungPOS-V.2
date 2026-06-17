'use client';

import { useEffect, useState } from 'react';
import { TopNavbar } from '@/components/layout/TopNavbar';
import { StatCard } from '@/components/shared/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TrendingUp, TrendingDown, Landmark, Calendar as CalendarIcon, Printer, FileSpreadsheet, WalletCards, ArrowDownToLine, ChevronLeft, ChevronRight, Activity } from 'lucide-react';
import { transactionService, debtService, customerService, productService } from '@/services';
import { Transaction } from '@/types';
import { formatRupiah } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PrintReportModal } from './PrintReportModal';

type DateFilterMode = 'today' | 'yesterday' | 'week' | 'month' | 'custom';

export default function LaporanPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isCetakModalOpen, setIsCetakModalOpen] = useState(false);
  
  // Date Filtering States
  const [filterMode, setFilterMode] = useState<DateFilterMode>('month');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  
  const [actualStartDate, setActualStartDate] = useState('');
  const [actualEndDate, setActualEndDate] = useState('');
  const [filterLabel, setFilterLabel] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Stats
  const [penjualanTunai, setPenjualanTunai] = useState(0);
  const [penjualanHutang, setPenjualanHutang] = useState(0);
  const [cicilanMasuk, setCicilanMasuk] = useState(0);
  const [piutangAktif, setPiutangAktif] = useState(0);
  const [estimasiProfit, setEstimasiProfit] = useState(0);

  useEffect(() => {
    calculateDateBoundaries();
  }, [filterMode, customStartDate, customEndDate]);

  useEffect(() => {
    if (actualStartDate && actualEndDate) {
      loadData();
    }
  }, [actualStartDate, actualEndDate]);

  const calculateDateBoundaries = () => {
    const now = new Date();
    let start = new Date();
    let end = new Date();
    let label = '';

    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    switch (filterMode) {
      case 'today':
        label = `Hari Ini (${now.toLocaleDateString('id-ID')})`;
        break;
      case 'yesterday':
        start.setDate(start.getDate() - 1);
        end.setDate(end.getDate() - 1);
        label = `Kemarin (${start.toLocaleDateString('id-ID')})`;
        break;
      case 'week':
        start.setDate(start.getDate() - 7);
        label = `7 Hari Terakhir`;
        break;
      case 'month':
        start.setDate(1); // 1st day of current month
        label = `Bulan Ini (${now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })})`;
        break;
      case 'custom':
        if (customStartDate && customEndDate) {
          start = new Date(customStartDate);
          start.setHours(0, 0, 0, 0);
          end = new Date(customEndDate);
          end.setHours(23, 59, 59, 999);
          label = `${start.toLocaleDateString('id-ID')} s/d ${end.toLocaleDateString('id-ID')}`;
        } else {
          // Fallback if not fully selected
          return;
        }
        break;
    }

    setActualStartDate(start.toISOString());
    setActualEndDate(end.toISOString());
    setFilterLabel(label);
  };

  const loadData = () => {
    // 1. Transactions (Tunai + Transfer + QRIS + Hutang)
    let allTrx = transactionService.getFilteredTransactions(actualStartDate, actualEndDate);
    setTransactions(allTrx);

    // Calc tunai (Tunai + QRIS + Transfer)
    const tunai = allTrx.filter(t => t.paymentMethod !== 'Hutang').reduce((sum, t) => sum + t.totalAmount, 0);
    setPenjualanTunai(tunai);

    // Calc hutang
    const hutang = allTrx.filter(t => t.paymentMethod === 'Hutang').reduce((sum, t) => sum + t.totalAmount, 0);
    setPenjualanHutang(hutang);

    // Calc profit (only from transactions within the date range)
    let totalProfit = 0;
    allTrx.forEach(trx => {
      let modal = 0;
      trx.items.forEach(item => {
        const p = productService.getById(item.productId);
        if (p) modal += (p.purchasePrice * item.quantity);
      });
      totalProfit += (trx.totalAmount - modal);
    });
    setEstimasiProfit(totalProfit);

    // 2. Installments (Cicilan)
    const filteredInstallments = debtService.getFilteredInstallments(actualStartDate, actualEndDate);
    const cicilan = filteredInstallments.reduce((sum, i) => sum + i.amountPaid, 0);
    setCicilanMasuk(cicilan);

    // 3. Piutang Aktif (Global snapshot)
    const activePiutang = customerService.getAll().reduce((sum, c) => sum + c.remainingDebt, 0);
    setPiutangAktif(activePiutang);

    setCurrentPage(1);
  };

  const totalPendapatan = penjualanTunai + cicilanMasuk; // Uang yang beneran masuk (Cash-basis)

  // Pagination Logic
  const totalPages = Math.ceil(transactions.length / itemsPerPage);
  const paginatedTrx = transactions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <>
      <TopNavbar showSearch searchPlaceholder="Search..." />
      
      <div className="p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Laporan Keuangan</h2>
            <p className="text-sm text-gray-500">Pantau kinerja finansial dan perputaran uang warung Anda.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white p-1 rounded-lg border shadow-sm">
              <Select value={filterMode} onValueChange={(val: any) => setFilterMode(val)}>
                <SelectTrigger className="w-[160px] border-none shadow-none focus:ring-0">
                  <SelectValue placeholder="Pilih Waktu" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Hari Ini</SelectItem>
                  <SelectItem value="yesterday">Kemarin</SelectItem>
                  <SelectItem value="week">Minggu Ini (7 Hari)</SelectItem>
                  <SelectItem value="month">Bulan Ini</SelectItem>
                  <SelectItem value="custom">Rentang Waktu (Custom)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filterMode === 'custom' && (
              <div className="flex items-center gap-2">
                <Input type="date" value={customStartDate} onChange={e => setCustomStartDate(e.target.value)} className="bg-white" />
                <span className="text-gray-500">-</span>
                <Input type="date" value={customEndDate} onChange={e => setCustomEndDate(e.target.value)} className="bg-white" />
              </div>
            )}

            <Button data-tour="laporan-export" className="gap-2 bg-primary hover:bg-primary/90 h-10 px-6 ml-2" onClick={() => setIsCetakModalOpen(true)}>
              <Printer className="h-4 w-4" /> Cetak / Export
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          <div className="xl:col-span-2">
            <StatCard title="TOTAL PENDAPATAN" value={formatRupiah(totalPendapatan)} icon={Landmark} variant="primary" subtitle="Tunai + Cicilan Masuk" />
          </div>
          <StatCard title="ESTIMASI PROFIT" value={formatRupiah(estimasiProfit)} icon={Activity} />
          <StatCard title="PENJUALAN TUNAI" value={formatRupiah(penjualanTunai)} icon={TrendingUp} />
          <StatCard title="PENJUALAN HUTANG" value={formatRupiah(penjualanHutang)} icon={WalletCards} />
          <StatCard title="PIUTANG AKTIF TOKO" value={formatRupiah(piutangAktif)} icon={TrendingDown} />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Riwayat Transaksi Penjualan</h3>
          </div>
          
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="font-semibold text-gray-600">ID Transaksi</TableHead>
                  <TableHead className="font-semibold text-gray-600">Waktu</TableHead>
                  <TableHead className="font-semibold text-gray-600">Pelanggan</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-right">Nominal</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-center">Metode</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedTrx.length > 0 ? (
                  paginatedTrx.map((trx) => {
                    const dtFormat = (d: string) => {
                      const date = new Date(d);
                      return `${date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })} ${date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
                    };

                    return (
                      <TableRow key={trx.id}>
                        <TableCell className="font-semibold text-gray-800">{trx.transactionId}</TableCell>
                        <TableCell className="text-gray-500">{dtFormat(trx.date)}</TableCell>
                        <TableCell className="text-gray-800">{trx.customerName || 'Pelanggan Umum'}</TableCell>
                        <TableCell className="text-right font-semibold text-gray-800">{formatRupiah(trx.totalAmount)}</TableCell>
                        <TableCell className="text-center">
                          <Badge 
                            variant="secondary" 
                            className={`font-normal ${
                              trx.paymentMethod === 'Hutang' ? 'bg-orange-50 text-orange-600 hover:bg-orange-50' : 
                              trx.paymentMethod === 'Tunai' ? 'bg-green-50 text-green-600 hover:bg-green-50' : 
                              'bg-blue-50 text-blue-600 hover:bg-blue-50'
                            }`}
                          >
                            {trx.paymentMethod}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-gray-500">
                      Tidak ada transaksi pada periode ini.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Menampilkan {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, transactions.length)} dari {transactions.length} transaksi
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isCetakModalOpen && (
        <PrintReportModal 
          onClose={() => setIsCetakModalOpen(false)} 
          dateFilterLabel={filterLabel}
          startDate={actualStartDate}
          endDate={actualEndDate}
          stats={{
            penjualanTunai,
            penjualanHutang,
            cicilanMasuk,
            totalPendapatan,
            piutangAktif,
            estimasiProfit,
            jumlahTransaksi: transactions.length
          }}
        />
      )}
    </>
  );
}

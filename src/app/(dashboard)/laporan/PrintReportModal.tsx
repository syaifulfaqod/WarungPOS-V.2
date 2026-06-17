import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Printer, FileSpreadsheet, Download, Calendar as CalendarIcon, CheckCircle2, X } from 'lucide-react';
import { formatRupiah } from '@/lib/utils';
import * as XLSX from 'xlsx';
import { transactionService, debtService, productService } from '@/services';
import { toast } from 'sonner';

interface PrintReportModalProps {
  onClose: () => void;
  dateFilterLabel: string;
  startDate: string;
  endDate: string;
  stats: {
    penjualanTunai: number;
    penjualanHutang: number;
    cicilanMasuk: number;
    totalPendapatan: number;
    piutangAktif: number;
    estimasiProfit: number;
    jumlahTransaksi: number;
  }
}

export function PrintReportModal({ onClose, dateFilterLabel, startDate, endDate, stats }: PrintReportModalProps) {
  
  const handleExportExcel = () => {
    try {
      if (stats.jumlahTransaksi === 0) {
        toast.error('Gagal Ekspor: Tidak ada data transaksi pada rentang tanggal ini.');
        return;
      }

      // 1. Fetch filtered data from services
      const transactions = transactionService.getFilteredTransactions(startDate, endDate);
      const debts = debtService.getAll().filter(d => {
        const t = new Date(d.transactionDate);
        return t >= new Date(startDate) && t <= new Date(endDate);
      });
      const installments = debtService.getAllInstallments().filter(i => {
        const t = new Date(i.paymentDate);
        return t >= new Date(startDate) && t <= new Date(endDate);
      });

      // 2. Prepare Workbook
      const wb = XLSX.utils.book_new();

      // --- SHEET 1: RINGKASAN KEUANGAN ---
      const summaryData = [
        ['RINGKASAN KEUANGAN WARUNGPOS'],
        ['Periode Laporan', dateFilterLabel],
        ['Tanggal Export', new Date().toLocaleString('id-ID')],
        [],
        ['INDIKATOR', 'NOMINAL'],
        ['Total Penjualan Tunai', stats.penjualanTunai],
        ['Total Penjualan Hutang', stats.penjualanHutang],
        ['Total Cicilan Masuk', stats.cicilanMasuk],
        ['Total Pendapatan (Tunai + Cicilan)', stats.totalPendapatan],
        ['Estimasi Profit', stats.estimasiProfit],
        ['Piutang Aktif', stats.piutangAktif],
        ['Jumlah Transaksi', stats.jumlahTransaksi]
      ];
      const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
      wsSummary['!cols'] = [{ wch: 35 }, { wch: 25 }];
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan Keuangan');

      // --- SHEET 2: RIWAYAT PENJUALAN ---
      const salesData = transactions.map(t => {
        // Hitung estimasi modal
        const modal = t.items.reduce((sum, item) => {
            const product = productService.getById(item.productId);
            return sum + (product ? product.purchasePrice * item.quantity : 0);
        }, 0);
        
        return {
          'Tanggal': new Date(t.date).toLocaleString('id-ID'),
          'Nomor Invoice': t.transactionId,
          'Kasir': t.cashierName || 'Kasir',
          'Pelanggan': t.customerName || 'Pelanggan Umum',
          'Jumlah Item': t.items.reduce((sum, i) => sum + i.quantity, 0),
          'Total Modal': modal,
          'Total Penjualan': t.totalAmount,
          'Estimasi Profit': t.totalAmount - modal,
          'Metode Pembayaran': t.paymentMethod,
          'Status': t.paymentMethod === 'Hutang' ? 'HUTANG' : 'LUNAS'
        };
      });
      const wsSales = XLSX.utils.json_to_sheet(salesData);
      wsSales['!cols'] = [{ wch: 20 }, { wch: 25 }, { wch: 15 }, { wch: 25 }, { wch: 12 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, wsSales, 'Riwayat Penjualan');

      // --- SHEET 3: DATA HUTANG ---
      const debtsData = debts.map(d => ({
        'Tanggal': new Date(d.transactionDate).toLocaleString('id-ID'),
        'ID Hutang': d.id,
        'ID Pelanggan': d.customerId,
        'Total Hutang': d.totalAmount,
        'Sudah Dibayar': d.amountPaid,
        'Sisa Hutang': d.remainingAmount,
        'Status': d.status
      }));
      const wsDebts = XLSX.utils.json_to_sheet(debtsData);
      wsDebts['!cols'] = [{ wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 15 }];
      XLSX.utils.book_append_sheet(wb, wsDebts, 'Data Hutang');

      // --- SHEET 4: DATA CICILAN ---
      const instData = installments.map(i => ({
        'Tanggal Bayar': new Date(i.paymentDate).toLocaleString('id-ID'),
        'ID Cicilan': i.id,
        'ID Hutang': i.debtId,
        'Nominal Bayar': i.amountPaid,
        'Sisa Hutang': i.remainingDebt,
        'Catatan': i.notes || '-'
      }));
      const wsInst = XLSX.utils.json_to_sheet(instData);
      wsInst['!cols'] = [{ wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 18 }, { wch: 18 }, { wch: 30 }];
      XLSX.utils.book_append_sheet(wb, wsInst, 'Data Cicilan');

      // 3. Generate Filename
      const safeLabel = dateFilterLabel.replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `Laporan-Keuangan_${safeLabel}.xlsx`;

      // 4. Export File
      XLSX.writeFile(wb, filename);
      toast.success('Laporan Excel berhasil diunduh!');
      onClose();
    } catch (err: any) {
      toast.error('Gagal membuat file Excel: ' + err.message);
    }
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] md:max-w-[900px] lg:max-w-[1100px] xl:max-w-[1200px] p-0 overflow-hidden bg-gray-50 flex flex-col max-h-[90vh]">
        <DialogHeader className="px-8 py-6 bg-white border-b sticky top-0 z-10 shrink-0 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 p-3 rounded-xl text-primary hidden md:block">
              <Printer className="h-6 w-6" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black text-gray-800">Cetak Laporan Keuangan</DialogTitle>
              <div className="flex items-center gap-2 mt-2">
                <CalendarIcon className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-semibold text-gray-600">{dateFilterLabel}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Button variant="outline" className="h-12 border-gray-300 font-bold hidden md:flex" onClick={() => toast.info('Fitur PDF sedang disempurnakan')}>
              <Download className="w-4 h-4 mr-2" /> PDF
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white font-black h-12 flex-1 md:flex-none px-6" onClick={handleExportExcel}>
              <FileSpreadsheet className="w-5 h-5 mr-2" /> Export Excel
            </Button>
            <Button variant="ghost" className="h-12 w-12 p-0" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 md:p-10 flex flex-col items-center">
          <div className="w-full max-w-[900px] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Document Header */}
            <div className="p-8 border-b-4 border-gray-800 flex flex-col md:flex-row justify-between md:items-end gap-4 bg-gray-50">
              <div>
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">LAPORAN KEUANGAN</h1>
                <p className="text-lg text-gray-600 font-semibold mt-1">WarungPOS</p>
              </div>
              <div className="text-left md:text-right">
                <p className="text-sm text-gray-500 font-semibold uppercase tracking-wider mb-1">Periode Laporan</p>
                <p className="font-bold text-gray-800 bg-white px-4 py-2 rounded-lg border inline-block">{dateFilterLabel}</p>
              </div>
            </div>

            {/* Document Body */}
            <div className="p-8 space-y-8">
              
              <section>
                <h2 className="text-base font-black text-gray-800 border-b-2 border-gray-100 pb-2 mb-6 uppercase tracking-wider flex items-center gap-2">
                  <div className="w-2 h-6 bg-primary rounded-full"></div>
                  Ringkasan Kinerja
                </h2>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Total Penjualan Tunai</p>
                    <p className="text-xl font-black text-gray-800">{formatRupiah(stats.penjualanTunai)}</p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-xl border border-orange-100">
                    <p className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-1">Total Penjualan Hutang</p>
                    <p className="text-xl font-black text-orange-700">{formatRupiah(stats.penjualanHutang)}</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-xl border border-green-100">
                    <p className="text-xs font-bold text-green-700 uppercase tracking-wider mb-1">Pemasukan Cicilan</p>
                    <p className="text-xl font-black text-green-700">{formatRupiah(stats.cicilanMasuk)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-primary/5 p-6 rounded-2xl border border-primary/20 flex flex-col justify-center relative overflow-hidden">
                    <div className="relative z-10">
                      <span className="text-sm text-primary font-bold uppercase tracking-wider mb-2 block">Total Pendapatan (Uang Masuk)</span>
                      <span className="text-4xl font-black text-primary">{formatRupiah(stats.totalPendapatan)}</span>
                    </div>
                    <div className="absolute -right-4 -bottom-4 opacity-5">
                      <FileSpreadsheet className="w-32 h-32" />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                     <div className="flex justify-between items-center p-4 bg-white border rounded-xl shadow-sm">
                      <span className="text-gray-600 font-semibold text-sm uppercase">Estimasi Profit Laba</span>
                      <span className="font-black text-green-600 text-lg">+{formatRupiah(stats.estimasiProfit)}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-red-50 border border-red-100 rounded-xl shadow-sm">
                      <span className="text-red-600 font-semibold text-sm uppercase">Total Piutang Aktif Toko</span>
                      <span className="font-black text-red-700 text-lg">{formatRupiah(stats.piutangAktif)}</span>
                    </div>
                  </div>
                </div>
              </section>

              <div className="pt-8 mt-8 border-t-2 border-gray-100 border-dashed text-center flex flex-col items-center">
                <CheckCircle2 className="w-8 h-8 text-green-500 mb-2" />
                <h3 className="font-bold text-gray-800">Laporan Siap Diekspor</h3>
                <p className="text-sm text-gray-500 max-w-md mt-1">Data yang diekspor ke Excel mencakup 4 lembar (sheet) rapi berisi transaksi, hutang, dan cicilan khusus pada periode ini.</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

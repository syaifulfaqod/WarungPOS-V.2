'use client';

import { useEffect, useState } from 'react';
import { TopNavbar } from '@/components/layout/TopNavbar';
import { StatCard } from '@/components/shared/StatCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, WalletCards, Users, ArrowDownToLine, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { customerService, debtService } from '@/services';
import { Customer } from '@/types';
import { formatRupiah } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CustomerDetailModal } from './CustomerDetailModal';

type DateFilter = 'all' | 'today' | 'week' | 'month';
type StatusFilter = 'Semua' | 'Belum Dibayar' | 'Dicicil' | 'Lunas';

export default function UtangPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('month');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Semua');
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [dateFilter, statusFilter, searchTerm]);

  const loadData = () => {
    const filtered = customerService.getFilteredCustomers(dateFilter, statusFilter, searchTerm);
    setCustomers(filtered);
    setCurrentPage(1);
  };

  // Pagination
  const totalPages = Math.ceil(customers.length / itemsPerPage);
  const paginatedCustomers = customers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Summary Cards Data (Respects current filters)
  const totalPelanggan = customers.length;
  const totalPiutang = customers.reduce((sum, c) => sum + c.remainingDebt, 0);
  
  // Calculate total installments this month (globally)
  const allInstallments = debtService.getAll().flatMap(d => debtService.getInstallmentsByDebtId(d.id));
  const cicilanBulanIni = allInstallments.filter(i => {
    const d = new Date(i.paymentDate);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).reduce((sum, i) => sum + i.amountPaid, 0);

  return (
    <>
      <TopNavbar />
      
      <div className="p-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800">Buku Hutang Pelanggan</h2>
          <p className="text-sm text-gray-500">Kelola piutang pelanggan dan riwayat cicilan.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="TOTAL PELANGGAN"
            value={totalPelanggan.toString()}
            icon={Users}
          />
          <StatCard
            title="TOTAL PIUTANG BERJALAN"
            value={formatRupiah(totalPiutang)}
            icon={WalletCards}
            variant="primary"
          />
          <StatCard
            title="TOTAL CICILAN BULAN INI"
            value={formatRupiah(cicilanBulanIni)}
            icon={ArrowDownToLine}
          />
        </div>

        <div data-tour="hutang-list" className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4 bg-gray-50/50">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Cari Nama, WA, atau Alamat..." 
                className="pl-9 bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <Select value={statusFilter} onValueChange={(val: any) => setStatusFilter(val)}>
                <SelectTrigger className="w-[160px] bg-white">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Semua">Semua Status</SelectItem>
                  <SelectItem value="Belum Dibayar">Belum Dibayar</SelectItem>
                  <SelectItem value="Dicicil">Dicicil</SelectItem>
                  <SelectItem value="Lunas">Lunas</SelectItem>
                </SelectContent>
              </Select>

              <Select value={dateFilter} onValueChange={(val: any) => setDateFilter(val)}>
                <SelectTrigger className="w-[160px] bg-white">
                  <SelectValue placeholder="Waktu" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Waktu</SelectItem>
                  <SelectItem value="today">Hari Ini</SelectItem>
                  <SelectItem value="week">Minggu Ini</SelectItem>
                  <SelectItem value="month">Bulan Ini</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="font-semibold text-gray-600">Pelanggan</TableHead>
                  <TableHead className="font-semibold text-gray-600">Kontak & Alamat</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-right">Total Hutang</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-right">Sisa Hutang</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-center">Status</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-center">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedCustomers.length > 0 ? (
                  paginatedCustomers.map((customer) => {
                    let status: StatusFilter = 'Belum Dibayar';
                    if (customer.remainingDebt === 0) status = 'Lunas';
                    else if (customer.remainingDebt < customer.totalDebt) status = 'Dicicil';

                    return (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <div className="font-semibold text-gray-800">{customer.name}</div>
                          <div className="text-xs text-gray-500 mt-0.5">Mulai: {new Date(customer.createdAt).toLocaleDateString('id-ID')}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-gray-700">{customer.whatsapp}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{customer.address}</div>
                        </TableCell>
                        <TableCell className="text-right text-gray-600">{formatRupiah(customer.totalDebt)}</TableCell>
                        <TableCell className="text-right font-bold text-gray-800">{formatRupiah(customer.remainingDebt)}</TableCell>
                        <TableCell className="text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            status === 'Belum Dibayar' ? 'bg-red-50 text-red-600' :
                            status === 'Dicicil' ? 'bg-orange-50 text-orange-600' :
                            'bg-green-50 text-green-600'
                          }`}>
                            {status}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Button 
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedCustomerId(customer.id)}
                            className="text-primary hover:text-primary/90"
                          >
                            Lihat Detail
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-gray-500">
                      Tidak ada data pelanggan yang sesuai dengan filter.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t flex items-center justify-between bg-gray-50">
              <span className="text-sm text-gray-500">
                Menampilkan {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, customers.length)} dari {customers.length}
              </span>
              <div className="flex gap-1">
                <Button variant="outline" size="icon" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center px-4 text-sm font-medium">
                  Halaman {currentPage} dari {totalPages}
                </div>
                <Button variant="outline" size="icon" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedCustomerId && (
        <CustomerDetailModal 
          customerId={selectedCustomerId} 
          onClose={() => {
            setSelectedCustomerId(null);
            loadData(); // Refresh list to get updated remaining debts
          }} 
        />
      )}
    </>
  );
}

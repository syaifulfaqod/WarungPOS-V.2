import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { customerService, debtService } from '@/services';
import { Customer, DebtTransaction, Installment } from '@/types';
import { formatRupiah } from '@/lib/utils';
import { Printer, ArrowDownToLine, CheckCircle2, ChevronLeft, ChevronRight, LayoutDashboard, ListTodo, ReceiptText, FileText, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface CustomerDetailModalProps {
  customerId: string;
  onClose: () => void;
}

export function CustomerDetailModal({ customerId, onClose }: CustomerDetailModalProps) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [debts, setDebts] = useState<DebtTransaction[]>([]);
  const [installments, setInstallments] = useState<Installment[]>([]);
  
  // Pagination States
  const [debtPage, setDebtPage] = useState(1);
  const [instPage, setInstPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Global Installment Modal States
  const [showGlobalInstallmentForm, setShowGlobalInstallmentForm] = useState(false);
  const [selectedDebtIdForPayment, setSelectedDebtIdForPayment] = useState<string | null>(null);
  const [amountInput, setAmountInput] = useState('');
  const [notesInput, setNotesInput] = useState('');

  useEffect(() => {
    loadCustomerData();
  }, [customerId]);

  const loadCustomerData = () => {
    const cust = customerService.getById(customerId);
    if (!cust) {
      onClose();
      return;
    }
    setCustomer(cust);

    const d = debtService.getByCustomerId(customerId);
    setDebts(d);
    
    const i = debtService.getInstallmentsByCustomerId(customerId);
    setInstallments(i);
  };

  const activeDebts = debts.filter(d => d.remainingAmount > 0).sort((a, b) => new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime());

  const openGlobalPaymentModal = () => {
    if (activeDebts.length === 0) {
      toast.error('Tidak ada tagihan hutang yang aktif!');
      return;
    }
    setSelectedDebtIdForPayment(activeDebts[0].id); // Default to oldest unpaid
    setAmountInput('');
    setNotesInput('');
    setShowGlobalInstallmentForm(true);
  };

  const handlePayInstallment = () => {
    if (!selectedDebtIdForPayment) return;
    
    const amount = parseInt(amountInput.replace(/\D/g, '')) || 0;
    if (amount <= 0) {
      toast.error('Jumlah cicilan harus lebih dari 0!');
      return;
    }

    const debt = debts.find(d => d.id === selectedDebtIdForPayment);
    if (debt && amount > debt.remainingAmount) {
      toast.error('Jumlah cicilan tidak boleh melebihi sisa hutang!');
      return;
    }
    
    // Strict Validation: Ensure the debt belongs to the current customer context
    if (debt && debt.customerId !== customerId) {
      toast.error('Gagal: Integritas data tidak valid. Transaksi bukan milik pelanggan ini!');
      return;
    }

    try {
      debtService.addInstallment(selectedDebtIdForPayment, amount, notesInput);
      toast.success('Cicilan berhasil ditambahkan!');
      setAmountInput('');
      setNotesInput('');
      setShowGlobalInstallmentForm(false);
      setSelectedDebtIdForPayment(null);
      loadCustomerData(); // refresh data
    } catch (err: any) {
      toast.error(err.message || 'Gagal menambahkan cicilan');
    }
  };

  const applyQuickPayment = (percentage: number) => {
    const debt = debts.find(d => d.id === selectedDebtIdForPayment);
    if (!debt) return;
    
    let calcAmount = 0;
    if (percentage === 100) {
      calcAmount = debt.remainingAmount;
    } else {
      calcAmount = Math.floor(debt.remainingAmount * (percentage / 100));
    }
    setAmountInput(new Intl.NumberFormat('id-ID').format(calcAmount));
  };

  if (!customer) return null;

  // Pagination Logic
  const paginatedDebts = debts.slice((debtPage - 1) * ITEMS_PER_PAGE, debtPage * ITEMS_PER_PAGE);
  const totalDebtPages = Math.ceil(debts.length / ITEMS_PER_PAGE);

  const paginatedInst = installments.slice((instPage - 1) * ITEMS_PER_PAGE, instPage * ITEMS_PER_PAGE);
  const totalInstPages = Math.ceil(installments.length / ITEMS_PER_PAGE);

  // Selected Debt for Installment Modal Preview
  const selectedDebt = selectedDebtIdForPayment ? debts.find(d => d.id === selectedDebtIdForPayment) : null;
  const parsedAmountInput = parseInt(amountInput.replace(/\D/g, '')) || 0;
  const newRemainingPreview = selectedDebt ? Math.max(0, selectedDebt.remainingAmount - parsedAmountInput) : 0;

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] md:max-w-[900px] lg:max-w-[1100px] xl:max-w-[1200px] p-0 overflow-hidden bg-gray-50 flex flex-col max-h-[90vh]">
        {/* Header section with Global Actions */}
        <DialogHeader className="px-8 py-6 bg-white border-b sticky top-0 z-10 shrink-0 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <DialogTitle className="text-3xl font-bold text-gray-800">{customer.name}</DialogTitle>
              {customer.remainingDebt === 0 ? (
                <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full flex items-center gap-1 uppercase tracking-wider">
                  <CheckCircle2 className="w-3 h-3"/> Lunas
                </span>
              ) : (
                <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full uppercase tracking-wider">
                  Tunggakan Aktif
                </span>
              )}
            </div>
            <DialogDescription className="text-gray-500 mt-2 text-sm flex items-center gap-4">
              <span className="flex items-center gap-1 text-gray-600 font-medium">📱 {customer.whatsapp}</span>
              <span className="flex items-center gap-1 text-gray-600 font-medium">📍 {customer.address}</span>
            </DialogDescription>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-500">Total Piutang Berjalan</p>
              <p className="text-xl font-bold text-gray-800">{formatRupiah(customer.totalDebt)}</p>
            </div>
            <div className="text-right bg-red-50 px-4 py-2 rounded-lg border border-red-100 min-w-[180px]">
              <p className="text-sm font-semibold text-red-600">Sisa Hutang Aktif</p>
              <p className="text-2xl font-black text-red-600">{formatRupiah(customer.remainingDebt)}</p>
            </div>
            
            <div className="h-12 w-px bg-gray-200 mx-2 hidden lg:block"></div>
            
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <Button onClick={openGlobalPaymentModal} className="bg-orange-500 hover:bg-orange-600 text-white font-bold h-12 px-6">
                  <ArrowDownToLine className="w-5 h-5 mr-2" /> Bayar Cicilan
                </Button>
                <Button variant="outline" className="h-12 border-gray-300">
                  <Printer className="w-5 h-5" />
                </Button>
                <Button variant="ghost" onClick={onClose} className="h-12">
                  Tutup
                </Button>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col p-6">
          <Tabs defaultValue="ringkasan" className="h-full flex flex-col bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b flex items-center shrink-0">
              <TabsList className="bg-gray-100 p-1 rounded-lg">
                <TabsTrigger value="ringkasan" className="font-semibold px-6 py-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <LayoutDashboard className="w-4 h-4 mr-2" /> Ringkasan
                </TabsTrigger>
                <TabsTrigger value="hutang" className="font-semibold px-6 py-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <ListTodo className="w-4 h-4 mr-2" /> Riwayat Hutang
                </TabsTrigger>
                <TabsTrigger value="cicilan" className="font-semibold px-6 py-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <ReceiptText className="w-4 h-4 mr-2" /> Riwayat Cicilan
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              
              {/* TAB 1: RINGKASAN */}
              <TabsContent value="ringkasan" className="mt-0 outline-none h-full">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-gray-500 uppercase tracking-wider">Total Transaksi Hutang</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-black text-gray-800">{debts.length} <span className="text-base font-medium text-gray-500 normal-case">transaksi</span></div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-gray-500 uppercase tracking-wider">Total Nominal Hutang</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-black text-gray-800">{formatRupiah(customer.totalDebt)}</div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-gray-500 uppercase tracking-wider">Total Cicilan Masuk</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-black text-green-600">{formatRupiah(customer.totalDebt - customer.remainingDebt)}</div>
                      <p className="text-sm text-gray-500 mt-1">Dari {installments.length} pembayaran</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-red-50 border-red-100 lg:col-span-2">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-red-600 uppercase tracking-wider">Sisa Hutang Aktif</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-black text-red-600">{formatRupiah(customer.remainingDebt)}</div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-bold text-gray-500 uppercase tracking-wider">Transaksi Terakhir</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {debts.length > 0 ? (
                        <div>
                          <div className="text-xl font-bold text-gray-800">
                            {new Date(debts[0].transactionDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            {new Date(debts[0].transactionDate).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                          </p>
                        </div>
                      ) : (
                        <div className="text-gray-400 font-medium">Belum ada riwayat</div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* TAB 2: RIWAYAT HUTANG */}
              <TabsContent value="hutang" className="mt-0 outline-none">
                {debts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <FileText className="w-16 h-16 mb-4 text-gray-200" />
                    <p className="text-lg font-medium">Belum ada riwayat belanja hutang.</p>
                  </div>
                ) : (
                  <div className="bg-white border rounded-xl overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[1000px]">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">Invoice</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">Tanggal</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs w-[30%]">Produk</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs text-right">Total Belanja</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs text-right">Sudah Dibayar</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs text-right">Sisa Hutang</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs text-center">Status</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {paginatedDebts.map(debt => (
                          <tr key={debt.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 font-mono text-sm text-gray-500 align-top">
                              INV-{debt.id.substring(3, 9).toUpperCase()}
                            </td>
                            <td className="px-6 py-4 align-top">
                              <div className="font-bold text-gray-800">
                                {new Date(debt.transactionDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </div>
                              <div className="text-xs text-gray-500">
                                {new Date(debt.transactionDate).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </td>
                            <td className="px-6 py-4 align-top">
                              <div className="space-y-1">
                                {debt.products.map((p, idx) => (
                                  <div key={idx} className="text-sm">
                                    <span className="font-semibold text-gray-800">{p.name}</span>
                                    <span className="text-gray-500 ml-1">({p.quantity}x)</span>
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right align-top font-bold text-gray-800">{formatRupiah(debt.totalAmount)}</td>
                            <td className="px-6 py-4 text-right align-top font-semibold text-green-600">{formatRupiah(debt.amountPaid)}</td>
                            <td className="px-6 py-4 text-right align-top">
                              <span className={`font-bold ${debt.remainingAmount > 0 ? 'text-red-600' : 'text-gray-800'}`}>
                                {formatRupiah(debt.remainingAmount)}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center align-top">
                              <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${
                                debt.status === 'Belum Dibayar' ? 'bg-red-100 text-red-700' :
                                debt.status === 'Dicicil' ? 'bg-orange-100 text-orange-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {debt.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-center align-top">
                              {debt.remainingAmount > 0 ? (
                                <Button size="sm" className="bg-orange-100 text-orange-700 hover:bg-orange-200" onClick={() => {
                                  setSelectedDebtIdForPayment(debt.id);
                                  setAmountInput('');
                                  setNotesInput('');
                                  setShowGlobalInstallmentForm(true);
                                }}>Bayar</Button>
                              ) : (
                                <span className="text-xs text-gray-400 font-medium">Lunas</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    
                    {totalDebtPages > 1 && (
                      <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50">
                        <span className="text-sm text-gray-500 font-medium">Halaman {debtPage} dari {totalDebtPages}</span>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => setDebtPage(p => Math.max(1, p - 1))} disabled={debtPage === 1}>
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setDebtPage(p => Math.min(totalDebtPages, p + 1))} disabled={debtPage === totalDebtPages}>
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>

              {/* TAB 3: RIWAYAT CICILAN */}
              <TabsContent value="cicilan" className="mt-0 outline-none">
                {installments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <ReceiptText className="w-16 h-16 mb-4 text-gray-200" />
                    <p className="text-lg font-medium">Belum ada riwayat cicilan masuk.</p>
                  </div>
                ) : (
                  <div className="bg-white border rounded-xl overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">Tanggal Pembayaran</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">Invoice Terkait</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs text-right">Nominal Cicilan</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs text-right">Sisa Setelah Bayar</th>
                          <th className="px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">Catatan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {paginatedInst.map(inst => (
                          <tr key={inst.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 align-top">
                              <div className="font-bold text-gray-800">
                                {new Date(inst.paymentDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </div>
                              <div className="text-xs text-gray-500">
                                {new Date(inst.paymentDate).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </td>
                            <td className="px-6 py-4 font-mono text-sm text-gray-500 align-top">
                              INV-{inst.debtId.substring(3, 9).toUpperCase()}
                            </td>
                            <td className="px-6 py-4 text-right align-top font-black text-green-600 text-lg">
                              +{formatRupiah(inst.amountPaid)}
                            </td>
                            <td className="px-6 py-4 text-right align-top font-semibold text-gray-800">
                              {formatRupiah(inst.remainingDebt)}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600 italic align-top">
                              {inst.notes || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {totalInstPages > 1 && (
                      <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50">
                        <span className="text-sm text-gray-500 font-medium">Halaman {instPage} dari {totalInstPages}</span>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => setInstPage(p => Math.max(1, p - 1))} disabled={instPage === 1}>
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setInstPage(p => Math.min(totalInstPages, p + 1))} disabled={instPage === totalInstPages}>
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Global Installment Modal (2-Step) */}
        <Dialog open={showGlobalInstallmentForm} onOpenChange={setShowGlobalInstallmentForm}>
          <DialogContent className="max-w-[95vw] md:max-w-[900px] lg:max-w-[1100px] xl:max-w-[1200px] p-0 overflow-hidden bg-gray-50 flex flex-col max-h-[90vh]">
            <div className="px-8 py-6 border-b bg-white flex justify-between items-center shrink-0 shadow-sm sticky top-0 z-10">
              <div>
                <DialogTitle className="font-black text-2xl text-gray-800">Bayar Cicilan</DialogTitle>
                <DialogDescription className="text-sm font-medium text-gray-500 mt-1">Pilih invoice dan masukkan nominal cicilan</DialogDescription>
              </div>
              <div className="p-3 bg-orange-100 text-orange-600 rounded-full hidden md:block">
                <ArrowDownToLine className="w-6 h-6" />
              </div>
            </div>
            
            <div className="p-6 md:p-8 space-y-8 overflow-y-auto flex-1 bg-white">
                
                {/* STEP 1: Select Invoice */}
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-3 uppercase tracking-wider">1. Pilih Transaksi (Invoice) Aktif</label>
                  <div className="relative">
                    <select 
                      className="w-full h-14 pl-4 pr-10 border border-gray-300 rounded-lg appearance-none bg-white font-medium text-gray-800 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                      value={selectedDebtIdForPayment || ''}
                      onChange={(e) => {
                        setSelectedDebtIdForPayment(e.target.value);
                        setAmountInput('');
                      }}
                    >
                      {activeDebts.map(d => (
                        <option key={d.id} value={d.id}>
                          {new Date(d.transactionDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })} — 
                          INV-{d.id.substring(3, 9).toUpperCase()} — 
                          Sisa Hutang: {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(d.remainingAmount)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none w-5 h-5" />
                  </div>
                </div>

                {/* Selected Debt Details */}
                {selectedDebt && (
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 font-semibold mb-1">Invoice</p>
                        <p className="font-bold text-gray-800">INV-{selectedDebt.id.substring(3, 9).toUpperCase()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 font-semibold mb-1">Total Hutang</p>
                        <p className="font-bold text-gray-800">{formatRupiah(selectedDebt.totalAmount)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 font-semibold mb-1">Telah Dibayar</p>
                        <p className="font-bold text-green-600">{formatRupiah(selectedDebt.amountPaid)}</p>
                      </div>
                      <div className="bg-red-50 -m-2 p-2 rounded-lg border border-red-100">
                        <p className="text-xs text-red-600 font-bold mb-1">Sisa Hutang</p>
                        <p className="font-black text-red-600">{formatRupiah(selectedDebt.remainingAmount)}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: Input Nominal */}
                {selectedDebt && (
                  <div>
                    <label className="text-sm font-bold text-gray-700 block mb-3 uppercase tracking-wider">2. Nominal Cicilan <span className="text-red-500">*</span></label>
                    
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      <Button variant="outline" className="font-bold bg-white" onClick={() => applyQuickPayment(25)}>25%</Button>
                      <Button variant="outline" className="font-bold bg-white" onClick={() => applyQuickPayment(50)}>50%</Button>
                      <Button variant="outline" className="font-bold bg-white" onClick={() => applyQuickPayment(75)}>75%</Button>
                      <Button variant="outline" className="font-bold bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100" onClick={() => applyQuickPayment(100)}>LUNAS</Button>
                    </div>

                    <div className="relative mb-6">
                      <span className="absolute left-6 top-1/2 -translate-y-1/2 font-bold text-gray-500 text-xl">Rp</span>
                      <Input 
                        value={amountInput}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          setAmountInput(new Intl.NumberFormat('id-ID').format(parseInt(val) || 0));
                        }}
                        className="pl-16 h-16 text-3xl font-black text-gray-800 focus-visible:ring-orange-500 bg-white shadow-inner"
                        placeholder="0"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-bold text-gray-700 block mb-2">Catatan (Opsional)</label>
                      <Input 
                        value={notesInput}
                        onChange={(e) => setNotesInput(e.target.value)}
                        placeholder="Contoh: Pembayaran melalui transfer bank..."
                        className="bg-white h-12"
                      />
                    </div>
                  </div>
                )}

                {/* Preview After */}
                {selectedDebt && (
                  <div className="pt-6 border-t border-dashed border-gray-200">
                    <div className="flex justify-between items-center text-gray-600 mb-2">
                      <span className="font-bold text-sm uppercase tracking-wider">Sisa Hutang Baru:</span>
                      <span className="font-black text-2xl text-gray-800">{formatRupiah(newRemainingPreview)}</span>
                    </div>
                    {newRemainingPreview === 0 && parsedAmountInput > 0 && parsedAmountInput <= selectedDebt.remainingAmount && (
                      <div className="flex items-center justify-center gap-2 mt-3 text-green-700 text-sm font-bold py-3 bg-green-50 rounded-lg border border-green-200">
                        <CheckCircle2 className="w-5 h-5" /> TRANSAKSI INI AKAN LUNAS
                      </div>
                    )}
                    {parsedAmountInput > selectedDebt.remainingAmount && (
                      <div className="text-center text-sm text-red-600 mt-3 font-bold bg-red-50 py-3 rounded-lg border border-red-200">
                        ⚠️ Nominal melebihi sisa hutang!
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="px-8 py-5 bg-gray-50 border-t flex justify-end gap-4 shrink-0">
                <Button variant="outline" className="font-bold h-12 px-6" onClick={() => setShowGlobalInstallmentForm(false)}>Batal</Button>
                <Button 
                  onClick={handlePayInstallment} 
                  disabled={!selectedDebt || parsedAmountInput <= 0 || parsedAmountInput > selectedDebt.remainingAmount}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-black h-12 px-8 text-lg"
                >
                  Simpan Cicilan
                </Button>
              </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}

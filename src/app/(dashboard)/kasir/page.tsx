'use client';

import { useEffect, useState } from 'react';
import { TopNavbar } from '@/components/layout/TopNavbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Trash2, Plus, Minus, X, ScanBarcode, CheckCircle2, Copy, Upload, Store, PackageOpen, Search } from 'lucide-react';
import { productService, transactionService, debtService, customerService } from '@/services';
import { Product, Transaction, PaymentMethod, Customer } from '@/types';
import { useCartStore, TAX_ENABLED, TAX_RATE } from '@/store/useCartStore';
import { formatRupiah } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { authService, categoryService } from '@/services';
import { Category } from '@/types';
import { ProductCard } from '@/components/kasir/ProductCard';

export default function KasirPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('Semua Produk');
  const [searchTerm, setSearchTerm] = useState('');
  
  const { items, pricingMode, setPricingMode, addItem, removeItem, updateQuantity, clearCart, getSubtotal, getTotal } = useCartStore();
  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [latestTrx, setLatestTrx] = useState<Transaction | null>(null);

  // Payment states
  const [amountTenderedInput, setAmountTenderedInput] = useState('');
  
  // Hutang states
  const [customerName, setCustomerName] = useState('');
  const [customerWA, setCustomerWA] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  
  // Autocomplete states
  const [customersList, setCustomersList] = useState<Customer[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isExistingCustomer, setIsExistingCustomer] = useState(false);

  useEffect(() => {
    setProducts(productService.getAll());
    setCategories(categoryService.getActive());
    setCustomersList(customerService.getAll());
  }, []);

  const handleNameChange = (val: string) => {
    setCustomerName(val);
    setIsExistingCustomer(false);
    if (val.trim().length > 0) setShowSuggestions(true);
    else setShowSuggestions(false);
  };

  const handleSelectCustomer = (c: Customer) => {
    setCustomerName(c.name);
    setCustomerWA(c.whatsapp);
    setCustomerAddress(c.address);
    setIsExistingCustomer(true);
    setShowSuggestions(false);
  };

  const filteredCustomerSuggestions = customersList.filter(c => 
    c.name.toLowerCase().includes(customerName.toLowerCase()) ||
    c.whatsapp.includes(customerName)
  ).slice(0, 5);

  const categoryNames = ['Semua Produk', ...categories.map(c => c.name)];

  const filteredProducts = products.filter(p => {
    const matchCategory = activeCategory === 'Semua Produk' || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.barcode && p.barcode.includes(searchTerm));
    return matchCategory && matchSearch;
  });

  const handleProcessPayment = (method: PaymentMethod) => {
    const total = getTotal();
    let amountTendered = undefined;
    let finalCustomerName = 'Pelanggan Umum';
    
    if (method === 'Hutang') {
      if (!customerName.trim() || !customerWA.trim() || !customerAddress.trim()) {
        toast.error('Lengkapi form informasi pelanggan untuk pembayaran Hutang!');
        return;
      }
      amountTendered = 0;
      finalCustomerName = customerName;
    } else if (method === 'Tunai') {
      amountTendered = parseInt(amountTenderedInput.replace(/\D/g, '')) || 0;
      if (amountTendered < total) {
        toast.error('Uang tunai kurang dari total tagihan!');
        return;
      }
    } else {
      amountTendered = total; // For non-cash, exact amount is assumed
    }

    if (items.length === 0) {
      toast.error('Keranjang kosong!');
      return;
    }

    const trx = transactionService.create(items, method, amountTendered, finalCustomerName);
    
    if (method === 'Hutang') {
      const customer = customerService.createOrUpdate(customerName, customerWA, customerAddress, total);
      debtService.createDebt(customer.id, items, total);
      setCustomersList(customerService.getAll()); // Refresh list for next time
    }
    
    setLatestTrx(trx);
    clearCart();
    setIsPaymentModalOpen(false);
    setIsSuccessModalOpen(true);
    setAmountTenderedInput('');
    setCustomerName('');
    setCustomerWA('');
    setCustomerAddress('');
    setIsExistingCustomer(false);
  };

  const formatNumberInput = (val: string) => {
    const num = parseInt(val.replace(/\D/g, '')) || 0;
    return new Intl.NumberFormat('id-ID').format(num);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50/50">
      <TopNavbar />
      
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Panel: Products */}
        <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden">
          {/* Search & Categories */}
          <div className="mb-4 space-y-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Cari produk atau scan barcode..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-11 bg-white border-gray-200"
              />
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar flex-shrink-0">
            {categoryNames.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-semibold transition-colors border ${
                  activeCategory === cat 
                    ? 'bg-primary text-primary-foreground border-primary' 
                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          </div>
          
          {/* Product Grid */}
          <div className="flex-1 overflow-y-auto pr-2 pb-6">
            {filteredProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <PackageOpen className="h-16 w-16 mb-4 opacity-30" />
                <p className="font-medium text-gray-500">No products found</p>
                <p className="text-sm">Silakan gunakan kata kunci lain atau hapus filter kategori.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5 content-start">
                {filteredProducts.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onAdd={addItem} 
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Cart */}
        <div data-tour="kasir-cart" className="w-full md:w-[350px] lg:w-[400px] bg-white border-t md:border-t-0 md:border-l flex flex-col flex-shrink-0 h-[50vh] md:h-auto">
          <div className="p-6 border-b flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Current Order</h2>
              <p className="text-xs text-gray-500">#INV-{new Date().toISOString().slice(0,10).replace(/-/g,'')}-001</p>
            </div>
            <button 
              onClick={clearCart}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Clear Order"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>

          {/* Pricing Mode Toggle */}
          <div className="px-6 pt-4 pb-2">
            <div className="bg-gray-100 p-1 rounded-lg flex relative">
              <div 
                className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-md shadow-sm transition-transform duration-200 ease-in-out ${pricingMode === 'Grosir' ? 'translate-x-[calc(100%+4px)]' : 'translate-x-0'}`}
              />
              <button 
                className={`flex-1 relative z-10 py-1.5 text-sm font-semibold transition-colors ${pricingMode === 'Normal' ? 'text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => setPricingMode('Normal')}
              >
                Harga Normal
              </button>
              <button 
                className={`flex-1 relative z-10 py-1.5 text-sm font-semibold transition-colors ${pricingMode === 'Grosir' ? 'text-orange-600' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => setPricingMode('Grosir')}
              >
                Harga Grosir
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 pt-2">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <ScanBarcode className="h-16 w-16 mb-4 opacity-50" />
                <p>Belum ada produk</p>
              </div>
            ) : (
              items.map(item => (
                <div key={item.productId} className={`flex gap-3 border rounded-xl p-3 relative group ${pricingMode === 'Grosir' ? 'bg-orange-50/30 border-orange-100' : ''}`}>
                  <button 
                    onClick={() => removeItem(item.productId)}
                    className="absolute -top-2 -right-2 bg-white border rounded-full p-1 text-gray-400 hover:text-red-500 shadow-sm hidden group-hover:block z-10"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center text-gray-300">
                    <PackageOpen className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-800 line-clamp-1">{item.name}</h4>
                    <p className={`font-bold text-sm ${pricingMode === 'Grosir' ? 'text-orange-600' : 'text-primary'}`}>
                      {formatRupiah(item.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-2 border">
                    <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="text-gray-500 hover:text-primary">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-sm font-semibold w-6 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="text-gray-500 hover:text-primary">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-6 border-t bg-gray-50/50 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-800">{formatRupiah(getSubtotal())}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Discount</span>
                <span className="font-semibold text-green-600">- Rp 0</span>
              </div>
              {TAX_ENABLED && (
                <div className="flex justify-between text-gray-600">
                  <span>Tax ({TAX_RATE * 100}%)</span>
                  <span className="font-semibold text-gray-800">{formatRupiah(getSubtotal() * TAX_RATE)}</span>
                </div>
              )}
            </div>
            <div className="flex justify-between items-end pt-2 border-t">
              <span className="font-semibold text-gray-800">Total Payable</span>
              <span className="text-2xl font-bold text-primary">{formatRupiah(getTotal())}</span>
            </div>
            <Button 
              data-tour="kasir-payment"
              className={`w-full h-14 text-lg font-bold gap-2 ${pricingMode === 'Grosir' ? 'bg-orange-600 hover:bg-orange-700' : ''}`}
              disabled={items.length === 0}
              onClick={() => setIsPaymentModalOpen(true)}
            >
              <ScanBarcode className="h-6 w-6" /> Proses Bayar {pricingMode === 'Grosir' && '(Grosir)'}
            </Button>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-bold">Pembayaran</DialogTitle>
          </DialogHeader>
          
          <div className="bg-gray-50 p-4 rounded-xl text-center mb-4">
            <p className="text-sm text-gray-500 mb-1">Total Tagihan</p>
            <h2 className="text-3xl font-bold text-primary">{formatRupiah(getTotal())}</h2>
          </div>

          <Tabs defaultValue="tunai" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-6">
              <TabsTrigger value="tunai">Tunai</TabsTrigger>
              <TabsTrigger value="qris">QRIS</TabsTrigger>
              <TabsTrigger value="transfer">Transfer</TabsTrigger>
              <TabsTrigger value="hutang" className="text-orange-600 data-[state=active]:text-orange-700 data-[state=active]:bg-orange-50">Hutang</TabsTrigger>
            </TabsList>

            <TabsContent value="tunai" className="space-y-4">
              <div>
                <label className="text-sm text-gray-500 mb-2 block">Uang Diterima</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-semibold text-gray-600">Rp</span>
                  <Input 
                    value={amountTenderedInput}
                    onChange={(e) => setAmountTenderedInput(formatNumberInput(e.target.value))}
                    className="pl-10 text-lg font-bold h-12"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[20000, 50000, 100000, 200000].map(amt => (
                  <Button 
                    key={amt} 
                    variant="outline" 
                    onClick={() => setAmountTenderedInput(formatNumberInput(amt.toString()))}
                    className="border-gray-200"
                  >
                    {formatRupiah(amt)}
                  </Button>
                ))}
              </div>

              <div className="bg-gray-50 p-4 rounded-xl flex justify-between items-center mt-4 border border-gray-100">
                <span className="text-gray-600 font-medium">Kembalian</span>
                <span className="text-xl font-bold text-gray-800">
                  {formatRupiah(Math.max(0, (parseInt(amountTenderedInput.replace(/\D/g, '')) || 0) - getTotal()))}
                </span>
              </div>

              <DialogFooter className="mt-6 sm:justify-between">
                <Button variant="outline" onClick={() => setIsPaymentModalOpen(false)}>Batal</Button>
                <Button onClick={() => handleProcessPayment('Tunai')}>Konfirmasi Pembayaran</Button>
              </DialogFooter>
            </TabsContent>

            <TabsContent value="qris" className="space-y-4 text-center">
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 max-w-[250px] mx-auto aspect-square flex items-center justify-center bg-gray-50">
                <ScanBarcode className="h-24 w-24 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500 mt-4">Silahkan scan kode QR di atas menggunakan aplikasi e-wallet Anda</p>
              <p className="text-sm font-bold mt-1">ID: TRX-{Date.now().toString().slice(-7)}</p>
              
              <DialogFooter className="mt-6 sm:justify-between w-full">
                <Button variant="outline" onClick={() => setIsPaymentModalOpen(false)}>Batal</Button>
                <Button onClick={() => handleProcessPayment('QRIS')}>Konfirmasi Pembayaran</Button>
              </DialogFooter>
            </TabsContent>

            <TabsContent value="transfer" className="space-y-4">
              <div className="space-y-3">
                {['Bank Central Asia (BCA)', 'Bank Mandiri', 'Bank Rakyat Indonesia (BRI)'].map((bank, i) => (
                  <div key={bank} className="border border-gray-200 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center text-[10px] font-bold text-gray-400">{bank.split(' ')[0]}</div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500">{bank}</p>
                      <p className="font-bold text-gray-800">{1234567890 + i}</p>
                      <p className="text-[10px] text-gray-500">Atas Nama: WarungPOS</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-primary hover:text-primary"><Copy className="h-4 w-4"/></Button>
                  </div>
                ))}
              </div>
              
              <div className="bg-gray-50 border border-gray-200 border-dashed rounded-xl p-6 text-center mt-4 hover:bg-gray-100 transition-colors cursor-pointer">
                <Upload className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-600">Unggah Bukti Transfer</p>
              </div>

              <DialogFooter className="mt-6 sm:justify-between">
                <Button variant="outline" onClick={() => setIsPaymentModalOpen(false)}>Batal</Button>
                <Button onClick={() => handleProcessPayment('Transfer Bank')}>Konfirmasi Pembayaran</Button>
              </DialogFooter>
            </TabsContent>

            <TabsContent value="hutang" className="space-y-4">
              <div className="bg-orange-50 border border-orange-200 text-orange-800 p-3 rounded-lg text-sm mb-4">
                <strong>Catatan:</strong> Transaksi akan dicatat sebagai Piutang Pelanggan dan dapat dicicil di menu Buku Hutang.
              </div>
              <div className="space-y-3">
                <div className="relative">
                  <div className="flex justify-between items-end mb-1">
                    <label className="text-sm text-gray-500 block">Nama Lengkap <span className="text-red-500">*</span></label>
                    {isExistingCustomer && <span className="text-xs font-bold text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Pelanggan Lama</span>}
                    {!isExistingCustomer && customerName.length > 0 && <span className="text-xs font-bold text-orange-500 flex items-center gap-1">Pelanggan Baru</span>}
                  </div>
                  <Input 
                    value={customerName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    onFocus={() => {if(customerName.length > 0) setShowSuggestions(true)}}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    placeholder="Cari atau ketik nama pelanggan..."
                    autoComplete="off"
                  />
                  {showSuggestions && customerName && filteredCustomerSuggestions.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                      {filteredCustomerSuggestions.map(c => (
                        <div key={c.id} className="p-3 border-b border-gray-100 last:border-0 hover:bg-orange-50 cursor-pointer transition-colors" onMouseDown={() => handleSelectCustomer(c)}>
                          <div className="font-semibold text-gray-800">{c.name}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{c.whatsapp} • {c.address}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Nomor WhatsApp <span className="text-red-500">*</span></label>
                  <Input 
                    value={customerWA}
                    onChange={(e) => setCustomerWA(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    type="tel"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Alamat Rumah <span className="text-red-500">*</span></label>
                  <Input 
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Contoh: Jl. Sudirman No. 5"
                  />
                </div>
              </div>

              <DialogFooter className="mt-6 sm:justify-between">
                <Button variant="outline" onClick={() => setIsPaymentModalOpen(false)}>Batal</Button>
                <Button onClick={() => handleProcessPayment('Hutang')} className="bg-orange-500 hover:bg-orange-600 text-white">Masukkan ke Hutang</Button>
              </DialogFooter>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Success Modal / Complete Receipt */}
      <Dialog open={isSuccessModalOpen} onOpenChange={setIsSuccessModalOpen}>
        <DialogContent className="max-w-md text-center max-h-[90vh] overflow-y-auto">
          <div className="flex justify-center mb-4 mt-2">
            <div className="bg-primary rounded-full p-4 text-white shadow-sm">
              <CheckCircle2 className="h-12 w-12" />
            </div>
          </div>
          <DialogTitle className="text-2xl font-bold mb-1">Pembayaran Berhasil</DialogTitle>
          <DialogDescription className="text-gray-500 font-medium mb-6">
            Terima kasih telah berbelanja di WarungPOS
          </DialogDescription>
          
          {latestTrx && (
            <div className="text-left text-sm border-t border-b border-dashed border-gray-300 py-5 mb-6 space-y-5 bg-gray-50/50 -mx-6 px-6">
              
              <div className="flex items-center gap-2 mb-2">
                <Store className="h-4 w-4 text-gray-500" />
                <span className="font-bold text-gray-700">Struk Pembelian</span>
              </div>

              <div className="grid grid-cols-2 gap-y-2 text-xs">
                <div className="text-gray-500">No. Invoice</div>
                <div className="font-semibold text-right">{latestTrx.transactionId}</div>
                
                <div className="text-gray-500">Tanggal & Waktu</div>
                <div className="font-semibold text-right">
                  {new Date(latestTrx.date).toLocaleString('id-ID', {
                    day: '2-digit', month: 'short', year: 'numeric', 
                    hour: '2-digit', minute: '2-digit'
                  })}
                </div>
                
                <div className="text-gray-500">Kasir</div>
                <div className="font-semibold text-right">{latestTrx.cashierName}</div>
              </div>
              
              <div className="space-y-3 pt-3 border-t border-dashed border-gray-300">
                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Daftar Barang</div>
                {latestTrx.items.map(item => (
                  <div key={item.productId} className="flex justify-between items-start">
                    <div className="flex-1 pr-4">
                      <p className="font-semibold text-gray-800">{item.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{item.quantity} x {formatRupiah(item.price)}</p>
                    </div>
                    <p className="font-semibold text-gray-800 mt-1">{formatRupiah(item.subtotal)}</p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-dashed border-gray-300 space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-medium">{formatRupiah(TAX_ENABLED ? latestTrx.totalAmount / (1 + TAX_RATE) : latestTrx.totalAmount)}</span>
                </div>
                {TAX_ENABLED && (
                  <div className="flex justify-between text-gray-600">
                    <span>Pajak ({TAX_RATE * 100}%)</span>
                    <span className="font-medium">{formatRupiah(latestTrx.totalAmount - (latestTrx.totalAmount / (1 + TAX_RATE)))}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base pt-2">
                  <span className="text-gray-800">Total Akhir</span>
                  <span className="text-primary">{formatRupiah(latestTrx.totalAmount)}</span>
                </div>
              </div>
              
              <div className="pt-3 border-t border-dashed border-gray-300 space-y-2 bg-gray-100/50 p-3 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Metode Pembayaran</span>
                  <span className="font-bold text-gray-800">{latestTrx.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Uang Dibayar</span>
                  <span className="font-bold text-gray-800">{formatRupiah(latestTrx.amountTendered || latestTrx.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Kembalian</span>
                  <span className="font-bold text-green-600">{formatRupiah(latestTrx.change || 0)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <Button className="w-full h-12 font-bold text-base">Cetak Struk Transaksi</Button>
            <Button variant="outline" className="w-full h-12 font-bold" onClick={() => setIsSuccessModalOpen(false)}>Selesai</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

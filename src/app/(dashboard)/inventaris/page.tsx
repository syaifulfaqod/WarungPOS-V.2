'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { TopNavbar } from '@/components/layout/TopNavbar';
import { StatCard } from '@/components/shared/StatCard';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, AlertTriangle, ChevronDown, PackageOpen } from 'lucide-react';
import { productService } from '@/services';
import { Product } from '@/types';
import { formatRupiah } from '@/lib/utils';
import {
  Table as ShadcnTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ProductModal } from './ProductModal';
import { CategoryModal } from './CategoryModal';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { categoryService, authService, activityService } from '@/services';
import { Category, User } from '@/types';

export function InventarisContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua Kategori');
  const [stockFilter, setStockFilter] = useState('Semua');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const searchParams = useSearchParams();

  const loadData = () => {
    setProducts(productService.getAll());
    setCategories(categoryService.getAll());
    setCurrentUser(authService.getCurrentUser());
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (searchParams.get('filter') === 'low-stock') {
      setStockFilter('Stok Menipis');
    }
  }, [searchParams]);

  const totalProducts = products.length;
  const totalValue = products.reduce((sum, p) => sum + (p.stock * p.purchasePrice), 0);
  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;
  const categoriesCount = new Set(products.map(p => p.category)).size;

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.barcode && p.barcode.includes(searchTerm));
    const matchesCategory = selectedCategory === 'Semua Kategori' || p.category === selectedCategory;
    const matchesStock = stockFilter === 'Semua' || 
                         (stockFilter === 'Stok Aman' && p.stock > p.minStock) || 
                         (stockFilter === 'Stok Menipis' && p.stock <= p.minStock);
    return matchesSearch && matchesCategory && matchesStock;
  });

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus barang ini?')) {
      productService.delete(id);
      loadData();
      toast.success('Barang berhasil dihapus');
    }
  };

  const handleSaveCategory = (data: any) => {
    categoryService.create(data);
    toast.success('Kategori baru berhasil ditambahkan');
    loadData();
    setIsCategoryModalOpen(false);
  };

  const handleSaveProduct = (data: any) => {
    if (editingProduct) {
      productService.update(editingProduct.id, data);
      if (currentUser) {
        activityService.log(currentUser.id, currentUser.fullName, currentUser.avatar, 'Edit Product', 'Produk', `Mengubah produk: ${data.name}`);
      }
      toast.success('Barang berhasil diperbarui');
    } else {
      productService.create(data);
      if (currentUser) {
        activityService.log(currentUser.id, currentUser.fullName, currentUser.avatar, 'Add Product', 'Produk', `Menambahkan produk baru: ${data.name}`);
      }
      toast.success('Barang baru berhasil ditambahkan');
    }
    loadData();
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  return (
    <>
      <TopNavbar 
        showSearch 
        searchPlaceholder="Cari produk atau barcode..." 
        onSearchChange={setSearchTerm} 
      />
      
      <div className="p-8">
        {stockFilter === 'Stok Menipis' && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 text-red-700">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-semibold">Menampilkan Produk dengan Stok Menipis</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => setStockFilter('Semua')} className="border-red-200 text-red-700 hover:bg-red-100">
              Tampilkan Semua Produk
            </Button>
          </div>
        )}

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Inventaris Barang</h2>
            <p className="text-sm text-gray-500">Kelola daftar produk, stok, dan harga di toko Anda.</p>
          </div>
          <Button data-tour="inventaris-add" className="gap-2 bg-primary hover:bg-primary/90" onClick={openAddModal}>
            <Plus className="h-4 w-4" /> Tambah Barang Baru
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="TOTAL PRODUK"
            value={totalProducts}
            trend={{ value: '12%', isPositive: true }}
          />
          <StatCard
            title="TOTAL NILAI INVENTARIS"
            value={formatRupiah(totalValue)}
          />
          <StatCard
            title="STOK MENIPIS"
            value={lowStockCount}
            subtitle="Item perlu direstock"
            variant="danger"
          />
          <StatCard
            title="KATEGORI AKTIF"
            value={categoriesCount}
          />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between gap-4 bg-gray-50/50">
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-8 px-3 text-gray-600">
                  Kategori: {selectedCategory === 'Semua Kategori' ? 'Semua' : selectedCategory} <ChevronDown className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={() => setSelectedCategory('Semua Kategori')}>
                    Semua Kategori
                  </DropdownMenuItem>
                  {categories.map(cat => (
                    <DropdownMenuItem key={cat.id} onClick={() => setSelectedCategory(cat.name)}>
                      {cat.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-8 px-3 text-gray-600">
                  Stok: {stockFilter} <ChevronDown className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={() => setStockFilter('Semua')}>Semua Stok</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStockFilter('Stok Aman')}>Stok Aman</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStockFilter('Stok Menipis')}>Stok Menipis</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            
            {currentUser?.role !== 'Cashier' && (
              <Button variant="outline" size="sm" className="gap-2" onClick={() => setIsCategoryModalOpen(true)}>
                Kelola Kategori
              </Button>
            )}
          </div>
          <div className="overflow-x-auto">
            <ShadcnTable>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="w-12 text-center text-gray-600">No</TableHead>
                  <TableHead className="font-semibold text-gray-600">Foto Produk</TableHead>
                  <TableHead className="font-semibold text-gray-600">Barcode</TableHead>
                  <TableHead className="font-semibold text-gray-600">Nama Barang</TableHead>
                  <TableHead className="font-semibold text-gray-600">Kategori</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-center">Stok</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-right">Harga Beli</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-right">Harga Jual</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-right">Harga Grosir</TableHead>
                  <TableHead className="font-semibold text-gray-600 text-center">Status</TableHead>
                  {currentUser?.role !== 'Cashier' && <TableHead className="font-semibold text-gray-600 text-center">Aksi</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product, index) => (
                    <TableRow key={product.id}>
                      <TableCell className="text-center text-gray-500">{index + 1}</TableCell>
                      <TableCell>
                        {product.image ? (
                          <div className="w-12 h-12 rounded border bg-gray-50 overflow-hidden flex items-center justify-center">
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded border bg-gray-100 flex items-center justify-center text-gray-400">
                            <PackageOpen className="w-6 h-6 opacity-50" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium text-gray-500">{product.barcode || '-'}</TableCell>
                      <TableCell className="font-semibold text-gray-800">{product.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-gray-100 text-gray-600 hover:bg-gray-100 font-normal">
                          {product.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {product.stock <= product.minStock ? (
                          <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50 gap-1 font-semibold">
                            <AlertTriangle className="h-3 w-3" /> {product.stock}
                          </Badge>
                        ) : (
                          <span className="font-semibold text-gray-800">{product.stock}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-gray-500">{formatRupiah(product.purchasePrice)}</TableCell>
                      <TableCell className="text-right font-semibold text-gray-800">{formatRupiah(product.sellingPrice)}</TableCell>
                      <TableCell className="text-right text-green-600 font-semibold">{product.wholesalePrice ? formatRupiah(product.wholesalePrice) : '-'}</TableCell>
                      <TableCell className="text-center">
                        {product.stock > product.minStock ? (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0">Stok Aman</Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-0 flex items-center gap-1 justify-center">
                            <AlertTriangle className="h-3 w-3" /> Stok Menipis
                          </Badge>
                        )}
                      </TableCell>
                      {currentUser?.role !== 'Cashier' && (
                        <TableCell>
                          <div className="flex justify-center items-center gap-2">
                            <button onClick={() => openEditModal(product)} className="p-1.5 text-gray-400 hover:text-primary transition-colors">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                              onClick={() => handleDelete(product.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="h-32 text-center text-gray-500">
                      Tidak ada barang ditemukan.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </ShadcnTable>
          </div>
        </div>
      </div>

      <ProductModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveProduct}
        product={editingProduct}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSave={handleSaveCategory}
      />
    </>
  );
}

export default function InventarisPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Memuat inventaris...</div>}>
      <InventarisContent />
    </Suspense>
  );
}

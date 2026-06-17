import { useEffect, useState, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Product, Category } from '@/types';
import { ImagePlus, ScanBarcode, PackageSearch, Coins, ShieldAlert, PackageOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { categoryService } from '@/services';
import { toast } from 'sonner';

const productSchema = z.object({
  name: z.string().min(1, "Nama barang wajib diisi"),
  category: z.string().min(1, "Kategori wajib dipilih"),
  barcode: z.string().optional(),
  description: z.string().optional(),
  purchasePrice: z.coerce.number().min(0, "Harga beli tidak valid"),
  sellingPrice: z.coerce.number().min(0, "Harga jual tidak valid"),
  wholesalePrice: z.coerce.number().optional(),
  stock: z.coerce.number().min(0, "Stok tidak valid"),
  minStock: z.coerce.number().min(0, "Minimum stok tidak valid"),
  unit: z.string().min(1, "Satuan wajib dipilih"),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  product?: Product | null;
}

const UNITS = ['Pcs', 'Box', 'Lusin', 'Kg', 'Liter'];

export function ProductModal({ isOpen, onClose, onSave, product }: ProductModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema) as any,
    defaultValues: {
      name: '',
      category: '',
      barcode: '',
      description: '',
      purchasePrice: 0,
      sellingPrice: 0,
      wholesalePrice: 0,
      stock: 0,
      minStock: 0,
      unit: 'Pcs',
    },
  });

  useEffect(() => {
    if (isOpen) {
      setCategories(categoryService.getActive());
      if (product) {
        setPreviewImage(product.image || null);
        reset({
          name: product.name,
          category: product.category,
          barcode: product.barcode || '',
          description: '',
          purchasePrice: product.purchasePrice,
          sellingPrice: product.sellingPrice,
          wholesalePrice: product.wholesalePrice || 0,
          stock: product.stock,
          minStock: product.minStock || 0,
          unit: product.unit,
        });
      } else {
        setPreviewImage(null);
        reset({
          name: '',
          category: '',
          barcode: '',
          description: '',
          purchasePrice: 0,
          sellingPrice: 0,
          wholesalePrice: 0,
          stock: 0,
          minStock: 0,
          unit: 'Pcs',
        });
      }
    }
  }, [isOpen, product, reset]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar (JPG, PNG, WEBP)');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran gambar maksimal 5MB');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreviewImage(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setPreviewImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onSubmit = (data: ProductFormValues) => {
    onSave({ ...data, image: previewImage });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] md:max-w-[900px] lg:max-w-[1100px] xl:max-w-[1200px] p-0 overflow-hidden bg-gray-50 flex flex-col max-h-[90vh]">
        <div className="px-8 py-5 bg-white border-b sticky top-0 z-10 flex flex-col gap-1">
          <DialogTitle className="text-2xl font-bold text-gray-800">
            {product ? 'Edit Barang' : 'Tambah Barang Baru'}
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-base">
            Isi detail barang secara lengkap untuk mengelola inventaris dengan lebih baik.
          </DialogDescription>
        </div>

        <div className="flex-1 overflow-y-auto">
          <form id="productForm" onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* LEFT COLUMN: Informasi Barang */}
              <div className="space-y-6">
                <Card className="border-0 shadow-sm overflow-hidden">
                  <CardHeader className="bg-gray-100/50 border-b py-4">
                    <CardTitle className="text-lg font-bold flex items-center gap-2 text-gray-700">
                      <PackageOpen className="h-5 w-5 text-primary" />
                      Informasi Barang
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6 bg-white">
                    
                    {/* Foto Produk */}
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-gray-700">Foto Produk</Label>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageChange} 
                        accept="image/jpeg, image/png, image/webp" 
                        className="hidden" 
                      />
                      <div className="flex flex-wrap gap-4">
                        {previewImage ? (
                          <div className="relative w-32 h-32 rounded-xl border border-gray-200 overflow-hidden group bg-white shadow-sm">
                            <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                              <button type="button" onClick={() => fileInputRef.current?.click()} className="text-white text-xs font-semibold hover:underline">Ganti Foto</button>
                              <button type="button" onClick={handleRemoveImage} className="text-red-400 text-xs font-semibold hover:underline">Hapus</button>
                            </div>
                          </div>
                        ) : (
                          <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-32 h-32 border-2 border-dashed border-primary/50 bg-primary/5 rounded-xl flex flex-col items-center justify-center cursor-pointer text-primary hover:bg-primary/10 transition-colors"
                          >
                            <ImagePlus className="h-8 w-8 mb-2" />
                            <span className="text-xs font-bold uppercase">Upload</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-400">Format yang didukung: JPG, PNG. Maksimal 2MB.</p>
                    </div>

                    <div className="grid grid-cols-1 gap-5">
                      <div className="space-y-3">
                        <Label htmlFor="barcode" className="text-sm font-semibold text-gray-700">Barcode / EAN (Opsional)</Label>
                        <div className="relative">
                          <Input id="barcode" placeholder="8991234567890" {...register('barcode')} className="h-11 pr-12" />
                          <button type="button" className="absolute right-1 top-1 bottom-1 px-3 bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors flex items-center justify-center">
                            <ScanBarcode className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="name" className="text-sm font-semibold text-gray-700">Nama Barang <span className="text-red-500">*</span></Label>
                      <Input id="name" placeholder="Minyak Goreng Bimoli 2 Liter" {...register('name')} className={`h-11 ${errors.name ? 'border-red-500' : ''}`} />
                      {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="category" className="text-sm font-semibold text-gray-700">Kategori <span className="text-red-500">*</span></Label>
                      <Controller
                        name="category"
                        control={control}
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className={`h-11 ${errors.category ? 'border-red-500' : ''}`}>
                              <SelectValue placeholder="Pilih Kategori Produk" />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map(cat => (
                                <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.category && <p className="text-xs text-red-500">{errors.category.message}</p>}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="description" className="text-sm font-semibold text-gray-700">Deskripsi Barang (Opsional)</Label>
                      <Textarea id="description" placeholder="Keterangan tambahan mengenai produk ini..." {...register('description')} className="h-28 resize-none" />
                    </div>

                  </CardContent>
                </Card>
              </div>

              {/* RIGHT COLUMN: Harga & Inventaris */}
              <div className="space-y-6">
                
                {/* HARGA */}
                <Card className="border-0 shadow-sm overflow-hidden">
                  <CardHeader className="bg-gray-100/50 border-b py-4">
                    <CardTitle className="text-lg font-bold flex items-center gap-2 text-gray-700">
                      <Coins className="h-5 w-5 text-green-600" />
                      Skema Harga
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6 bg-white">
                    <div className="space-y-3">
                      <Label htmlFor="purchasePrice" className="text-sm font-semibold text-gray-700">Harga Beli (Modal) <span className="text-red-500">*</span></Label>
                      <div className="flex">
                        <div className="bg-gray-50 border border-r-0 rounded-l-lg px-4 flex items-center font-bold text-gray-500">Rp</div>
                        <Input id="purchasePrice" type="number" placeholder="0" {...register('purchasePrice')} className={`h-11 rounded-l-none font-medium text-lg ${errors.purchasePrice ? 'border-red-500' : ''}`} />
                      </div>
                      {errors.purchasePrice && <p className="text-xs text-red-500">{errors.purchasePrice.message}</p>}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="sellingPrice" className="text-sm font-semibold text-gray-700">Harga Jual (Normal) <span className="text-red-500">*</span></Label>
                      <div className="flex shadow-sm">
                        <div className="bg-green-50 border border-green-200 border-r-0 rounded-l-lg px-4 flex items-center font-bold text-green-700">Rp</div>
                        <Input id="sellingPrice" type="number" placeholder="0" {...register('sellingPrice')} className={`h-11 rounded-l-none border-green-200 focus-visible:ring-green-500 font-bold text-lg text-green-700 ${errors.sellingPrice ? 'border-red-500' : ''}`} />
                      </div>
                      {errors.sellingPrice && <p className="text-xs text-red-500">{errors.sellingPrice.message}</p>}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="wholesalePrice" className="text-sm font-semibold text-gray-700">Harga Jual Grosir (Opsional)</Label>
                      <div className="flex">
                        <div className="bg-orange-50 border border-orange-200 border-r-0 rounded-l-lg px-4 flex items-center font-bold text-orange-600">Rp</div>
                        <Input id="wholesalePrice" type="number" placeholder="0" {...register('wholesalePrice')} className="h-11 rounded-l-none border-orange-200 focus-visible:ring-orange-500 font-bold text-lg text-orange-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* INVENTARIS */}
                <Card className="border-0 shadow-sm overflow-hidden">
                  <CardHeader className="bg-gray-100/50 border-b py-4">
                    <CardTitle className="text-lg font-bold flex items-center gap-2 text-gray-700">
                      <PackageSearch className="h-5 w-5 text-blue-600" />
                      Inventaris & Satuan
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white">
                    <div className="space-y-3">
                      <Label htmlFor="stock" className="text-sm font-semibold text-gray-700">Stok Awal <span className="text-red-500">*</span></Label>
                      <Input id="stock" type="number" placeholder="0" {...register('stock')} className={`h-11 text-lg font-medium ${errors.stock ? 'border-red-500' : ''}`} />
                      {errors.stock && <p className="text-xs text-red-500">{errors.stock.message}</p>}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="unit" className="text-sm font-semibold text-gray-700">Satuan Barang <span className="text-red-500">*</span></Label>
                      <Controller
                        name="unit"
                        control={control}
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className={`h-11 text-base ${errors.unit ? 'border-red-500' : ''}`}>
                              <SelectValue placeholder="Pilih Satuan" />
                            </SelectTrigger>
                            <SelectContent>
                              {UNITS.map(unit => (
                                <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.unit && <p className="text-xs text-red-500">{errors.unit.message}</p>}
                    </div>

                    <div className="space-y-3 sm:col-span-2">
                      <Label htmlFor="minStock" className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                        Minimum Stok (Peringatan) <span className="text-red-500">*</span>
                        <ShieldAlert className="h-4 w-4 text-orange-500 ml-1" />
                      </Label>
                      <Input id="minStock" type="number" placeholder="Contoh: 10" {...register('minStock')} className="h-11" />
                      <p className="text-xs text-gray-500">Anda akan mendapat notifikasi jika stok berada di bawah angka ini.</p>
                    </div>
                  </CardContent>
                </Card>

              </div>
            </div>
          </form>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="px-8 py-5 bg-white border-t sticky bottom-0 z-10 flex justify-between items-center shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
          <Button type="button" variant="ghost" onClick={onClose} className="h-12 px-6 font-bold text-gray-600 hover:text-gray-900 text-base">
            Batal
          </Button>
          <div className="flex gap-4">
            <Button 
              type="submit" 
              form="productForm" 
              className="h-12 px-10 text-base font-bold bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20"
            >
              Simpan Barang
            </Button>
          </div>
        </div>

      </DialogContent>
    </Dialog>
  );
}

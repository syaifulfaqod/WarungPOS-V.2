import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Category } from '@/types';
import { Tags } from 'lucide-react';

const categorySchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi"),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  category?: Category | null;
}

export function CategoryModal({ isOpen, onClose, onSave, category }: CategoryModalProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema) as any,
    defaultValues: {
      name: '',
      description: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (category) {
        reset({
          name: category.name,
          description: category.description || '',
          isActive: category.isActive,
        });
      } else {
        reset({
          name: '',
          description: '',
          isActive: true,
        });
      }
    }
  }, [isOpen, category, reset]);

  const onSubmit = (data: CategoryFormValues) => {
    onSave(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-white">
        <div className="px-6 py-4 bg-gray-50 border-b flex flex-col gap-1">
          <DialogTitle className="text-xl font-bold flex items-center gap-2 text-gray-800">
            <Tags className="h-5 w-5 text-primary" />
            {category ? 'Edit Kategori' : 'Tambah Kategori Baru'}
          </DialogTitle>
          <DialogDescription className="text-gray-500">
            Kategori membantu Anda mengelompokkan barang agar lebih mudah dicari.
          </DialogDescription>
        </div>

        <form id="categoryForm" onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-semibold text-gray-700">Nama Kategori <span className="text-red-500">*</span></Label>
            <Input id="name" placeholder="Misal: Minuman Dingin" {...register('name')} className={`h-11 ${errors.name ? 'border-red-500' : ''}`} />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-semibold text-gray-700">Deskripsi (Opsional)</Label>
            <Textarea id="description" placeholder="Keterangan kategori..." {...register('description')} className="h-24 resize-none" />
          </div>

          <div className="flex items-center justify-between p-4 border rounded-xl bg-gray-50/50">
            <div>
              <Label className="text-sm font-semibold text-gray-800">Status Kategori</Label>
              <p className="text-xs text-gray-500 mt-0.5">Kategori aktif akan muncul di pilihan</p>
            </div>
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <Switch 
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </div>
        </form>

        <div className="px-6 py-4 bg-gray-50 border-t flex justify-between items-center">
          <Button type="button" variant="ghost" onClick={onClose} className="font-bold text-gray-600">
            Batal
          </Button>
          <Button type="submit" form="categoryForm" className="px-6 font-bold bg-primary hover:bg-primary/90 text-white shadow-sm">
            Simpan Kategori
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

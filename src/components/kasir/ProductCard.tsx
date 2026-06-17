import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, PackageOpen, ImageIcon } from 'lucide-react';
import { Product } from '@/types';
import { formatRupiah } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  // If product is missing essential data, don't render or render safely
  if (!product || !product.name) return null;

  return (
    <Card className="cursor-pointer hover:border-primary/50 hover:shadow-md transition-all shadow-sm flex flex-col group overflow-hidden" onClick={() => onAdd(product)}>
      <CardContent className="p-4 flex flex-col h-full relative">
        <div className="aspect-square bg-gray-50 rounded-xl mb-3 flex flex-col items-center justify-center p-2 text-gray-400 group-hover:bg-primary/5 transition-colors border border-gray-100">
          {product.image ? (
            <img src={product.image} alt={product.name} className="w-full h-full object-contain" />
          ) : (
            <>
              <PackageOpen className="h-12 w-12 mb-2 opacity-50" />
              <span className="text-[10px] font-medium opacity-50 px-2 text-center line-clamp-1">{product.category || 'Tidak Ada Kategori'}</span>
            </>
          )}
        </div>
        <div className="flex-1 flex flex-col">
          <h3 className="font-bold text-gray-800 text-sm line-clamp-2 leading-tight mb-1" title={product.name}>
            {product.name}
          </h3>
          <p className="text-xs text-gray-500 mb-3 font-medium">Stok: {product.stock} {product.unit}</p>
          
          <div className="mt-auto flex flex-col gap-2">
            <div>
              <p className="text-[10px] text-gray-500 font-semibold mb-0.5">HARGA NORMAL</p>
              <p className="font-bold text-primary text-sm">{formatRupiah(product.sellingPrice || 0)}</p>
            </div>
            {product.wholesalePrice ? (
              <div>
                <p className="text-[10px] text-gray-500 font-semibold mb-0.5">HARGA GROSIR</p>
                <p className="font-bold text-orange-600 text-sm">{formatRupiah(product.wholesalePrice)}</p>
              </div>
            ) : (
              <div>
                <p className="text-[10px] text-gray-300 font-semibold mb-0.5">HARGA GROSIR</p>
                <p className="font-semibold text-gray-300 text-sm">-</p>
              </div>
            )}
            <Button 
              size="sm" 
              variant="secondary"
              className="w-full h-9 mt-1 bg-gray-100 hover:bg-primary hover:text-white text-primary text-xs font-bold transition-all shadow-sm group-hover:bg-primary/10"
              onClick={(e) => { e.stopPropagation(); onAdd(product); }}
            >
              <Plus className="h-4 w-4 mr-1.5" /> Tambah
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

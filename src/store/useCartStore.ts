import { create } from 'zustand';
import { Product, TransactionItem } from '@/types';
import { productRepo } from '@/repositories';

export const TAX_ENABLED = false;
export const TAX_RATE = 0.11; // 11%

type PricingMode = 'Normal' | 'Grosir';

interface CartState {
  items: TransactionItem[];
  pricingMode: PricingMode;
  setPricingMode: (mode: PricingMode) => void;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getTotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  pricingMode: 'Normal',
  
  setPricingMode: (mode) => {
    set((state) => {
      // Recalculate prices for existing items based on new mode
      const updatedItems = state.items.map(item => {
        const product = productRepo.getById(item.productId);
        if (product) {
          const newPrice = mode === 'Grosir' && product.wholesalePrice ? product.wholesalePrice : product.sellingPrice;
          return {
            ...item,
            price: newPrice,
            subtotal: newPrice * item.quantity,
            pricingMode: mode,
            profit: (newPrice - (item.purchasePrice || product.purchasePrice)) * item.quantity
          };
        }
        return item;
      });
      return { pricingMode: mode, items: updatedItems };
    });
  },

  addItem: (product) => {
    set((state) => {
      const existingItem = state.items.find(i => i.productId === product.id);
      const activePrice = state.pricingMode === 'Grosir' && product.wholesalePrice ? product.wholesalePrice : product.sellingPrice;
      
      if (existingItem) {
        const newQty = existingItem.quantity + 1;
        return {
          items: state.items.map(i => 
            i.productId === product.id 
              ? { 
                  ...i, 
                  quantity: newQty, 
                  subtotal: newQty * activePrice,
                  profit: (activePrice - (i.purchasePrice || product.purchasePrice)) * newQty
                }
              : i
          )
        };
      }
      return {
        items: [...state.items, {
          productId: product.id,
          name: product.name,
          quantity: 1,
          price: activePrice,
          subtotal: activePrice,
          purchasePrice: product.purchasePrice,
          pricingMode: state.pricingMode,
          profit: activePrice - product.purchasePrice
        }]
      };
    });
  },
  
  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter(i => i.productId !== productId)
    }));
  },
  
  updateQuantity: (productId, quantity) => {
    set((state) => ({
      items: quantity === 0 
        ? state.items.filter(i => i.productId !== productId)
        : state.items.map(i => 
            i.productId === productId 
              ? { 
                  ...i, 
                  quantity, 
                  subtotal: i.price * quantity,
                  profit: i.purchasePrice !== undefined ? (i.price - i.purchasePrice) * quantity : i.profit
                }
              : i
          )
    }));
  },
  
  clearCart: () => set({ items: [] }),
  
  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.subtotal, 0);
  },
  
  getTotal: () => {
    const subtotal = get().getSubtotal();
    if (!TAX_ENABLED) return subtotal;
    const tax = subtotal * TAX_RATE;
    return subtotal + tax;
  }
}));

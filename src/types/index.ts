export type Role = 'Owner' | 'Manager' | 'Cashier';
export type UserStatus = 'Active' | 'Inactive';

export interface User {
  id: string;
  fullName: string;
  email: string;
  username: string;
  password?: string; // Optional because we might not want to return it to the frontend always
  role: Role;
  status: UserStatus;
  avatar?: string;
  phoneNumber?: string;
  notes?: string;
  createdAt: string;
  deletedAt?: string;
  deletedBy?: string;
}

export type ActivityAction = 'Login' | 'Logout' | 'Create User' | 'Edit User' | 'Delete User' | 'Activate User' | 'Deactivate User' | 'Add Product' | 'Edit Product' | 'Delete Product' | 'Create Debt' | 'Pay Installment' | 'Create Transaction' | 'Print Report' | 'Export Excel' | 'Add Category';
export type ActivityModule = 'Auth' | 'User Management' | 'Produk' | 'Hutang' | 'Transaksi' | 'Laporan';

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  action: ActivityAction;
  module: ActivityModule;
  description: string;
  createdAt: string;
}

export type ProductCategory = string;

export interface Category {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
}
export type ProductUnit = 'Pcs' | 'Box' | 'Lusin' | 'Kg' | 'Liter';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  stock: number;
  minStock: number;
  purchasePrice: number;
  sellingPrice: number;
  wholesalePrice?: number;
  barcode?: string;
  image?: string;
  unit: ProductUnit;
  createdAt: string;
}

export type PaymentMethod = 'Tunai' | 'QRIS' | 'Transfer Bank' | 'Hutang';

export interface TransactionItem {
  productId: string;
  name: string;
  quantity: number;
  price: number; // unitPrice
  subtotal: number;
  purchasePrice?: number;
  pricingMode?: 'Normal' | 'Grosir';
  profit?: number;
}

export interface Transaction {
  id: string;
  transactionId: string;
  date: string;
  customerName?: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  amountTendered?: number; // Uang Diterima (untuk Tunai)
  change?: number; // Kembalian (untuk Tunai)
  items: TransactionItem[];
  cashierId: string;
  cashierName: string;
}

export type DebtStatus = 'Belum Dibayar' | 'Dicicil' | 'Lunas';

export interface Customer {
  id: string;
  name: string;
  whatsapp: string;
  address: string;
  totalDebt: number;
  remainingDebt: number;
  createdAt: string;
}

export interface DebtTransaction {
  id: string;
  customerId: string;
  transactionDate: string;
  products: TransactionItem[];
  totalAmount: number;
  amountPaid: number;
  remainingAmount: number;
  status: DebtStatus;
}

export interface Installment {
  id: string;
  debtId: string;
  paymentDate: string;
  amountPaid: number;
  remainingDebt: number;
  notes?: string;
}

export interface DashboardStats {
  totalSalesToday: number;
  totalSalesMonth: number;
  transactionsToday: number;
  totalProducts: number;
  activeDebtsCount: number;
  activeDebtsTotal: number;
  totalInstallments: number;
  estimatedProfit: number;
  lowStockItemsCount: number;
}

export type NotificationPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type NotificationType = 'Stock' | 'Debt' | 'Installment' | 'User' | 'System';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  priority: NotificationPriority;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

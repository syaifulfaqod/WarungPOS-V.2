import { Product, User, Transaction, Customer, DebtTransaction, Installment, DashboardStats, TransactionItem, PaymentMethod, Category, ActivityLog, ActivityAction, ActivityModule, AppNotification, NotificationPriority, NotificationType, DebtStatus } from '@/types';
import { productRepo, userRepo, transactionRepo, customerRepo, debtTransactionRepo, installmentRepo, categoryRepo, activityRepo, notificationRepo } from '@/repositories';

// Category Service
export const categoryService = {
  getAll: (): Category[] => categoryRepo.getAll(),
  getActive: (): Category[] => categoryRepo.getAll().filter(c => c.isActive),
  create: (data: Omit<Category, 'id' | 'createdAt'>): Category => {
    return categoryRepo.create({
      ...data,
      id: `cat-${Date.now()}`,
      createdAt: new Date().toISOString()
    });
  },
  update: (id: string, data: Partial<Category>): Category | null => categoryRepo.update(id, data),
  delete: (id: string): { success: boolean; message?: string } => {
    const category = categoryRepo.getById(id);
    if (!category) return { success: false, message: 'Kategori tidak ditemukan' };
    
    // Check if used by any product
    const products = productRepo.getAll();
    const isUsed = products.some(p => p.category === category.name);
    if (isUsed) {
      return { success: false, message: 'Kategori tidak dapat dihapus karena masih digunakan oleh produk.' };
    }
    
    categoryRepo.delete(id);
    return { success: true };
  }
};

// Auth Service (Dummy)
export const authService = {
  login: async (username: string, password?: string): Promise<User | null> => {
    // In a real app, we'd hash and check password via API
    const user = userRepo.getByUsername(username);
    if (user && user.status === 'Active') { // Assume password matches for dummy
      notificationService.push('Sistem', `${user.fullName} telah login`, 'Low', 'User');
      return user;
    }
    return null;
  },
  getCurrentUser: (): User | null => {
    // For dummy purposes, let's just return a mock or get from localstorage "session"
    if (typeof window !== 'undefined') {
      const session = localStorage.getItem('warungpos_session');
      if (session) return JSON.parse(session);
    }
    return null;
  },
  setSession: (user: User) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('warungpos_session', JSON.stringify(user));
    }
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('warungpos_session');
    }
  }
};

// Product Service
export const productService = {
  getAll: (): Product[] => productRepo.getAll(),
  getById: (id: string): Product | undefined => productRepo.getById(id),
  create: (data: Omit<Product, 'id' | 'createdAt'>): Product => {
    const newProduct: Product = {
      ...data,
      id: `p-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    notificationService.push('Produk Baru', `Produk ${data.name} telah ditambahkan`, 'Low', 'System');
    return productRepo.create(newProduct);
  },
  update: (id: string, data: Partial<Product>): Product | null => productRepo.update(id, data),
  delete: (id: string): boolean => productRepo.delete(id),
  getLowStockItems: (threshold: number = 20): Product[] => {
    return productRepo.getAll().filter(p => p.stock <= threshold);
  }
};

// Transaction Service
export const transactionService = {
  getAll: (): Transaction[] => transactionRepo.getAll(),
  getRecent: (limit?: number): Transaction[] => transactionRepo.getRecent(limit),
  create: (items: TransactionItem[], paymentMethod: PaymentMethod, amountTendered?: number, customerName?: string): Transaction => {
    const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
    const cashier = authService.getCurrentUser();
    
    let change;
    if (paymentMethod === 'Tunai' && amountTendered) {
      change = amountTendered - totalAmount;
    }

    const newTrx: Transaction = {
      id: `t-${Date.now()}`,
      transactionId: `TRX-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      date: new Date().toISOString(),
      customerName,
      totalAmount,
      paymentMethod,
      amountTendered,
      change,
      items,
      cashierId: cashier?.id || 'u-unknown',
      cashierName: cashier?.fullName || 'Unknown Cashier'
    };

    // Deduct stock and check low stock
    items.forEach(item => {
      const product = productRepo.getById(item.productId);
      if (product) {
        const newStock = product.stock - item.quantity;
        productRepo.update(product.id, { stock: newStock });
        
        if (newStock === 0) {
          notificationService.push(
            'Stok Habis',
            `Produk ${product.name} telah habis`,
            'Critical',
            'Stock'
          );
        } else if (newStock <= product.minStock && product.stock > product.minStock) {
          // Only trigger if it just crossed the threshold
          notificationService.push(
            'Stok Menipis',
            `Stok ${product.name} tersisa ${newStock} ${product.unit}`,
            'High',
            'Stock'
          );
        }
      }
    });

    return transactionRepo.create(newTrx);
  },
  getFilteredTransactions: (startDate: string, endDate: string): Transaction[] => {
    const allTrx = transactionRepo.getAll();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    
    return allTrx.filter(t => {
      const d = new Date(t.date).getTime();
      return d >= start && d <= end;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },
  // Additional reporting methods
  getMonthlyRevenue: (year: number, month: number): number => {
    const trxs = transactionRepo.getAll();
    return trxs.filter(t => {
      const d = new Date(t.date);
      return d.getFullYear() === year && d.getMonth() === month;
    }).reduce((sum, t) => sum + t.totalAmount, 0);
  },
  getMonthlySalesChartData: (year: number) => {
    const trxs = transactionRepo.getAll();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    
    // Initialize empty array for all 12 months
    const monthlyData = months.map(month => ({ name: month, total: 0 }));
    
    // Filter transactions for the specified year and aggregate
    trxs.forEach(t => {
      const d = new Date(t.date);
      if (d.getFullYear() === year) {
        monthlyData[d.getMonth()].total += t.totalAmount;
      }
    });
    
    return monthlyData;
  }
};

// Customer Service
export const customerService = {
  getAll: (): Customer[] => customerRepo.getAll(),
  getById: (id: string): Customer | undefined => customerRepo.getById(id),
  createOrUpdate: (name: string, whatsapp: string, address: string, initialDebt: number = 0): Customer => {
    const customers = customerRepo.getAll();
    
    const waClean = whatsapp.trim();
    const nameClean = name.trim().toLowerCase();
    
    // Exact WA match first (case-insensitive not needed for numbers, but trim is good)
    let existing = customers.find(c => c.whatsapp === waClean);
    
    if (!existing) {
      // Name match fallback (case-insensitive)
      existing = customers.find(c => c.name.toLowerCase() === nameClean);
    }

    if (existing) {
      console.log(`[Audit] Existing customer reused: ${existing.name} (WA: ${existing.whatsapp})`);
      const updated = {
        totalDebt: existing.totalDebt + initialDebt,
        remainingDebt: existing.remainingDebt + initialDebt
      };
      customerRepo.update(existing.id, updated);
      return { ...existing, ...updated };
    }

    // Create new
    console.log(`[Audit] New customer created: ${name} (WA: ${whatsapp})`);
    return customerRepo.create({
      id: `c-${Date.now()}`,
      name: name.trim(),
      whatsapp: waClean,
      address: address.trim(),
      totalDebt: initialDebt,
      remainingDebt: initialDebt,
      createdAt: new Date().toISOString()
    });
  },
  getFilteredCustomers: (dateFilter: 'all' | 'today' | 'week' | 'month', statusFilter: string, searchTerm: string): Customer[] => {
    let allCustomers = customerRepo.getAll();
    const debts = debtTransactionRepo.getAll();
    const installments = installmentRepo.getAll();
    const now = new Date();

    // 1. Status Filter
    if (statusFilter !== 'Semua') {
      allCustomers = allCustomers.filter(c => {
        if (statusFilter === 'Lunas') return c.remainingDebt === 0;
        if (statusFilter === 'Belum Dibayar') return c.remainingDebt === c.totalDebt;
        if (statusFilter === 'Dicicil') return c.remainingDebt > 0 && c.remainingDebt < c.totalDebt;
        return true;
      });
    }

    // 2. Global Search
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      allCustomers = allCustomers.filter(c => 
        c.name.toLowerCase().includes(lowerSearch) ||
        c.whatsapp.includes(lowerSearch) ||
        c.address.toLowerCase().includes(lowerSearch)
      );
    }

    // 3. Date Filter (Checking DebtTransaction.transactionDate instead of Customer.createdAt)
    if (dateFilter !== 'all') {
      allCustomers = allCustomers.filter(c => {
        const customerDebts = debts.filter(d => d.customerId === c.id);
        const customerInstallments = installments.filter(i => customerDebts.some(d => d.id === i.debtId));
        
        // Find if any debt or installment falls within the date range
        const hasActivityInRange = [...customerDebts.map(d => d.transactionDate), ...customerInstallments.map(i => i.paymentDate)].some(dateStr => {
          const d = new Date(dateStr);
          if (dateFilter === 'today') return d.toDateString() === now.toDateString();
          if (dateFilter === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
          if (dateFilter === 'week') return (now.getTime() - d.getTime()) <= 7 * 24 * 60 * 60 * 1000;
          return false;
        });
        
        return hasActivityInRange;
      });
    }

    // 4. Sort by latest activity (Newest Debt or Installment first)
    allCustomers.sort((a, b) => {
      const aDebts = debts.filter(d => d.customerId === a.id);
      const aInsts = installments.filter(i => aDebts.some(d => d.id === i.debtId));
      const aDates = [...aDebts.map(d => d.transactionDate), ...aInsts.map(i => i.paymentDate)];
      const aLatest = aDates.length > 0 ? Math.max(...aDates.map(d => new Date(d).getTime())) : new Date(a.createdAt).getTime();

      const bDebts = debts.filter(d => d.customerId === b.id);
      const bInsts = installments.filter(i => bDebts.some(d => d.id === i.debtId));
      const bDates = [...bDebts.map(d => d.transactionDate), ...bInsts.map(i => i.paymentDate)];
      const bLatest = bDates.length > 0 ? Math.max(...bDates.map(d => new Date(d).getTime())) : new Date(b.createdAt).getTime();

      return bLatest - aLatest;
    });

    return allCustomers;
  }
};

// Debt Service
export const debtService = {
  getAll: (): DebtTransaction[] => debtTransactionRepo.getAll(),
  getActiveDebts: (): DebtTransaction[] => debtTransactionRepo.getActiveDebts(),
  getByCustomerId: (customerId: string): DebtTransaction[] => {
    return debtTransactionRepo.getAll()
      .filter(d => d.customerId === customerId)
      .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime());
  },
  getInstallmentsByDebtId: (debtId: string): Installment[] => {
    return installmentRepo.getAll()
      .filter(i => i.debtId === debtId)
      .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());
  },
  getInstallmentsByCustomerId: (customerId: string): Installment[] => {
    const debtIds = debtService.getByCustomerId(customerId).map(d => d.id);
    return installmentRepo.getAll().filter(i => debtIds.includes(i.debtId));
  },
  getFilteredInstallments: (startDate: string, endDate: string): Installment[] => {
    const all = installmentRepo.getAll();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    
    return all.filter(i => {
      const d = new Date(i.paymentDate).getTime();
      return d >= start && d <= end;
    });
  },
  createDebt: (customerId: string, products: TransactionItem[], totalAmount: number): DebtTransaction => {
    const newDebt = {
      id: `debt-${Date.now()}`,
      customerId,
      transactionDate: new Date().toISOString(),
      products,
      totalAmount,
      amountPaid: 0,
      remainingAmount: totalAmount,
      status: 'Belum Dibayar' as DebtStatus
    };

    console.log(`[Audit] Debt transaction created for customer: ${customerId}, Total: ${totalAmount}`);
    
    // Add notification
    const customer = customerRepo.getById(customerId);
    const customerName = customer ? customer.name : 'Pelanggan';
    notificationService.push(
      'Hutang Baru',
      `${customerName} memiliki hutang baru Rp ${totalAmount.toLocaleString('id-ID')}`,
      'Medium',
      'Debt'
    );
    
    return debtTransactionRepo.create(newDebt);
  },

  // Gets all installments across all debts
  getAllInstallments: (): Installment[] => installmentRepo.getAll(),

  addInstallment: (debtId: string, amount: number, notes?: string): Installment | null => {
    const debt = debtTransactionRepo.getById(debtId);
    if (!debt) return null;

    if (amount <= 0 || amount > debt.remainingAmount) {
      throw new Error('Jumlah cicilan tidak valid');
    }

    const newRemaining = debt.remainingAmount - amount;
    let newStatus: 'Belum Dibayar' | 'Dicicil' | 'Lunas' = 'Dicicil';
    if (newRemaining === 0) newStatus = 'Lunas';
    if (newRemaining === debt.totalAmount) newStatus = 'Belum Dibayar'; // Should theoretically never happen

    // Update debt
    debtTransactionRepo.update(debtId, {
      amountPaid: debt.amountPaid + amount,
      remainingAmount: newRemaining,
      status: newStatus
    });

    // Update customer total remaining debt
    const customer = customerRepo.getById(debt.customerId);
    if (customer) {
      customerRepo.update(customer.id, {
        remainingDebt: customer.remainingDebt - amount
      });
    }

    // Save installment
    const inst = installmentRepo.create({
      id: `inst-${Date.now()}`,
      debtId,
      paymentDate: new Date().toISOString(),
      amountPaid: amount,
      remainingDebt: newRemaining,
      notes
    });
    console.log(`[Audit] Installment recorded for debt: ${debtId}, Amount: ${amount}`);
    
    // Notification
    const customerName = customer ? customer.name : 'Pelanggan';
    notificationService.push(
      'Cicilan Diterima',
      `Cicilan Rp ${amount.toLocaleString('id-ID')} diterima dari ${customerName}`,
      'Medium',
      'Installment'
    );
    
    return inst;
  }
};

// Dashboard Service
export const dashboardService = {
  getStats: (): DashboardStats => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const trxs = transactionRepo.getAll();
    const products = productRepo.getAll();
    const debts = debtTransactionRepo.getAll();
    const installments = installmentRepo.getAll();
    
    // Transactions Today
    const todayTrxs = trxs.filter(t => new Date(t.date) >= today);
    const totalSalesToday = todayTrxs.reduce((sum, t) => sum + t.totalAmount, 0);
    const transactionsToday = todayTrxs.length;

    // Monthly Sales
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const totalSalesMonth = trxs
      .filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, t) => sum + t.totalAmount, 0);
                           
    // Total Products
    const totalProducts = products.length;
    const lowStockItemsCount = products.filter(p => p.stock <= p.minStock).length;
    
    // Debts and Installments
    const activeDebts = debts.filter(d => d.status !== 'Lunas');
    const activeDebtsCount = activeDebts.length;
    const activeDebtsTotal = activeDebts.reduce((sum, d) => sum + d.remainingAmount, 0);
    const totalInstallments = installments.reduce((sum, i) => sum + i.amountPaid, 0);
    
    // Estimated Profit (Realized Profit only, excludes Hutang)
    const productPurchasePrices = new Map(products.map(p => [p.id, p.purchasePrice]));
    let estimatedProfit = 0;
    trxs.forEach(t => {
      // Exclude pending/credit transactions from realized profit
      if (t.paymentMethod !== 'Hutang') {
        t.items.forEach(item => {
          // Use precomputed item profit if available, fallback to legacy calculation
          const itemProfit = item.profit !== undefined 
            ? item.profit 
            : (item.price - (productPurchasePrices.get(item.productId) || 0)) * item.quantity;
          
          estimatedProfit += itemProfit;
        });
      }
    });

    return {
      totalSalesToday,
      totalSalesMonth,
      transactionsToday,
      totalProducts,
      activeDebtsCount,
      activeDebtsTotal,
      totalInstallments,
      estimatedProfit,
      lowStockItemsCount
    };
  }
};

// --- NOTIFICATION SERVICE ---
const MAX_NOTIFICATIONS = 500;

export const notificationService = {
  push: (title: string, message: string, priority: NotificationPriority, type: NotificationType) => {
    try {
      notificationRepo.create({
        id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        title,
        message,
        priority,
        type,
        isRead: false,
        createdAt: new Date().toISOString()
      });
      
      const currentNotifs = notificationRepo.getAll();
      if (currentNotifs.length > MAX_NOTIFICATIONS) {
         const sorted = currentNotifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
         const excess = sorted.slice(MAX_NOTIFICATIONS);
         excess.forEach(e => notificationRepo.delete(e.id));
      }
    } catch (e) {
      console.error('Failed to create notification', e);
    }
  },
  
  getAll: (): AppNotification[] => {
    return notificationRepo.getAll().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  
  getUnreadCount: (): number => {
    return notificationRepo.getAll().filter(n => !n.isRead).length;
  },

  markAsRead: (id: string) => {
    notificationRepo.update(id, { isRead: true });
  },

  markAllAsRead: () => {
    const unread = notificationRepo.getAll().filter(n => !n.isRead);
    unread.forEach(n => {
      notificationRepo.update(n.id, { isRead: true });
    });
  }
};

// --- ACTIVITY SERVICE ---
const MAX_ACTIVITY_LOGS = 2000;

export const activityService = {
  log: (userId: string, userName: string, userAvatar: string | undefined, action: ActivityAction, module: ActivityModule, description: string) => {
    try {
      const logs = activityRepo.getAll();
      
      activityRepo.create({
        id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        userId,
        userName,
        userAvatar,
        action,
        module,
        description,
        createdAt: new Date().toISOString()
      });
      
      // Cleanup logic using standard methods if exceeded
      const currentLogs = activityRepo.getAll();
      if (currentLogs.length > MAX_ACTIVITY_LOGS) {
         const sorted = currentLogs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
         const excess = sorted.slice(MAX_ACTIVITY_LOGS);
         excess.forEach(e => activityRepo.delete(e.id));
      }
    } catch (e) {
      console.error('Failed to log activity', e);
    }
  },
  
  getAll: (): ActivityLog[] => {
    return activityRepo.getAll().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  
  getFiltered: (module?: string): ActivityLog[] => {
    let logs = activityService.getAll();
    if (module && module !== 'Semua') {
      logs = logs.filter(l => l.module === module);
    }
    return logs;
  }
};

// User Service
export const userService = {
  // Returns all users including soft-deleted ones (for reports)
  getAllRaw: (): User[] => userRepo.getAll(),
  
  // Returns only active users
  getAllActive: (): User[] => userRepo.getAll().filter(u => u.status === 'Active' && !u.deletedAt),
  
  // Returns all users excluding deleted ones (for User Management)
  getAllVisible: (): User[] => userRepo.getAll().filter(u => !u.deletedAt),
  
  // Soft Delete implementation
  deleteUser: (id: string, deletedByUserId?: string): boolean => {
    const user = userRepo.getById(id);
    if (!user) return false;
    
    // Protect last owner
    if (user.role === 'Owner') {
      const activeOwners = userService.getAllActive().filter(u => u.role === 'Owner');
      if (activeOwners.length <= 1) {
        throw new Error('Tidak bisa menghapus Owner terakhir. Sistem membutuhkan setidaknya satu Owner aktif.');
      }
    }
    
    userRepo.update(id, { 
      status: 'Inactive', 
      deletedAt: new Date().toISOString(),
      deletedBy: deletedByUserId
    });
    return true;
  },
  
  activateUser: (id: string): boolean => {
    const user = userRepo.getById(id);
    if (!user) return false;
    userRepo.update(id, { status: 'Active', deletedAt: undefined });
    return true;
  },
  
  deactivateUser: (id: string): boolean => {
    const user = userRepo.getById(id);
    if (!user) return false;
    
    // Protect last owner
    if (user.role === 'Owner') {
      const activeOwners = userService.getAllActive().filter(u => u.role === 'Owner');
      if (activeOwners.length <= 1) {
        throw new Error('Tidak bisa menonaktifkan Owner terakhir.');
      }
    }
    
    userRepo.update(id, { status: 'Inactive' });
    return true;
  },
  
  create: (data: Omit<User, 'id' | 'createdAt'>): User => {
    const newUser = userRepo.create({
      ...data,
      id: `u-${Date.now()}`,
      createdAt: new Date().toISOString()
    });
    notificationService.push('User Baru', `User ${data.fullName} telah didaftarkan`, 'Low', 'User');
    return newUser;
  },
  update: (id: string, data: Partial<User>): User | null => {
    return userRepo.update(id, data);
  },
  updateStatus: (id: string, status: User['status']): User | null => {
    return userRepo.update(id, { status });
  }
};

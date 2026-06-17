import { BaseRepository } from './base';
import { Product, User, Transaction, Customer, DebtTransaction, Installment, Category, ActivityLog, AppNotification } from '@/types';
import { dummyProducts, dummyUsers, dummyTransactions, dummyCategories, dummyCustomers, dummyDebtTransactions, dummyInstallments } from '@/data/seedData';

class CategoryRepository extends BaseRepository<Category> {
  constructor() {
    super('warungpos_categories', dummyCategories);
  }
}

class ProductRepository extends BaseRepository<Product> {
  constructor() {
    super('warungpos_products', dummyProducts);
    // Automatically reset and reseed if the old schema is found
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('warungpos_products');
      try {
        const products = stored ? JSON.parse(stored) : [];
        if (products.length > 0) {
          if (products[0].buyPrice !== undefined) {
            localStorage.setItem('warungpos_products', JSON.stringify(dummyProducts));
          } else if (products.some((p: any) => p.sku !== undefined || p.minStock === undefined)) {
            // Graceful migration: remove sku, ensure minStock exists
            const migratedProducts = products.map((p: any) => {
              const { sku, ...rest } = p;
              if (rest.minStock === undefined) rest.minStock = 10;
              return rest;
            });
            localStorage.setItem('warungpos_products', JSON.stringify(migratedProducts));
          }
        }
      } catch (e) {
        localStorage.setItem('warungpos_products', JSON.stringify(dummyProducts));
      }
    }
  }

  // Add specific query methods here if needed in the future
  public getByCategory(category: string): Product[] {
    return this.getAll().filter(p => p.category === category);
  }
}

class UserRepository extends BaseRepository<User> {
  constructor() {
    super('warungpos_users', dummyUsers);
    
    // Automatically reset and reseed if the user collection is corrupted or missing the admin account
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('warungpos_users');
      try {
        const users = stored ? JSON.parse(stored) : [];
        const hasAdmin = users.some((u: User) => u.username === 'admin');
        if (!hasAdmin || users.length === 0) {
          localStorage.setItem('warungpos_users', JSON.stringify(dummyUsers));
        }
      } catch (e) {
        // If JSON is corrupted, force reset
        localStorage.setItem('warungpos_users', JSON.stringify(dummyUsers));
      }
    }
  }

  public getByEmail(email: string): User | undefined {
    return this.getAll().find(u => u.email === email);
  }

  public getByUsername(username: string): User | undefined {
    return this.getAll().find(u => u.username === username);
  }
}

class TransactionRepository extends BaseRepository<Transaction> {
  constructor() {
    super('warungpos_transactions', dummyTransactions);
  }

  public getRecent(limit: number = 5): Transaction[] {
    return this.getAll()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  }
}

class CustomerRepository extends BaseRepository<Customer> {
  constructor() {
    super('warungpos_customers', dummyCustomers);
  }
}

class DebtTransactionRepository extends BaseRepository<DebtTransaction> {
  constructor() {
    super('warungpos_debt_transactions', dummyDebtTransactions);
    
    // Auto migration from old 'warungpos_debts' schema if exists
    if (typeof window !== 'undefined') {
      const oldStored = localStorage.getItem('warungpos_debts');
      if (oldStored) {
        try {
          const oldDebts = JSON.parse(oldStored);
          if (oldDebts.length > 0 && oldDebts[0].customerName !== undefined) {
            // It's the old schema, let's just clear it and rely on dummy for safety 
            // since migration is complex (needs creating customers too)
            localStorage.removeItem('warungpos_debts');
            localStorage.setItem('warungpos_debt_transactions', JSON.stringify(dummyDebtTransactions));
            localStorage.setItem('warungpos_customers', JSON.stringify(dummyCustomers));
            localStorage.setItem('warungpos_installments', JSON.stringify(dummyInstallments));
          }
        } catch(e) {}
      }
    }
  }

  public getActiveDebts(): DebtTransaction[] {
    return this.getAll().filter(d => d.status !== 'Lunas');
  }
}

class InstallmentRepository extends BaseRepository<Installment> {
  constructor() {
    super('warungpos_installments', dummyInstallments);
  }
}

class ActivityRepository extends BaseRepository<ActivityLog> {
  constructor() {
    super('warungpos_activity_logs', []);
  }
}

class NotificationRepository extends BaseRepository<AppNotification> {
  constructor() {
    super('warungpos_notifications', []);
  }
}

// Export singletons
export const categoryRepo = new CategoryRepository();
export const productRepo = new ProductRepository();
export const userRepo = new UserRepository();
export const transactionRepo = new TransactionRepository();
export const customerRepo = new CustomerRepository();
export const debtTransactionRepo = new DebtTransactionRepository();
export const installmentRepo = new InstallmentRepository();
export const activityRepo = new ActivityRepository();
export const notificationRepo = new NotificationRepository();

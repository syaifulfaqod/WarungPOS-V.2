import { Product, User, Transaction, Category, TransactionItem, Customer, DebtTransaction, Installment } from '@/types';

export const dummyCategories: Category[] = [
  { id: 'cat-1', name: 'Makanan Ringan', isActive: true, createdAt: '2023-01-01T00:00:00Z' },
  { id: 'cat-2', name: 'Minuman', isActive: true, createdAt: '2023-01-01T00:00:00Z' },
  { id: 'cat-3', name: 'Kebutuhan Pokok', isActive: true, createdAt: '2023-01-01T00:00:00Z' },
  { id: 'cat-4', name: 'Rokok & Korek', isActive: true, createdAt: '2023-01-01T00:00:00Z' },
  { id: 'cat-5', name: 'Sembako', isActive: true, createdAt: '2023-01-01T00:00:00Z' },
  { id: 'cat-6', name: 'Pembersih', isActive: true, createdAt: '2023-01-01T00:00:00Z' },
  { id: 'cat-7', name: 'Lainnya', isActive: true, createdAt: '2023-01-01T00:00:00Z' },
];
export const dummyUsers: User[] = [
  {
    id: 'u-admin',
    fullName: 'Administrator',
    email: 'admin@warungpos.local',
    username: 'admin',
    password: 'admin123',
    role: 'Owner',
    status: 'Active',
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'u-1',
    fullName: 'Syaiful Hidayat',
    email: 'yuhuu@gmail.com',
    username: 'syaiful',
    password: 'password123',
    role: 'Manager',
    status: 'Active',
    createdAt: '2023-10-01T10:00:00Z',
  },
  {
    id: 'u-2',
    fullName: 'Heru Ismawan',
    email: 'herukacong@gmail.com',
    username: 'heru',
    password: 'password123',
    role: 'Owner',
    status: 'Active',
    createdAt: '2023-09-15T08:30:00Z',
  },
  {
    id: 'u-3',
    fullName: 'Maulana Ridwan',
    email: 'yuhuu2@gmail.com',
    username: 'maulana',
    password: 'password123',
    role: 'Cashier',
    status: 'Active',
    createdAt: '2023-10-10T14:20:00Z',
  },
  { id: 'u-4', fullName: 'Budi Santoso', email: 'budi@gmail.com', username: 'budi', password: 'password123', role: 'Cashier', status: 'Inactive', createdAt: '2023-08-01T09:00:00Z' },
  { id: 'u-5', fullName: 'Siti Aminah', email: 'siti@gmail.com', username: 'siti', password: 'password123', role: 'Cashier', status: 'Active', createdAt: '2023-08-05T09:00:00Z' },
  { id: 'u-6', fullName: 'Ahmad Yani', email: 'ahmad@gmail.com', username: 'ahmad', password: 'password123', role: 'Cashier', status: 'Active', createdAt: '2023-08-10T09:00:00Z' },
  { id: 'u-7', fullName: 'Joko Widodo', email: 'joko@gmail.com', username: 'joko', password: 'password123', role: 'Cashier', status: 'Inactive', createdAt: '2023-08-15T09:00:00Z' },
  { id: 'u-8', fullName: 'Agus Setiawan', email: 'agus@gmail.com', username: 'agus', password: 'password123', role: 'Manager', status: 'Active', createdAt: '2023-08-20T09:00:00Z' },
  { id: 'u-9', fullName: 'Rini Yulianti', email: 'rini@gmail.com', username: 'rini', password: 'password123', role: 'Cashier', status: 'Active', createdAt: '2023-08-25T09:00:00Z' },
  { id: 'u-10', fullName: 'Dewi Lestari', email: 'dewi@gmail.com', username: 'dewi', password: 'password123', role: 'Manager', status: 'Active', createdAt: '2023-08-30T09:00:00Z' },
];

export const dummyProducts: Product[] = [
  { id: 'p-1', name: 'Indomie Goreng Special', category: 'Makanan Ringan', stock: 50, minStock: 10, purchasePrice: 2800, sellingPrice: 3500, wholesalePrice: 3200, unit: 'Pcs', createdAt: '2023-09-01T00:00:00Z', barcode: '8991234567890' },
  { id: 'p-2', name: 'Aqua Botol 600ml', category: 'Minuman', stock: 50, minStock: 10, purchasePrice: 2500, sellingPrice: 4000, wholesalePrice: 3800, unit: 'Pcs', createdAt: '2023-09-02T00:00:00Z', barcode: '8991234567891' },
  { id: 'p-3', name: 'Beras Sania 5kg', category: 'Sembako', stock: 50, minStock: 10, purchasePrice: 65000, sellingPrice: 72000, wholesalePrice: 70000, unit: 'Pcs', createdAt: '2023-09-03T00:00:00Z', barcode: '8991234567892' },
  { id: 'p-4', name: 'Rinso Anti Noda 800g', category: 'Pembersih', stock: 50, minStock: 10, purchasePrice: 18500, sellingPrice: 22000, wholesalePrice: 21000, unit: 'Pcs', createdAt: '2023-09-04T00:00:00Z', barcode: '8991234567893' },
  { id: 'p-5', name: 'Teh Pucuk Harum 350ml', category: 'Minuman', stock: 50, minStock: 10, purchasePrice: 3000, sellingPrice: 4000, wholesalePrice: 3500, unit: 'Pcs', createdAt: '2023-09-05T00:00:00Z', barcode: '8991234567894' },
  { id: 'p-6', name: 'Bimoli Minyak Goreng 2L', category: 'Sembako', stock: 50, minStock: 10, purchasePrice: 30000, sellingPrice: 34000, wholesalePrice: 33000, unit: 'Pcs', createdAt: '2023-09-06T00:00:00Z', barcode: '8991234567895' },
  { id: 'p-7', name: 'Beras Setra Ramos 5kg', category: 'Sembako', stock: 50, minStock: 10, purchasePrice: 62000, sellingPrice: 68500, wholesalePrice: 67000, unit: 'Pcs', createdAt: '2023-09-07T00:00:00Z', barcode: '8991234567896' },
  { id: 'p-8', name: 'Kopi Kapal Api', category: 'Minuman', stock: 50, minStock: 10, purchasePrice: 1000, sellingPrice: 1500, wholesalePrice: 1200, unit: 'Pcs', createdAt: '2023-09-08T00:00:00Z', barcode: '8991234567897' },
  { id: 'p-9', name: 'Susu Bendera Kental Manis', category: 'Kebutuhan Pokok', stock: 50, minStock: 10, purchasePrice: 9000, sellingPrice: 11000, wholesalePrice: 10500, unit: 'Pcs', createdAt: '2023-09-09T00:00:00Z', barcode: '8991234567898' },
  { id: 'p-10', name: 'Gula Pasir Gulaku 1kg', category: 'Sembako', stock: 50, minStock: 10, purchasePrice: 13000, sellingPrice: 15000, wholesalePrice: 14500, unit: 'Kg', createdAt: '2023-09-10T00:00:00Z', barcode: '8991234567899' },
  { id: 'p-11', name: 'Indomie Kari Ayam', category: 'Makanan Ringan', stock: 50, minStock: 10, purchasePrice: 2800, sellingPrice: 3500, wholesalePrice: 3200, unit: 'Pcs', createdAt: '2023-09-11T00:00:00Z', barcode: '8991234567800' },
  { id: 'p-12', name: 'Chitato Sapi Panggang 68g', category: 'Makanan Ringan', stock: 50, minStock: 10, purchasePrice: 8500, sellingPrice: 10500, wholesalePrice: 10000, unit: 'Pcs', createdAt: '2023-09-12T00:00:00Z', barcode: '8991234567801' },
  { id: 'p-13', name: 'Taro Net Seaweed', category: 'Makanan Ringan', stock: 50, minStock: 10, purchasePrice: 4000, sellingPrice: 5000, wholesalePrice: 4500, unit: 'Pcs', createdAt: '2023-09-13T00:00:00Z', barcode: '8991234567802' },
  { id: 'p-14', name: 'Marlboro Merah', category: 'Rokok & Korek', stock: 50, minStock: 10, purchasePrice: 34000, sellingPrice: 37000, wholesalePrice: 36000, unit: 'Pcs', createdAt: '2023-09-14T00:00:00Z', barcode: '8991234567803' },
  { id: 'p-15', name: 'Sampoerna Mild', category: 'Rokok & Korek', stock: 50, minStock: 10, purchasePrice: 28000, sellingPrice: 31000, wholesalePrice: 30000, unit: 'Pcs', createdAt: '2023-09-15T00:00:00Z', barcode: '8991234567804' },
  { id: 'p-16', name: 'Korek Api Tokai', category: 'Rokok & Korek', stock: 50, minStock: 10, purchasePrice: 2000, sellingPrice: 3000, wholesalePrice: 2500, unit: 'Pcs', createdAt: '2023-09-16T00:00:00Z', barcode: '8991234567805' },
  { id: 'p-17', name: 'Sunlight Jeruk Nipis 755ml', category: 'Pembersih', stock: 50, minStock: 10, purchasePrice: 15000, sellingPrice: 18000, wholesalePrice: 17000, unit: 'Pcs', createdAt: '2023-09-17T00:00:00Z', barcode: '8991234567806' },
  { id: 'p-18', name: 'Soklin Liquid 800ml', category: 'Pembersih', stock: 50, minStock: 10, purchasePrice: 16000, sellingPrice: 19500, wholesalePrice: 18500, unit: 'Pcs', createdAt: '2023-09-18T00:00:00Z', barcode: '8991234567807' },
  { id: 'p-19', name: 'Pepsodent White 190g', category: 'Kebutuhan Pokok', stock: 50, minStock: 10, purchasePrice: 12000, sellingPrice: 14500, wholesalePrice: 13500, unit: 'Pcs', createdAt: '2023-09-19T00:00:00Z', barcode: '8991234567808' },
  { id: 'p-20', name: 'Lifebuoy Sabun Cair 450ml', category: 'Kebutuhan Pokok', stock: 50, minStock: 10, purchasePrice: 20000, sellingPrice: 24000, wholesalePrice: 23000, unit: 'Pcs', createdAt: '2023-09-20T00:00:00Z', barcode: '8991234567809' },
  { id: 'p-21', name: 'Telur Ayam', category: 'Sembako', stock: 50, minStock: 10, purchasePrice: 1500, sellingPrice: 2000, wholesalePrice: 1800, unit: 'Pcs', createdAt: '2023-09-21T00:00:00Z', barcode: '8991234567810' },
  { id: 'p-22', name: 'Kecap Bango 520ml', category: 'Sembako', stock: 50, minStock: 10, purchasePrice: 22000, sellingPrice: 26000, wholesalePrice: 25000, unit: 'Pcs', createdAt: '2023-09-22T00:00:00Z', barcode: '8991234567811' },
  { id: 'p-23', name: 'Saus Sambal ABC 340ml', category: 'Sembako', stock: 50, minStock: 10, purchasePrice: 14000, sellingPrice: 17000, wholesalePrice: 16000, unit: 'Pcs', createdAt: '2023-09-23T00:00:00Z', barcode: '8991234567812' },
  { id: 'p-24', name: 'Mie Sedap Soto', category: 'Makanan Ringan', stock: 50, minStock: 10, purchasePrice: 2700, sellingPrice: 3500, wholesalePrice: 3200, unit: 'Pcs', createdAt: '2023-09-24T00:00:00Z', barcode: '8991234567813' },
  { id: 'p-25', name: 'Biskuit Roma Kelapa', category: 'Makanan Ringan', stock: 50, minStock: 10, purchasePrice: 9000, sellingPrice: 11000, wholesalePrice: 10500, unit: 'Pcs', createdAt: '2023-09-25T00:00:00Z', barcode: '8991234567814' },
];

export const dummyCustomers: Customer[] = [
  { id: 'c-1', name: 'Budi Santoso', whatsapp: '081234567890', address: 'Jl. Merdeka No. 10', totalDebt: 150000, remainingDebt: 150000, createdAt: '2023-10-01T00:00:00Z' },
  { id: 'c-2', name: 'Warung Pojok', whatsapp: '081298765432', address: 'Jl. Sudirman No. 5', totalDebt: 650000, remainingDebt: 0, createdAt: '2023-09-15T00:00:00Z' },
  { id: 'c-3', name: 'Ibu Rina', whatsapp: '081312345678', address: 'Perumahan Asri Blok B2', totalDebt: 300000, remainingDebt: 100000, createdAt: '2023-10-05T00:00:00Z' }
];

export const dummyDebtTransactions: DebtTransaction[] = [
  { id: 'dt-1', customerId: 'c-1', transactionDate: '2023-10-15T10:00:00Z', products: [{ productId: 'p-1', name: 'Indomie Goreng', quantity: 10, price: 3500, subtotal: 35000 }], totalAmount: 35000, amountPaid: 0, remainingAmount: 35000, status: 'Belum Dibayar' },
  { id: 'dt-2', customerId: 'c-1', transactionDate: '2023-10-18T14:30:00Z', products: [{ productId: 'p-3', name: 'Beras Sania 5kg', quantity: 1, price: 72000, subtotal: 72000 }, { productId: 'p-2', name: 'Aqua 600ml', quantity: 5, price: 4000, subtotal: 20000 }], totalAmount: 92000, amountPaid: 0, remainingAmount: 92000, status: 'Belum Dibayar' },
  { id: 'dt-3', customerId: 'c-2', transactionDate: '2023-09-15T09:00:00Z', products: [{ productId: 'p-6', name: 'Bimoli Minyak Goreng 2L', quantity: 10, price: 34000, subtotal: 340000 }], totalAmount: 340000, amountPaid: 340000, remainingAmount: 0, status: 'Lunas' },
  { id: 'dt-4', customerId: 'c-3', transactionDate: '2023-10-05T16:00:00Z', products: [{ productId: 'p-3', name: 'Beras Sania 5kg', quantity: 2, price: 72000, subtotal: 144000 }], totalAmount: 144000, amountPaid: 44000, remainingAmount: 100000, status: 'Dicicil' }
];

export const dummyInstallments: Installment[] = [
  { id: 'inst-1', debtId: 'dt-3', paymentDate: '2023-10-05T00:00:00Z', amountPaid: 340000, remainingDebt: 0, notes: 'Pelunasan awal bulan' },
  { id: 'inst-2', debtId: 'dt-4', paymentDate: '2023-10-10T00:00:00Z', amountPaid: 44000, remainingDebt: 100000, notes: 'Cicilan pertama' }
];

export const dummyTransactions: Transaction[] = [];

// Generate 50 transactions
const generateTransactions = () => {
  let trxIdCounter = 912;
  const methods = ['Tunai', 'QRIS', 'Transfer Bank'];
  
  for (let i = 0; i < 50; i++) {
    // Determine random date within October 2023
    const day = Math.floor(Math.random() * 24) + 1;
    const hour = Math.floor(Math.random() * 10) + 8; // 8 AM to 6 PM
    const min = Math.floor(Math.random() * 60);
    const date = new Date(2023, 9, day, hour, min).toISOString();
    
    // Pick random items
    const numItems = Math.floor(Math.random() * 4) + 1;
    const items: TransactionItem[] = [];
    let totalAmount = 0;
    
    for (let j = 0; j < numItems; j++) {
      const product = dummyProducts[Math.floor(Math.random() * dummyProducts.length)];
      const qty = Math.floor(Math.random() * 3) + 1;
      const subtotal = product.sellingPrice * qty;
      totalAmount += subtotal;
      
      // Prevent duplicates in same transaction loosely
      if (!items.find(i => i.productId === product.id)) {
        items.push({
          productId: product.id,
          name: product.name,
          quantity: qty,
          price: product.sellingPrice,
          subtotal: subtotal
        });
      }
    }
    
    const method = methods[Math.floor(Math.random() * methods.length)] as any;
    let amountTendered = undefined;
    let change = undefined;
    
    if (method === 'Tunai') {
      const bills = [totalAmount, Math.ceil(totalAmount/50000)*50000, Math.ceil(totalAmount/100000)*100000];
      amountTendered = bills[Math.floor(Math.random() * bills.length)];
      if (amountTendered < totalAmount) amountTendered = totalAmount; // Just in case
      change = amountTendered - totalAmount;
    }
    
    dummyTransactions.push({
      id: `t-${i+1}`,
      transactionId: `TRX-${(trxIdCounter + i).toString().padStart(4, '0')}`,
      date,
      customerName: Math.random() > 0.5 ? 'Pelanggan Umum' : 'Budi Santoso', // Some random
      totalAmount,
      paymentMethod: method,
      amountTendered,
      change,
      items,
      cashierId: 'u-3',
      cashierName: 'Maulana Ridwan'
    });
  }
  
  // Sort descending by date
  dummyTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

generateTransactions();

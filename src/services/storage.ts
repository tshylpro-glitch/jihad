import { Product, Category, InventoryTransaction, NotificationItem, AppSettings, StockStatus, ExpiryStatus, StockSummary } from '../types';

const STORAGE_KEYS = {
  PRODUCTS: 'smart_inventory_products',
  CATEGORIES: 'smart_inventory_categories',
  TRANSACTIONS: 'smart_inventory_transactions',
  NOTIFICATIONS: 'smart_inventory_notifications',
  SETTINGS: 'smart_inventory_settings',
};

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  ttsEnabled: true,
  alertLevel: 'MEDIUM',
  expiryAlertThresholdDays: 30,
  darkMode: false,
  vibrationEnabled: true,
  periodicCheckHours: 4,
};

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat_dairy', name: 'الألبان والأجبان', iconName: 'Milk', color: '#3B82F6' },
  { id: 'cat_beverages', name: 'المشروبات والعصائر', iconName: 'Coffee', color: '#10B981' },
  { id: 'cat_bakery', name: 'المخبوزات والحلويات', iconName: 'Cake', color: '#F59E0B' },
  { id: 'cat_canned', name: 'المعلبات والأغذية المحفوظة', iconName: 'Package', color: '#EC4899' },
  { id: 'cat_oils', name: 'الزيوت والصلصات', iconName: 'Droplet', color: '#8B5CF6' },
  { id: 'cat_snacks', name: 'المقرمشات والسناكس', iconName: 'Cookie', color: '#EF4444' },
  { id: 'cat_frozen', name: 'المجمدات واللحوم', iconName: 'Snowflake', color: '#06B6D4' },
];

export function getTodayDateString(offsetDays: number = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function calculateRemainingDays(expiryDateStr: string): number {
  if (!expiryDateStr) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = expiryDateStr.split('-').map(Number);
  const expiry = new Date(year, (month || 1) - 1, day || 1);
  expiry.setHours(0, 0, 0, 0);

  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getStockStatus(currentQuantity: number, minStock: number): StockStatus {
  if (currentQuantity === 0 || currentQuantity <= Math.max(1, Math.floor(minStock * 0.4))) {
    return 'CRITICAL';
  }
  if (currentQuantity <= minStock) {
    return 'LOW';
  }
  return 'GOOD';
}

export function getExpiryStatus(remainingDays: number, thresholdDays: number = 30): ExpiryStatus {
  if (remainingDays < 0) {
    return 'EXPIRED';
  }
  if (remainingDays <= thresholdDays) {
    return 'EXPIRING_SOON';
  }
  return 'VALID';
}

// Initial demo supermarket items with varied stock and expiry states
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    barcode: '6281007010012',
    name: 'حليب كامل الدسم المراعي 1 لتر',
    category: 'الألبان والأجبان',
    manufacturer: 'شركة المراعي',
    currentQuantity: 4,
    minStock: 15,
    maxStock: 80,
    purchasePrice: 4.5,
    sellingPrice: 6.0,
    productionDate: getTodayDateString(-10),
    expiryDate: getTodayDateString(3), // Expiring in 3 days (Critical)
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&auto=format&fit=crop&q=80',
    notes: 'مخزون حرج وقريب من الانتهاء',
    createdAt: Date.now() - 86400000 * 10,
    updatedAt: Date.now(),
  },
  {
    id: 'prod_2',
    barcode: '6281006001235',
    name: 'عصير برتقال طبيعي نادك 1.5 لتر',
    category: 'المشروبات والعصائر',
    manufacturer: 'شركة نادك',
    currentQuantity: 12,
    minStock: 20,
    maxStock: 60,
    purchasePrice: 6.0,
    sellingPrice: 8.5,
    productionDate: getTodayDateString(-15),
    expiryDate: getTodayDateString(14), // Expiring in 14 days
    imageUrl: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&auto=format&fit=crop&q=80',
    notes: 'عصير طازج بدون سكر مضاف',
    createdAt: Date.now() - 86400000 * 8,
    updatedAt: Date.now(),
  },
  {
    id: 'prod_3',
    barcode: '6281017009841',
    name: 'جبنة كريم قابلة للدهن كرافت 500 جم',
    category: 'الألبان والأجبان',
    manufacturer: 'مونديليز / كرافت',
    currentQuantity: 2,
    minStock: 10,
    maxStock: 50,
    purchasePrice: 12.0,
    sellingPrice: 16.0,
    productionDate: getTodayDateString(-120),
    expiryDate: getTodayDateString(-2), // Expired 2 days ago
    imageUrl: 'https://images.unsplash.com/photo-1634487359989-3e90c9432133?w=400&auto=format&fit=crop&q=80',
    notes: 'يجب سحبه فوراً من الرفوف',
    createdAt: Date.now() - 86400000 * 30,
    updatedAt: Date.now(),
  },
  {
    id: 'prod_4',
    barcode: '6281011112233',
    name: 'زيت زيتون بكر ممتاز الجوف 500 مل',
    category: 'الزيوت والصلصات',
    manufacturer: 'شركة الجوف الزراعية',
    currentQuantity: 45,
    minStock: 15,
    maxStock: 100,
    purchasePrice: 22.0,
    sellingPrice: 29.5,
    productionDate: getTodayDateString(-60),
    expiryDate: getTodayDateString(360), // Valid
    imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&auto=format&fit=crop&q=80',
    notes: 'منتج عالي الجودة عصرة أولى باردة',
    createdAt: Date.now() - 86400000 * 20,
    updatedAt: Date.now(),
  },
  {
    id: 'prod_5',
    barcode: '6287012345678',
    name: 'مكرونة إسباجيتي قودي 450 جم',
    category: 'المعلبات والأغذية المحفوظة',
    manufacturer: 'شركة قودي',
    currentQuantity: 5,
    minStock: 25,
    maxStock: 120,
    purchasePrice: 3.2,
    sellingPrice: 4.75,
    productionDate: getTodayDateString(-90),
    expiryDate: getTodayDateString(280),
    imageUrl: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=400&auto=format&fit=crop&q=80',
    notes: 'مخزون منخفض بحاجة إلى طلبية توريد',
    createdAt: Date.now() - 86400000 * 15,
    updatedAt: Date.now(),
  },
  {
    id: 'prod_6',
    barcode: '6281009998877',
    name: 'شيبس بطاطس تسالي حار وكاتشب 100 جم',
    category: 'المقرمشات والسناكس',
    manufacturer: 'بيبسيكو العالمية',
    currentQuantity: 38,
    minStock: 20,
    maxStock: 150,
    purchasePrice: 2.5,
    sellingPrice: 3.5,
    productionDate: getTodayDateString(-25),
    expiryDate: getTodayDateString(22), // Expiring in 22 days
    imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&auto=format&fit=crop&q=80',
    notes: 'سريع الحركة',
    createdAt: Date.now() - 86400000 * 12,
    updatedAt: Date.now(),
  },
  {
    id: 'prod_7',
    barcode: '6281001122334',
    name: 'خبز توست أبيض هرفي 600 جم',
    category: 'المخبوزات والحلويات',
    manufacturer: 'شركة هرفي للأغذية',
    currentQuantity: 3,
    minStock: 10,
    maxStock: 40,
    purchasePrice: 3.5,
    sellingPrice: 5.0,
    productionDate: getTodayDateString(-4),
    expiryDate: getTodayDateString(1), // Expiring tomorrow
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80',
    notes: 'فترة صلاحية قصيرة جداً',
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now(),
  },
  {
    id: 'prod_8',
    barcode: '6281044455667',
    name: 'تونة خفيفة بالزيت النباتي ريم 185 جم',
    category: 'المعلبات والأغذية المحفوظة',
    manufacturer: 'شركة ريم',
    currentQuantity: 62,
    minStock: 20,
    maxStock: 100,
    purchasePrice: 5.0,
    sellingPrice: 7.25,
    productionDate: getTodayDateString(-180),
    expiryDate: getTodayDateString(450),
    imageUrl: 'https://images.unsplash.com/photo-1534483509719-3feaee7c30da?w=400&auto=format&fit=crop&q=80',
    notes: 'مخزون وفير وحالة جيدة',
    createdAt: Date.now() - 86400000 * 40,
    updatedAt: Date.now(),
  },
];

const INITIAL_TRANSACTIONS: InventoryTransaction[] = [
  {
    id: 'tx_1',
    productId: 'prod_1',
    productName: 'حليب كامل الدسم المراعي 1 لتر',
    barcode: '6281007010012',
    type: 'OUT',
    quantityChange: -16,
    quantityAfter: 4,
    timestamp: Date.now() - 3600000 * 2,
    userName: 'أمين المخزن - أحمد',
    notes: 'صرف للمبيعات اليومية',
  },
  {
    id: 'tx_2',
    productId: 'prod_4',
    productName: 'زيت زيتون بكر ممتاز الجوف 500 مل',
    barcode: '6281011112233',
    type: 'IN',
    quantityChange: 30,
    quantityAfter: 45,
    timestamp: Date.now() - 3600000 * 6,
    userName: 'مدير الفرع - خالد',
    notes: 'استلام فاتورة توريد رقم #8891',
  },
  {
    id: 'tx_3',
    productId: 'prod_5',
    productName: 'مكرونة إسباجيتي قودي 450 جم',
    barcode: '6287012345678',
    type: 'AUDIT',
    quantityChange: -3,
    quantityAfter: 5,
    timestamp: Date.now() - 3600000 * 24,
    userName: 'مشرف الجرد - سارة',
    notes: 'تسوية بعد الجرد الدوري الأسبوعي',
  },
];

class StorageService {
  private getLocal<T>(key: string, defaultVal: T): T {
    try {
      const data = localStorage.getItem(key);
      if (!data) return defaultVal;
      return JSON.parse(data);
    } catch {
      return defaultVal;
    }
  }

  private setLocal<T>(key: string, val: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Storage full or unavailable
    }
  }

  getProducts(): Product[] {
    const prods = this.getLocal<Product[]>(STORAGE_KEYS.PRODUCTS, []);
    if (!prods || prods.length === 0) {
      this.setProducts(INITIAL_PRODUCTS);
      return INITIAL_PRODUCTS;
    }
    return prods;
  }

  setProducts(prods: Product[]): void {
    this.setLocal(STORAGE_KEYS.PRODUCTS, prods);
  }

  getProductByBarcode(barcode: string): Product | undefined {
    const cleanBarcode = barcode.trim().toLowerCase();
    return this.getProducts().find(p => p.barcode.trim().toLowerCase() === cleanBarcode);
  }

  getProductById(id: string): Product | undefined {
    return this.getProducts().find(p => p.id === id);
  }

  saveProduct(product: Product): Product {
    const products = this.getProducts();
    const existingIndex = products.findIndex(p => p.id === product.id);
    const now = Date.now();

    let updatedProduct: Product;
    if (existingIndex >= 0) {
      updatedProduct = { ...product, updatedAt: now };
      products[existingIndex] = updatedProduct;
    } else {
      updatedProduct = {
        ...product,
        id: product.id || `prod_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        createdAt: product.createdAt || now,
        updatedAt: now,
      };
      products.unshift(updatedProduct);
    }

    this.setProducts(products);
    return updatedProduct;
  }

  deleteProduct(id: string): boolean {
    const products = this.getProducts();
    const filtered = products.filter(p => p.id !== id);
    if (filtered.length !== products.length) {
      this.setProducts(filtered);
      return true;
    }
    return false;
  }

  getCategories(): Category[] {
    const cats = this.getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, []);
    if (!cats || cats.length === 0) {
      this.setLocal(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
      return INITIAL_CATEGORIES;
    }
    return cats;
  }

  getTransactions(): InventoryTransaction[] {
    const txs = this.getLocal<InventoryTransaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
    if (!txs || txs.length === 0) {
      this.setLocal(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
      return INITIAL_TRANSACTIONS;
    }
    return txs;
  }

  addTransaction(tx: Omit<InventoryTransaction, 'id' | 'timestamp'>): InventoryTransaction {
    const transactions = this.getTransactions();
    const newTx: InventoryTransaction = {
      ...tx,
      id: `tx_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      timestamp: Date.now(),
    };
    transactions.unshift(newTx);
    this.setLocal(STORAGE_KEYS.TRANSACTIONS, transactions);

    // Update product quantity accordingly
    const product = this.getProductById(tx.productId);
    if (product) {
      this.saveProduct({
        ...product,
        currentQuantity: tx.quantityAfter,
      });
    }

    return newTx;
  }

  getSettings(): AppSettings {
    const settings = this.getLocal<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS, ...settings };
  }

  saveSettings(settings: Partial<AppSettings>): AppSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    this.setLocal(STORAGE_KEYS.SETTINGS, updated);
    return updated;
  }

  getNotifications(): NotificationItem[] {
    return this.getLocal<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  }

  addNotification(notif: Omit<NotificationItem, 'id' | 'timestamp' | 'isRead'>): NotificationItem {
    const notifications = this.getNotifications();
    const newNotif: NotificationItem = {
      ...notif,
      id: `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      timestamp: Date.now(),
      isRead: false,
    };
    // Don't duplicate same type message within 5 minutes
    const isRecentDuplicate = notifications.some(
      n => n.productId === notif.productId && n.type === notif.type && Date.now() - n.timestamp < 300000
    );
    if (!isRecentDuplicate) {
      notifications.unshift(newNotif);
      this.setLocal(STORAGE_KEYS.NOTIFICATIONS, notifications.slice(0, 50));
    }
    return newNotif;
  }

  markNotificationRead(id: string): void {
    const notifs = this.getNotifications().map(n => n.id === id ? { ...n, isRead: true } : n);
    this.setLocal(STORAGE_KEYS.NOTIFICATIONS, notifs);
  }

  markAllNotificationsAsRead(): void {
    const notifs = this.getNotifications().map(n => ({ ...n, isRead: true }));
    this.setLocal(STORAGE_KEYS.NOTIFICATIONS, notifs);
  }

  clearAllNotifications(): void {
    this.setLocal(STORAGE_KEYS.NOTIFICATIONS, []);
  }

  getStockSummary(thresholdDays: number = 30): StockSummary {
    const products = this.getProducts();
    let totalQuantity = 0;
    let lowStockCount = 0;
    let criticalStockCount = 0;
    let expiringSoonCount = 0;
    let expiredCount = 0;
    let totalStockValue = 0;

    for (const p of products) {
      totalQuantity += p.currentQuantity;
      totalStockValue += p.currentQuantity * p.sellingPrice;

      const stockStatus = getStockStatus(p.currentQuantity, p.minStock);
      if (stockStatus === 'CRITICAL') {
        criticalStockCount++;
        lowStockCount++;
      } else if (stockStatus === 'LOW') {
        lowStockCount++;
      }

      const days = calculateRemainingDays(p.expiryDate);
      const expStatus = getExpiryStatus(days, thresholdDays);
      if (expStatus === 'EXPIRED') {
        expiredCount++;
      } else if (expStatus === 'EXPIRING_SOON') {
        expiringSoonCount++;
      }
    }

    return {
      totalProducts: products.length,
      totalQuantity,
      lowStockCount,
      criticalStockCount,
      expiringSoonCount,
      expiredCount,
      totalStockValue,
    };
  }

  resetToDefaults(): void {
    this.setProducts(INITIAL_PRODUCTS);
    this.setLocal(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
    this.setLocal(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
    this.setLocal(STORAGE_KEYS.NOTIFICATIONS, []);
    this.setLocal(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }
}

export const storageService = new StorageService();

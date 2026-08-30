export type StockStatus = 'GOOD' | 'LOW' | 'CRITICAL';
export type ExpiryStatus = 'VALID' | 'EXPIRING_SOON' | 'EXPIRED';
export type TransactionType = 'IN' | 'OUT' | 'ADJUST' | 'AUDIT';
export type AlertLevel = 'NORMAL' | 'MEDIUM' | 'STRONG';
export type TabType = 'dashboard' | 'scanner' | 'low_stock' | 'expiring' | 'transactions' | 'settings';

export interface Product {
  id: string;
  barcode: string;
  name: string;
  category: string;
  manufacturer: string;
  currentQuantity: number;
  minStock: number;
  maxStock: number;
  purchasePrice: number;
  sellingPrice: number;
  productionDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  imageUrl?: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Category {
  id: string;
  name: string;
  iconName?: string;
  color?: string;
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  type: TransactionType;
  quantityChange: number;
  quantityAfter: number;
  timestamp: number;
  userName: string;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  productId?: string;
  productName?: string;
  title: string;
  message: string;
  type: 'LOW_STOCK' | 'EXPIRING' | 'EXPIRED' | 'INFO';
  priority: 'HIGH' | 'MEDIUM' | 'NORMAL';
  timestamp: number;
  isRead: boolean;
}

export interface AppSettings {
  soundEnabled: boolean;
  ttsEnabled: boolean;
  alertLevel: AlertLevel;
  expiryAlertThresholdDays: number; // e.g. 30, 14, 7, 3, 1
  darkMode: boolean;
  vibrationEnabled: boolean;
  periodicCheckHours: number;
}

export interface StockSummary {
  totalProducts: number;
  totalQuantity: number;
  lowStockCount: number;
  criticalStockCount: number;
  expiringSoonCount: number;
  expiredCount: number;
  totalStockValue: number;
}

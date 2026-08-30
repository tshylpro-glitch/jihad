import React, { useState, useEffect } from 'react';
import {
  Package,
  QrCode,
  Bell,
  Smartphone,
  Moon,
  Sun,
  Plus,
  Search as SearchIcon,
  Check,
  Trash2,
  Volume2,
  X,
  Sparkles,
  TrendingDown,
  Clock,
  ArrowLeftRight
} from 'lucide-react';
import { Product, AppSettings, InventoryTransaction, NotificationItem, TabType } from './types';
import { storageService, calculateRemainingDays, getStockStatus, getExpiryStatus } from './services/storage';
import { soundService } from './services/sound';
import { ttsService } from './services/tts';
import { Navigation } from './components/Navigation';
import { DashboardScreen } from './components/DashboardScreen';
import { BarcodeScannerScreen } from './components/BarcodeScannerScreen';
import { ProductDetailScreen } from './components/ProductDetailScreen';
import { AddEditProductScreen } from './components/AddEditProductScreen';
import { LowStockScreen } from './components/LowStockScreen';
import { ExpiringProductsScreen } from './components/ExpiringProductsScreen';
import { SearchScreen } from './components/SearchScreen';
import { TransactionsScreen } from './components/TransactionsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { AndroidExporterModal } from './components/AndroidExporterModal';

type AppView = 
  | 'DASHBOARD'
  | 'SCANNER'
  | 'PRODUCT_DETAIL'
  | 'ADD_EDIT_PRODUCT'
  | 'LOW_STOCK'
  | 'EXPIRING'
  | 'SEARCH'
  | 'TRANSACTIONS'
  | 'SETTINGS';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [currentView, setCurrentView] = useState<AppView>('DASHBOARD');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [initialBarcodeForNew, setInitialBarcodeForNew] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>(storageService.getSettings());
  const [showAndroidExporter, setShowAndroidExporter] = useState<boolean>(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState<boolean>(false);

  // Initialize data
  const refreshData = () => {
    setProducts(storageService.getProducts());
    setTransactions(storageService.getTransactions());
    setNotifications(storageService.getNotifications());
    setSettings(storageService.getSettings());
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Sync dark mode class
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  // Handle Tab Switch from bottom navigation
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    switch (tab) {
      case 'dashboard':
        setCurrentView('DASHBOARD');
        break;
      case 'scanner':
        setCurrentView('SCANNER');
        break;
      case 'low_stock':
        setCurrentView('LOW_STOCK');
        break;
      case 'expiring':
        setCurrentView('EXPIRING');
        break;
      case 'transactions':
        setCurrentView('TRANSACTIONS');
        break;
      case 'settings':
        setCurrentView('SETTINGS');
        break;
      default:
        setCurrentView('DASHBOARD');
    }
  };

  // View specific product details
  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    setCurrentView('PRODUCT_DETAIL');
  };

  // Start adding new product
  const handleStartAddProduct = (prefilledBarcode?: string) => {
    setEditingProductId(null);
    setInitialBarcodeForNew(prefilledBarcode || null);
    setCurrentView('ADD_EDIT_PRODUCT');
  };

  // Start editing existing product
  const handleStartEditProduct = (productId: string) => {
    setEditingProductId(productId);
    setInitialBarcodeForNew(null);
    setCurrentView('ADD_EDIT_PRODUCT');
  };

  // Handlers for product saved/deleted
  const handleProductSaved = (savedProductId: string) => {
    refreshData();
    setSelectedProductId(savedProductId);
    setCurrentView('PRODUCT_DETAIL');
  };

  const handleProductDeleted = () => {
    refreshData();
    setSelectedProductId(null);
    setCurrentView('DASHBOARD');
    setActiveTab('dashboard');
  };

  // Settings update
  const handleUpdateSettings = (newPartial: Partial<AppSettings>) => {
    const updated = storageService.saveSettings(newPartial);
    setSettings(updated);
  };

  const handleResetData = () => {
    if (window.confirm('هل تريد استعادة المنتجات النموذجية الافتراضية؟')) {
      localStorage.clear();
      refreshData();
      soundService.playScanSuccess(true);
      setCurrentView('DASHBOARD');
      setActiveTab('dashboard');
    }
  };

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAllNotificationsRead = () => {
    storageService.markAllNotificationsAsRead();
    refreshData();
  };

  const handleClearNotifications = () => {
    storageService.clearAllNotifications();
    refreshData();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans antialiased transition-colors duration-200" dir="rtl">
      {/* Top Application Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo & App Title */}
          <div
            onClick={() => { setCurrentView('DASHBOARD'); setActiveTab('dashboard'); }}
            className="flex items-center gap-3 cursor-pointer select-none"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
                  مراقب المخزون الذكي
                </h1>
                <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Android Native
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden xs:block">
                نظام إدارة المخازن والصلاحيات والباركود الذكي
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2">
            {/* Search Quick Button */}
            <button
              onClick={() => setCurrentView('SEARCH')}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
              title="البحث"
            >
              <SearchIcon className="w-5 h-5" />
            </button>

            {/* Android Studio Project / APK Button */}
            <button
              onClick={() => setShowAndroidExporter(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-600/20 transition cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              <span className="hidden sm:inline">مشروع Android &amp; APK</span>
            </button>

            {/* Notifications Button */}
            <button
              onClick={() => setShowNotificationsModal(!showNotificationsModal)}
              className="relative p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
              title="الإشعارات والتنبيهات"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => handleUpdateSettings({ darkMode: !settings.darkMode })}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
              title="تبديل الوضع الليلي"
            >
              {settings.darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6">
        {currentView === 'DASHBOARD' && (
          <DashboardScreen
            products={products}
            settings={settings}
            onOpenScanner={() => { setCurrentView('SCANNER'); setActiveTab('scanner'); }}
            onOpenAddProduct={() => handleStartAddProduct()}
            onSelectProduct={handleSelectProduct}
            onViewLowStock={() => { setCurrentView('LOW_STOCK'); setActiveTab('low_stock'); }}
            onViewExpiring={() => { setCurrentView('EXPIRING'); setActiveTab('expiring'); }}
            onViewSearch={() => setCurrentView('SEARCH')}
          />
        )}

        {currentView === 'SCANNER' && (
          <BarcodeScannerScreen
            products={products}
            settings={settings}
            onClose={() => { setCurrentView('DASHBOARD'); setActiveTab('dashboard'); }}
            onSelectProduct={handleSelectProduct}
            onAddNewProduct={(scannedBarcode) => handleStartAddProduct(scannedBarcode)}
          />
        )}

        {currentView === 'PRODUCT_DETAIL' && selectedProductId && (
          <ProductDetailScreen
            productId={selectedProductId}
            settings={settings}
            onBack={() => { setCurrentView('DASHBOARD'); setActiveTab('dashboard'); }}
            onEdit={handleStartEditProduct}
            onProductUpdated={refreshData}
            onProductDeleted={handleProductDeleted}
          />
        )}

        {currentView === 'ADD_EDIT_PRODUCT' && (
          <AddEditProductScreen
            productIdToEdit={editingProductId}
            initialBarcode={initialBarcodeForNew}
            onBack={() => {
              if (selectedProductId) {
                setCurrentView('PRODUCT_DETAIL');
              } else {
                setCurrentView('DASHBOARD');
                setActiveTab('dashboard');
              }
            }}
            onSaved={handleProductSaved}
            onOpenScanner={() => { setCurrentView('SCANNER'); setActiveTab('scanner'); }}
          />
        )}

        {currentView === 'LOW_STOCK' && (
          <LowStockScreen
            products={products}
            settings={settings}
            onBack={() => { setCurrentView('DASHBOARD'); setActiveTab('dashboard'); }}
            onSelectProduct={handleSelectProduct}
            onProductUpdated={refreshData}
          />
        )}

        {currentView === 'EXPIRING' && (
          <ExpiringProductsScreen
            products={products}
            settings={settings}
            onBack={() => { setCurrentView('DASHBOARD'); setActiveTab('dashboard'); }}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentView === 'SEARCH' && (
          <SearchScreen
            products={products}
            settings={settings}
            onBack={() => { setCurrentView('DASHBOARD'); setActiveTab('dashboard'); }}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentView === 'TRANSACTIONS' && (
          <TransactionsScreen
            transactions={transactions}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentView === 'SETTINGS' && (
          <SettingsScreen
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetData={handleResetData}
          />
        )}
      </main>

      {/* Floating Notifications Modal */}
      {showNotificationsModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center pt-16 px-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">التنبيهات والإشعارات</h3>
              </div>
              <button
                onClick={() => setShowNotificationsModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  لا توجد إشعارات حالياً
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      if (n.productId) handleSelectProduct(n.productId);
                      setShowNotificationsModal(false);
                    }}
                    className={`p-3 rounded-2xl border text-xs transition cursor-pointer ${
                      n.type === 'EXPIRED'
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200'
                        : n.type === 'EXPIRING_SOON'
                        ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900 text-orange-900 dark:text-orange-200'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>{n.title}</span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        {new Date(n.timestamp).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700 dark:text-slate-300">{n.message}</p>
                  </div>
                ))
              )}
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleMarkAllNotificationsRead}
                className="flex-1 py-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl"
              >
                تحديد الكل كمقروء
              </button>
              <button
                onClick={handleClearNotifications}
                className="flex-1 py-2 text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/60 rounded-xl"
              >
                مسح الإشعارات
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Android Studio Exporter Modal */}
      {showAndroidExporter && (
        <AndroidExporterModal onClose={() => setShowAndroidExporter(false)} />
      )}

      {/* Bottom Sticky Navigation */}
      <Navigation
        activeTab={activeTab}
        onTabChange={handleTabChange}
        lowStockCount={products.filter(p => p.currentQuantity <= p.minStock).length}
        expiringCount={products.filter(p => calculateRemainingDays(p.expiryDate) <= settings.expiryAlertThresholdDays).length}
      />
    </div>
  );
}

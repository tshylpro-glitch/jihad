import React from 'react';
import {
  QrCode,
  AlertTriangle,
  Clock,
  Package,
  TrendingDown,
  ChevronLeft,
  Volume2,
  Plus,
  Coins,
  ShieldCheck,
  AlertOctagon
} from 'lucide-react';
import { Product, StockSummary, NotificationItem, AppSettings } from '../types';
import { calculateRemainingDays, getStockStatus, getExpiryStatus } from '../services/storage';
import { ttsService } from '../services/tts';
import { soundService } from '../services/sound';

interface DashboardScreenProps {
  products: Product[];
  settings: AppSettings;
  summary?: StockSummary;
  notifications?: NotificationItem[];
  onOpenScanner?: () => void;
  onNavigateToScan?: () => void;
  onViewLowStock?: () => void;
  onNavigateToLowStock?: () => void;
  onViewExpiring?: () => void;
  onNavigateToExpiring?: () => void;
  onSelectProduct?: (productId: string) => void;
  onNavigateToProductDetail?: (productId: string) => void;
  onOpenAddProduct?: () => void;
  onNavigateToAddProduct?: () => void;
  onViewSearch?: () => void;
  onNavigateToStock?: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  products,
  settings,
  summary: propSummary,
  notifications = [],
  onOpenScanner,
  onNavigateToScan,
  onViewLowStock,
  onNavigateToLowStock,
  onViewExpiring,
  onNavigateToExpiring,
  onSelectProduct,
  onNavigateToProductDetail,
  onOpenAddProduct,
  onNavigateToAddProduct,
  onViewSearch,
  onNavigateToStock,
}) => {
  // Resolve handlers
  const handleScan = onOpenScanner || onNavigateToScan || (() => {});
  const handleLowStock = onViewLowStock || onNavigateToLowStock || (() => {});
  const handleExpiring = onViewExpiring || onNavigateToExpiring || (() => {});
  const handleSelect = onSelectProduct || onNavigateToProductDetail || (() => {});
  const handleAdd = onOpenAddProduct || onNavigateToAddProduct || (() => {});
  const handleStockView = onViewSearch || onNavigateToStock || handleLowStock;

  // Compute live summary if not provided
  const summary: StockSummary = React.useMemo(() => {
    if (propSummary) return propSummary;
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
      const expStatus = getExpiryStatus(days, settings?.expiryAlertThresholdDays || 30);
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
  }, [products, settings?.expiryAlertThresholdDays, propSummary]);
  // Urgent products: Low stock or Expiring within 7 days or Expired
  const urgentLowStock = products.filter(p => p.currentQuantity <= p.minStock).slice(0, 4);
  const urgentExpiring = products.filter(p => {
    const days = calculateRemainingDays(p.expiryDate);
    return days <= 7;
  }).slice(0, 4);

  const handleTestTts = (text: string) => {
    soundService.playScanSuccess(settings.vibrationEnabled);
    ttsService.speak(text, settings.ttsEnabled);
  };

  return (
    <div className="space-y-5 pb-20">
      {/* Hero Big Barcode Scan Button */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-5 sm:p-6 text-white shadow-xl shadow-emerald-700/20 relative overflow-hidden">
        <div className="absolute -left-6 -bottom-6 w-36 h-36 bg-white/10 rounded-full blur-xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur">
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping" />
                الكاميرا و ML Kit جاهزان
              </span>
              <h2 className="text-xl sm:text-2xl font-black mt-2">
                مسح الباركود والتحقق الفوري
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-sm">
                وجّه الكاميرا نحو باركود المنتج للبحث المباشر في قاعدة بيانات Room وتحديث المخزون
              </p>
            </div>
          </div>

          <button
            id="big-scan-barcode-button"
            onClick={handleScan}
            className="w-full py-4 px-6 bg-white text-emerald-800 hover:bg-emerald-50 active:scale-[0.99] font-black text-lg sm:text-xl rounded-2xl shadow-lg flex items-center justify-center gap-3 transition cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <QrCode className="w-6 h-6" />
            </div>
            <span>📷 مسح الباركود</span>
          </button>
        </div>
      </div>

      {/* Critical Alert Bar (if expired or critical low stock exists) */}
      {(summary.expiredCount > 0 || summary.criticalStockCount > 0) && (
        <div className="bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
              <AlertOctagon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                تنبيهات طارئة تتطلب إجراء فوري
              </h4>
              <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
                يوجد {summary.expiredCount > 0 ? `${summary.expiredCount} منتج منتهي الصلاحية` : ''} 
                {summary.expiredCount > 0 && summary.criticalStockCount > 0 ? ' و ' : ''}
                {summary.criticalStockCount > 0 ? `${summary.criticalStockCount} منتج بمخزون حرج` : ''}
              </p>
            </div>
          </div>
          <button
            onClick={() => handleTestTts(summary.expiredCount > 0 ? 'تحذير، توجد منتجات منتهية الصلاحية بالمخزن' : 'تنبيه، مخزون بعض المنتجات حرج')}
            className="p-2 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-lg transition shrink-0"
            title="نطق التنبيه"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* 4 Stat Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Products */}
        <div 
          onClick={handleStockView}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-emerald-400 dark:hover:border-emerald-600 transition cursor-pointer shadow-xs"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-bold">إجمالي المنتجات</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {summary.totalProducts}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-between">
            <span>{summary.totalQuantity} وحدة بالمخزن</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Low Stock */}
        <div 
          onClick={handleLowStock}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-amber-400 dark:hover:border-amber-600 transition cursor-pointer shadow-xs"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-bold">منخفض المخزون</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {summary.lowStockCount}
          </div>
          <div className="text-[11px] text-amber-700 dark:text-amber-300 mt-1 flex items-center justify-between font-medium">
            <span>بحاجة لإعادة توريد</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Expiring Soon */}
        <div 
          onClick={handleExpiring}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-orange-400 dark:hover:border-orange-600 transition cursor-pointer shadow-xs"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-bold">قريب الانتهاء (30 يوم)</span>
            <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-orange-600 dark:text-orange-400">
            {summary.expiringSoonCount}
          </div>
          <div className="text-[11px] text-orange-700 dark:text-orange-300 mt-1 flex items-center justify-between font-medium">
            <span>مراقبة الصلاحية</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Expired */}
        <div 
          onClick={handleExpiring}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-rose-400 dark:hover:border-rose-600 transition cursor-pointer shadow-xs"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-bold">منتهي الصلاحية</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
            {summary.expiredCount}
          </div>
          <div className="text-[11px] text-rose-700 dark:text-rose-300 mt-1 flex items-center justify-between font-medium">
            <span>سحب فوري</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Low Stock Watchlist */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              منتجات منخفضة المخزون
            </h3>
          </div>
          <button
            onClick={handleLowStock}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
          >
            <span>عرض الكل ({summary.lowStockCount})</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {urgentLowStock.length === 0 ? (
          <div className="py-6 text-center text-slate-400 text-sm flex flex-col items-center justify-center">
            <ShieldCheck className="w-10 h-10 text-emerald-500 mb-2" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">جميع المنتجات فوق الحد الأدنى</p>
            <p className="text-xs text-slate-400 mt-0.5">المخزون متوازن وممتاز</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {urgentLowStock.map((product) => {
              const status = getStockStatus(product.currentQuantity, product.minStock);
              const deficit = product.minStock - product.currentQuantity;
              return (
                <div
                  key={product.id}
                  onClick={() => handleSelect(product.id)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-amber-50/60 dark:hover:bg-slate-800 transition cursor-pointer border border-transparent hover:border-amber-200 dark:hover:border-amber-900"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-6 h-6 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {product.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                        {product.barcode}
                      </p>
                    </div>
                  </div>

                  <div className="text-left shrink-0">
                    <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
                      {product.currentQuantity} / {product.minStock} وحدة
                    </div>
                    <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-bold mt-1 ${
                      status === 'CRITICAL' 
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' 
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}>
                      {status === 'CRITICAL' ? '🔴 حرج' : '🟠 منخفض'} (نقص {deficit})
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Expiring Soon Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              منتجات قريبة من الانتهاء (عالية الأولوية)
            </h3>
          </div>
          <button
            onClick={handleExpiring}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
          >
            <span>عرض الكل ({summary.expiringSoonCount + summary.expiredCount})</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {urgentExpiring.length === 0 ? (
          <div className="py-6 text-center text-slate-400 text-sm flex flex-col items-center justify-center">
            <ShieldCheck className="w-10 h-10 text-emerald-500 mb-2" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">لا توجد منتجات تنتهي خلال 7 أيام</p>
            <p className="text-xs text-slate-400 mt-0.5">صلاحيات المنتجات آمنة</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {urgentExpiring.map((product) => {
              const days = calculateRemainingDays(product.expiryDate);
              const isExpired = days < 0;
              return (
                <div
                  key={product.id}
                  onClick={() => handleSelect(product.id)}
                  className={`flex items-center justify-between p-3 rounded-2xl transition cursor-pointer border ${
                    isExpired 
                      ? 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900' 
                      : 'bg-orange-50/80 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-6 h-6 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {product.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        تاريخ الانتهاء: <span className="font-semibold">{product.expiryDate}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-left shrink-0">
                    <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-xl font-black ${
                      isExpired
                        ? 'bg-rose-600 text-white'
                        : days <= 3
                        ? 'bg-rose-500 text-white'
                        : 'bg-orange-500 text-white'
                    }`}>
                      {isExpired ? '🔴 منتهي الصلاحية' : `⚠️ متبقي ${days} يوم`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Add Product Button */}
      <div className="flex justify-end">
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white dark:bg-emerald-600 dark:hover:bg-emerald-700 font-bold text-sm rounded-2xl shadow-lg transition cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة منتج يدويًا</span>
        </button>
      </div>
    </div>
  );
};

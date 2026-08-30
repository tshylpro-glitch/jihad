import React, { useState } from 'react';
import {
  TrendingDown,
  AlertTriangle,
  ArrowRight,
  Package,
  PlusCircle,
  Volume2,
  ChevronLeft,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { Product, AppSettings } from '../types';
import { getStockStatus, storageService } from '../services/storage';
import { soundService } from '../services/sound';
import { ttsService } from '../services/tts';

interface LowStockScreenProps {
  products: Product[];
  settings: AppSettings;
  onBack: () => void;
  onSelectProduct: (productId: string) => void;
  onProductUpdated: () => void;
}

export const LowStockScreen: React.FC<LowStockScreenProps> = ({
  products,
  settings,
  onBack,
  onSelectProduct,
  onProductUpdated,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const categories = storageService.getCategories();

  // Filter low & critical stock items
  const lowStockProducts = products.filter(p => p.currentQuantity <= p.minStock);

  const filteredProducts = lowStockProducts.filter(p => {
    if (selectedCategory !== 'all' && p.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  const handleQuickRestock = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const deficit = Math.max(1, (product.minStock * 2) - product.currentQuantity);
    const newQty = product.currentQuantity + deficit;

    storageService.addTransaction({
      productId: product.id,
      productName: product.name,
      barcode: product.barcode,
      type: 'IN',
      quantityChange: deficit,
      quantityAfter: newQty,
      userName: 'المسؤول',
      notes: `إعادة توريد سريعة لتغطية النقص (+${deficit} وحدة)`,
    });

    soundService.playScanSuccess(settings.vibrationEnabled);
    ttsService.speak(`تمت إضافة ${deficit} وحدة لمنتج ${product.name}`, settings.ttsEnabled);
    onProductUpdated();
  };

  const handleSpeakAllAlerts = () => {
    if (lowStockProducts.length === 0) {
      ttsService.speak('المخزون متوازن ولا توجد منتجات منخفضة', settings.ttsEnabled);
      return;
    }
    soundService.playLowStockAlert(settings.alertLevel, settings.vibrationEnabled);
    ttsService.speak(`تنبيه، يوجد ${lowStockProducts.length} منتج بحاجة إلى إعادة طلب وتوريد بالمخزن`, settings.ttsEnabled);
  };

  return (
    <div className="space-y-5 pb-24">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 transition"
        >
          <ArrowRight className="w-4 h-4" />
          <span>الرئيسية</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSpeakAllAlerts}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900 rounded-xl text-xs font-bold transition"
          >
            <Volume2 className="w-4 h-4" />
            <span>نطق تقرير النقص</span>
          </button>
        </div>
      </div>

      {/* Screen Title & Metric Card */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-3xl p-5 text-white shadow-lg shadow-amber-500/20">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-full backdrop-blur inline-block mb-1">
              مراقبة النواقص
            </span>
            <h2 className="text-xl font-black">شاشة المنتجات منخفضة المخزون</h2>
            <p className="text-xs text-amber-100 mt-1">
              المنتجات التي وصلت كميتها الحالية للحد الأدنى أو أقل وبحاجة لتوريد
            </p>
          </div>
          <div className="text-left bg-white/10 p-3 rounded-2xl backdrop-blur border border-white/20">
            <span className="text-2xl font-black block">{lowStockProducts.length}</span>
            <span className="text-[11px] text-amber-100">منتج منخفض</span>
          </div>
        </div>
      </div>

      {/* Categories Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white dark:bg-emerald-600'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          الكل ({lowStockProducts.length})
        </button>
        {categories.map((c) => {
          const count = lowStockProducts.filter(p => p.category === c.name).length;
          if (count === 0) return null;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.name)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
                selectedCategory === c.name
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {c.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Products List */}
      {filteredProducts.length === 0 ? (
        <div className="py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center p-6 space-y-2">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">المخزون ممتاز ومتوازن</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            لا توجد أي منتجات منخفضة في هذا التصنيف حالياً.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProducts.map((product) => {
            const status = getStockStatus(product.currentQuantity, product.minStock);
            const deficit = product.minStock - product.currentQuantity;
            const isCritical = status === 'CRITICAL';

            return (
              <div
                key={product.id}
                onClick={() => onSelectProduct(product.id)}
                className={`bg-white dark:bg-slate-900 border rounded-3xl p-4 transition cursor-pointer shadow-xs hover:shadow-md ${
                  isCritical 
                    ? 'border-rose-200 dark:border-rose-900/80 bg-rose-50/30' 
                    : 'border-amber-200 dark:border-amber-900/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-7 h-7 text-slate-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {product.category}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isCritical
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}>
                        {isCritical ? '🔴 مخزون حرج' : '🟠 مخزون منخفض'}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
                      {product.name}
                    </h3>

                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
                      <span>الباركود: {product.barcode}</span>
                    </div>
                  </div>
                </div>

                {/* 4 Stats Grid: Current Qty, Min Stock, Deficit Difference, Stock Status */}
                <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-center">
                  <div className="p-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                    <span className="text-slate-400 block text-[10px]">الكمية الحالية</span>
                    <span className={`font-black text-sm ${isCritical ? 'text-rose-600' : 'text-amber-600'}`}>
                      {product.currentQuantity} وحدة
                    </span>
                  </div>

                  <div className="p-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                    <span className="text-slate-400 block text-[10px]">الحد الأدنى</span>
                    <span className="font-bold text-sm text-slate-700 dark:text-slate-300">
                      {product.minStock} وحدة
                    </span>
                  </div>

                  <div className="p-2 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-100 dark:border-rose-900/60">
                    <span className="text-rose-600 dark:text-rose-400 block text-[10px] font-bold">الفرق (عجز)</span>
                    <span className="font-black text-sm text-rose-700 dark:text-rose-300">
                      {deficit > 0 ? `-${deficit}` : '0'} وحدة
                    </span>
                  </div>
                </div>

                {/* Quick Action Footer */}
                <div className="flex items-center justify-between mt-3 pt-2">
                  <span className="text-xs font-bold text-slate-500">
                    سعر البيع: {product.sellingPrice.toFixed(2)} ر.س
                  </span>

                  <button
                    onClick={(e) => handleQuickRestock(e, product)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>توريد سريع للمخزن</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

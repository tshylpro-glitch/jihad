import React, { useState } from 'react';
import {
  Clock,
  AlertTriangle,
  ArrowRight,
  Package,
  Calendar,
  Volume2,
  AlertOctagon,
  CheckCircle2
} from 'lucide-react';
import { Product, AppSettings, ExpiryStatus } from '../types';
import { calculateRemainingDays, getExpiryStatus, storageService } from '../services/storage';
import { soundService } from '../services/sound';
import { ttsService } from '../services/tts';

interface ExpiringProductsScreenProps {
  products: Product[];
  settings: AppSettings;
  onBack: () => void;
  onSelectProduct: (productId: string) => void;
}

type ExpiryFilter = 'ALL' | 'EXPIRED' | 'CRITICAL_7' | 'EXPIRING_30';

export const ExpiringProductsScreen: React.FC<ExpiringProductsScreenProps> = ({
  products,
  settings,
  onBack,
  onSelectProduct,
}) => {
  const [filter, setFilter] = useState<ExpiryFilter>('ALL');

  // Calculate items
  const itemsWithDays = products.map(p => ({
    product: p,
    days: calculateRemainingDays(p.expiryDate),
    status: getExpiryStatus(calculateRemainingDays(p.expiryDate), settings.expiryAlertThresholdDays),
  }));

  // Sort by urgency: expired first (most negative), then soonest to expire
  itemsWithDays.sort((a, b) => a.days - b.days);

  const expiredCount = itemsWithDays.filter(i => i.status === 'EXPIRED').length;
  const critical7Count = itemsWithDays.filter(i => i.days >= 0 && i.days <= 7).length;
  const expiring30Count = itemsWithDays.filter(i => i.days > 7 && i.days <= settings.expiryAlertThresholdDays).length;

  const filteredItems = itemsWithDays.filter(item => {
    if (filter === 'EXPIRED') return item.status === 'EXPIRED';
    if (filter === 'CRITICAL_7') return item.days >= 0 && item.days <= 7;
    if (filter === 'EXPIRING_30') return item.days >= 0 && item.days <= settings.expiryAlertThresholdDays;
    return true; // ALL
  });

  const handleSpeakExpiryAlert = () => {
    if (expiredCount > 0) {
      soundService.playExpiredCriticalAlarm(settings.alertLevel, settings.vibrationEnabled);
      ttsService.speak(`تحذير، يوجد ${expiredCount} منتج منتهي الصلاحية يجب سحبه فورًا من الأرفف`, settings.ttsEnabled);
    } else if (critical7Count > 0) {
      soundService.playExpiringAlert(settings.alertLevel, settings.vibrationEnabled);
      ttsService.speak(`تنبيه، يوجد ${critical7Count} منتج تنتهي صلاحيتها خلال سبعة أيام`, settings.ttsEnabled);
    } else {
      ttsService.speak('صلاحيات المنتجات جيدة ولا توجد منتجات منتهية', settings.ttsEnabled);
    }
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

        <button
          onClick={handleSpeakExpiryAlert}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-900 rounded-xl text-xs font-bold transition"
        >
          <Volume2 className="w-4 h-4" />
          <span>نطق تقرير الصلاحية</span>
        </button>
      </div>

      {/* Screen Title Banner */}
      <div className="bg-gradient-to-r from-orange-600 to-rose-600 rounded-3xl p-5 text-white shadow-lg shadow-rose-600/20">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-full backdrop-blur inline-block mb-1">
              مراقبة التواريخ والصلاحية
            </span>
            <h2 className="text-xl font-black">شاشة المنتجات القريبة من الانتهاء</h2>
            <p className="text-xs text-rose-100 mt-1">
              متابعة دقيقة للأيام المتبقية وتواريخ انتهاء الصلاحية لتفادي التلف
            </p>
          </div>
          <div className="text-left bg-white/10 p-3 rounded-2xl backdrop-blur border border-white/20">
            <span className="text-2xl font-black block">{expiredCount + critical7Count + expiring30Count}</span>
            <span className="text-[11px] text-rose-100">تحت المراقبة</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setFilter('ALL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
            filter === 'ALL'
              ? 'bg-slate-900 text-white dark:bg-emerald-600'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          الكل ({itemsWithDays.length})
        </button>

        <button
          onClick={() => setFilter('EXPIRED')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1.5 ${
            filter === 'EXPIRED'
              ? 'bg-rose-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400'
          }`}
        >
          <span>🔴 منتهي ({expiredCount})</span>
        </button>

        <button
          onClick={() => setFilter('CRITICAL_7')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1.5 ${
            filter === 'CRITICAL_7'
              ? 'bg-orange-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-orange-200 dark:border-orange-900 text-orange-600 dark:text-orange-400'
          }`}
        >
          <span>⚠️ خلال 7 أيام ({critical7Count})</span>
        </button>

        <button
          onClick={() => setFilter('EXPIRING_30')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1.5 ${
            filter === 'EXPIRING_30'
              ? 'bg-amber-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          <span>خلال 30 يوم ({expiring30Count + critical7Count})</span>
        </button>
      </div>

      {/* Cards List */}
      {filteredItems.length === 0 ? (
        <div className="py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center p-6 space-y-2">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">لا توجد منتجات في هذه الفئة</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            جميع المنتجات متوافقة ومطابقة لشروط الصلاحية.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map(({ product, days, status }) => {
            const isExpired = status === 'EXPIRED';
            const isCritical = days >= 0 && days <= 7;
            const isExpiring = status === 'EXPIRING_SOON';

            return (
              <div
                key={product.id}
                onClick={() => onSelectProduct(product.id)}
                className={`bg-white dark:bg-slate-900 border rounded-3xl p-4 transition cursor-pointer shadow-xs hover:shadow-md ${
                  isExpired
                    ? 'border-rose-300 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/30'
                    : isCritical
                    ? 'border-orange-300 dark:border-orange-800 bg-orange-50/40 dark:bg-orange-950/30'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Product Photo */}
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-8 h-8 text-slate-400" />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {product.category}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isExpired
                          ? 'bg-rose-600 text-white'
                          : isCritical
                          ? 'bg-rose-500 text-white'
                          : isExpiring
                          ? 'bg-orange-500 text-white'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}>
                        {isExpired && '🔴 منتهي الصلاحية'}
                        {!isExpired && isCritical && '🚨 أولوية عالية (≤ 7 أيام)'}
                        {!isExpired && !isCritical && isExpiring && '🟠 يقترب من الانتهاء'}
                        {!isExpired && !isExpiring && '🟢 صالح'}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
                      {product.name}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
                      <span>الكمية: {product.currentQuantity} وحدة</span>
                      <span>الباركود: {product.barcode}</span>
                    </div>
                  </div>
                </div>

                {/* Expiry Details Grid */}
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">تاريخ الانتهاء:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{product.expiryDate}</span>
                  </div>

                  <div className={`p-2.5 rounded-xl flex items-center justify-between ${
                    isExpired
                      ? 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200'
                      : isCritical
                      ? 'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                  }`}>
                    <span className="text-[11px]">الأيام المتبقية:</span>
                    <span className="font-black text-sm">
                      {isExpired ? `منتهي منذ ${Math.abs(days)} يوم` : `${days} يوم`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

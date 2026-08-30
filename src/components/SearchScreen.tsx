import React, { useState } from 'react';
import {
  Search,
  ArrowRight,
  Package,
  QrCode,
  Tag,
  ChevronLeft,
  X
} from 'lucide-react';
import { Product, AppSettings } from '../types';
import { calculateRemainingDays, getStockStatus, getExpiryStatus, storageService } from '../services/storage';

interface SearchScreenProps {
  products: Product[];
  settings: AppSettings;
  onBack: () => void;
  onSelectProduct: (productId: string) => void;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  products,
  settings,
  onBack,
  onSelectProduct,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const categories = storageService.getCategories();

  const filteredProducts = products.filter(p => {
    const query = searchQuery.trim().toLowerCase();
    const matchName = p.name.toLowerCase().includes(query);
    const matchBarcode = p.barcode.toLowerCase().includes(query);
    const matchCategoryText = p.category.toLowerCase().includes(query);
    const matchManufacturer = (p.manufacturer || '').toLowerCase().includes(query);

    const matchesQuery = !query || matchName || matchBarcode || matchCategoryText || matchManufacturer;
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;

    return matchesQuery && matchesCategory;
  });

  return (
    <div className="space-y-5 pb-24">
      {/* Top Header & Search Input */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>رجوع</span>
          </button>
          <h2 className="text-base font-black text-slate-900 dark:text-white">
            البحث في قاعدة بيانات المخزون
          </h2>
        </div>

        {/* Real-time Search Input Field */}
        <div className="relative">
          <Search className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="main-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بالاسم، الباركود، التصنيف أو الشركة المصنعة..."
            autoFocus
            className="w-full pl-10 pr-12 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm text-slate-900 dark:text-white shadow-xs focus:outline-none focus:border-emerald-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Badges */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white dark:bg-emerald-600'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          جميع التصنيفات
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(c.name)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
              selectedCategory === c.name
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Search Results Summary */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1 font-bold">
        <span>نتائج البحث ({filteredProducts.length})</span>
        {searchQuery && <span>مطابقة لـ "{searchQuery}"</span>}
      </div>

      {/* Results List */}
      {filteredProducts.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-2">
          <Search className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">لا توجد نتائج مطابقة</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            تأكد من كتابة الاسم أو الباركود بشكل صحيح، أو أضف المنتج كمنتج جديد.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredProducts.map((product) => {
            const stockStatus = getStockStatus(product.currentQuantity, product.minStock);
            const days = calculateRemainingDays(product.expiryDate);
            const expiryStatus = getExpiryStatus(days, settings.expiryAlertThresholdDays);

            return (
              <div
                key={product.id}
                onClick={() => onSelectProduct(product.id)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 rounded-2xl p-3.5 flex items-center justify-between gap-3 transition cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-6 h-6 text-slate-400" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {product.category}
                      </span>
                      {stockStatus === 'CRITICAL' && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                          مخزون حرج
                        </span>
                      )}
                      {expiryStatus === 'EXPIRED' && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-600 text-white">
                          منتهي
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                      {product.name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                      {product.barcode}
                    </p>
                  </div>
                </div>

                <div className="text-left shrink-0">
                  <div className="text-xs font-black text-slate-800 dark:text-slate-200">
                    {product.currentQuantity} وحدة
                  </div>
                  <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {product.sellingPrice.toFixed(2)} ر.س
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

import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  QrCode,
  Save,
  Package,
  Calendar,
  DollarSign,
  Tag,
  Building,
  AlertCircle,
  Camera,
  Image as ImageIcon,
  Check
} from 'lucide-react';
import { Product } from '../types';
import { storageService, calculateRemainingDays, getTodayDateString } from '../services/storage';
import { soundService } from '../services/sound';

interface AddEditProductScreenProps {
  productIdToEdit?: string | null;
  initialBarcode?: string | null;
  onBack: () => void;
  onSaved: (savedProductId: string) => void;
  onOpenScanner: () => void;
}

const PRESET_IMAGES = [
  { name: 'حليب', url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&auto=format&fit=crop&q=80' },
  { name: 'عصير', url: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&auto=format&fit=crop&q=80' },
  { name: 'جبن', url: 'https://images.unsplash.com/photo-1634487359989-3e90c9432133?w=400&auto=format&fit=crop&q=80' },
  { name: 'زيت زيتون', url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&auto=format&fit=crop&q=80' },
  { name: 'مكرونة', url: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=400&auto=format&fit=crop&q=80' },
  { name: 'سناكس', url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&auto=format&fit=crop&q=80' },
  { name: 'مخبوزات', url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80' },
  { name: 'معلبات', url: 'https://images.unsplash.com/photo-1534483509719-3feaee7c30da?w=400&auto=format&fit=crop&q=80' },
];

export const AddEditProductScreen: React.FC<AddEditProductScreenProps> = ({
  productIdToEdit,
  initialBarcode,
  onBack,
  onSaved,
  onOpenScanner,
}) => {
  const isEditing = Boolean(productIdToEdit);
  const categories = storageService.getCategories();

  const [barcode, setBarcode] = useState<string>(initialBarcode || '');
  const [name, setName] = useState<string>('');
  const [category, setCategory] = useState<string>(categories[0]?.name || 'الألبان والأجبان');
  const [manufacturer, setManufacturer] = useState<string>('');
  const [currentQuantity, setCurrentQuantity] = useState<number>(10);
  const [minStock, setMinStock] = useState<number>(5);
  const [maxStock, setMaxStock] = useState<number>(100);
  const [purchasePrice, setPurchasePrice] = useState<number>(0);
  const [sellingPrice, setSellingPrice] = useState<number>(0);
  const [productionDate, setProductionDate] = useState<string>(getTodayDateString(-30));
  const [expiryDate, setExpiryDate] = useState<string>(getTodayDateString(180));
  const [imageUrl, setImageUrl] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (productIdToEdit) {
      const existing = storageService.getProductById(productIdToEdit);
      if (existing) {
        setBarcode(existing.barcode);
        setName(existing.name);
        setCategory(existing.category);
        setManufacturer(existing.manufacturer || '');
        setCurrentQuantity(existing.currentQuantity);
        setMinStock(existing.minStock);
        setMaxStock(existing.maxStock || 100);
        setPurchasePrice(existing.purchasePrice);
        setSellingPrice(existing.sellingPrice);
        setProductionDate(existing.productionDate || '');
        setExpiryDate(existing.expiryDate);
        setImageUrl(existing.imageUrl || '');
        setNotes(existing.notes || '');
      }
    } else if (initialBarcode) {
      setBarcode(initialBarcode);
    }
  }, [productIdToEdit, initialBarcode]);

  const remainingDays = calculateRemainingDays(expiryDate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!barcode.trim()) {
      setErrorMessage('يرجى إدخال أو مسح رقم الباركود');
      return;
    }

    if (!name.trim()) {
      setErrorMessage('يرجى كتابة اسم المنتج');
      return;
    }

    if (!expiryDate) {
      setErrorMessage('يرجى تحديد تاريخ انتهاء الصلاحية');
      return;
    }

    // Check duplicate barcode if creating new product
    if (!isEditing) {
      const duplicate = storageService.getProductByBarcode(barcode.trim());
      if (duplicate) {
        setErrorMessage('هذا الباركود مسجل مسبقاً لمنتج آخر: ' + duplicate.name);
        return;
      }
    }

    const savedProduct = storageService.saveProduct({
      id: productIdToEdit || '',
      barcode: barcode.trim(),
      name: name.trim(),
      category: category || 'عام',
      manufacturer: manufacturer.trim(),
      currentQuantity: Number(currentQuantity) || 0,
      minStock: Number(minStock) || 0,
      maxStock: Number(maxStock) || 100,
      purchasePrice: Number(purchasePrice) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      productionDate,
      expiryDate,
      imageUrl: imageUrl || PRESET_IMAGES[0].url,
      notes: notes.trim(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Add transaction log
    if (!isEditing) {
      storageService.addTransaction({
        productId: savedProduct.id,
        productName: savedProduct.name,
        barcode: savedProduct.barcode,
        type: 'IN',
        quantityChange: savedProduct.currentQuantity,
        quantityAfter: savedProduct.currentQuantity,
        userName: 'المسؤول',
        notes: 'إضافة منتج جديد وتأسيس رصيد المخزون',
      });
    }

    soundService.playScanSuccess(true);
    onSaved(savedProduct.id);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-5 pb-24 max-w-2xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 transition"
        >
          <ArrowRight className="w-4 h-4" />
          <span>إلغاء والعودة</span>
        </button>

        <h2 className="text-base font-black text-slate-900 dark:text-white">
          {isEditing ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد'}
        </h2>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Section 1: Barcode & Identification */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <QrCode className="w-4 h-4 text-emerald-600" />
            <span>بيانات التعريف والباركود</span>
          </h3>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              رقم الباركود (EAN / UPC / Code 128) *
            </label>
            <div className="flex gap-2">
              <input
                id="product-barcode-input"
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="امسح أو اكتب الباركود..."
                required
                className="flex-1 py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={onOpenScanner}
                className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span className="hidden sm:inline">مسح بالكاميرا</span>
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              اسم المنتج الكامل *
            </label>
            <input
              id="product-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: حليب كامل الدسم المراعي 1 لتر"
              required
              className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                التصنيف
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                الشركة المصنعة / المورد
              </label>
              <input
                type="text"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="مثال: شركة المراعي"
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Stock Quantities & Limits */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Package className="w-4 h-4 text-emerald-600" />
            <span>كميات وحدود المخزون</span>
          </h3>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                الكمية الحالية *
              </label>
              <input
                type="number"
                min="0"
                value={currentQuantity}
                onChange={(e) => setCurrentQuantity(parseInt(e.target.value) || 0)}
                required
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-bold text-center text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                الحد الأدنى للتنبيه *
              </label>
              <input
                type="number"
                min="1"
                value={minStock}
                onChange={(e) => setMinStock(parseInt(e.target.value) || 1)}
                required
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-bold text-center text-amber-600 dark:text-amber-400 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                الحد الأقصى للمخزن
              </label>
              <input
                type="number"
                min="1"
                value={maxStock}
                onChange={(e) => setMaxStock(parseInt(e.target.value) || 100)}
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-bold text-center text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                سعر الشراء (ر.س)
              </label>
              <input
                type="number"
                step="0.25"
                min="0"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(parseFloat(e.target.value) || 0)}
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                سعر البيع (ر.س)
              </label>
              <input
                type="number"
                step="0.25"
                min="0"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(parseFloat(e.target.value) || 0)}
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-emerald-600 dark:text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Expiry & Production Dates */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>تواريخ الصلاحية والإنتاج</span>
            </h3>
            <span className={`text-xs px-2.5 py-1 rounded-xl font-black ${
              remainingDays < 0
                ? 'bg-rose-600 text-white'
                : remainingDays <= 7
                ? 'bg-rose-500 text-white'
                : remainingDays <= 30
                ? 'bg-orange-500 text-white'
                : 'bg-emerald-600 text-white'
            }`}>
              {remainingDays < 0 ? '🔴 منتهي الصلاحية' : `متبقي ${remainingDays} يوم`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                تاريخ الإنتاج
              </label>
              <input
                type="date"
                value={productionDate}
                onChange={(e) => setProductionDate(e.target.value)}
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                تاريخ الانتهاء *
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                required
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Image & Notes */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-emerald-600" />
            <span>صورة المنتج والملاحظات</span>
          </h3>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
              اختر صورة نموذجية سريعة أو ارفع صورة:
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-3">
              {PRESET_IMAGES.map((img, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setImageUrl(img.url)}
                  className={`relative aspect-square rounded-xl overflow-hidden border-2 transition ${
                    imageUrl === img.url ? 'border-emerald-500 scale-105 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                  {imageUrl === img.url && (
                    <div className="absolute inset-0 bg-emerald-600/40 flex items-center justify-center text-white">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="أو ضع رابط صورة مخصص (URL)..."
                className="flex-1 py-2 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
              />
              <label className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition shrink-0 flex items-center gap-1">
                <span>رفع ملف</span>
                <input type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
              </label>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              ملاحظات إضافية
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="مثال: موقع الرف رقم 4، يُحفظ في مكان بارد..."
              className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Submit Save Button */}
        <button
          type="submit"
          className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-black text-base rounded-2xl shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Save className="w-5 h-5" />
          <span>{isEditing ? 'حفظ التعديلات' : 'حفظ المنتج في قاعدة البيانات'}</span>
        </button>
      </form>
    </div>
  );
};

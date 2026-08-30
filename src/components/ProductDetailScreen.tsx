import React, { useState } from 'react';
import {
  ArrowRight,
  Package,
  Calendar,
  DollarSign,
  TrendingDown,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Volume2,
  Edit,
  Trash2,
  PlusCircle,
  MinusCircle,
  Clock,
  Building,
  Layers,
  ArrowLeftRight,
  FileText
} from 'lucide-react';
import { Product, AppSettings, TransactionType } from '../types';
import {
  calculateRemainingDays,
  getStockStatus,
  getExpiryStatus,
  storageService
} from '../services/storage';
import { ttsService } from '../services/tts';
import { soundService } from '../services/sound';

interface ProductDetailScreenProps {
  productId: string;
  settings: AppSettings;
  onBack: () => void;
  onEdit: (productId: string) => void;
  onProductUpdated: () => void;
  onProductDeleted: () => void;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  productId,
  settings,
  onBack,
  onEdit,
  onProductUpdated,
  onProductDeleted,
}) => {
  const product = storageService.getProductById(productId);
  const [showAdjustModal, setShowAdjustModal] = useState<boolean>(false);
  const [adjustType, setAdjustType] = useState<TransactionType>('IN');
  const [adjustQty, setAdjustQty] = useState<number>(1);
  const [adjustNotes, setAdjustNotes] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);

  if (!product) {
    return (
      <div className="p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400 mx-auto flex items-center justify-center">
          <AlertOctagon className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">المنتج غير موجود</h3>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
        >
          العودة للرئيسية
        </button>
      </div>
    );
  }

  const remainingDays = calculateRemainingDays(product.expiryDate);
  const stockStatus = getStockStatus(product.currentQuantity, product.minStock);
  const expiryStatus = getExpiryStatus(remainingDays, settings.expiryAlertThresholdDays);

  const isLowStock = stockStatus === 'LOW' || stockStatus === 'CRITICAL';
  const isExpired = expiryStatus === 'EXPIRED';
  const isExpiringSoon = expiryStatus === 'EXPIRING_SOON';
  const isHighPriorityExpiry = remainingDays <= 7 && remainingDays >= 0;

  const handlePlayVoiceAlert = () => {
    if (isExpired) {
      soundService.playExpiredCriticalAlarm(settings.alertLevel, settings.vibrationEnabled);
      ttsService.speakExpired(product.name, true);
    } else if (isExpiringSoon) {
      soundService.playExpiringAlert(settings.alertLevel, settings.vibrationEnabled);
      ttsService.speakExpiringSoon(product.name, remainingDays, true);
    } else if (isLowStock) {
      soundService.playLowStockAlert(settings.alertLevel, settings.vibrationEnabled);
      ttsService.speakLowStock(product.name, true);
    } else {
      soundService.playScanSuccess(settings.vibrationEnabled);
      ttsService.speak(`المنتج ${product.name}، الكمية ${product.currentQuantity}، والحالة جيدة`, true);
    }
  };

  const handleSaveAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    let newQuantity = product.currentQuantity;
    let qtyChange = adjustQty;

    if (adjustType === 'IN') {
      newQuantity += adjustQty;
      qtyChange = adjustQty;
    } else if (adjustType === 'OUT') {
      newQuantity = Math.max(0, newQuantity - adjustQty);
      qtyChange = -adjustQty;
    } else if (adjustType === 'ADJUST' || adjustType === 'AUDIT') {
      qtyChange = adjustQty - newQuantity;
      newQuantity = Math.max(0, adjustQty);
    }

    storageService.addTransaction({
      productId: product.id,
      productName: product.name,
      barcode: product.barcode,
      type: adjustType,
      quantityChange: qtyChange,
      quantityAfter: newQuantity,
      userName: 'المسؤول',
      notes: adjustNotes || (adjustType === 'IN' ? 'توريد كمية جديدة' : adjustType === 'OUT' ? 'صرف مبيعات' : 'تعديل مخزون'),
    });

    soundService.playScanSuccess(settings.vibrationEnabled);
    setShowAdjustModal(false);
    setAdjustNotes('');
    onProductUpdated();
  };

  const handleDelete = () => {
    storageService.deleteProduct(product.id);
    setShowDeleteConfirm(false);
    onProductDeleted();
  };

  return (
    <div className="space-y-5 pb-24">
      {/* Top Bar with Back & Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 transition"
        >
          <ArrowRight className="w-4 h-4" />
          <span>رجوع</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePlayVoiceAlert}
            className="p-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl hover:bg-emerald-100 transition"
            title="تشغيل التنبيه الصوتي"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onEdit(product.id)}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold rounded-xl transition"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>تعديل</span>
          </button>

          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-xl transition"
            title="حذف المنتج"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hero Product Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center border border-slate-200 dark:border-slate-700">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <Package className="w-12 h-12 text-slate-400" />
            )}
          </div>

          <div className="flex-1 text-center sm:text-right space-y-1.5 min-w-0">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {product.category || 'عام'}
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
              {product.name}
            </h2>
            <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>الباركود:</span>
              <span className="font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                {product.barcode}
              </span>
            </div>
            {product.manufacturer && (
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center sm:justify-start gap-1">
                <Building className="w-3.5 h-3.5" />
                <span>{product.manufacturer}</span>
              </p>
            )}
          </div>
        </div>

        {/* 2 Status Banners: Stock Status & Expiry Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* Stock Status Badge */}
          <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${
            stockStatus === 'CRITICAL'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200'
              : stockStatus === 'LOW'
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
          }`}>
            <div>
              <span className="text-[11px] font-semibold block text-slate-500 dark:text-slate-400">حالة المخزون</span>
              <span className="text-sm font-black mt-0.5 block">
                {stockStatus === 'CRITICAL' && '🔴 المخزون حرج'}
                {stockStatus === 'LOW' && '🟠 المخزون منخفض'}
                {stockStatus === 'GOOD' && '🟢 المخزون جيد'}
              </span>
            </div>
            <div className="text-left">
              <span className="text-lg font-black">{product.currentQuantity}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 block font-normal">
                الحد الأدنى: {product.minStock}
              </span>
            </div>
          </div>

          {/* Expiry Status Badge */}
          <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${
            expiryStatus === 'EXPIRED'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200'
              : expiryStatus === 'EXPIRING_SOON'
              ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900 text-orange-900 dark:text-orange-200'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
          }`}>
            <div>
              <span className="text-[11px] font-semibold block text-slate-500 dark:text-slate-400">حالة الصلاحية</span>
              <span className="text-sm font-black mt-0.5 block">
                {expiryStatus === 'EXPIRED' && '🔴 منتهي الصلاحية'}
                {expiryStatus === 'EXPIRING_SOON' && '🟠 يقترب من الانتهاء'}
                {expiryStatus === 'VALID' && '🟢 صالح للاستخدام'}
              </span>
            </div>
            <div className="text-left">
              <span className="text-sm font-black">
                {isExpired ? 'منتهي!' : `${remainingDays} يوم متبقي`}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-normal">
                {product.expiryDate}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Rules & Active Warnings Alert Box */}
      {(isLowStock || isExpiringSoon || isExpired) && (
        <div className={`p-4 rounded-2xl border space-y-2 ${
          isExpired || isHighPriorityExpiry || stockStatus === 'CRITICAL'
            ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            : 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
        }`}>
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>قواعد التنبيه النشطة لهذا المنتج:</span>
          </div>
          <ul className="text-xs space-y-1 pr-6 list-disc">
            {isLowStock && (
              <li>
                <strong className="font-bold">تنبيه: مخزون المنتج منخفض</strong> (الكمية {product.currentQuantity} أصبحت أقل أو تساوي الحد الأدنى {product.minStock}).
              </li>
            )}
            {isExpired && (
              <li className="text-rose-700 dark:text-rose-300 font-bold">
                تحذير: المنتج منتهي الصلاحية منذ {Math.abs(remainingDays)} يوم. يجب سحبه فوراً.
              </li>
            )}
            {!isExpired && isExpiringSoon && (
              <li>
                <strong className="font-bold">تنبيه: المنتج سينتهي خلال {remainingDays} يوم</strong>
                {isHighPriorityExpiry && ' [عالي الأولوية ≤ 7 أيام]'}.
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Detailed Specifications Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-600" />
          <span>بيانات تفصيلية للمخزون والأسعار</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block mb-1">الحد الأدنى</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{product.minStock} وحدة</span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block mb-1">الحد الأقصى</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{product.maxStock || 100} وحدة</span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block mb-1">سعر الشراء</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{product.purchasePrice.toFixed(2)} ر.س</span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block mb-1">سعر البيع</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{product.sellingPrice.toFixed(2)} ر.س</span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block mb-1">تاريخ الإنتاج</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{product.productionDate || 'غير محدد'}</span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block mb-1">تاريخ الانتهاء</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{product.expiryDate}</span>
          </div>
        </div>

        {product.notes && (
          <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-bold block mb-1">ملاحظات:</span>
            <p className="text-slate-700 dark:text-slate-300">{product.notes}</p>
          </div>
        )}
      </div>

      {/* Quick Action Button for Inventory Transactions */}
      <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-3xl p-4 flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
            تسجيل حركة مخزون للمنتج
          </h4>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
            إدخال، إخراج، تعديل يدوي أو مطابقة جرد
          </p>
        </div>
        <button
          onClick={() => setShowAdjustModal(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>تسجيل حركة</span>
        </button>
      </div>

      {/* Quick Adjustment Modal */}
      {showAdjustModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">حركة مخزون سريعة</h3>
              <button onClick={() => setShowAdjustModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveAdjustment} className="space-y-4">
              {/* Movement Type Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setAdjustType('IN'); }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    adjustType === 'IN' 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>دخول مخزون (+)</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setAdjustType('OUT'); }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    adjustType === 'OUT' 
                      ? 'bg-rose-600 text-white' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <MinusCircle className="w-4 h-4" />
                  <span>خروج مخزون (-)</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setAdjustType('ADJUST'); setAdjustQty(product.currentQuantity); }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition ${
                    adjustType === 'ADJUST' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  تعديل كمية مباشرة
                </button>

                <button
                  type="button"
                  onClick={() => { setAdjustType('AUDIT'); setAdjustQty(product.currentQuantity); }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition ${
                    adjustType === 'AUDIT' 
                      ? 'bg-purple-600 text-white' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  تسوية جرد مخزني
                </button>
              </div>

              {/* Quantity Input */}
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {adjustType === 'ADJUST' || adjustType === 'AUDIT' ? 'الكمية الفعلية الجديدة:' : 'الكمية المراد إضافتها / خصمها:'}
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustQty(Math.max(1, adjustQty - 1))}
                    className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-lg font-bold flex items-center justify-center hover:bg-slate-200 transition"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(Math.max(0, parseInt(e.target.value) || 0))}
                    className="flex-1 py-2 px-3 text-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-lg font-black text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setAdjustQty(adjustQty + 1)}
                    className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-lg font-bold flex items-center justify-center hover:bg-slate-200 transition"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  ملاحظات أو سبب الحركة:
                </label>
                <input
                  type="text"
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                  placeholder="مثال: فاتورة رقم 102، تلف، مبيعات..."
                  className="w-full py-2 px-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="flex-1 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-xl"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md"
                >
                  تأكيد الحركة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-in fade-in duration-200 text-center">
            <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 mx-auto flex items-center justify-center">
              <Trash2 className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">هل أنت متأكد من حذف هذا المنتج؟</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              سيتم حذف المنتج "{product.name}" نهائيًا من قاعدة البيانات.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl"
              >
                تراجع
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md"
              >
                نعم، احذف المنتج
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

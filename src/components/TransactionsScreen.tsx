import React, { useState } from 'react';
import {
  ArrowLeftRight,
  PlusCircle,
  MinusCircle,
  SlidersHorizontal,
  ClipboardCheck,
  Calendar,
  User,
  Clock,
  Package,
  FileSpreadsheet
} from 'lucide-react';
import { InventoryTransaction, TransactionType } from '../types';
import { storageService } from '../services/storage';

interface TransactionsScreenProps {
  transactions: InventoryTransaction[];
  onSelectProduct: (productId: string) => void;
}

export const TransactionsScreen: React.FC<TransactionsScreenProps> = ({
  transactions,
  onSelectProduct,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');

  const filtered = transactions.filter(t => {
    if (filterType === 'ALL') return true;
    return t.type === filterType;
  });

  const getBadgeForType = (type: TransactionType) => {
    switch (type) {
      case 'IN':
        return {
          label: 'دخول مخزون (+)',
          className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
          icon: PlusCircle,
        };
      case 'OUT':
        return {
          label: 'خروج مخزون (-)',
          className: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-200 dark:border-rose-800',
          icon: MinusCircle,
        };
      case 'ADJUST':
        return {
          label: 'تعديل كمية',
          className: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800',
          icon: SlidersHorizontal,
        };
      case 'AUDIT':
        return {
          label: 'تسوية جرد',
          className: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-800',
          icon: ClipboardCheck,
        };
    }
  };

  const formatDate = (timestamp: number) => {
    const d = new Date(timestamp);
    return d.toLocaleString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-5 pb-24">
      {/* Title Card */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-5 text-white shadow-lg shadow-blue-600/20">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-full backdrop-blur inline-block mb-1">
              سجل التدقيق والمطابقة
            </span>
            <h2 className="text-xl font-black">سجل حركات المخزون</h2>
            <p className="text-xs text-blue-100 mt-1">
              توثيق شامل لكافة عمليات الدخول والخروج والتسويات مع أسماء المسؤولين
            </p>
          </div>
          <div className="text-left bg-white/10 p-3 rounded-2xl backdrop-blur border border-white/20">
            <span className="text-2xl font-black block">{transactions.length}</span>
            <span className="text-[11px] text-blue-100">إجمالي الحركات</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setFilterType('ALL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
            filterType === 'ALL'
              ? 'bg-slate-900 text-white dark:bg-emerald-600'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          جميع الحركات ({transactions.length})
        </button>

        <button
          onClick={() => setFilterType('IN')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
            filterType === 'IN'
              ? 'bg-emerald-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-emerald-700 dark:text-emerald-400'
          }`}
        >
          دخول مخزون
        </button>

        <button
          onClick={() => setFilterType('OUT')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
            filterType === 'OUT'
              ? 'bg-rose-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-rose-700 dark:text-rose-400'
          }`}
        >
          خروج مخزون
        </button>

        <button
          onClick={() => setFilterType('ADJUST')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
            filterType === 'ADJUST'
              ? 'bg-blue-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-blue-700 dark:text-blue-400'
          }`}
        >
          تعديل كمية
        </button>

        <button
          onClick={() => setFilterType('AUDIT')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
            filterType === 'AUDIT'
              ? 'bg-purple-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-purple-700 dark:text-purple-400'
          }`}
        >
          جرد مخزني
        </button>
      </div>

      {/* Transaction Records List */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-2">
          <ArrowLeftRight className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">لا توجد حركات مسجلة</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ستظهر الحركات هنا تلقائياً عند إجراء أي تعديل أو توريد أو صرف.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((tx) => {
            const badge = getBadgeForType(tx.type);
            const Icon = badge.icon;
            const isPositive = tx.quantityChange > 0;

            return (
              <div
                key={tx.id}
                onClick={() => onSelectProduct(tx.productId)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 transition cursor-pointer hover:border-blue-400 shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl border ${badge.className}`}>
                      <Icon className="w-3.5 h-3.5" />
                      <span>{badge.label}</span>
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {tx.barcode}
                    </span>
                  </div>

                  <div className="text-left">
                    <span className={`text-base font-black ${
                      isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}>
                      {isPositive ? `+${tx.quantityChange}` : tx.quantityChange} وحدة
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {tx.productName}
                  </h4>
                  <span className="text-xs text-slate-500 font-bold">
                    الرصيد بعد الحركة: {tx.quantityAfter} وحدة
                  </span>
                </div>

                {/* Footer with Timestamp and User */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatDate(tx.timestamp)}</span>
                  </div>
                  <div className="flex items-center gap-1 font-medium">
                    <User className="w-3.5 h-3.5" />
                    <span>{tx.userName}</span>
                  </div>
                </div>

                {tx.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                    {tx.notes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

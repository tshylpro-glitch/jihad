import React from 'react';
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Bell,
  Sliders,
  Calendar,
  Moon,
  Sun,
  Vibrate,
  RotateCcw,
  Download,
  Upload,
  CheckCircle2,
  Play
} from 'lucide-react';
import { AppSettings, AlertLevel } from '../types';
import { soundService } from '../services/sound';
import { ttsService } from '../services/tts';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onResetData: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
  onResetData,
}) => {
  const alertLevels: { id: AlertLevel; label: string; desc: string }[] = [
    { id: 'NORMAL', label: 'عادي', desc: 'نبرة صوت هادئة واهتزاز خفيف' },
    { id: 'MEDIUM', label: 'متوسط', desc: 'نغمة صوتية واضحة واهتزاز مزدوج' },
    { id: 'STRONG', label: 'قوي', desc: 'إنذار مرتفع وتكرار صوتي للتنبيهات الحرجة' },
  ];

  const expiryOptions = [30, 14, 7, 3, 1];

  const handleTestAlertSound = (type: 'low' | 'expiring' | 'expired') => {
    if (type === 'low') {
      soundService.playLowStockAlert(settings.alertLevel, settings.vibrationEnabled);
      ttsService.speak('تنبيه، مخزون المنتج منخفض', settings.ttsEnabled);
    } else if (type === 'expiring') {
      soundService.playExpiringAlert(settings.alertLevel, settings.vibrationEnabled);
      ttsService.speak('تنبيه، المنتج سينتهي قريبًا', settings.ttsEnabled);
    } else {
      soundService.playExpiredCriticalAlarm(settings.alertLevel, settings.vibrationEnabled);
      ttsService.speak('تحذير، المنتج منتهي الصلاحية', settings.ttsEnabled);
    }
  };

  return (
    <div className="space-y-5 pb-24 max-w-2xl mx-auto">
      {/* Title */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 dark:from-slate-900 dark:to-slate-950 rounded-3xl p-5 text-white shadow-lg">
        <h2 className="text-xl font-black">إعدادات التطبيق والتنبيهات</h2>
        <p className="text-xs text-slate-300 mt-1">
          تخصيص مستويات الصوت، النطق العربي، عتبة الأيام، والوضع الليلي
        </p>
      </div>

      {/* Audio & Speech Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-emerald-600" />
          <span>الصوت والتنبيهات الصوتية</span>
        </h3>

        {/* Sound toggle */}
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              settings.soundEnabled ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-200 text-slate-500'
            }`}>
              {settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">تشغيل أصوات التنبيه</h4>
              <p className="text-[11px] text-slate-500">نغمات رنين عند اكتشاف الباركود والمشاكل</p>
            </div>
          </div>
          <button
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
              settings.soundEnabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
              settings.soundEnabled ? 'right-6' : 'right-1'
            }`} />
          </button>
        </div>

        {/* TTS Toggle */}
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              settings.ttsEnabled ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'bg-slate-200 text-slate-500'
            }`}>
              {settings.ttsEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">النطق الصوتي العربي (TTS)</h4>
              <p className="text-[11px] text-slate-500">قراءة التنبيهات صوتياً باللغة العربية الفصحى</p>
            </div>
          </div>
          <button
            onClick={() => onUpdateSettings({ ttsEnabled: !settings.ttsEnabled })}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
              settings.ttsEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
              settings.ttsEnabled ? 'right-6' : 'right-1'
            }`} />
          </button>
        </div>

        {/* Vibration Toggle */}
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              settings.vibrationEnabled ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300' : 'bg-slate-200 text-slate-500'
            }`}>
              <Vibrate className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">الاهتزاز اللمسي (Haptic Feedback)</h4>
              <p className="text-[11px] text-slate-500">اهتزاز الهاتف عند قراءة الباركود أو التنبيه</p>
            </div>
          </div>
          <button
            onClick={() => onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled })}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
              settings.vibrationEnabled ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
              settings.vibrationEnabled ? 'right-6' : 'right-1'
            }`} />
          </button>
        </div>
      </div>

      {/* Alert Level Options */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-600" />
          <span>مستوى شدة التنبيه</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {alertLevels.map((lvl) => (
            <button
              key={lvl.id}
              onClick={() => onUpdateSettings({ alertLevel: lvl.id })}
              className={`p-3.5 rounded-2xl border text-right transition cursor-pointer ${
                settings.alertLevel === lvl.id
                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 font-bold shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-black">{lvl.label}</span>
                {settings.alertLevel === lvl.id && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">{lvl.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Expiry Alert Days Threshold */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-600" />
          <span>تحديد عدد الأيام التي يبدأ عندها تنبيه انتهاء الصلاحية</span>
        </h3>
        <p className="text-xs text-slate-500">
          اختر الفترة المسبقة التي يبدأ عندها النظام بإشعارك بقرب انتهاء صلاحية المنتجات:
        </p>

        <div className="grid grid-cols-5 gap-2">
          {expiryOptions.map((days) => (
            <button
              key={days}
              onClick={() => onUpdateSettings({ expiryAlertThresholdDays: days })}
              className={`py-3 px-2 rounded-2xl border text-center transition cursor-pointer ${
                settings.expiryAlertThresholdDays === days
                  ? 'bg-emerald-600 text-white border-emerald-600 font-black shadow-md'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
              }`}
            >
              <span className="text-base font-black block">{days}</span>
              <span className="text-[10px] block font-normal">
                {days === 1 ? 'يوم واحد' : days === 3 ? '3 أيام' : days === 7 ? '7 أيام' : `${days} يوم`}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Audio Test Actions */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Play className="w-4 h-4 text-emerald-600" />
          <span>تجربة واختبار الأصوات والتنبيهات المباشرة</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            onClick={() => handleTestAlertSound('low')}
            className="p-3 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-900 rounded-2xl text-xs font-bold flex items-center justify-between hover:bg-amber-100 transition cursor-pointer"
          >
            <span>🟠 صوت مخزون منخفض</span>
            <Volume2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleTestAlertSound('expiring')}
            className="p-3 bg-orange-50 dark:bg-orange-950/60 text-orange-900 dark:text-orange-200 border border-orange-200 dark:border-orange-900 rounded-2xl text-xs font-bold flex items-center justify-between hover:bg-orange-100 transition cursor-pointer"
          >
            <span>⚠️ صوت يقترب من الانتهاء</span>
            <Volume2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleTestAlertSound('expired')}
            className="p-3 bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-900 rounded-2xl text-xs font-bold flex items-center justify-between hover:bg-rose-100 transition cursor-pointer"
          >
            <span>🔴 إنذار منتج منتهي</span>
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Reset Data Button */}
      <div className="pt-2">
        <button
          onClick={onResetData}
          className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>إعادة تعيين قاعدة البيانات للمنتجات النموذجية الأولية</span>
        </button>
      </div>
    </div>
  );
};

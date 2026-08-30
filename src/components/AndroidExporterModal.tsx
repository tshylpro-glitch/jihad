import React, { useState } from 'react';
import {
  Download,
  X,
  FileCode,
  CheckCircle,
  Copy,
  Terminal,
  FolderTree,
  Smartphone,
  ShieldCheck,
  Package,
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { ANDROID_PROJECT_FILES, AndroidFile, generateAndroidProjectZip } from '../services/androidProjectFiles';

interface AndroidExporterModalProps {
  onClose: () => void;
}

export const AndroidExporterModal: React.FC<AndroidExporterModalProps> = ({ onClose }) => {
  const [selectedFile, setSelectedFile] = useState<AndroidFile>(ANDROID_PROJECT_FILES[3]); // app/build.gradle.kts default
  const [copied, setCopied] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'files' | 'guide' | 'signing'>('files');

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    try {
      setIsZipping(true);
      const zipBlob = await generateAndroidProjectZip();
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'SmartInventoryMonitor-Android-Native.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Error
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                مشروع Android Studio الكامل (Kotlin & Jetpack Compose)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ملفات برمجية كاملة جاهزة للبناء المباشر وإخراج app-release.apk
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black rounded-xl shadow-lg transition cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isZipping ? 'جاري التحزيم...' : 'تحميل المشروع بالكامل (ZIP)'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Sub-tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-4 bg-slate-100/60 dark:bg-slate-900/60 shrink-0">
          <button
            onClick={() => setActiveTab('files')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'files'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FolderTree className="w-4 h-4" />
            <span>مستعرض ملفات Kotlin و Gradle ({ANDROID_PROJECT_FILES.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'guide'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>دليل التشغيل وبناء APK</span>
          </button>

          <button
            onClick={() => setActiveTab('signing')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'signing'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>توقيع Release APK للتوزيع</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'files' && (
            <div className="h-full grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-slate-200 dark:divide-slate-800">
              {/* File Tree List */}
              <div className="h-full overflow-y-auto p-3 space-y-1 bg-slate-50/50 dark:bg-slate-950/40">
                <span className="text-[11px] font-bold text-slate-400 px-2 block mb-2">
                  شجرة الملفات المصدرية:
                </span>
                {ANDROID_PROJECT_FILES.map((file) => (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full text-right p-2.5 rounded-xl text-xs transition flex items-start gap-2.5 ${
                      selectedFile.path === file.path
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-bold border border-emerald-300 dark:border-emerald-800'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-transparent'
                    }`}
                  >
                    <FileCode className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[11px] truncate">{file.path}</div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">{file.description}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Code Viewer */}
              <div className="md:col-span-2 h-full flex flex-col bg-slate-950 text-slate-100">
                <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {selectedFile.path}
                    </span>
                  </div>

                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition"
                  >
                    {copied ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'تم النسخ!' : 'نسخ الكود'}</span>
                  </button>
                </div>

                <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed select-all">
                  <pre>{selectedFile.content}</pre>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="h-full overflow-y-auto p-6 space-y-6 text-slate-800 dark:text-slate-200 text-sm leading-relaxed max-w-3xl mx-auto">
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-2xl p-4">
                <h3 className="font-black text-emerald-900 dark:text-emerald-200 text-base mb-1">
                  خطوات فتح وتشغيل المشروع في Android Studio:
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  المشروع مبني بهيكل قياسي متوافق 100% مع أحدث إصدارات Android Studio و Gradle و Android 14/15/16.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white dark:bg-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
                    1
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">فتح المشروع في Android Studio</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      حمل ملف الـ ZIP وفك الضغط عنه، ثم افتح Android Studio واختر <strong>File &gt; Open</strong> وحدد المجلد.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white dark:bg-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
                    2
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">تثبيت الحزم (Dependencies Sync)</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      سيقوم Gradle تلقائياً بتحميل Room, ML Kit, CameraX, WorkManager. إذا لم يبدأ تلقائياً، اضغط على أيقونة الفيل <strong>Sync Project with Gradle Files</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white dark:bg-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
                    3
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">التشغيل المباشر على الهاتف</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      فعّل وضع تصحيح أخطاء USB في هاتفك، صِل الكابل، ثم اضغط زر <strong>Run ▶</strong> الأخضر.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white dark:bg-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
                    4
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">بناء ملف Debug APK للاختبار السريع</h4>
                    <div className="mt-2 p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl flex items-center justify-between">
                      <code>./gradlew assembleDebug</code>
                      <button
                        onClick={() => navigator.clipboard.writeText('./gradlew assembleDebug')}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        نسخ
                      </button>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 font-mono">
                      المسار الناتج: app/build/outputs/apk/debug/app-debug.apk
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'signing' && (
            <div className="h-full overflow-y-auto p-6 space-y-5 text-slate-800 dark:text-slate-200 text-sm leading-relaxed max-w-3xl mx-auto">
              <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-2xl p-4">
                <h3 className="font-black text-blue-900 dark:text-blue-200 text-base mb-1">
                  دليل توقيع وإخراج Release APK جاهز للتوزيع التجاري:
                </h3>
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  اتبع هذه الخطوات لإخراج <code className="font-mono font-bold">app-release.apk</code> موقع رقمياً بشهادة Keystore.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    <span>الخطوة 1: فتح معالج التوقيع</span>
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    من القائمة العلوية في Android Studio: <br />
                    <code className="font-mono font-bold text-emerald-600 dark:text-emerald-400">Build &gt; Generate Signed Bundle / APK...</code>
                  </p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white">الخطوة 2: اختيار APK وإنشاء KeyStore</h4>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pr-5">
                    <li>اختر <strong>APK</strong> واضغط <strong>Next</strong>.</li>
                    <li>اضغط على <strong>Create new...</strong> لإنشاء مفتاح توقيع جديد (أو اختر ملف .jks حالي).</li>
                    <li>أدخل كلمة المرور واسم المستعار (Alias).</li>
                    <li>اختر مدة الصلاحية: <strong>25 سنة</strong>.</li>
                  </ul>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white">الخطوة 3: تحديد نوع البناء والتوقيع</h4>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pr-5">
                    <li>اختر <strong>release</strong>.</li>
                    <li>تأكد من تفعيل خانتي: <strong>V1 (Jar Signature)</strong> و <strong>V2 (Full APK Signature)</strong>.</li>
                    <li>اضغط <strong>Finish</strong>.</li>
                  </ul>
                  <div className="mt-2 p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl">
                    app/build/outputs/apk/release/app-release.apk
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white">أو عبر سطر الأوامر (Gradle Command):</h4>
                  <div className="p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl flex items-center justify-between">
                    <code>./gradlew assembleRelease</code>
                    <button
                      onClick={() => navigator.clipboard.writeText('./gradlew assembleRelease')}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      نسخ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

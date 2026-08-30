import React, { useEffect, useRef, useState } from 'react';
import {
  BrowserMultiFormatReader,
  BarcodeFormat,
  DecodeHintType
} from '@zxing/library';
import {
  QrCode,
  Flashlight,
  RefreshCw,
  Camera,
  Search,
  Plus,
  AlertCircle,
  CheckCircle2,
  Package,
  X,
  Volume2
} from 'lucide-react';
import { Product, AppSettings } from '../types';
import { storageService, calculateRemainingDays, getStockStatus } from '../services/storage';
import { soundService } from '../services/sound';
import { ttsService } from '../services/tts';

interface BarcodeScannerScreenProps {
  settings: AppSettings;
  products?: Product[];
  onProductFound?: (productId: string) => void;
  onProductNotFound?: (scannedBarcode: string) => void;
  onSelectProduct?: (productId: string) => void;
  onAddNewProduct?: (scannedBarcode: string) => void;
  onClose: () => void;
}

export const BarcodeScannerScreen: React.FC<BarcodeScannerScreenProps> = ({
  settings,
  products,
  onProductFound,
  onProductNotFound,
  onSelectProduct,
  onAddNewProduct,
  onClose,
}) => {
  const handleProductFound = onProductFound || onSelectProduct || (() => {});
  const handleProductNotFound = onProductNotFound || onAddNewProduct || (() => {});
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(true);
  const [manualBarcode, setManualBarcode] = useState<string>('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [activeCameraId, setActiveCameraId] = useState<string | undefined>(undefined);
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([]);
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [lastScannedResult, setLastScannedResult] = useState<{
    barcode: string;
    product?: Product;
    timestamp: number;
  } | null>(null);

  // Sample quick barcodes from database for rapid testing in browser without physical barcode
  const sampleProducts = storageService.getProducts();

  useEffect(() => {
    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.CODE_128,
      BarcodeFormat.CODE_39,
      BarcodeFormat.ITF,
      BarcodeFormat.QR_CODE,
    ]);

    const codeReader = new BrowserMultiFormatReader(hints, 400);
    codeReaderRef.current = codeReader;

    let isSubscribed = true;

    async function startCamera() {
      try {
        const videoDevices = await codeReader.listVideoInputDevices();
        if (!isSubscribed) return;

        setAvailableDevices(videoDevices);

        if (videoDevices.length === 0) {
          setCameraError('لم يتم العثور على كاميرا في هذا الجهاز');
          setHasCameraPermission(false);
          return;
        }

        // Prefer back / environment camera
        const backCamera = videoDevices.find(d => 
          d.label.toLowerCase().includes('back') || 
          d.label.toLowerCase().includes('rear') || 
          d.label.toLowerCase().includes('خلفية')
        ) || videoDevices[0];

        const selectedDeviceId = activeCameraId || backCamera.deviceId;

        if (videoRef.current) {
          setHasCameraPermission(true);
          setCameraError(null);

          codeReader.decodeFromVideoDevice(
            selectedDeviceId,
            videoRef.current,
            (result, error) => {
              if (result && isSubscribed) {
                const text = result.getText().trim();
                handleBarcodeScanned(text);
              }
            }
          );
        }
      } catch (err: unknown) {
        if (!isSubscribed) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('Permission') || msg.includes('NotAllowedError')) {
          setCameraError('يرجى السماح للتطبيق بالوصول إلى الكاميرا لمسح الباركود');
        } else {
          setCameraError('تعذر فتح الكاميرا: ' + msg);
        }
        setHasCameraPermission(false);
      }
    }

    startCamera();

    return () => {
      isSubscribed = false;
      if (codeReaderRef.current) {
        codeReaderRef.current.reset();
      }
    };
  }, [activeCameraId]);

  const lastScannedTimeRef = useRef<number>(0);
  const lastBarcodeRef = useRef<string>('');

  const handleBarcodeScanned = (barcode: string) => {
    if (!barcode) return;
    const now = Date.now();

    // Prevent debounce duplicate immediate triggers (2.5 seconds cooldown for same barcode)
    if (barcode === lastBarcodeRef.current && now - lastScannedTimeRef.current < 2500) {
      return;
    }

    lastScannedTimeRef.current = now;
    lastBarcodeRef.current = barcode;

    // Trigger Success Audio Beep & Haptic Vibration
    soundService.playScanSuccess(settings.vibrationEnabled);

    // Look up in database
    const foundProduct = storageService.getProductByBarcode(barcode);

    setLastScannedResult({
      barcode,
      product: foundProduct,
      timestamp: now,
    });

    if (foundProduct) {
      // Evaluate alerts
      const stockStatus = getStockStatus(foundProduct.currentQuantity, foundProduct.minStock);
      const remainingDays = calculateRemainingDays(foundProduct.expiryDate);

      // Play specific voice alerts requested by user
      if (remainingDays < 0) {
        soundService.playExpiredCriticalAlarm(settings.alertLevel, settings.vibrationEnabled);
        ttsService.speakExpired(foundProduct.name, settings.ttsEnabled);
      } else if (remainingDays <= 30) {
        soundService.playExpiringAlert(settings.alertLevel, settings.vibrationEnabled);
        ttsService.speakExpiringSoon(foundProduct.name, remainingDays, settings.ttsEnabled);
      } else if (stockStatus !== 'GOOD') {
        soundService.playLowStockAlert(settings.alertLevel, settings.vibrationEnabled);
        ttsService.speakLowStock(foundProduct.name, settings.ttsEnabled);
      }

      // Navigate to details
      setTimeout(() => {
        handleProductFound(foundProduct.id);
      }, 700);
    } else {
      // Product not found
      ttsService.speak('المنتج غير مسجل في قاعدة البيانات', settings.ttsEnabled);
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualBarcode.trim()) return;
    handleBarcodeScanned(manualBarcode.trim());
  };

  const handleSwitchCamera = () => {
    if (availableDevices.length <= 1) return;
    const currentIndex = availableDevices.findIndex(d => d.deviceId === activeCameraId);
    const nextIndex = (currentIndex + 1) % availableDevices.length;
    if (codeReaderRef.current) {
      codeReaderRef.current.reset();
    }
    setActiveCameraId(availableDevices[nextIndex].deviceId);
  };

  const toggleFlash = async () => {
    try {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        const track = stream.getVideoTracks()[0];
        const capabilities = track.getCapabilities() as unknown as { torch?: boolean };
        if (capabilities.torch) {
          const nextTorch = !torchOn;
          await (track as unknown as { applyConstraints: (c: unknown) => Promise<void> }).applyConstraints({
            advanced: [{ torch: nextTorch }]
          });
          setTorchOn(nextTorch);
        }
      }
    } catch {
      // Flash not supported on this device/browser
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col">
      {/* Top Header */}
      <div className="p-4 flex items-center justify-between bg-slate-900/80 backdrop-blur z-20 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-base">قارئ الباركود الذكي</h3>
            <p className="text-[11px] text-emerald-400">ML Kit • EAN-13, EAN-8, UPC, Code 128</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          title="إغلاق الكاميرا"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Camera Viewport with Scanner Laser Frame */}
      <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
        {/* Video feed */}
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
        />

        {/* Darkened overlay mask */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
          <div className="w-72 sm:w-80 h-64 sm:h-72 border-2 border-emerald-500/80 rounded-3xl relative overflow-hidden shadow-[0_0_0_9999px_rgba(0,0,0,0.65)]">
            {/* Animated Laser Scanning Line */}
            <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#10B981] animate-bounce" style={{ animationDuration: '2s' }} />

            {/* Corner Bracket Accents */}
            <div className="absolute top-2 right-2 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
            <div className="absolute top-2 left-2 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
            <div className="absolute bottom-2 right-2 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />
            <div className="absolute bottom-2 left-2 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />

            <div className="absolute bottom-3 left-0 right-0 text-center">
              <span className="bg-slate-950/80 text-emerald-300 text-[11px] px-3 py-1 rounded-full font-bold backdrop-blur">
                وجّه الباركود داخل الإطار
              </span>
            </div>
          </div>
        </div>

        {/* Camera Error or Permission prompt */}
        {cameraError && (
          <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-6 text-center z-30">
            <AlertCircle className="w-12 h-12 text-rose-400 mb-3" />
            <h4 className="text-base font-bold text-white mb-1">تعذر تشغيل الكاميرا</h4>
            <p className="text-xs text-slate-400 max-w-xs mb-4">{cameraError}</p>
            <p className="text-xs text-emerald-400 font-medium">
              يمكنك استخدام الإدخال اليدوي أو اختيار منتج من الباركودات النموذجية بالأسفل
            </p>
          </div>
        )}

        {/* Bottom Camera Controls (Switch, Flash) */}
        <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4 z-20">
          {availableDevices.length > 1 && (
            <button
              onClick={handleSwitchCamera}
              className="p-3 bg-slate-900/80 hover:bg-slate-800 backdrop-blur rounded-2xl text-slate-200 border border-slate-700 shadow-md transition"
              title="تبديل الكاميرا"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={toggleFlash}
            className={`p-3 backdrop-blur rounded-2xl border shadow-md transition ${
              torchOn 
                ? 'bg-amber-500 text-slate-950 border-amber-400' 
                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-200 border-slate-700'
            }`}
            title="تشغيل الفلاش"
          >
            <Flashlight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Scanned Result Banner Popup */}
      {lastScannedResult && (
        <div className="p-4 bg-slate-900 border-t border-slate-800 z-30 animate-in fade-in slide-in-from-bottom duration-300">
          {lastScannedResult.product ? (
            <div className="flex items-center justify-between bg-emerald-950/60 border border-emerald-800 rounded-2xl p-3.5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    {lastScannedResult.product.name}
                  </h4>
                  <p className="text-xs text-emerald-300 font-mono mt-0.5">
                    الباركود: {lastScannedResult.barcode}
                  </p>
                </div>
              </div>
              <button
                onClick={() => onProductFound(lastScannedResult.product!.id)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition cursor-pointer shrink-0"
              >
                عرض التفاصيل
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between bg-rose-950/60 border border-rose-800 rounded-2xl p-3.5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center text-white shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">المنتج غير موجود</h4>
                  <p className="text-xs text-rose-300 font-mono mt-0.5">
                    الباركود: {lastScannedResult.barcode}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleProductNotFound(lastScannedResult.barcode)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة منتج جديد</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Manual Input & Sample Barcodes Section */}
      <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-3 z-20">
        {/* Manual Barcode Search Form */}
        <form onSubmit={handleManualSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="manual-barcode-input"
              type="text"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              placeholder="أدخل رقم الباركود يدويًا..."
              className="w-full pl-3 pr-9 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition shrink-0"
          >
            بحث
          </button>
        </form>

        {/* Quick Test Barcodes Chips */}
        <div>
          <div className="text-[11px] text-slate-400 font-bold mb-1.5 flex items-center justify-between">
            <span>باركودات سريعة للتجربة الفورية:</span>
            <span className="text-emerald-400">انقر للمسح</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {sampleProducts.slice(0, 5).map(p => (
              <button
                key={p.id}
                onClick={() => handleBarcodeScanned(p.barcode)}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500 rounded-lg text-left text-xs shrink-0 transition"
              >
                <div className="text-[11px] font-bold text-slate-200 truncate max-w-[130px]">{p.name}</div>
                <div className="text-[10px] font-mono text-emerald-400">{p.barcode}</div>
              </button>
            ))}
            <button
              onClick={() => handleBarcodeScanned('6289999999999')}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-dashed border-slate-600 rounded-lg text-left text-xs shrink-0 transition"
            >
              <div className="text-[11px] font-bold text-rose-400">+ باركود غير مسجل</div>
              <div className="text-[10px] font-mono text-slate-400">6289999999999</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

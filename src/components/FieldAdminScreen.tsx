import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  Check,
  MapPin,
  X,
  Plus,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  Store,
  LocateFixed,
  VideoOff,
} from 'lucide-react';
import {
  CATEGORIES,
  FurnitureProduct,
  CategoryId,
  ShowroomItem,
  ApprovedShowroomAccount,
} from '../data/damiettaData';
import { AuthSession } from './PhoneLoginScreen';

export interface UploadedFieldRecord {
  id: string;
  titleAr: string;
  priceFormatted: string;
  showroomTag: string;
  photoCount: number;
  uploadedAt: string;
  verified: boolean;
}

interface FieldAdminScreenProps {
  session: AuthSession | null;
  showrooms: ShowroomItem[];
  approvedShowrooms: ApprovedShowroomAccount[];
  onDraftChange: (draftProduct: FurnitureProduct) => void;
  onPublishProduct: (
    newProduct: FurnitureProduct,
    record: UploadedFieldRecord
  ) => void;
  uploadedHistory: UploadedFieldRecord[];
  onGoToMarketplace: (productId: string) => void;
  onOpenLogin: () => void;
}

const SAMPLE_STUDIO_PHOTOS = [
  {
    label: 'غرفة نوم أليجانت',
    url: '/src/assets/images/product_modern_bedroom_elegant_1796574334588.jpg',
  },
  {
    label: 'صالون مدهب',
    url: '/src/assets/images/product_royal_salon_damietta_1796574335584.jpg',
  },
  {
    label: 'سفرة زان',
    url: '/src/assets/images/product_dining_suite_walnut_1796574335891.jpg',
  },
];

export const FieldAdminScreen: React.FC<FieldAdminScreenProps> = ({
  session,
  showrooms,
  approvedShowrooms,
  onDraftChange,
  onPublishProduct,
  uploadedHistory,
  onGoToMarketplace,
  onOpenLogin,
}) => {
  const [adminTab, setAdminTab] = useState<'upload' | 'history'>('upload');
  const [photos, setPhotos] = useState<string[]>([
    '/src/assets/images/product_dining_suite_walnut_1796574335891.jpg',
  ]);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isWhiteWoodAccount =
    session?.showroomAccount?.shopType === 'white_wood';

  const [titleAr, setTitleAr] = useState(
    isWhiteWoodAccount
      ? 'موبليات الخشب الأبيض - غرفة نوم زان'
      : 'سفرة مودرن - تاج النيل'
  );
  const [subtitleEn, setSubtitleEn] = useState(
    isWhiteWoodAccount ? 'Unfinished White Wood' : 'Damietta Dining Suite'
  );
  const [category, setCategory] = useState<Exclude<CategoryId, 'all'>>(
    isWhiteWoodAccount ? 'white_wood' : 'dining'
  );
  const [priceInput, setPriceInput] = useState(
    isWhiteWoodAccount ? '42000' : '68500'
  );
  const [showroomId, setShowroomId] = useState(
    session?.showroomAccount?.showroomId ?? showrooms[0]?.id ?? 'alqasr'
  );
  const [gpsTag, setGpsTag] = useState('31.4175° N, 31.8144° E');
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'capturing' | 'done'>(
    'idle'
  );

  const [woodType, setWoodType] = useState(
    isWhiteWoodAccount ? 'زان أحمر مبخر على الأبيض' : 'زان أحمر مبخر'
  );
  const [finishType, setFinishType] = useState(
    isWhiteWoodAccount
      ? 'أثاث غير متشطب (بدون دهان أو تنجيد)'
      : 'دوكو أفران مقاوم للرطوبة'
  );
  const [dimensions, setDimensions] = useState('260 سم عرض × 220 سم ارتفاع');
  const [warranty, setWarranty] = useState(
    isWhiteWoodAccount ? 'مصنفر وجاهز للدهان' : '10 سنوات ضد عيوب التصنيع'
  );
  const [craftsmanNote, setCraftsmanNote] = useState(
    isWhiteWoodAccount
      ? 'نجارة دمياطية صافية على الأبيض بدون معجون، تعشيق نقر ولسان متين وجاهز للتشطيب.'
      : 'تمت المعاينة الفعلية داخل المعرض والتأكد من جودة الأخشاب والتشطيب الدمياطي.'
  );

  const [checklist, setChecklist] = useState({
    woodChecked: true,
    finishChecked: true,
    dimensionsChecked: true,
    showroomVerified: true,
  });

  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const effectiveShowroomId = session?.showroomAccount?.showroomId ?? showroomId;
  const selectedShowroom =
    showrooms.find((s) => s.id === effectiveShowroomId) ?? showrooms[0];
  const matchedAccount =
    session?.showroomAccount ??
    approvedShowrooms.find((a) => a.showroomId === selectedShowroom?.id);
  const activeCommissionRate =
    matchedAccount?.commissionRate ?? selectedShowroom?.commissionRate ?? 5;

  const numericPrice = Math.max(0, Number(priceInput.replace(/\D/g, '')) || 0);
  const commissionAmount = Math.round(
    (numericPrice * activeCommissionRate) / 100
  );
  const netShowroomAmount = Math.max(0, numericPrice - commissionAmount);
  const formattedPrice = `${numericPrice.toLocaleString('en-US')} ج.م`;
  const allChecksPassed = Object.values(checklist).every(Boolean);

  // Build live draft object and sync to Right Preview Screen
  const buildDraftProduct = (idOverride?: string): FurnitureProduct => {
    const isWhiteWood = category === 'white_wood';
    const rawTitle = titleAr.trim() || 'منتج جديد من دمياط';
    const finalTitle =
      isWhiteWood && !rawTitle.includes('الخشب الأبيض')
        ? `موبليات الخشب الأبيض - ${rawTitle}`
        : rawTitle;

    return {
      id: idOverride ?? 'field-draft-preview',
      titleAr: finalTitle,
      subtitleEn:
        subtitleEn.trim() ||
        (isWhiteWood ? 'Unfinished White Wood' : 'Verified Damietta Piece'),
      category,
      priceEgp: numericPrice,
      priceFormatted: formattedPrice,
      showroomId: selectedShowroom?.id ?? 'alqasr',
      showroomTag: selectedShowroom
        ? `${selectedShowroom.nameAr} - ${selectedShowroom.locationAr}`
        : 'دمياط للأثاث',
      image: photos[0] ?? null,
      verifiedLabel: allChecksPassed
        ? isWhiteWood
          ? 'موبليات الخشب الأبيض · تم الفحص في دمياط'
          : 'تم الفحص والمعاينة في دمياط'
        : 'قيد الفحص الميداني',
      craftsmanNoteAr: craftsmanNote.trim(),
      specs: [
        {
          labelAr: isWhiteWood ? 'الحالة' : 'التشطيب',
          valueAr: finishType,
        },
        { labelAr: 'نوع الخشب', valueAr: woodType },
        { labelAr: 'الأبعاد', valueAr: dimensions },
        {
          labelAr: isWhiteWood ? 'الجاهزية' : 'الضمان',
          valueAr: warranty,
        },
      ],
    };
  };

  useEffect(() => {
    onDraftChange(buildDraftProduct());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    photos,
    titleAr,
    subtitleEn,
    category,
    priceInput,
    effectiveShowroomId,
    woodType,
    finishType,
    dimensions,
    warranty,
    craftsmanNote,
    checklist,
  ]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const handleOpenCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'الكاميرا المباشرة غير مدعومة هنا. يمكنك رفع صورة من الاستوديو.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch {
      setCameraError(
        'تعذر الوصول للكاميرا. استخدم زر "رفع من الجهاز" لالتقاط أو اختيار صورة.'
      );
    }
  };

  const handleCaptureSnapshot = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 800;
    canvas.height = video.videoHeight || 600;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      setPhotos((prev) => [dataUrl, ...prev].slice(0, 4));
    }
    stopCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    files.slice(0, 4).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [reader.result as string, ...prev].slice(0, 4));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
    setFormError('');
  };

  const handleAddSamplePhoto = (url: string) => {
    setPhotos((prev) => [url, ...prev.filter((p) => p !== url)].slice(0, 4));
    setFormError('');
  };

  const handleMakePrimary = (index: number) => {
    if (index === 0) return;
    setPhotos((prev) => {
      const next = [...prev];
      const [picked] = next.splice(index, 1);
      return [picked, ...next];
    });
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCaptureGps = () => {
    setGpsStatus('capturing');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsTag(
            `${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`
          );
          setGpsStatus('done');
        },
        () => {
          setGpsTag('31.4175° N, 31.8144° E (دمياط)');
          setGpsStatus('done');
        },
        { timeout: 3000 }
      );
    } else {
      setGpsTag('31.4175° N, 31.8144° E (دمياط)');
      setGpsStatus('done');
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (photos.length === 0) {
      setFormError('يرجى التقاط أو رفع صورة واحدة على الأقل للقطعة.');
      return;
    }
    if (!titleAr.trim() || numericPrice <= 0) {
      setFormError('يرجى إدخال اسم القطعة والسعر الصحيح بالجنيه المصري.');
      return;
    }
    if (!allChecksPassed) {
      setFormError('يرجى استكمال جميع بنود فحص الجودة في دمياط قبل النشر.');
      return;
    }

    setFormError('');
    const newId = `damietta-field-${Date.now()}`;
    const newProduct = buildDraftProduct(newId);
    const record: UploadedFieldRecord = {
      id: `FLD-${Math.floor(100 + Math.random() * 899)}`,
      titleAr: newProduct.titleAr,
      priceFormatted: newProduct.priceFormatted,
      showroomTag: newProduct.showroomTag,
      photoCount: photos.length,
      uploadedAt: 'الآن · موثق ميدانياً',
      verified: true,
    };

    onPublishProduct(newProduct, record);
    setPublishedId(newId);
  };

  return (
    <div
      dir="rtl"
      className="flex-1 flex flex-col min-h-0 bg-[#FAF6F0] text-[#2C1D13] relative"
    >
      {/* Top Field Admin Header */}
      <header className="px-4 pt-2 pb-2.5 border-b border-[#E6D9C6] bg-[#3B2314] text-[#FAF6F0] shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold text-[#E8C574]">
              صاحب معرض · توثيق معارض دمياط
            </p>
            <h1 className="text-[14.5px] font-extrabold tracking-tight">
              تصوير ورفع المنتجات
            </h1>
          </div>

          <button
            type="button"
            onClick={onOpenLogin}
            className="px-2.5 py-1.5 rounded-xl bg-[#FAF6F0]/12 border border-[#D8B263]/40 text-[10.5px] font-bold text-[#F5DFA7] hover:bg-[#FAF6F0]/20 transition-colors whitespace-nowrap"
          >
            {session ? session.displayName.split(' ')[0] : 'تسجيل الدخول'}
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#27160C]">
          <button
            type="button"
            onClick={() => setAdminTab('upload')}
            className={`py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
              adminTab === 'upload'
                ? 'bg-[#D8B263] text-[#261409]'
                : 'text-[#DEC8A4] hover:text-white'
            }`}
          >
            رفع منتج جديد
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('history')}
            className={`py-1.5 rounded-lg text-[11px] font-bold transition-colors tabular-nums ${
              adminTab === 'history'
                ? 'bg-[#D8B263] text-[#261409]'
                : 'text-[#DEC8A4] hover:text-white'
            }`}
          >
            سجل المرفوعات ({uploadedHistory.length})
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-3 pb-24 space-y-3.5">
        {adminTab === 'history' ? (
          <div className="space-y-2.5">
            <h2 className="text-[13.5px] font-extrabold text-[#2C1D13]">
              القطع الموثقة والمرفوعة من الميدان
            </h2>
            {uploadedHistory.length === 0 ? (
              <div className="rounded-2xl bg-[#F3EADF] border border-[#DFCEB5] p-5 text-center space-y-2">
                <p className="text-[12.5px] font-bold text-[#3B2314]">
                  لم يتم رفع قطع في هذه الجلسة بعد
                </p>
                <p className="text-[11px] text-[#7D6147]">
                  قم بتصوير قطعة من المعرض وإكمال الفحص الميداني لنشرها مباشرة
                  في السوق.
                </p>
              </div>
            ) : (
              uploadedHistory.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-2xl bg-white border border-[#DFC9A8] p-3 space-y-1.5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold text-[#9A6E24] tabular-nums">
                      {rec.id} · {rec.photoCount} صور
                    </span>
                    <span className="text-[10.5px] font-bold text-[#3B2314]">
                      {rec.uploadedAt}
                    </span>
                  </div>
                  <p className="text-[13px] font-extrabold text-[#2C1D13]">
                    {rec.titleAr}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-[#6F4D32]">
                    <span className="truncate">{rec.showroomTag}</span>
                    <span className="font-extrabold text-[#3B2314] tabular-nums shrink-0">
                      {rec.priceFormatted}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <form onSubmit={handlePublish} className="space-y-3.5">
            {/* Published Success Banner */}
            {publishedId && (
              <div className="rounded-2xl bg-[#F4EBD9] border border-[#C5963F] p-3 space-y-2">
                <div className="flex items-center gap-2 text-[#2C1D13]">
                  <CheckCircle2 className="w-4.5 h-4.5 text-[#9B6E24] shrink-0" />
                  <p className="text-[12px] font-extrabold">
                    تم رفع المنتج ونشره بشارة الفحص الذهبية!
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onGoToMarketplace(publishedId)}
                    className="flex-1 py-2 rounded-xl wood-brass-cta text-[#F6E1AE] text-[11px] font-bold"
                  >
                    عرض في السوق الرئيسي
                  </button>
                  <button
                    type="button"
                    onClick={() => setPublishedId(null)}
                    className="px-3 py-2 rounded-xl border border-[#3B2314]/35 text-[11px] font-bold text-[#3B2314]"
                  >
                    رفع قطعة أخرى
                  </button>
                </div>
              </div>
            )}

            {/* 1. Camera & Photo Upload Section */}
            <section className="rounded-2xl bg-white border border-[#E2D2BA] p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[12.5px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-[#9B6E24]" />
                  <span>تصوير ورفع صور القطعة</span>
                </h2>
                <span className="text-[10.5px] font-bold text-[#8A6D50] tabular-nums">
                  {photos.length}/4 صور
                </span>
              </div>

              {/* Live Camera Viewfinder */}
              {cameraOpen && (
                <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3] border-2 border-[#D8B263]">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-3 border border-dashed border-[#F5DFA7]/65 rounded-xl flex items-end justify-center pb-2">
                    <span className="text-[10px] font-bold text-[#F5DFA7] bg-black/50 px-2 py-0.5 rounded-full">
                      ضع قطعة الأثاث داخل الإطار
                    </span>
                  </div>
                  <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleCaptureSnapshot}
                      className="px-4 py-1.5 rounded-full gold-metallic-badge text-[#281509] text-[11.5px] font-extrabold shadow-lg"
                    >
                      التقاط صورة
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-3 py-1.5 rounded-full bg-black/70 text-white text-[11px] font-bold"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )}

              {cameraError && (
                <div className="rounded-xl bg-[#F9EFE0] border border-[#E2C9A2] p-2.5 flex items-start gap-2 text-[11px] text-[#6D4722]">
                  <VideoOff className="w-4 h-4 shrink-0 mt-0.5 text-[#9B6E24]" />
                  <span>{cameraError}</span>
                </div>
              )}

              {/* Camera & File Upload Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={cameraOpen ? stopCamera : handleOpenCamera}
                  className="h-10 rounded-xl bg-[#3B2314] text-[#F5DFA7] text-[11.5px] font-bold flex items-center justify-center gap-1.5 hover:brightness-110 transition-all"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{cameraOpen ? 'إغلاق الكاميرا' : 'تصوير بالكاميرا'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-10 rounded-xl border border-[#3B2314] text-[#3B2314] bg-[#FAF6F0] text-[11.5px] font-bold flex items-center justify-center gap-1.5 hover:bg-[#EFE5D6] transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>رفع من الجهاز</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  capture="environment"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {/* Photo Thumbnails Strip */}
              {photos.length > 0 && (
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {photos.map((src, idx) => (
                    <div
                      key={`${src.slice(0, 28)}-${idx}`}
                      className={`relative aspect-square rounded-xl overflow-hidden border ${
                        idx === 0
                          ? 'border-[#C5963F] ring-2 ring-[#C5963F]/35'
                          : 'border-[#DFCEB5]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleMakePrimary(idx)}
                        className="w-full h-full block"
                        title="تعيين كصورة رئيسية"
                      >
                        <img
                          src={src}
                          alt={`صورة ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                      {idx === 0 && (
                        <span className="pointer-events-none absolute bottom-1 right-1 left-1 text-center rounded bg-[#281509]/80 text-[#F5DFA7] text-[8.5px] font-bold py-0.5">
                          رئيسية
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        aria-label="حذف الصورة"
                        className="absolute top-1 left-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {photos.length < 4 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl border border-dashed border-[#C9B396] bg-[#FAF6F0] flex flex-col items-center justify-center gap-0.5 text-[#7A5B3E] hover:border-[#B5822D]"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-[9px] font-bold">إضافة</span>
                    </button>
                  )}
                </div>
              )}

              {/* Quick Demo Samples */}
              <div className="pt-1 border-t border-[#EFE5D6]">
                <p className="text-[10px] font-semibold text-[#8A6D50] mb-1.5">
                  أو اختر لقطة جاهزة للمعاينة السريعة:
                </p>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {SAMPLE_STUDIO_PHOTOS.map((sp) => (
                    <button
                      key={sp.url}
                      type="button"
                      onClick={() => handleAddSamplePhoto(sp.url)}
                      className="px-2.5 py-1 rounded-lg bg-[#F3EADF] border border-[#E2D2BA] text-[10px] font-bold text-[#4B2F1D] whitespace-nowrap hover:border-[#B5822D]"
                    >
                      + {sp.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 2. Product Info & Price */}
            <section className="rounded-2xl bg-white border border-[#E2D2BA] p-3 space-y-2.5">
              <h2 className="text-[12.5px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#9B6E24]" />
                <span>بيانات القطعة والتسعير</span>
              </h2>

              <div className="space-y-2">
                <input
                  type="text"
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                  placeholder="اسم القطعة بالعربية (مثال: غرفة نوم مودرن - أليجانت)"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[12px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={subtitleEn}
                    onChange={(e) => setSubtitleEn(e.target.value)}
                    placeholder="English Subtitle"
                    dir="ltr"
                    className="h-10 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-semibold text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
                  />
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      placeholder="السعر"
                      className="w-full h-10 pr-3 pl-9 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[12.5px] font-extrabold text-[#2C1D13] tabular-nums focus:outline-none focus:border-[#B5822D]"
                    />
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#8A6743]">
                      ج.م
                    </span>
                  </div>
                </div>

                {/* Live Commission Breakdown */}
                <div className="rounded-xl bg-[#F4ECE0] border border-[#DFC9A8] px-3 py-2 flex items-center justify-between text-[11px] tabular-nums">
                  <span className="font-bold text-[#6F4D32]">
                    عمولة التطبيق ({activeCommissionRate}%):{' '}
                    <span className="text-[#9A6E24]">
                      {commissionAmount.toLocaleString('en-US')} ج.م
                    </span>
                  </span>
                  <span className="font-extrabold text-[#2C1D13]">
                    صافي المعرض: {netShowroomAmount.toLocaleString('en-US')} ج.م
                  </span>
                </div>

                {/* Category Selector */}
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategory(cat.id);
                        if (cat.id === 'white_wood') {
                          setSubtitleEn('Unfinished White Wood');
                          setWoodType('زان أحمر مبخر على الأبيض');
                          setFinishType('أثاث غير متشطب (بدون دهان)');
                          setWarranty('مصنفر وجاهز للدهان والتنجيد');
                          if (!titleAr.includes('الخشب الأبيض')) {
                            setTitleAr('موبليات الخشب الأبيض - غرفة نوم زان');
                          }
                        }
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold border whitespace-nowrap transition-colors ${
                        category === cat.id
                          ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                          : 'bg-[#FAF6F0] text-[#5C3B24] border-[#DFCEB5]'
                      }`}
                    >
                      {cat.id === 'white_wood'
                        ? 'موبليات الخشب الأبيض'
                        : cat.labelAr}
                    </button>
                  ))}
                </div>

                {category === 'white_wood' && (
                  <div className="rounded-xl bg-[#FAF1DE] border border-[#D4AA5B] px-3 py-2 text-[11px] font-bold text-[#4B2F1D]">
                    سيتم نشر القطعة في قسم الأثاث الغير متشطب باسم{' '}
                    <span className="text-[#8C5B18] font-extrabold">
                      "موبليات الخشب الأبيض"
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* 3. Showroom & GPS Location */}
            <section className="rounded-2xl bg-white border border-[#E2D2BA] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-[12.5px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-[#9B6E24]" />
                  <span>المعرض والموقع في دمياط</span>
                </h2>
                <button
                  type="button"
                  onClick={handleCaptureGps}
                  className="text-[10.5px] font-bold text-[#9A6E24] flex items-center gap-1 hover:underline"
                >
                  <LocateFixed className="w-3 h-3" />
                  <span>
                    {gpsStatus === 'capturing'
                      ? 'جاري التحديد...'
                      : 'تثبيت GPS'}
                  </span>
                </button>
              </div>

              {session?.showroomAccount ? (
                <div className="rounded-xl bg-[#F4EBD9] border border-[#C5963F] px-3 py-2 text-[11.5px] font-bold text-[#2C1D13] flex items-center justify-between gap-2">
                  <span className="truncate">
                    {session.showroomAccount.showroomName} -{' '}
                    {session.showroomAccount.locationAr}
                  </span>
                  <span className="text-[10px] text-[#9A6E24] shrink-0">
                    حساب معتمد
                  </span>
                </div>
              ) : (
                <select
                  value={effectiveShowroomId}
                  onChange={(e) => setShowroomId(e.target.value)}
                  aria-label="اختر المعرض"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[12px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
                >
                  {showrooms.map((sr) => (
                    <option key={sr.id} value={sr.id}>
                      {sr.nameAr} - {sr.locationAr}
                    </option>
                  ))}
                </select>
              )}

              <p
                dir="ltr"
                className="text-[10.5px] text-[#7A5E42] flex items-center justify-end gap-1 tabular-nums"
              >
                <span>{gpsTag}</span>
                <MapPin className="w-3 h-3 text-[#B5822D]" />
              </p>
            </section>

            {/* 4. Technical Specs & Field Checklist */}
            <section className="rounded-2xl bg-[#F4ECE0] border border-[#DFC9A8] p-3 space-y-2.5">
              <h2 className="text-[12.5px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-[#9B6E24]" />
                <span>المواصفات الفنية وفحص الجودة</span>
              </h2>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={woodType}
                  onChange={(e) => setWoodType(e.target.value)}
                  placeholder="نوع الخشب"
                  className="h-9 px-2.5 rounded-xl bg-white border border-[#DFCEB5] text-[11px] font-bold text-[#2C1D13]"
                />
                <input
                  type="text"
                  value={finishType}
                  onChange={(e) => setFinishType(e.target.value)}
                  placeholder="التشطيب"
                  className="h-9 px-2.5 rounded-xl bg-white border border-[#DFCEB5] text-[11px] font-bold text-[#2C1D13]"
                />
                <input
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="الأبعاد"
                  className="h-9 px-2.5 rounded-xl bg-white border border-[#DFCEB5] text-[11px] font-bold text-[#2C1D13]"
                />
                <input
                  type="text"
                  value={warranty}
                  onChange={(e) => setWarranty(e.target.value)}
                  placeholder="الضمان"
                  className="h-9 px-2.5 rounded-xl bg-white border border-[#DFCEB5] text-[11px] font-bold text-[#2C1D13]"
                />
              </div>

              <textarea
                rows={2}
                value={craftsmanNote}
                onChange={(e) => setCraftsmanNote(e.target.value)}
                placeholder="ملاحظات صاحب المعرض..."
                className="w-full p-2.5 rounded-xl bg-white border border-[#DFCEB5] text-[11px] font-medium text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
              />

              {/* Verification Checkboxes */}
              <div className="space-y-1.5 pt-1">
                {(
                  [
                    {
                      key: 'woodChecked',
                      label: 'فحص الخشب الزان المبخر وخلوه من العيوب',
                    },
                    {
                      key: 'finishChecked',
                      label: 'جودة الدهان دوكو الأفران والمفصلات',
                    },
                    {
                      key: 'dimensionsChecked',
                      label: 'مطابقة المقاسات الفعلية داخل المعرض',
                    },
                    {
                      key: 'showroomVerified',
                      label: 'منح شارة "تم الفحص والمعاينة في دمياط"',
                    },
                  ] as const
                ).map((item) => {
                  const checked = checklist[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        setChecklist((prev) => ({
                          ...prev,
                          [item.key]: !prev[item.key],
                        }))
                      }
                      className="w-full flex items-center gap-2 text-right py-1"
                    >
                      <span
                        className={`w-4.5 h-4.5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#3B2314] border-[#C5963F] text-[#F5DFA7]'
                            : 'bg-white border-[#C8B293]'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span className="text-[11px] font-bold text-[#3B2314]">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {formError && (
              <p className="text-[11.5px] font-bold text-[#9E2A2B] bg-[#FCECEC] border border-[#F2C6C6] rounded-xl px-3 py-2">
                {formError}
              </p>
            )}
          </form>
        )}
      </div>

      {/* Pinned Publish CTA at bottom of Field Admin App */}
      {adminTab === 'upload' && (
        <div className="absolute bottom-0 inset-x-0 z-20 px-4 pt-2.5 pb-5 bg-gradient-to-t from-[#FAF6F0] via-[#FAF6F0] to-[#FAF6F0]/90 border-t border-[#E6D9C6]">
          <button
            type="button"
            onClick={handlePublish}
            className="w-full h-11 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12.5px] font-extrabold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>رفع ونشر المنتج الموثق</span>
          </button>
        </div>
      )}
    </div>
  );
};

import React, { useState, useRef } from 'react';
import {
  CheckCircle2,
  XCircle,
  Percent,
  Store,
  MapPin,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
  Power,
  Factory,
  Ruler,
  Crown,
  Star,
  Trash2,
  Upload,
  Plus,
  X,
  ImagePlus,
  TrendingUp,
  CreditCard,
  Wallet,
} from 'lucide-react';
import {
  ApprovedShowroomAccount,
  ShowroomJoinRequest,
  CustomFactoryOrder,
  ShowroomItem,
  ShowroomReview,
  FurnitureProduct,
  CategoryId,
  CATEGORIES,
  PaymentTransaction,
  PlatformPaymentSettings,
  getShowroomRatingStats,
} from '../data/damiettaData';
import type { AuthSession } from './PhoneLoginScreen';

interface PlatformAdminScreenProps {
  ownerSession?: AuthSession | null;
  pendingRequests: ShowroomJoinRequest[];
  approvedShowrooms: ApprovedShowroomAccount[];
  showrooms: ShowroomItem[];
  products: FurnitureProduct[];
  reviews: ShowroomReview[];
  customOrders: CustomFactoryOrder[];
  transactions: PaymentTransaction[];
  paymentSettings: PlatformPaymentSettings;
  onApproveRequest: (requestId: string, commissionRate: number) => void;
  onRejectRequest: (requestId: string) => void;
  onUpdateShowroomCommission: (accountId: string, newRate: number) => void;
  onToggleShowroomActive: (accountId: string) => void;
  onBoostShowroomRating: (showroomId: string, newRating: number | null) => void;
  onDeleteShowroom: (showroomId: string) => void;
  onOwnerPublishProduct: (product: FurnitureProduct) => void;
  onGoToMarketplaceProduct?: (productId: string) => void;
  onAssignFactoryToCustomOrder: (orderId: string, factoryName: string) => void;
  onUpdatePaymentSettings: (settings: PlatformPaymentSettings) => void;
}

const OWNER_SAMPLE_PHOTOS = [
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

export const PlatformAdminScreen: React.FC<PlatformAdminScreenProps> = ({
  ownerSession,
  pendingRequests,
  approvedShowrooms,
  showrooms,
  products,
  reviews,
  customOrders,
  transactions,
  paymentSettings,
  onApproveRequest,
  onRejectRequest,
  onUpdateShowroomCommission,
  onToggleShowroomActive,
  onBoostShowroomRating,
  onDeleteShowroom,
  onOwnerPublishProduct,
  onGoToMarketplaceProduct,
  onAssignFactoryToCustomOrder,
  onUpdatePaymentSettings,
}) => {
  const [activeTab, setActiveTab] = useState<
    'requests' | 'accounts' | 'upload' | 'custom' | 'payments'
  >('accounts');
  const [draftInstapay, setDraftInstapay] = useState(
    paymentSettings.instapayHandle
  );
  const [draftWalletNumber, setDraftWalletNumber] = useState(
    paymentSettings.walletNumber
  );
  const [draftDepositPct, setDraftDepositPct] = useState(
    paymentSettings.depositPercent
  );
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);
  const [draftCommissions, setDraftCommissions] = useState<
    Record<string, number>
  >({});
  const [selectedFactories, setSelectedFactories] = useState<
    Record<string, string>
  >({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Owner Upload Product Form State
  const [targetShowroomId, setTargetShowroomId] = useState<string>(
    showrooms[0]?.id ?? ''
  );
  const [uploadPhotos, setUploadPhotos] = useState<string[]>([
    '/src/assets/images/product_modern_bedroom_elegant_1796574334588.jpg',
  ]);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadSubtitle, setUploadSubtitle] = useState('Damietta Signature');
  const [uploadCategory, setUploadCategory] =
    useState<Exclude<CategoryId, 'all'>>('bedrooms');
  const [uploadPrice, setUploadPrice] = useState('75000');
  const [uploadWood, setUploadWood] = useState('زان أحمر مبخر');
  const [uploadFinish, setUploadFinish] = useState('دوكو أفران مقاوم للرطوبة');
  const [uploadDimensions, setUploadDimensions] = useState(
    '260 سم عرض × 220 سم ارتفاع'
  );
  const [uploadNote, setUploadNote] = useState(
    'تم النشر والاعتماد مباشرة من إدارة منصة Damietta Furniture.'
  );
  const [publishedProductId, setPublishedProductId] = useState<string | null>(
    null
  );
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pendingOnly = pendingRequests.filter((r) => r.status === 'pending');
  const newCustomCount = customOrders.filter((c) => c.status === 'new').length;

  const avgCommission =
    approvedShowrooms.length > 0
      ? (
          approvedShowrooms.reduce((acc, s) => acc + s.commissionRate, 0) /
          approvedShowrooms.length
        ).toFixed(1)
      : '0';

  const getDraftRate = (reqId: string) => draftCommissions[reqId] ?? 5;

  const setDraftRate = (reqId: string, rate: number) => {
    const clamped = Math.max(1, Math.min(25, rate));
    setDraftCommissions((prev) => ({ ...prev, [reqId]: clamped }));
  };

  const effectiveTargetShowroom =
    showrooms.find((s) => s.id === targetShowroomId) ?? showrooms[0];

  const handleOpenUploadForShowroom = (srId: string) => {
    setTargetShowroomId(srId);
    setPublishedProductId(null);
    setUploadError('');
    setActiveTab('upload');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setUploadPhotos((prev) => [reader.result as string, ...prev]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handlePublishForShowroom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveTargetShowroom) {
      setUploadError('يرجى اختيار معرض أولاً.');
      return;
    }
    if (uploadPhotos.length === 0) {
      setUploadError('يرجى إضافة صورة واحدة للمنتج على الأقل.');
      return;
    }
    const cleanTitle = uploadTitle.trim();
    if (!cleanTitle) {
      setUploadError('يرجى كتابة اسم المنتج.');
      return;
    }
    const priceNum = Math.max(0, Number(uploadPrice.replace(/\D/g, '')) || 0);
    if (priceNum < 1000) {
      setUploadError('يرجى إدخال سعر صحيح بالجنيه المصري.');
      return;
    }

    const isWhiteWood = uploadCategory === 'white_wood';
    const finalTitle =
      isWhiteWood && !cleanTitle.includes('الخشب الأبيض')
        ? `موبليات الخشب الأبيض - ${cleanTitle}`
        : cleanTitle;
    const newId = `owner-${Date.now()}`;

    const newProduct: FurnitureProduct = {
      id: newId,
      titleAr: finalTitle,
      subtitleEn:
        uploadSubtitle.trim() ||
        (isWhiteWood ? 'Unfinished White Wood' : 'Damietta Exclusive'),
      category: uploadCategory,
      priceEgp: priceNum,
      priceFormatted: `${priceNum.toLocaleString('en-US')} ج.م`,
      showroomId: effectiveTargetShowroom.id,
      showroomTag: `${effectiveTargetShowroom.nameAr} - ${effectiveTargetShowroom.locationAr}`,
      image: uploadPhotos[0],
      verifiedLabel: isWhiteWood
        ? 'موبليات الخشب الأبيض · تم الفحص في دمياط'
        : 'تم الفحص والمعاينة في دمياط',
      craftsmanNoteAr: uploadNote.trim(),
      specs: [
        { labelAr: 'نوع الخشب', valueAr: uploadWood.trim() || 'زان أحمر مبخر' },
        {
          labelAr: isWhiteWood ? 'الحالة' : 'التشطيب',
          valueAr: uploadFinish.trim() || 'دوكو أفران',
        },
        { labelAr: 'الأبعاد', valueAr: uploadDimensions.trim() || 'قياسي' },
        { labelAr: 'الضمان', valueAr: '10 سنوات ضد عيوب التصنيع' },
      ],
    };

    onOwnerPublishProduct(newProduct);
    setPublishedProductId(newId);
    setUploadTitle('');
    setUploadError('');
  };

  return (
    <div
      dir="rtl"
      className="flex-1 flex flex-col min-h-0 bg-[#FAF6F0] text-[#2C1D13]"
    >
      {/* Top Admin Header */}
      <header className="px-4 pt-2 pb-2.5 bg-[#2A180D] text-[#FAF6F0] border-b border-[#D8B263]/35 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold text-[#E8C574] flex items-center gap-1">
              {ownerSession?.role === 'platform_owner' && (
                <Crown className="w-3 h-3 shrink-0" />
              )}
              <span>
                {ownerSession?.role === 'platform_owner'
                  ? `مالك التطبيق: ${ownerSession.displayName} · صلاحية كاملة`
                  : 'لوحة مالك التطبيق · إدارة شاملة للمعارض'}
              </span>
            </p>
            <h1 className="text-[14px] font-extrabold tracking-tight">
              إدارة المعارض والمنتجات والتقييمات
            </h1>
          </div>
          <span className="px-2 py-1 rounded-xl bg-[#D8B263]/18 border border-[#D8B263]/45 text-[10px] font-bold text-[#F5DFA7] tabular-nums whitespace-nowrap">
            عمولة {avgCommission}%
          </span>
        </div>

        {/* 5-Tab Sub-Navigation */}
        <div className="mt-2.5 grid grid-cols-5 gap-1 p-1 rounded-xl bg-[#1A0E07]">
          <button
            type="button"
            onClick={() => setActiveTab('accounts')}
            className={`py-1.5 px-1 rounded-lg text-[9.5px] font-bold transition-colors tabular-nums truncate ${
              activeTab === 'accounts'
                ? 'bg-[#D8B263] text-[#261409]'
                : 'text-[#DEC8A4] hover:text-white'
            }`}
          >
            المعارض ({showrooms.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`py-1.5 px-1 rounded-lg text-[9.5px] font-bold transition-colors truncate ${
              activeTab === 'upload'
                ? 'bg-[#D8B263] text-[#261409]'
                : 'text-[#DEC8A4] hover:text-white'
            }`}
          >
            رفع منتج
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className={`py-1.5 px-1 rounded-lg text-[9.5px] font-bold transition-colors tabular-nums truncate ${
              activeTab === 'requests'
                ? 'bg-[#D8B263] text-[#261409]'
                : 'text-[#DEC8A4] hover:text-white'
            }`}
          >
            معاينات ({pendingOnly.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`py-1.5 px-1 rounded-lg text-[9.5px] font-bold transition-colors tabular-nums truncate ${
              activeTab === 'custom'
                ? 'bg-[#D8B263] text-[#261409]'
                : 'text-[#DEC8A4] hover:text-white'
            }`}
          >
            العمولة ({newCustomCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('payments')}
            className={`py-1.5 px-1 rounded-lg text-[9.5px] font-bold transition-colors tabular-nums truncate ${
              activeTab === 'payments'
                ? 'bg-[#D8B263] text-[#261409]'
                : 'text-[#DEC8A4] hover:text-white'
            }`}
          >
            الدفع ({transactions.length})
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-3 pb-8 space-y-3">
        {activeTab === 'requests' ? (
          <>
            {pendingOnly.length === 0 ? (
              <div className="rounded-2xl bg-[#F3EADF] border border-[#DFCEB5] p-6 text-center space-y-2">
                <ShieldCheck className="w-9 h-9 text-[#9B6E24] mx-auto" />
                <p className="text-[13px] font-extrabold text-[#2C1D13]">
                  لا توجد طلبات معاينة معلقة
                </p>
                <p className="text-[11px] text-[#7D6147] leading-relaxed">
                  عندما يسجل أي صاحب معرض جديد برقم هاتفه، سيصل طلبه هنا للمعاينة
                  وتحديد العمولة قبل إنشاء حسابه.
                </p>
              </div>
            ) : (
              pendingOnly.map((req) => {
                const rate = getDraftRate(req.id);
                const samplePrice = 85000;
                const appFee = Math.round((samplePrice * rate) / 100);
                const netShowroom = samplePrice - appFee;

                return (
                  <div
                    key={req.id}
                    className="rounded-2xl bg-white border border-[#D4B06A]/70 p-3.5 space-y-3 shadow-[0_8px_22px_-12px_rgba(59,35,20,0.28)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-extrabold text-[#9A6E24] tabular-nums">
                          طلب معاينة جديد · {req.id} · {req.requestedAt}
                        </span>
                        <h2 className="text-[14px] font-extrabold text-[#2C1D13] mt-0.5 truncate">
                          {req.showroomName}
                        </h2>
                        <p className="text-[11.5px] font-semibold text-[#5C3B24]">
                          المالك: {req.ownerName}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-lg bg-[#F4EBD9] text-[#9A6E24] text-[10px] font-bold shrink-0">
                        بانتظار الموافقة
                      </span>
                    </div>

                    <div className="rounded-xl bg-[#FAF6F0] border border-[#E6D9C6] p-2.5 space-y-1 text-[11px] text-[#6F4D32]">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#B5822D] shrink-0" />
                        <span>{req.locationAr}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-[#B5822D] shrink-0" />
                        <span>
                          {req.specialtyAr}
                          {req.shopType === 'white_wood'
                            ? ' · قسم موبليات الخشب الأبيض (غير متشطب)'
                            : ''}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#B5822D] shrink-0" />
                        <span dir="ltr" className="font-bold tabular-nums">
                          {req.phoneDisplay}
                        </span>
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F4ECE0] border border-[#DFC9A8] p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11.5px] font-extrabold text-[#2C1D13] flex items-center gap-1">
                          <Percent className="w-3.5 h-3.5 text-[#9B6E24]" />
                          <span>تحديد عمولة البيع بالتطبيق</span>
                        </span>
                        <span className="text-[15px] font-extrabold text-[#3B2314] tabular-nums">
                          {rate}%
                        </span>
                      </div>

                      <input
                        type="range"
                        min={1}
                        max={20}
                        value={rate}
                        onChange={(e) =>
                          setDraftRate(req.id, Number(e.target.value))
                        }
                        aria-label="نسبة العمولة"
                        className="w-full accent-[#8C5B2B] cursor-pointer"
                      />

                      <div className="grid grid-cols-4 gap-1.5">
                        {[3, 5, 7, 10].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setDraftRate(req.id, preset)}
                            className={`py-1 rounded-lg text-[10.5px] font-bold border tabular-nums transition-colors ${
                              rate === preset
                                ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                                : 'bg-white text-[#4B2F1D] border-[#DFCEB5]'
                            }`}
                          >
                            {preset}%
                          </button>
                        ))}
                      </div>

                      <div className="pt-1.5 border-t border-[#E2D1B7] flex items-center justify-between text-[10.5px] text-[#5C3B24] tabular-nums">
                        <span>على قطعة 85,000 ج.م:</span>
                        <span className="font-bold text-[#3B2314]">
                          عمولة {appFee.toLocaleString('en-US')} ج.م · صافي{' '}
                          {netShowroom.toLocaleString('en-US')} ج.م
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => onRejectRequest(req.id)}
                        className="col-span-1 h-10 rounded-xl border border-[#9E2A2B]/40 text-[#9E2A2B] bg-[#FCECEC]/60 text-[11px] font-bold flex items-center justify-center gap-1 hover:bg-[#FCECEC] transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>رفض</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onApproveRequest(req.id, rate)}
                        className="col-span-2 h-10 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[11.5px] font-extrabold flex items-center justify-center gap-1.5 hover:brightness-110 transition-all"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>موافقة وإنشاء حساب ({rate}%)</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </>
        ) : activeTab === 'accounts' ? (
          <div className="space-y-3">
            {showrooms.length === 0 ? (
              <div className="rounded-2xl bg-[#F3EADF] border border-[#DFCEB5] p-6 text-center space-y-2">
                <Store className="w-9 h-9 text-[#9B6E24] mx-auto" />
                <p className="text-[13px] font-extrabold text-[#2C1D13]">
                  لا توجد معارض مسجلة حالياً
                </p>
              </div>
            ) : (
              showrooms.map((sr, idx) => {
                const linkedAcc = approvedShowrooms.find(
                  (a) => a.showroomId === sr.id
                );
                const stats = getShowroomRatingStats(sr, reviews);
                const srProductCount = products.filter(
                  (p) => p.showroomId === sr.id
                ).length;
                const isConfirmingDelete = confirmDeleteId === sr.id;

                return (
                  <div
                    key={sr.id}
                    className={`rounded-2xl border p-3 space-y-2.5 transition-colors ${
                      linkedAcc && !linkedAcc.active
                        ? 'bg-[#F3ECE1] border-[#E0D4C2] opacity-85'
                        : 'bg-white border-[#DFC9A8]'
                    }`}
                  >
                    {/* Header: Name, Rank & Active Toggle */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-1.5 py-0.5 rounded-md bg-[#3B2314] text-[#F5DFA7] text-[9.5px] font-extrabold tabular-nums">
                            #{idx + 1}
                          </span>
                          <span className="text-[10.5px] font-extrabold text-[#9A6E24] tabular-nums">
                            {srProductCount} منتج · {stats.count} تجربة
                          </span>
                        </div>
                        <h3 className="text-[13.5px] font-extrabold text-[#2C1D13] truncate mt-0.5">
                          {sr.nameAr}
                        </h3>
                        <p className="text-[11px] font-semibold text-[#6F4D32]">
                          {linkedAcc ? `${linkedAcc.ownerName} · ` : ''}
                          {sr.locationAr}
                        </p>
                        {linkedAcc?.shopType === 'white_wood' && (
                          <p className="text-[10.5px] font-extrabold text-[#9A6E24] mt-0.5">
                            قسم: موبليات الخشب الأبيض (غير متشطب)
                          </p>
                        )}
                      </div>

                      {linkedAcc && (
                        <button
                          type="button"
                          onClick={() => onToggleShowroomActive(linkedAcc.id)}
                          className={`px-2 py-1 rounded-xl text-[9.5px] font-bold flex items-center gap-1 border shrink-0 whitespace-nowrap ${
                            linkedAcc.active
                              ? 'bg-[#F4EBD9] border-[#C5963F] text-[#3B2314]'
                              : 'bg-[#FCECEC] border-[#E6B8B8] text-[#9E2A2B]'
                          }`}
                        >
                          <Power className="w-3 h-3" />
                          <span>{linkedAcc.active ? 'مفعل' : 'موقوف'}</span>
                        </button>
                      )}
                    </div>

                    {/* Owner Rating Boost / Adjuster */}
                    <div className="rounded-xl bg-[#F5EBDA]/75 border border-[#DEC496] p-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-[#3B2314] flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5 text-[#9B6E24]" />
                          <span>تقييم المعرض والترتيب</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          {typeof sr.ratingOverride === 'number' && (
                            <button
                              type="button"
                              onClick={() => onBoostShowroomRating(sr.id, null)}
                              className="text-[9.5px] font-bold text-[#7A593E] underline"
                            >
                              تلقائي
                            </button>
                          )}
                          <span className="flex items-center gap-0.5 text-[13px] font-extrabold text-[#2C1D13] tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-[#C5963F] text-[#C5963F]" />
                            <span>{stats.formatted}</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              onBoostShowroomRating(
                                sr.id,
                                Math.max(
                                  1,
                                  Number((stats.average - 0.1).toFixed(1))
                                )
                              )
                            }
                            aria-label="خفض التقييم"
                            className="w-7 h-7 rounded-lg bg-white border border-[#DFCEB5] font-extrabold text-[#3B2314] flex items-center justify-center"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onBoostShowroomRating(
                                sr.id,
                                Math.min(
                                  5,
                                  Number((stats.average + 0.1).toFixed(1))
                                )
                              )
                            }
                            aria-label="تعلية التقييم"
                            className="w-7 h-7 rounded-lg bg-white border border-[#DFCEB5] font-extrabold text-[#3B2314] flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          {[4.7, 4.9, 5.0].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() =>
                                onBoostShowroomRating(sr.id, preset)
                              }
                              className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border tabular-nums transition-colors ${
                                Math.abs(stats.average - preset) < 0.05
                                  ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                                  : 'bg-white text-[#4B2F1D] border-[#DFCEB5]'
                              }`}
                            >
                              {preset.toFixed(1)} ★
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Commission Adjuster (if showroom has an account) */}
                    {linkedAcc && (
                      <div className="rounded-xl bg-[#FAF6F0] border border-[#E6D9C6] px-3 py-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#5C3B24] flex items-center gap-1">
                          <SlidersHorizontal className="w-3.5 h-3.5 text-[#9B6E24]" />
                          <span>العمولة</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateShowroomCommission(
                                linkedAcc.id,
                                Math.max(1, linkedAcc.commissionRate - 1)
                              )
                            }
                            className="w-7 h-7 rounded-lg bg-[#EFE5D6] border border-[#DFCEB5] font-extrabold text-[#3B2314] flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="min-w-[34px] text-center text-[12.5px] font-extrabold text-[#2C1D13] tabular-nums">
                            {linkedAcc.commissionRate}%
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateShowroomCommission(
                                linkedAcc.id,
                                Math.min(25, linkedAcc.commissionRate + 1)
                              )
                            }
                            className="w-7 h-7 rounded-lg bg-[#EFE5D6] border border-[#DFCEB5] font-extrabold text-[#3B2314] flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Owner Actions: Upload Photo/Product onto Showroom Page OR Delete Showroom */}
                    {isConfirmingDelete ? (
                      <div className="rounded-xl bg-[#FCECEC] border border-[#E6B8B8] p-2.5 space-y-2">
                        <p className="text-[11px] font-extrabold text-[#9E2A2B]">
                          تأكيد مسح «{sr.nameAr}» وجميع منتجاته من التطبيق؟
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-8.5 rounded-lg bg-white border border-[#DFCEB5] text-[#4B2F1D] text-[11px] font-bold"
                          >
                            إلغاء
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteShowroom(sr.id);
                              setConfirmDeleteId(null);
                            }}
                            className="h-8.5 rounded-lg bg-[#9E2A2B] text-white text-[11px] font-extrabold"
                          >
                            نعم، مسح المعرض
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                        <button
                          type="button"
                          onClick={() => handleOpenUploadForShowroom(sr.id)}
                          className="col-span-2 h-9 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[11px] font-extrabold flex items-center justify-center gap-1.5"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>رفع منتج على المعرض</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(sr.id)}
                          className="col-span-1 h-9 rounded-xl border border-[#9E2A2B]/40 bg-[#FCECEC]/75 text-[#9E2A2B] text-[10.5px] font-extrabold flex items-center justify-center gap-1 hover:bg-[#FCECEC]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>مسح</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        ) : activeTab === 'upload' ? (
          <form onSubmit={handlePublishForShowroom} className="space-y-3">
            {publishedProductId && (
              <div className="rounded-2xl bg-[#F4EBD9] border border-[#C5963F] p-3 space-y-2">
                <div className="flex items-center gap-2 text-[12px] font-extrabold text-[#2C1D13]">
                  <CheckCircle2 className="w-4.5 h-4.5 text-[#9B6E24] shrink-0" />
                  <span>
                    تم نشر المنتج على صفحة «{effectiveTargetShowroom?.nameAr}»
                    بنجاح!
                  </span>
                </div>
                {onGoToMarketplaceProduct && (
                  <button
                    type="button"
                    onClick={() => onGoToMarketplaceProduct(publishedProductId)}
                    className="w-full h-9 rounded-xl wood-brass-cta text-[#F6E1AE] text-[11px] font-extrabold"
                  >
                    معاينة المنتج في السوق الرئيسي
                  </button>
                )}
              </div>
            )}

            {/* Target Showroom Selector */}
            <div className="rounded-2xl bg-white border border-[#DFC9A8] p-3 space-y-1.5">
              <label className="text-[11.5px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-[#9B6E24]" />
                <span>اختر المعرض المراد رفع المنتج على صفحته</span>
              </label>
              <select
                value={effectiveTargetShowroom?.id ?? ''}
                onChange={(e) => setTargetShowroomId(e.target.value)}
                aria-label="اختر المعرض"
                className="w-full h-10 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[12px] font-bold text-[#2C1D13]"
              >
                {showrooms.map((sr) => (
                  <option key={sr.id} value={sr.id}>
                    {sr.nameAr} ({sr.locationAr})
                  </option>
                ))}
              </select>
            </div>

            {/* Product Photos Upload */}
            <div className="rounded-2xl bg-white border border-[#DFC9A8] p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] font-extrabold text-[#2C1D13]">
                  صور المنتج ({uploadPhotos.length})
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1 rounded-xl wood-brass-cta text-[#F6E1AE] text-[10.5px] font-bold flex items-center gap-1"
                >
                  <Upload className="w-3 h-3" />
                  <span>رفع من الجهاز</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {uploadPhotos.map((src, idx) => (
                  <div
                    key={`${src.slice(0, 24)}-${idx}`}
                    className="relative w-20 h-18 rounded-xl overflow-hidden border border-[#DFCEB5] shrink-0"
                  >
                    <img
                      src={src}
                      alt={`صورة ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setUploadPhotos((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label="حذف الصورة"
                      className="absolute top-1 left-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-20 h-18 rounded-xl border border-dashed border-[#C5963F] bg-[#FAF6F0] flex flex-col items-center justify-center gap-1 text-[10px] font-bold text-[#7A593E] shrink-0"
                >
                  <Plus className="w-4 h-4 text-[#9B6E24]" />
                  <span>إضافة صورة</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-[10px] font-bold text-[#7A593E] shrink-0">
                  صور جاهزة:
                </span>
                {OWNER_SAMPLE_PHOTOS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() =>
                      setUploadPhotos((prev) =>
                        prev.includes(sample.url) ? prev : [sample.url, ...prev]
                      )
                    }
                    className="px-2 py-1 rounded-lg bg-[#F4ECE0] border border-[#E2D2BA] text-[10px] font-bold text-[#3B2314] whitespace-nowrap"
                  >
                    + {sample.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Product Details */}
            <div className="rounded-2xl bg-white border border-[#DFC9A8] p-3 space-y-2">
              <p className="text-[11.5px] font-extrabold text-[#2C1D13]">
                بيانات القطعة والمواصفات
              </p>

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setUploadCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold border transition-colors ${
                      uploadCategory === cat.id
                        ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                        : 'bg-[#FAF6F0] text-[#5C3B24] border-[#DFCEB5]'
                    }`}
                  >
                    {cat.labelAr}
                  </button>
                ))}
              </div>

              <input
                type="text"
                required
                value={uploadTitle}
                onChange={(e) => {
                  setUploadTitle(e.target.value);
                  setUploadError('');
                }}
                placeholder="اسم القطعة (مثال: غرفة نوم مودرن - اللؤلؤة)"
                className="w-full h-9.5 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13]"
              />

              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={uploadSubtitle}
                  onChange={(e) => setUploadSubtitle(e.target.value)}
                  placeholder="الاسم بالإنجليزية"
                  className="h-9.5 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11px] font-semibold text-[#2C1D13]"
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  value={uploadPrice}
                  onChange={(e) => setUploadPrice(e.target.value)}
                  placeholder="السعر (ج.م)"
                  className="h-9.5 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-extrabold text-[#2C1D13] tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={uploadWood}
                  onChange={(e) => setUploadWood(e.target.value)}
                  placeholder="نوع الخشب"
                  className="h-9 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11px] font-semibold text-[#2C1D13]"
                />
                <input
                  type="text"
                  value={uploadFinish}
                  onChange={(e) => setUploadFinish(e.target.value)}
                  placeholder="التشطيب / الحالة"
                  className="h-9 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11px] font-semibold text-[#2C1D13]"
                />
              </div>

              <input
                type="text"
                value={uploadDimensions}
                onChange={(e) => setUploadDimensions(e.target.value)}
                placeholder="الأبعاد"
                className="w-full h-9 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11px] font-semibold text-[#2C1D13]"
              />

              <textarea
                rows={2}
                value={uploadNote}
                onChange={(e) => setUploadNote(e.target.value)}
                placeholder="وصف وملاحظات مالك التطبيق"
                className="w-full p-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11px] text-[#2C1D13] resize-none"
              />
            </div>

            {uploadError && (
              <p className="text-[11px] font-bold text-[#9E2A2B] bg-[#FCECEC] border border-[#F2C6C6] rounded-xl px-3 py-2">
                {uploadError}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-11.5 rounded-2xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12.5px] font-extrabold flex items-center justify-center gap-2"
            >
              <ImagePlus className="w-4 h-4" />
              <span>نشر المنتج على صفحة المعرض</span>
            </button>
          </form>
        ) : activeTab === 'custom' ? (
          <div className="space-y-2.5">
            {customOrders.length === 0 ? (
              <div className="rounded-2xl bg-[#F3EADF] border border-[#DFCEB5] p-6 text-center space-y-2">
                <Factory className="w-9 h-9 text-[#9B6E24] mx-auto" />
                <p className="text-[13px] font-extrabold text-[#2C1D13]">
                  لا توجد طلبات عمولة حالياً
                </p>
                <p className="text-[11px] text-[#7D6147] leading-relaxed">
                  عندما يطلب أي عميل قطعة مخصوصة من أيقونة "العمولة"، سيظهر
                  طلبه هنا لتوصيله بالمصنع المباشر.
                </p>
              </div>
            ) : (
              customOrders.map((co) => {
                const chosenFactory =
                  selectedFactories[co.id] ??
                  co.assignedFactory ??
                  'مصنع الشناوي للأخشاب - دمياط';

                return (
                  <div
                    key={co.id}
                    className="rounded-2xl bg-white border border-[#D4B06A]/70 p-3.5 space-y-2.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10.5px] font-extrabold text-[#9A6E24] tabular-nums">
                          طلب عمولة · {co.id}
                        </span>
                        <h3 className="text-[13.5px] font-extrabold text-[#2C1D13] mt-0.5">
                          {co.pieceType}
                        </h3>
                        <p className="text-[11px] font-semibold text-[#5C3B24]">
                          {co.customerName} · {co.city}
                        </p>
                      </div>
                      <span className="text-[11.5px] font-extrabold text-[#3B2314] tabular-nums shrink-0">
                        {co.budgetEgp}
                      </span>
                    </div>

                    {co.referenceImage && (
                      <div className="h-24 rounded-xl overflow-hidden border border-[#DFCEB5]">
                        <img
                          src={co.referenceImage}
                          alt={co.pieceType}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="rounded-xl bg-[#FAF6F0] border border-[#E6D9C6] p-2.5 text-[11px] text-[#5C3B24] space-y-1">
                      <p className="flex items-center gap-1.5">
                        <Ruler className="w-3.5 h-3.5 text-[#9B6E24] shrink-0" />
                        <span>{co.dimensions}</span>
                      </p>
                      <p>
                        الخامة: {co.woodType} · {co.finishType}
                      </p>
                      <p dir="ltr" className="text-right font-bold tabular-nums">
                        {co.customerPhone}
                      </p>
                    </div>

                    {co.status === 'connected_to_factory' ? (
                      <div className="rounded-xl bg-[#F4EBD9] border border-[#C5963F] px-3 py-2 text-[11px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#9B6E24] shrink-0" />
                        <span>متصل بالمصنع: {co.assignedFactory}</span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <select
                          value={chosenFactory}
                          onChange={(e) =>
                            setSelectedFactories((prev) => ({
                              ...prev,
                              [co.id]: e.target.value,
                            }))
                          }
                          aria-label="اختر المصنع المباشر"
                          className="w-full h-9.5 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13]"
                        >
                          <option value="مصنع الشناوي للأخشاب - دمياط">
                            مصنع الشناوي للأخشاب - دمياط
                          </option>
                          <option value="ورشة البلتاجي للزان - دمياط الجديدة">
                            ورشة البلتاجي للزان - دمياط الجديدة
                          </option>
                          <option value="دار الحرفيين للتصنيع الخاص - شارع الجلاء">
                            دار الحرفيين للتصنيع الخاص - شارع الجلاء
                          </option>
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            onAssignFactoryToCustomOrder(co.id, chosenFactory)
                          }
                          className="w-full h-9.5 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[11.5px] font-extrabold flex items-center justify-center gap-1.5"
                        >
                          <Factory className="w-3.5 h-3.5" />
                          <span>ربط وتوصيل بالمصنع المباشر</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Revenue & Commission KPI Summary */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-[#3B2314] text-[#FAF6F0] border border-[#D8B263]/45 p-3">
                <p className="text-[10px] font-semibold text-[#E8C574]">
                  إجمالي المتحصلات الإلكترونية
                </p>
                <p className="text-[15px] font-extrabold text-white tabular-nums mt-0.5">
                  {transactions
                    .reduce((acc, t) => acc + t.amountPaidEgp, 0)
                    .toLocaleString('en-US')}{' '}
                  ج.م
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4ECE0] border border-[#C5963F] p-3">
                <p className="text-[10px] font-bold text-[#7A593E]">
                  صافي عمولة المنصة
                </p>
                <p className="text-[15px] font-extrabold text-[#2C1D13] tabular-nums mt-0.5">
                  {transactions
                    .reduce((acc, t) => acc + t.commissionAmountEgp, 0)
                    .toLocaleString('en-US')}{' '}
                  ج.م
                </p>
              </div>
            </div>

            {/* Official Receiving Accounts Editor */}
            <div className="rounded-2xl bg-white border border-[#DFC9A8] p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-[#9B6E24]" />
                  <span>حسابات الاستلام المباشر للمنصة</span>
                </span>
                <span className="text-[10px] font-bold text-[#9A6E24]">
                  إنستا باي · محافظ
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-[10.5px] font-bold text-[#5C3B24] block">
                  حساب إنستا باي الرسمي (IPA):
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={draftInstapay}
                  onChange={(e) => {
                    setDraftInstapay(e.target.value);
                    setSettingsSavedMsg(false);
                  }}
                  className="w-full h-9 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] text-left"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#5C3B24] block">
                    رقم المحفظة الإلكترونية:
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={draftWalletNumber}
                    onChange={(e) => {
                      setDraftWalletNumber(e.target.value);
                      setSettingsSavedMsg(false);
                    }}
                    className="w-full h-9 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] text-left tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#5C3B24] block">
                    نسبة العربون (%):
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={50}
                    value={draftDepositPct}
                    onChange={(e) => {
                      setDraftDepositPct(Number(e.target.value) || 20);
                      setSettingsSavedMsg(false);
                    }}
                    className="w-full h-9 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-extrabold text-[#2C1D13] text-center tabular-nums"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onUpdatePaymentSettings({
                    ...paymentSettings,
                    instapayHandle:
                      draftInstapay.trim() || paymentSettings.instapayHandle,
                    walletNumber:
                      draftWalletNumber.trim() || paymentSettings.walletNumber,
                    depositPercent: Math.max(5, Math.min(50, draftDepositPct)),
                  });
                  setSettingsSavedMsg(true);
                }}
                className="w-full h-9 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[11px] font-extrabold"
              >
                {settingsSavedMsg
                  ? '✓ تم حفظ إعدادات الاستلام بنجاح'
                  : 'حفظ إعدادات الاستلام'}
              </button>
            </div>

            {/* Payment Transactions Ledger */}
            <div className="space-y-2">
              <p className="text-[12px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#9B6E24]" />
                <span>سجل المدفوعات والعمولات ({transactions.length})</span>
              </p>

              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="rounded-2xl bg-white border border-[#DFC9A8] p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-extrabold text-[#9A6E24] tabular-nums">
                      {tx.id} · {tx.methodLabelAr}
                    </span>
                    <span className="text-[12.5px] font-extrabold text-[#2C1D13] tabular-nums">
                      {tx.amountPaidEgp.toLocaleString('en-US')} ج.م
                    </span>
                  </div>
                  <p className="text-[12px] font-bold text-[#2C1D13] truncate">
                    {tx.itemTitle}
                  </p>
                  <p className="text-[10.5px] text-[#6F4D32]">
                    {tx.customerName}
                    {tx.customerPhone ? ` (${tx.customerPhone})` : ''} ·{' '}
                    {tx.showroomName}
                  </p>
                  {(tx.deliveryAddress || tx.locationLatLng) && (
                    <div className="rounded-xl bg-[#FAF6F0] border border-[#E6D9C6] p-2 space-y-1 text-[10.5px] text-[#3B2314]">
                      {tx.deliveryAddress && (
                        <p className="flex items-start gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#9B6E24] shrink-0 mt-0.5" />
                          <span>
                            {tx.deliveryGovernorate
                              ? `${tx.deliveryGovernorate} — `
                              : ''}
                            {tx.deliveryAddress}
                          </span>
                        </p>
                      )}
                      {tx.deliveryNotes && (
                        <p className="text-[10px] text-[#7A593E]">
                          ملاحظات: {tx.deliveryNotes}
                        </p>
                      )}
                      {tx.locationLatLng && (
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span
                            dir="ltr"
                            className="text-[10px] font-semibold text-[#6F4D32] tabular-nums"
                          >
                            {tx.locationLatLng.lat.toFixed(5)},{' '}
                            {tx.locationLatLng.lng.toFixed(5)}
                          </span>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${tx.locationLatLng.lat},${tx.locationLatLng.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-extrabold text-[#9A6E24] underline whitespace-nowrap"
                          >
                            فتح الموقع على خرائط جوجل
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="pt-1.5 border-t border-[#EFE5D6] flex items-center justify-between text-[10.5px] tabular-nums">
                    <span className="text-[#7A593E]">{tx.maskedSource}</span>
                    <span className="font-extrabold text-[#3B2314]">
                      عمولة {tx.commissionRate}%:{' '}
                      {tx.commissionAmountEgp.toLocaleString('en-US')} ج.م
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

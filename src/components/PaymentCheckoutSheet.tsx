import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Smartphone,
  Zap,
  Lock,
  User,
  Phone,
  MapPin,
} from 'lucide-react';
import {
  PaymentMethodType,
  WalletProviderId,
  WALLET_PROVIDERS,
  PlatformPaymentSettings,
  PaymentTransaction,
  DeliveryLocationData,
} from '../data/damiettaData';
import { InstaPayLogo } from './DamiettaIcons';
import { GoogleMapLocationPicker } from './GoogleMapLocationPicker';

export interface CheckoutTarget {
  orderId: string;
  itemTitle: string;
  showroomId: string;
  showroomName: string;
  totalOrderEgp: number;
  commissionRate: number;
  customerName?: string;
  customerPhone?: string;
}

interface PaymentCheckoutSheetProps {
  isOpen: boolean;
  onClose: () => void;
  target: CheckoutTarget | null;
  paymentSettings: PlatformPaymentSettings;
  onPaymentSuccess: (tx: PaymentTransaction) => void;
  mapsQuotaExceeded?: boolean;
}

const GOVERNORATE_PRESETS = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'دمياط',
  'الدقهلية',
  'الشرقية',
  'الغربية',
  'القليوبية',
  'المنوفية',
  'بورسعيد',
  'الإسماعيلية',
  'السويس',
  'دولة أخرى / شحن دولي',
];

export const PaymentCheckoutSheet: React.FC<PaymentCheckoutSheetProps> = ({
  isOpen,
  onClose,
  target,
  paymentSettings,
  onPaymentSuccess,
  mapsQuotaExceeded,
}) => {
  const [paymentMode, setPaymentMode] = useState<'deposit' | 'full'>('deposit');
  const [method, setMethod] = useState<PaymentMethodType>('instapay');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // InstaPay state
  const [ipaAddress, setIpaAddress] = useState('');
  const [ipaRef, setIpaRef] = useState('');

  // E-Wallet state
  const [walletProvider, setWalletProvider] =
    useState<WalletProviderId>('vodafone_cash');
  const [walletMobile, setWalletMobile] = useState('');
  const [walletOtpSent, setWalletOtpSent] = useState(false);
  const [walletOtp, setWalletOtp] = useState('');

  // Customer & Delivery Location details
  const [customerNameInput, setCustomerNameInput] = useState(
    target?.customerName ?? ''
  );
  const [customerPhoneInput, setCustomerPhoneInput] = useState(
    target?.customerPhone ?? ''
  );
  const [governorateInput, setGovernorateInput] = useState('القاهرة');
  const [streetAddressInput, setStreetAddressInput] = useState('');
  const [deliveryNotesInput, setDeliveryNotesInput] = useState('');
  const [mapLocation, setMapLocation] = useState<DeliveryLocationData | null>(
    null
  );

  const [errorMsg, setErrorMsg] = useState('');
  const [completedTx, setCompletedTx] = useState<PaymentTransaction | null>(
    null
  );

  if (!isOpen || !target) return null;

  const depositRate = Math.max(5, Math.min(50, paymentSettings.depositPercent));
  const depositAmountEgp = Math.round((target.totalOrderEgp * depositRate) / 100);
  const amountToPay =
    paymentMode === 'full' ? target.totalOrderEgp : depositAmountEgp;
  const remainingEgp = Math.max(0, target.totalOrderEgp - amountToPay);

  const selectedWalletObj =
    WALLET_PROVIDERS.find((w) => w.id === walletProvider) ?? WALLET_PROVIDERS[0];

  const handleCopy = (key: string, text: string) => {
    try {
      navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSendWalletOtp = () => {
    const cleaned = walletMobile.replace(/\D/g, '');
    if (!/^01[0125]\d{8}$/.test(cleaned)) {
      setErrorMsg('يرجى إدخال رقم محفظة مصري صحيح (11 رقم يبدأ بـ 01).');
      return;
    }
    setErrorMsg('');
    setWalletOtpSent(true);
    setWalletOtp('4821');
  };

  const handleMapLocationChange = (loc: DeliveryLocationData) => {
    setMapLocation(loc);
    setErrorMsg('');
    if (loc.formattedAddress && !streetAddressInput.trim()) {
      setStreetAddressInput(loc.formattedAddress);
    }
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = customerNameInput.trim();
    if (cleanName.length < 2) {
      setErrorMsg('يرجى إدخال اسم العميل بالكامل لتأكيد بيانات التوصيل.');
      return;
    }

    const cleanPhoneDigits = customerPhoneInput.replace(/\D/g, '');
    if (cleanPhoneDigits.length < 8) {
      setErrorMsg('يرجى إدخال رقم هاتف صحيح للتواصل عند الشحن والتسليم.');
      return;
    }

    const cleanGov = governorateInput.trim();
    if (!cleanGov) {
      setErrorMsg('يرجى اختيار أو كتابة المحافظة / المدينة.');
      return;
    }

    const cleanAddress = streetAddressInput.trim();
    if (cleanAddress.length < 5) {
      setErrorMsg(
        'يرجى كتابة العنوان التفصيلي (الشارع، رقم العقار، الدور، الشقة).'
      );
      return;
    }

    const hasMapsApiKey = Boolean(
      (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim()
    );
    if (hasMapsApiKey && !mapLocation) {
      setErrorMsg(
        'يرجى تحديد موقع التوصيل على خريطة جوجل (بالبحث أو GPS أو الضغط على الخريطة).'
      );
      return;
    }

    let methodLabelAr = '';
    let maskedSource = '';
    let referenceCode = '';

    if (method === 'instapay') {
      const cleanedIpa = ipaAddress.trim();
      if (
        !cleanedIpa ||
        (!cleanedIpa.includes('@') && !/^01[0125]\d{8}$/.test(cleanedIpa))
      ) {
        setErrorMsg(
          'أدخل عنوان إنستا باي مثل name@instapay أو رقم الموبايل المرتبط.'
        );
        return;
      }
      methodLabelAr = 'إنستا باي (InstaPay)';
      maskedSource = cleanedIpa;
      referenceCode =
        ipaRef.trim() || `IPN-${Math.floor(1000000 + Math.random() * 8999999)}`;
    } else {
      const cleanedWallet = walletMobile.replace(/\D/g, '');
      if (!/^01[0125]\d{8}$/.test(cleanedWallet)) {
        setErrorMsg('يرجى إدخال رقم المحفظة الإلكترونية الصحيح (11 رقم).');
        return;
      }
      if (!walletOtpSent || walletOtp.trim().length < 4) {
        setErrorMsg('اضغط "إرسال كود التأكيد" وأدخل رمز التحقق لإتمام الدفع.');
        return;
      }
      methodLabelAr = selectedWalletObj.nameAr;
      maskedSource = `${cleanedWallet.slice(0, 3)}••••${cleanedWallet.slice(-4)}`;
      referenceCode = `WLT-${Math.floor(100000 + Math.random() * 899999)}`;
    }

    const commissionRate = target.commissionRate || 5;
    const commissionAmountEgp = Math.round(
      (amountToPay * commissionRate) / 100
    );
    const showroomNetEgp = Math.max(0, amountToPay - commissionAmountEgp);

    const tx: PaymentTransaction = {
      id: `PAY-${Math.floor(1000 + Math.random() * 8999)}`,
      orderId: target.orderId,
      itemTitle: target.itemTitle,
      showroomId: target.showroomId,
      showroomName: target.showroomName,
      totalOrderEgp: target.totalOrderEgp,
      amountPaidEgp: amountToPay,
      remainingEgp,
      paymentMode,
      method,
      methodLabelAr,
      maskedSource,
      referenceCode,
      commissionRate,
      commissionAmountEgp,
      showroomNetEgp,
      customerName: cleanName,
      customerPhone: customerPhoneInput.trim(),
      deliveryGovernorate: cleanGov,
      deliveryAddress: cleanAddress,
      deliveryNotes: deliveryNotesInput.trim() || undefined,
      locationLatLng: mapLocation
        ? { lat: mapLocation.lat, lng: mapLocation.lng }
        : undefined,
      placeId: mapLocation?.placeId,
      mapPlaceLabel: mapLocation?.formattedAddress || mapLocation?.displayName,
      createdAt: 'الآن · تحويل مسجل',
      status: 'paid',
    };

    onPaymentSuccess(tx);
    setCompletedTx(tx);
  };

  const handleClose = () => {
    setCompletedTx(null);
    setErrorMsg('');
    setWalletOtpSent(false);
    setWalletOtp('');
    onClose();
  };

  return (
    <div
      dir="rtl"
      className="absolute inset-0 z-50 bg-[#1B1009]/65 backdrop-blur-[2px] flex items-end justify-center"
    >
      <div className="w-full max-h-[93%] rounded-t-3xl bg-[#FAF6F0] border-t border-[#D8B263]/55 shadow-2xl overflow-y-auto no-scrollbar p-4 pb-6 space-y-3">
        <div className="w-10 h-1 rounded-full bg-[#D7C6AE] mx-auto" />

        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-extrabold text-[#2C1D13]">
              تأكيد الدفع وعنوان التوصيل
            </h3>
            <p className="text-[10.5px] font-semibold text-[#7A593E]">
              إنستا باي · المحافظ الإلكترونية · تحديد الموقع عبر Google Maps
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full bg-[#EFE5D6] flex items-center justify-center text-[#4B2F1D] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {completedTx ? (
          <div className="rounded-2xl bg-white border border-[#C5963F] p-4 text-center space-y-3">
            <div className="w-12 h-12 rounded-full gold-metallic-badge text-[#281509] flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-6.5 h-6.5" />
            </div>

            <div className="space-y-0.5">
              <p className="text-[14.5px] font-extrabold text-[#2C1D13]">
                تم تسجيل الدفع وبيانات التوصيل بنجاح
              </p>
              <p className="text-[11px] font-semibold text-[#6F4D32]">
                رقم العملية:{' '}
                <span className="font-extrabold text-[#2C1D13] tabular-nums">
                  {completedTx.id}
                </span>{' '}
                · مرجع {completedTx.referenceCode}
              </p>
            </div>

            <div className="rounded-xl bg-[#F4ECE0] border border-[#E2D2BA] p-3 text-right text-[11.5px] space-y-1.5 text-[#3B2314]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7A593E]">الطلب:</span>
                <span className="font-extrabold truncate max-w-[190px]">
                  {completedTx.itemTitle}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7A593E]">العميل:</span>
                <span className="font-bold truncate max-w-[190px]">
                  {completedTx.customerName}
                  {completedTx.customerPhone
                    ? ` · ${completedTx.customerPhone}`
                    : ''}
                </span>
              </div>
              {completedTx.deliveryAddress && (
                <div className="pt-1 border-t border-[#DFCEB5]/70 space-y-0.5">
                  <span className="text-[#7A593E] text-[10.5px] block">
                    عنوان التوصيل ({completedTx.deliveryGovernorate}):
                  </span>
                  <p className="font-bold text-[11px] text-[#2C1D13]">
                    {completedTx.deliveryAddress}
                  </p>
                  {completedTx.locationLatLng && (
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span
                        dir="ltr"
                        className="text-[10px] font-semibold text-[#6F4D32] tabular-nums"
                      >
                        {completedTx.locationLatLng.lat.toFixed(5)},{' '}
                        {completedTx.locationLatLng.lng.toFixed(5)}
                      </span>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${completedTx.locationLatLng.lat},${completedTx.locationLatLng.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10.5px] font-extrabold text-[#9A6E24] underline"
                      >
                        عرض على خرائط جوجل
                      </a>
                    </div>
                  )}
                </div>
              )}
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#DFCEB5]/70">
                <span className="text-[#7A593E]">وسيلة الدفع:</span>
                <span className="font-bold">
                  {completedTx.methodLabelAr} ({completedTx.maskedSource})
                </span>
              </div>
              <div className="pt-1.5 border-t border-[#DFCEB5] flex items-center justify-between">
                <span className="font-bold">المبلغ المحول الآن:</span>
                <span className="text-[14px] font-extrabold text-[#2C1D13] tabular-nums">
                  {completedTx.amountPaidEgp.toLocaleString('en-US')} ج.م
                </span>
              </div>
              {completedTx.remainingEgp > 0 && (
                <div className="flex items-center justify-between text-[11px] text-[#7A593E]">
                  <span>المتبقي عند الاستلام والمعاينة:</span>
                  <span className="font-bold text-[#3B2314] tabular-nums">
                    {completedTx.remainingEgp.toLocaleString('en-US')} ج.م
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full h-10.5 rounded-xl wood-brass-cta text-[#F6E1AE] text-[12px] font-extrabold"
            >
              تم · عرض في طلباتي
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitPayment} className="space-y-3">
            {/* Order & Deposit vs Full Selector */}
            <div className="rounded-2xl bg-[#F4ECE0] border border-[#DFC9A8] p-3 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-[#9A6E24] tabular-nums">
                    طلب {target.orderId} · {target.showroomName}
                  </p>
                  <p className="text-[12.5px] font-extrabold text-[#2C1D13] truncate">
                    {target.itemTitle}
                  </p>
                </div>
                <span className="text-[12.5px] font-extrabold text-[#3B2314] tabular-nums shrink-0">
                  {target.totalOrderEgp.toLocaleString('en-US')} ج.م
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setPaymentMode('deposit')}
                  className={`py-2 px-2 rounded-xl border text-right transition-colors ${
                    paymentMode === 'deposit'
                      ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                      : 'bg-white text-[#4B2F1D] border-[#DFCEB5]'
                  }`}
                >
                  <p className="text-[10.5px] font-extrabold whitespace-nowrap">
                    عربون جدية ({depositRate}%)
                  </p>
                  <p className="text-[12px] font-extrabold tabular-nums mt-0.5">
                    {depositAmountEgp.toLocaleString('en-US')} ج.م
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('full')}
                  className={`py-2 px-2 rounded-xl border text-right transition-colors ${
                    paymentMode === 'full'
                      ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                      : 'bg-white text-[#4B2F1D] border-[#DFCEB5]'
                  }`}
                >
                  <p className="text-[10.5px] font-extrabold whitespace-nowrap">
                    كامل المبلغ (100%)
                  </p>
                  <p className="text-[12px] font-extrabold tabular-nums mt-0.5">
                    {target.totalOrderEgp.toLocaleString('en-US')} ج.م
                  </p>
                </button>
              </div>
            </div>

            {/* Customer Details & Delivery Location on Google Maps */}
            <div className="rounded-2xl bg-white border border-[#DFC9A8] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-[12px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#9B6E24]" />
                  <span>بيانات العميل وموقع التوصيل</span>
                </h4>
                <span className="text-[9.5px] font-bold text-[#9A6E24]">
                  مطلوب للتسليم
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#5C3B24] flex items-center gap-1">
                    <User className="w-3 h-3 text-[#9B6E24]" />
                    <span>الاسم الكامل</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customerNameInput}
                    onChange={(e) => setCustomerNameInput(e.target.value)}
                    placeholder="الاسم الثلاثي"
                    className="w-full h-9.5 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#5C3B24] flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#9B6E24]" />
                    <span>رقم الموبايل</span>
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={customerPhoneInput}
                    onChange={(e) => setCustomerPhoneInput(e.target.value)}
                    placeholder="01012345678"
                    className="w-full h-9.5 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] text-left tabular-nums focus:outline-none focus:border-[#B5822D]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10.5px] font-bold text-[#5C3B24] block">
                  المحافظة / المدينة
                </label>
                <select
                  value={governorateInput}
                  onChange={(e) => setGovernorateInput(e.target.value)}
                  aria-label="المحافظة أو المدينة"
                  className="w-full h-9.5 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
                >
                  {GOVERNORATE_PRESETS.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov}
                    </option>
                  ))}
                </select>
              </div>

              {/* Embedded Google Maps Location Picker */}
              <div className="space-y-1 pt-0.5">
                <label className="text-[10.5px] font-extrabold text-[#2C1D13] block">
                  تحديد موقعك على خريطة جوجل (Google Maps)
                </label>
                <GoogleMapLocationPicker
                  value={mapLocation}
                  onChange={handleMapLocationChange}
                  quotaExceeded={mapsQuotaExceeded}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10.5px] font-bold text-[#5C3B24] block">
                  العنوان التفصيلي (الشارع، رقم العمارة، الدور، الشقة)
                </label>
                <input
                  type="text"
                  required
                  value={streetAddressInput}
                  onChange={(e) => setStreetAddressInput(e.target.value)}
                  placeholder="مثال: 15 شارع التسعين الشمالي، الدور الرابع، شقة 8"
                  className="w-full h-9.5 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
                />
              </div>

              <input
                type="text"
                value={deliveryNotesInput}
                onChange={(e) => setDeliveryNotesInput(e.target.value)}
                placeholder="ملاحظات لمندوب الشحن أو أقرب معلم مميز (اختياري)"
                className="w-full h-9 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11px] font-semibold text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
              />
            </div>

            {/* 2 Payment Method Tabs: InstaPay & E-Wallets */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMethod('instapay');
                  setErrorMsg('');
                }}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                  method === 'instapay'
                    ? 'bg-white border-[#4B1D78] ring-1 ring-[#4B1D78]'
                    : 'bg-[#F3EADF] border-[#DFCEB5]'
                }`}
              >
                <InstaPayLogo className="w-6 h-6 shrink-0" />
                <span className="text-[11.5px] font-extrabold text-[#2C1D13] whitespace-nowrap">
                  إنستا باي (InstaPay)
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMethod('wallet');
                  setErrorMsg('');
                }}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                  method === 'wallet'
                    ? 'bg-white border-[#C5963F] ring-1 ring-[#C5963F]'
                    : 'bg-[#F3EADF] border-[#DFCEB5]'
                }`}
              >
                <span className="w-6 h-6 rounded-lg bg-[#3B2314] text-[#F5DFA7] flex items-center justify-center shrink-0">
                  <Smartphone className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11.5px] font-extrabold text-[#2C1D13] whitespace-nowrap">
                  المحافظ الإلكترونية
                </span>
              </button>
            </div>

            {/* Method 1: InstaPay */}
            {method === 'instapay' && (
              <div className="rounded-2xl bg-white border border-[#DFC9A8] p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <InstaPayLogo className="w-7 h-7 shrink-0" />
                    <div>
                      <p className="text-[12px] font-extrabold text-[#2C1D13]">
                        الدفع عبر InstaPay
                      </p>
                      <p className="text-[10px] text-[#7A593E]">
                        حوّل المبلغ مباشرة لحساب مالك المنصة على إنستا باي
                      </p>
                    </div>
                  </div>
                  <Zap className="w-4 h-4 text-[#4B1D78]" />
                </div>

                <div className="rounded-xl bg-[#F6F1FA] border border-[#DFCFF0] p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-[#5C3A82]">
                      عنوان الاستلام الرسمي (IPA):
                    </p>
                    <p
                      dir="ltr"
                      className="text-[12px] font-extrabold text-[#2E114D] truncate"
                    >
                      {paymentSettings.instapayHandle}
                    </p>
                    <p className="text-[10px] text-[#6B4A8D] truncate">
                      {paymentSettings.instapayHolderName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('ipa', paymentSettings.instapayHandle)
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-[#4B1D78] text-white text-[10px] font-bold flex items-center gap-1 shrink-0 whitespace-nowrap"
                  >
                    {copiedKey === 'ipa' ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>نسخ</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-[#4B2F1D] block">
                    حسابك على إنستا باي أو رقم الموبايل المرتبط
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={ipaAddress}
                    onChange={(e) => setIpaAddress(e.target.value)}
                    placeholder="username@instapay أو 01012345678"
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[12px] font-bold text-[#2C1D13] text-left focus:outline-none focus:border-[#4B1D78]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-[#7A593E] block">
                    رقم مرجع التحويل (اختياري بعد التحويل من تطبيق إنستا باي)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={ipaRef}
                    onChange={(e) => setIpaRef(e.target.value)}
                    placeholder="IPN-7482910"
                    className="w-full h-9 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-semibold text-[#2C1D13] text-left tabular-nums focus:outline-none focus:border-[#4B1D78]"
                  />
                </div>
              </div>
            )}

            {/* Method 2: Electronic Wallets */}
            {method === 'wallet' && (
              <div className="rounded-2xl bg-white border border-[#DFC9A8] p-3 space-y-2.5">
                <p className="text-[11.5px] font-extrabold text-[#2C1D13]">
                  اختر المحفظة الإلكترونية
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {WALLET_PROVIDERS.map((wp) => {
                    const active = wp.id === walletProvider;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => setWalletProvider(wp.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold border flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                            : 'bg-[#FAF6F0] text-[#4B2F1D] border-[#DFCEB5]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: wp.accentBg }}
                        />
                        <span>{wp.nameAr}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-[#F4ECE0] border border-[#E2D2BA] p-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold text-[#7A593E]">
                      رقم محفظة الاستلام ({selectedWalletObj.nameAr}):
                    </p>
                    <p
                      dir="ltr"
                      className="text-[13px] font-extrabold text-[#2C1D13] tabular-nums"
                    >
                      {paymentSettings.walletNumber}
                    </p>
                    <p className="text-[10px] text-[#6F4D32]">
                      باسم: {paymentSettings.walletHolderName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('wallet', paymentSettings.walletNumber)
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-[#3B2314] text-[#F5DFA7] text-[10px] font-bold flex items-center gap-1 shrink-0 whitespace-nowrap"
                  >
                    {copiedKey === 'wallet' ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>نسخ الرقم</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-[#4B2F1D] block">
                    رقم محفظتك ({selectedWalletObj.nameAr})
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="tel"
                      dir="ltr"
                      inputMode="numeric"
                      value={walletMobile}
                      onChange={(e) => setWalletMobile(e.target.value)}
                      placeholder="01012345678"
                      className="flex-1 h-10 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[12.5px] font-bold text-[#2C1D13] text-left tabular-nums focus:outline-none focus:border-[#B5822D]"
                    />
                    <button
                      type="button"
                      onClick={handleSendWalletOtp}
                      className="px-3 h-10 rounded-xl bg-[#F4EBD9] border border-[#C5963F] text-[#3B2314] text-[10.5px] font-extrabold whitespace-nowrap"
                    >
                      {walletOtpSent ? 'إعادة الإرسال' : 'إرسال كود التأكيد'}
                    </button>
                  </div>
                </div>

                {walletOtpSent && (
                  <div className="space-y-1">
                    <label className="text-[10.5px] font-bold text-[#7A593E] block">
                      كود تأكيد المحفظة (OTP التجريبي: 4821)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={6}
                      value={walletOtp}
                      onChange={(e) => setWalletOtp(e.target.value)}
                      placeholder="4821"
                      className="w-full h-9.5 px-3 rounded-xl bg-[#FAF6F0] border border-[#C5963F] text-[13px] font-extrabold text-center tracking-widest text-[#2C1D13] tabular-nums"
                    />
                  </div>
                )}
              </div>
            )}

            {errorMsg && (
              <p className="text-[11px] font-bold text-[#9E2A2B] bg-[#FCECEC] border border-[#F2C6C6] rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-11.5 rounded-2xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12.5px] font-extrabold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all tabular-nums"
            >
              <Lock className="w-4 h-4" />
              <span>
                تأكيد البيانات وتحويل {amountToPay.toLocaleString('en-US')} ج.م
              </span>
            </button>

            <p className="text-[10px] text-center text-[#7A593E] flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9B6E24]" />
              <span>تحويل مباشر وموثق لحساب المنصة الرسمي</span>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

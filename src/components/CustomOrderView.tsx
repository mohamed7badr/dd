import React, { useState, useRef } from 'react';
import {
  Factory,
  Upload,
  X,
  CheckCircle2,
  Ruler,
  MapPin,
  Phone,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { CustomFactoryOrder } from '../data/damiettaData';
import type { AuthSession } from './PhoneLoginScreen';

interface CustomOrderViewProps {
  session: AuthSession | null;
  onSubmitCustomOrder: (order: CustomFactoryOrder) => void;
  onBackHome: () => void;
  onViewInActivity: () => void;
  onPayForOrder?: (order: CustomFactoryOrder) => void;
}

const PIECE_TYPES = [
  'غرفة نوم كاملة',
  'صالون مدهب / نيو كلاسيك',
  'سفرة كاملة',
  'أنتريه / ركنة',
  'دولاب / وحدة مخصوصة',
];

const WOOD_OPTIONS = [
  'زان أحمر مبخر',
  'زان روماني',
  'أرو طبيعي',
  'كونتر جود وود',
];

const FINISH_OPTIONS = [
  'دوكو أفران',
  'أستر طبيعي',
  'تذهيب أنتيك',
  'لاكيه مط',
];

export const CustomOrderView: React.FC<CustomOrderViewProps> = ({
  session,
  onSubmitCustomOrder,
  onBackHome,
  onViewInActivity,
  onPayForOrder,
}) => {
  const [pieceType, setPieceType] = useState(PIECE_TYPES[0]);
  const [dimensions, setDimensions] = useState('');
  const [woodType, setWoodType] = useState(WOOD_OPTIONS[0]);
  const [finishType, setFinishType] = useState(FINISH_OPTIONS[0]);
  const [budgetEgp, setBudgetEgp] = useState('');
  const [city, setCity] = useState('القاهرة / الجيزة');
  const [customerName, setCustomerName] = useState(
    session?.displayName ?? ''
  );
  const [customerPhone, setCustomerPhone] = useState(
    session?.phoneNormalized || ''
  );
  const [notes, setNotes] = useState('');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] =
    useState<CustomFactoryOrder | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferenceImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dimensions.trim()) {
      setErrorMsg('يرجى كتابة المقاسات المطلوبة أو وصف القطعة.');
      return;
    }
    if (!customerPhone.trim()) {
      setErrorMsg('يرجى إدخال رقم الموبايل للتواصل وتحديد موعد مع المصنع.');
      return;
    }

    setErrorMsg('');
    const formattedBudget = budgetEgp.trim()
      ? `${Number(budgetEgp.replace(/\D/g, '') || 0).toLocaleString('en-US')} ج.م`
      : 'حسب تسعير المصنع';

    const newOrder: CustomFactoryOrder = {
      id: `#CM-${Math.floor(3000 + Math.random() * 6999)}`,
      pieceType,
      dimensions: dimensions.trim(),
      woodType,
      finishType,
      budgetEgp: formattedBudget,
      city,
      customerName: customerName.trim() || 'عميل دمياط',
      customerPhone: customerPhone.trim(),
      notes: notes.trim(),
      referenceImage,
      createdAt: 'الآن · بانتظار ربط المصنع',
      status: 'new',
    };

    onSubmitCustomOrder(newOrder);
    setSubmittedOrder(newOrder);
  };

  if (submittedOrder) {
    return (
      <div dir="rtl" className="space-y-3.5 pb-4">
        <div className="rounded-3xl bg-white border border-[#C5963F] p-5 text-center space-y-3 shadow-sm">
          <div className="w-14 h-14 rounded-full gold-metallic-badge text-[#281509] flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 className="w-7.5 h-7.5" />
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-extrabold text-[#9A6E24]">
              تم استلام طلب العمولة · {submittedOrder.id}
            </p>
            <h2 className="text-[16px] font-extrabold text-[#2C1D13]">
              جاري توصيلك بالمصنع المباشر في دمياط
            </h2>
            <p className="text-[11.5px] leading-relaxed text-[#6F4D32]">
              سيراجع فريقنا مواصفاتك ويوصلك مباشرة بمصنع متخصص في دمياط لتأكيد
              السعر ومدة التصنيع وعينات الخشب.
            </p>
          </div>

          <div className="rounded-2xl bg-[#F4ECE0] border border-[#E2D2BA] p-3 text-right text-[11.5px] space-y-1">
            <p className="font-extrabold text-[#2C1D13]">
              {submittedOrder.pieceType}
            </p>
            <p className="text-[#5C3B24]">
              المقاسات: {submittedOrder.dimensions}
            </p>
            <p className="text-[#5C3B24]">
              الخامة: {submittedOrder.woodType} · {submittedOrder.finishType}
            </p>
            <p className="font-bold text-[#9A6E24] tabular-nums">
              الميزانية: {submittedOrder.budgetEgp}
            </p>
          </div>

          {onPayForOrder && (
            <button
              type="button"
              onClick={() => onPayForOrder(submittedOrder)}
              className="w-full h-10.5 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12px] font-extrabold"
            >
              دفع عربون التصنيع (إنستا باي · محفظة إلكترونية)
            </button>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onViewInActivity}
              className="h-10 rounded-xl bg-[#F4ECE0] border border-[#DFCEB5] text-[#3B2314] text-[11.5px] font-extrabold"
            >
              متابعة في طلباتي
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedOrder(null);
                setDimensions('');
                setNotes('');
                setReferenceImage(null);
              }}
              className="h-10 rounded-xl border border-[#3B2314]/35 text-[#3B2314] text-[11.5px] font-bold"
            >
              طلب قطعة أخرى
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-3 pb-4">
      {/* Header Banner */}
      <div className="rounded-2xl bg-[#3B2314] text-[#FAF6F0] p-3.5 border border-[#D8B263]/45 space-y-1.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#D8B263]/20 border border-[#D8B263]/50 flex items-center justify-center text-[#F5DFA7] shrink-0">
              <Factory className="w-4.5 h-4.5" />
            </span>
            <div>
              <h2 className="text-[14px] font-extrabold">
                العمولة · تصنيع خاص بالمصنع
              </h2>
              <p className="text-[10.5px] text-[#EBD6AE]">
                نوصلك مباشرة بأفضل مصانع دمياط بدون وسطاء
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackHome}
            aria-label="العودة"
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#F5DFA7] hover:bg-white/20"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* 1. Piece Type */}
        <div className="rounded-2xl bg-white border border-[#E2D2BA] p-3 space-y-2">
          <p className="text-[12px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#9B6E24]" />
            <span>ما القطعة التي تريد تصنيعها عمولة؟</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PIECE_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setPieceType(type)}
                className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold border transition-colors ${
                  pieceType === type
                    ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                    : 'bg-[#FAF6F0] text-[#5C3B24] border-[#DFCEB5]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Upload Inspiration / Design Photo */}
        <div className="rounded-2xl bg-white border border-[#E2D2BA] p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold text-[#2C1D13]">
              صورة أو رسمة التصميم المطلوب (اختياري)
            </span>
            {referenceImage && (
              <button
                type="button"
                onClick={() => setReferenceImage(null)}
                className="text-[10.5px] font-bold text-[#9E2A2B] flex items-center gap-0.5"
              >
                <X className="w-3 h-3" />
                <span>حذف</span>
              </button>
            )}
          </div>

          {referenceImage ? (
            <div className="relative h-28 rounded-xl overflow-hidden border border-[#DFCEB5]">
              <img
                src={referenceImage}
                alt="صورة التصميم المطلوب"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-14 rounded-xl border border-dashed border-[#C7AD8B] bg-[#FAF6F0] flex items-center justify-center gap-2 text-[11.5px] font-bold text-[#6F4D32] hover:border-[#B5822D] transition-colors"
            >
              <Upload className="w-4 h-4 text-[#9B6E24]" />
              <span>ارفع صورة الموديل لتسعيره من المصنع</span>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>

        {/* 3. Dimensions, Wood & Finish */}
        <div className="rounded-2xl bg-[#F4ECE0] border border-[#DFC9A8] p-3 space-y-2.5">
          <div className="space-y-1">
            <label className="text-[11.5px] font-extrabold text-[#2C1D13] flex items-center gap-1">
              <Ruler className="w-3.5 h-3.5 text-[#9B6E24]" />
              <span>المقاسات والأبعاد المطلوبة</span>
            </label>
            <input
              type="text"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              placeholder="مثال: دولاب 260 سم عرض × 220 ارتفاع + سرير 180 سم"
              className="w-full h-10 px-3 rounded-xl bg-white border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
            />
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-bold text-[#5C3B24]">نوع الخشب:</p>
            <div className="flex flex-wrap gap-1.5">
              {WOOD_OPTIONS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWoodType(w)}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border ${
                    woodType === w
                      ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                      : 'bg-white text-[#4B2F1D] border-[#DFCEB5]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-bold text-[#5C3B24]">التشطيب:</p>
            <div className="flex flex-wrap gap-1.5">
              {FINISH_OPTIONS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFinishType(f)}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border ${
                    finishType === f
                      ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                      : 'bg-white text-[#4B2F1D] border-[#DFCEB5]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Budget, City & Contact */}
        <div className="rounded-2xl bg-white border border-[#E2D2BA] p-3 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={budgetEgp}
                onChange={(e) => setBudgetEgp(e.target.value)}
                placeholder="الميزانية التقريبية"
                className="w-full h-9.5 pr-2.5 pl-8 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] tabular-nums focus:outline-none focus:border-[#B5822D]"
              />
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#8A6743]">
                ج.م
              </span>
            </div>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-[#9B6E24] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="المحافظة"
                className="w-full h-9.5 pr-8 pl-2 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="الاسم"
              className="h-9.5 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
            />
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-[#9B6E24] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                inputMode="numeric"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="رقم الموبايل"
                className="w-full h-9.5 pr-8 pl-2 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] tabular-nums focus:outline-none focus:border-[#B5822D]"
              />
            </div>
          </div>

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="أي تفاصيل إضافية (لون القماش، تقسيمة الدولاب، موعد التسليم)..."
            className="w-full p-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11px] font-medium text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
          />
        </div>

        {errorMsg && (
          <p className="text-[11px] font-bold text-[#9E2A2B] bg-[#FCECEC] border border-[#F2C6C6] rounded-xl px-3 py-2">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          className="w-full h-11.5 rounded-2xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12.5px] font-extrabold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all"
        >
          <Factory className="w-4 h-4" />
          <span>إرسال الطلب والتوصيل بالمصنع المباشر</span>
        </button>
      </form>
    </div>
  );
};

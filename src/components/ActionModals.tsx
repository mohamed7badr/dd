import React, { useState } from 'react';
import { X, Calendar, Clock, CheckCircle2, MapPin, Ruler } from 'lucide-react';
import {
  FurnitureProduct,
  WOOD_FINISH_OPTIONS,
  FABRIC_OPTIONS,
} from '../data/damiettaData';
import { BookingRecord, OrderRecord } from './HomeScreen';

interface BookingSheetProps {
  isOpen: boolean;
  onClose: () => void;
  productTitle: string;
  showroomTag: string;
  onConfirmBooking: (record: BookingRecord) => void;
}

export const BookingSheet: React.FC<BookingSheetProps> = ({
  isOpen,
  onClose,
  productTitle,
  showroomTag,
  onConfirmBooking,
}) => {
  const [selectedDate, setSelectedDate] = useState('غداً · ١١ ديسمبر');
  const [selectedSlot, setSelectedSlot] = useState('4:00 عصراً');
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);

  if (!isOpen) return null;

  const dates = ['غداً · ١١ ديسمبر', 'السبت · ١٣ ديسمبر', 'الاثنين · ١٥ ديسمبر'];
  const slots = ['11:00 صباحاً', '4:00 عصراً', '8:00 مساءً'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: BookingRecord = {
      id: `VS-${Math.floor(1000 + Math.random() * 8999)}`,
      productTitle,
      showroomTag,
      date: selectedDate,
      timeSlot: selectedSlot,
      customerName: visitorName.trim() || 'ضيف دمياط',
    };
    onConfirmBooking(record);
    setConfirmed(record);
  };

  const handleResetAndClose = () => {
    setConfirmed(null);
    onClose();
  };

  return (
    <div
      dir="rtl"
      className="absolute inset-0 z-50 bg-[#1B1009]/60 backdrop-blur-[2px] flex items-end justify-center"
    >
      <div className="w-full max-h-[90%] rounded-t-3xl bg-[#FAF6F0] border-t border-[#D8B263]/50 shadow-2xl overflow-y-auto no-scrollbar p-4 pb-6 space-y-3.5">
        <div className="w-10 h-1 rounded-full bg-[#D7C6AE] mx-auto" />

        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-extrabold text-[#2C1D13]">
            حجز معاينة بالمعرض
          </h3>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full bg-[#EFE5D6] flex items-center justify-center text-[#4B2F1D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmed ? (
          <div className="rounded-2xl bg-white border border-[#C5963F] p-4 text-center space-y-2.5">
            <CheckCircle2 className="w-10 h-10 text-[#9B6E24] mx-auto" />
            <p className="text-[14px] font-extrabold text-[#2C1D13]">
              تم تأكيد موعد المعاينة بنجاح
            </p>
            <p className="text-[11.5px] text-[#6F4D32]">
              كود الحجز:{' '}
              <span className="font-bold text-[#2C1D13] tabular-nums">
                {confirmed.id}
              </span>
            </p>
            <div className="rounded-xl bg-[#F4ECE0] p-2.5 text-right text-[11.5px] space-y-1 text-[#4B2F1D]">
              <p className="font-bold">{confirmed.productTitle}</p>
              <p>{confirmed.showroomTag}</p>
              <p className="font-semibold text-[#9A6E24] tabular-nums">
                {confirmed.date} · {confirmed.timeSlot}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="w-full h-10 rounded-xl wood-brass-cta text-[#F6E1AE] text-[12px] font-bold"
            >
              تم
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="rounded-xl bg-[#F2E9DB] border border-[#E2D2BA] p-2.5 text-[11.5px] space-y-1">
              <p className="font-bold text-[#2C1D13]">{productTitle}</p>
              <p className="text-[#6F4D32] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#B5822D] shrink-0" />
                <span>{showroomTag}</span>
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11.5px] font-bold text-[#4B2F1D] flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#9B6E24]" />
                <span>اختر اليوم المناسب</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {dates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDate(d)}
                    className={`py-2 px-1.5 rounded-xl text-[10.5px] font-bold border transition-colors ${
                      selectedDate === d
                        ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                        : 'bg-white text-[#4B2F1D] border-[#DFCEB5]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11.5px] font-bold text-[#4B2F1D] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#9B6E24]" />
                <span>ميعاد الزيارة</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {slots.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSlot(s)}
                    className={`py-2 px-1.5 rounded-xl text-[10.5px] font-bold border tabular-nums transition-colors ${
                      selectedSlot === s
                        ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                        : 'bg-white text-[#4B2F1D] border-[#DFCEB5]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="الاسم الكامل"
                className="h-10 px-3 rounded-xl bg-white border border-[#DFCEB5] text-[12px] text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
              />
              <input
                type="tel"
                required
                value={visitorPhone}
                onChange={(e) => setVisitorPhone(e.target.value)}
                placeholder="رقم الموبايل"
                className="h-10 px-3 rounded-xl bg-white border border-[#DFCEB5] text-[12px] text-[#2C1D13] focus:outline-none focus:border-[#B5822D]"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12.5px] font-extrabold"
            >
              تأكيد حجز المعاينة مجاناً
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

interface OrderCustomizeSheetProps {
  isOpen: boolean;
  onClose: () => void;
  product: FurnitureProduct;
  showroomName?: string;
  commissionRate?: number;
  onConfirmOrder: (order: OrderRecord) => void;
  onProceedToPay?: (order: OrderRecord, totalEgpNum: number) => void;
}

export const OrderCustomizeSheet: React.FC<OrderCustomizeSheetProps> = ({
  isOpen,
  onClose,
  product,
  showroomName,
  commissionRate = 5,
  onConfirmOrder,
  onProceedToPay,
}) => {
  const [woodId, setWoodId] = useState(WOOD_FINISH_OPTIONS[0].id);
  const [fabricId, setFabricId] = useState(FABRIC_OPTIONS[0].id);
  const [dimensionOption, setDimensionOption] = useState('المقاس القياسي (280 سم)');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  if (!isOpen) return null;

  const selectedWood =
    WOOD_FINISH_OPTIONS.find((w) => w.id === woodId) ?? WOOD_FINISH_OPTIONS[0];
  const selectedFabric =
    FABRIC_OPTIONS.find((f) => f.id === fabricId) ?? FABRIC_OPTIONS[0];

  const dimensionExtra = dimensionOption.includes('300') ? 4500 : 0;
  const totalEgpNum =
    product.priceEgp +
    selectedWood.extraPrice +
    selectedFabric.extraPrice +
    dimensionExtra;
  const totalFormatted = `${totalEgpNum.toLocaleString('en-US')} ج.م`;

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const record: OrderRecord = {
      id: `#DM-${Math.floor(2000 + Math.random() * 7999)}`,
      productTitle: product.titleAr,
      woodFinish: selectedWood.labelAr,
      fabricFinish: selectedFabric.labelAr,
      totalEgp: totalFormatted,
      totalEgpNum,
      showroomId: product.showroomId,
      showroomName: showroomName || product.showroomTag.split(' - ')[0],
      paymentStatus: 'unpaid',
    };
    onConfirmOrder(record);
    setConfirmedOrder(record);
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    onClose();
  };

  return (
    <div
      dir="rtl"
      className="absolute inset-0 z-50 bg-[#1B1009]/60 backdrop-blur-[2px] flex items-end justify-center"
    >
      <div className="w-full max-h-[92%] rounded-t-3xl bg-[#FAF6F0] border-t border-[#D8B263]/50 shadow-2xl overflow-y-auto no-scrollbar p-4 pb-6 space-y-3.5">
        <div className="w-10 h-1 rounded-full bg-[#D7C6AE] mx-auto" />

        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-extrabold text-[#2C1D13]">
            طلب وتخصيص الخامات
          </h3>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full bg-[#EFE5D6] flex items-center justify-center text-[#4B2F1D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="rounded-2xl bg-white border border-[#C5963F] p-4 text-center space-y-2.5">
            <CheckCircle2 className="w-10 h-10 text-[#9B6E24] mx-auto" />
            <p className="text-[14px] font-extrabold text-[#2C1D13]">
              تم تسجيل طلب التصنيع المخصص
            </p>
            <p className="text-[11.5px] text-[#6F4D32]">
              رقم الطلب:{' '}
              <span className="font-bold text-[#2C1D13] tabular-nums">
                {confirmedOrder.id}
              </span>
              {' · '}عمولة المنصة {commissionRate}%
            </p>
            <div className="rounded-xl bg-[#F4ECE0] p-2.5 text-right text-[11.5px] space-y-1 text-[#4B2F1D]">
              <p className="font-bold">{confirmedOrder.productTitle}</p>
              <p>لون الخشب: {confirmedOrder.woodFinish}</p>
              <p>التنجيد: {confirmedOrder.fabricFinish}</p>
              <p className="font-extrabold text-[#3B2314] tabular-nums">
                الإجمالي: {confirmedOrder.totalEgp}
              </p>
            </div>
            {onProceedToPay && (
              <button
                type="button"
                onClick={() => {
                  const orderToPay = confirmedOrder;
                  setConfirmedOrder(null);
                  onClose();
                  onProceedToPay(orderToPay, orderToPay.totalEgpNum ?? totalEgpNum);
                }}
                className="w-full h-10.5 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12px] font-extrabold"
              >
                ادفع الآن (إنستا باي · محفظة إلكترونية)
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="w-full h-9.5 rounded-xl border border-[#DFCEB5] text-[#4B2F1D] text-[11.5px] font-bold"
            >
              حفظ والدفع لاحقاً بالمعرض
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="space-y-3">
            {/* Wood Finish Swatches */}
            <div className="space-y-1.5">
              <p className="text-[12px] font-bold text-[#4B2F1D]">
                درجة دهان الخشب الزان
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {WOOD_FINISH_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWoodId(opt.id)}
                    className={`p-2 rounded-xl border text-right flex items-center gap-2 transition-colors ${
                      woodId === opt.id
                        ? 'bg-white border-[#C5963F] ring-1 ring-[#C5963F]'
                        : 'bg-[#F3EADF] border-[#DFCEB5]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-black/20"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    <span className="text-[10.5px] font-bold text-[#2C1D13] truncate">
                      {opt.labelAr}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Fabric Swatches */}
            <div className="space-y-1.5">
              <p className="text-[12px] font-bold text-[#4B2F1D]">
                خامة التنجيد الفاخرة
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {FABRIC_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFabricId(opt.id)}
                    className={`p-2 rounded-xl border text-right flex items-center gap-2 transition-colors ${
                      fabricId === opt.id
                        ? 'bg-white border-[#C5963F] ring-1 ring-[#C5963F]'
                        : 'bg-[#F3EADF] border-[#DFCEB5]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-black/15"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    <span className="text-[10.5px] font-bold text-[#2C1D13] truncate">
                      {opt.labelAr}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Dimension Adjustment */}
            <div className="space-y-1.5">
              <p className="text-[12px] font-bold text-[#4B2F1D] flex items-center gap-1">
                <Ruler className="w-3.5 h-3.5 text-[#9B6E24]" />
                <span>تخصيص الأبعاد</span>
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {['المقاس القياسي (280 سم)', 'مقاس خاص (300 سم)'].map(
                  (dim) => (
                    <button
                      key={dim}
                      type="button"
                      onClick={() => setDimensionOption(dim)}
                      className={`py-2 px-2 rounded-xl text-[10.5px] font-bold border transition-colors ${
                        dimensionOption === dim
                          ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                          : 'bg-white text-[#4B2F1D] border-[#DFCEB5]'
                      }`}
                    >
                      {dim}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Live Price Summary */}
            <div className="rounded-xl bg-[#EFE5D6] border border-[#DEC9A8] px-3 py-2.5 flex items-center justify-between">
              <span className="text-[12px] font-bold text-[#5C3B24]">
                السعر المقدر بالتخصيص
              </span>
              <span className="text-[15px] font-extrabold text-[#2C1D13] tabular-nums">
                {totalFormatted}
              </span>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12.5px] font-extrabold"
            >
              إرسال طلب التخصيص لورش دمياط
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

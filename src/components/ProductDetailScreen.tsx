import React, { useState } from 'react';
import {
  Check,
  MapPin,
  Heart,
  ChevronRight,
  ShieldCheck,
  Layers,
  Sparkles,
  Star,
  MessageSquareQuote,
  Smartphone,
} from 'lucide-react';
import {
  FurnitureProduct,
  ShowroomItem,
  ShowroomReview,
  getShowroomRatingStats,
} from '../data/damiettaData';
import {
  BespokeFurnitureIllustration,
  InstaPayLogo,
} from './DamiettaIcons';

interface ProductDetailScreenProps {
  product: FurnitureProduct;
  showroom?: ShowroomItem;
  reviews?: ShowroomReview[];
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onOpenBookingModal: () => void;
  onOpenOrderModal: () => void;
  onOpenPaymentModal?: () => void;
  onOpenShowroomReviews?: (showroom: ShowroomItem) => void;
  onBackMobile?: () => void;
  showBackOnMobile?: boolean;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  product,
  showroom,
  reviews = [],
  isFavorite,
  onToggleFavorite,
  onOpenBookingModal,
  onOpenOrderModal,
  onOpenPaymentModal,
  onOpenShowroomReviews,
  onBackMobile,
  showBackOnMobile = false,
}) => {
  const [imageError, setImageError] = useState(false);
  const showroomStats = showroom
    ? getShowroomRatingStats(showroom, reviews)
    : null;
  const showroomReviews = showroom
    ? reviews.filter((r) => r.showroomId === showroom.id)
    : [];
  const latestReview = showroomReviews[0];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#FAF6F0] text-[#2C1D13] relative">
      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-24">
        {/* Cinematic Top Product Photo */}
        <div className="relative h-[250px] w-full bg-[#3A2214] overflow-hidden">
          {product.image && !imageError ? (
            <img
              key={product.id}
              src={product.image}
              alt={product.titleAr}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <BespokeFurnitureIllustration
              type={
                product.category === 'kids'
                  ? 'kids'
                  : product.category === 'white_wood'
                    ? 'white_wood'
                    : 'living'
              }
              titleAr={product.titleAr}
            />
          )}

          {/* Cinematic Top & Bottom Contrast Scrims */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />

          {/* Floating Controls Top */}
          <div className="absolute top-3 inset-x-3.5 flex items-center justify-between z-10">
            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
              className="w-10 h-10 rounded-full bg-white/88 backdrop-blur-md flex items-center justify-center shadow-md hover:bg-white transition-colors"
            >
              <Heart
                className={`w-4.5 h-4.5 ${
                  isFavorite
                    ? 'fill-[#B5822D] text-[#B5822D]'
                    : 'text-[#3B2314]'
                }`}
              />
            </button>

            {showBackOnMobile && onBackMobile ? (
              <button
                type="button"
                onClick={onBackMobile}
                aria-label="العودة للرئيسية"
                className="w-10 h-10 rounded-full bg-white/88 backdrop-blur-md flex items-center justify-center shadow-md hover:bg-white transition-colors text-[#3B2314]"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-[#2A170B]/70 backdrop-blur-md text-[10px] font-semibold text-[#F5DFA7] border border-[#D4AF63]/35">
                {product.subtitleEn}
              </span>
            )}
          </div>

          {/* Golden Verified & Inspected Badge on Image */}
          <div
            dir="rtl"
            className="absolute bottom-3 right-3.5 gold-metallic-badge text-[#281509] px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-[0_8px_18px_rgba(0,0,0,0.35)] border border-[#FFF2CA]/70"
          >
            <span className="w-4 h-4 rounded-full bg-[#281509] text-[#F5DFA7] flex items-center justify-center shrink-0">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </span>
            <span className="text-[11px] font-extrabold tracking-tight whitespace-nowrap">
              {product.verifiedLabel}
            </span>
          </div>
        </div>

        {/* Product Info Section */}
        <div dir="rtl" className="px-4 pt-3.5 space-y-3.5">
          {/* Title + Bold EGP Price */}
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-[17.5px] font-extrabold text-[#26170E] leading-snug">
              {product.titleAr}
            </h2>
            <div className="shrink-0 text-left">
              <span className="text-[17px] font-extrabold text-[#3B2314] tabular-nums whitespace-nowrap">
                {product.priceFormatted}
              </span>
            </div>
          </div>

          {/* Showroom Location Tag + Live Rating */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#6F4D32]">
              <MapPin className="w-4 h-4 text-[#B5822D] shrink-0" />
              <span className="leading-snug">{product.showroomTag}</span>
            </div>

            {showroom && showroomStats && onOpenShowroomReviews && (
              <button
                type="button"
                onClick={() => onOpenShowroomReviews(showroom)}
                className="w-full rounded-xl bg-[#F4ECE0] border border-[#DFC9A8] px-3 py-2 flex items-center justify-between gap-2 hover:border-[#B88B3A] transition-colors"
              >
                <span className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#2C1D13] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#C5963F] text-[#C5963F]" />
                  <span>{showroomStats.formatted}</span>
                  <span className="font-semibold text-[#7A593E]">
                    ({showroomStats.count} تجربة عميل)
                  </span>
                </span>
                <span className="text-[11px] font-bold text-[#9A6E24] whitespace-nowrap">
                  عرض التجارب وإضافة تقييم
                </span>
              </button>
            )}
          </div>

          {/* Technical Specifications Card in Arabic */}
          <section
            aria-label="المواصفات الفنية"
            className="rounded-2xl bg-[#F4ECE0] border border-[#DFC9A8] p-3.5 shadow-[0_6px_18px_-12px_rgba(59,35,20,0.28)]"
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E3D1B6]">
              <div className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#9B6E24]" />
                <h3 className="text-[13.5px] font-extrabold text-[#2C1D13]">
                  المواصفات الفنية
                </h3>
              </div>
              <span className="text-[10.5px] font-semibold text-[#8A6743]">
                صناعة دمياط الأصلية
              </span>
            </div>

            <dl className="divide-y divide-[#E7D8C2]">
              {product.specs.map((spec) => (
                <div
                  key={spec.labelAr}
                  className="py-2 first:pt-0.5 last:pb-0.5 flex items-baseline justify-between gap-3 text-[12px]"
                >
                  <dt className="font-semibold text-[#7A593E] shrink-0">
                    {spec.labelAr}:
                  </dt>
                  <dd className="font-bold text-[#2C1D13] text-left tabular-nums">
                    {spec.valueAr}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Craftsmanship Assurance Strip */}
          <div className="rounded-2xl bg-white border border-[#E6D9C6] p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11.5px] font-bold text-[#3B2314]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#B5822D]" />
                <span>جودة موثقة من ورش دمياط</span>
              </span>
              <span className="flex items-center gap-1 text-[#9A6E24]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>متاح التخصيص</span>
              </span>
            </div>
            <p className="text-[11.5px] leading-relaxed text-[#6D5037]">
              {product.craftsmanNoteAr}
            </p>
          </div>

          {/* Direct Digital Payment Platforms Card: InstaPay · E-Wallets */}
          <div className="rounded-2xl bg-[#F4ECE0] border border-[#D8B263]/65 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-[#9B6E24] shrink-0" />
                <span className="text-[12px] font-extrabold text-[#2C1D13]">
                  منصات الدفع المباشر المتاحة
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <InstaPayLogo className="w-4.5 h-4.5" />
                <span className="text-[10px] font-extrabold text-[#4B1D78]">
                  InstaPay
                </span>
              </div>
            </div>

            <p className="text-[10.5px] text-[#6F4D32] leading-relaxed">
              ادفع كامل المبلغ أو عربون جدية 20% بالتحويل المباشر عبر{' '}
              <span className="font-bold text-[#2C1D13]">إنستا باي</span> أو{' '}
              <span className="font-bold text-[#2C1D13]">
                المحافظ الإلكترونية (فودافون / أورنج / اتصالات كاش / وي باي)
              </span>
              .
            </p>

            {onOpenPaymentModal && (
              <button
                type="button"
                onClick={onOpenPaymentModal}
                className="w-full h-9.5 rounded-xl bg-white border border-[#C5963F] text-[#3B2314] text-[11.5px] font-extrabold hover:bg-[#FAF6F0] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#9B6E24]" />
                <span>دفع مباشر (إنستا باي · محفظة إلكترونية)</span>
              </button>
            )}
          </div>

          {/* Latest Customer Experience Card for this Showroom */}
          {latestReview && showroom && onOpenShowroomReviews && (
            <div className="rounded-2xl bg-[#F5EBDA]/75 border border-[#DFC9A8] p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#3B2314]">
                  <MessageSquareQuote className="w-4 h-4 text-[#9B6E24]" />
                  <span>تجربة عميل مع المعرض</span>
                </span>
                <span className="flex items-center gap-0.5 text-[11px] font-extrabold text-[#9A6E24] tabular-nums">
                  <Star className="w-3 h-3 fill-[#C5963F] text-[#C5963F]" />
                  <span>{latestReview.rating}.0</span>
                </span>
              </div>
              <p className="text-[11px] text-[#4B2F1D] leading-relaxed">
                «{latestReview.commentAr}»
              </p>
              <div className="flex items-center justify-between text-[10px] font-bold text-[#7A593E]">
                <span>
                  {latestReview.customerName} · {latestReview.city}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenShowroomReviews(showroom)}
                  className="text-[#9A6E24] hover:underline"
                >
                  اقرأ كل التجارب
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Prominent Bottom CTA Row: Outlined on LEFT, Solid Dark-Brown & Gold on RIGHT */}
      <div
        dir="ltr"
        className="absolute bottom-0 inset-x-0 z-20 px-3.5 pt-2.5 pb-5 bg-gradient-to-t from-[#FAF6F0] via-[#FAF6F0] to-[#FAF6F0]/90 border-t border-[#E6D9C6]"
      >
        <div className="grid grid-cols-2 gap-2.5">
          {/* Left Button: Outlined "حجز معاينة بالمعرض" */}
          <button
            type="button"
            onClick={onOpenBookingModal}
            className="h-11 px-2.5 rounded-xl border-[1.5px] border-[#3B2314] bg-[#FAF6F0] text-[#3B2314] text-[11.5px] font-bold hover:bg-[#F0E6D6] active:scale-[0.98] transition-all whitespace-nowrap flex items-center justify-center"
          >
            حجز معاينة بالمعرض
          </button>

          {/* Right Button: Solid Dark-Brown-and-Gold "طلب / تخصيص" */}
          <button
            type="button"
            onClick={onOpenOrderModal}
            className="h-11 px-2.5 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12px] font-extrabold hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap flex items-center justify-center"
          >
            طلب / تخصيص
          </button>
        </div>
      </div>
    </div>
  );
};

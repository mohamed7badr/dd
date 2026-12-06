import React, { useState } from 'react';
import {
  Search,
  Check,
  Heart,
  MapPin,
  Home,
  Store,
  BookmarkCheck,
  CalendarCheck,
  X,
  ArrowLeft,
  User,
  Factory,
  Star,
  MessageSquareQuote,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';
import type { AuthSession } from './PhoneLoginScreen';
import {
  CATEGORIES,
  FurnitureProduct,
  CategoryId,
  ShowroomItem,
  CustomFactoryOrder,
  ShowroomReview,
  PaymentTransaction,
  getShowroomRatingStats,
  sortShowroomsByRating,
} from '../data/damiettaData';
import {
  GoldenArmchairIcon,
  CategoryVectorIcon,
  CustomFactoryIcon,
  BespokeFurnitureIllustration,
  InstaPayLogo,
} from './DamiettaIcons';
import { CustomOrderView } from './CustomOrderView';
import type { CheckoutTarget } from './PaymentCheckoutSheet';

export interface BookingRecord {
  id: string;
  productTitle: string;
  showroomTag: string;
  date: string;
  timeSlot: string;
  customerName: string;
}

export interface OrderRecord {
  id: string;
  productTitle: string;
  woodFinish: string;
  fabricFinish: string;
  totalEgp: string;
  totalEgpNum?: number;
  showroomId?: string;
  showroomName?: string;
  paymentStatus?: 'unpaid' | 'paid';
  paidAmountEgp?: number;
  paymentMethodLabel?: string;
  paymentRef?: string;
}

interface HomeScreenProps {
  products: FurnitureProduct[];
  showrooms: ShowroomItem[];
  reviews: ShowroomReview[];
  selectedProductId: string;
  onSelectProduct: (product: FurnitureProduct) => void;
  favorites: string[];
  onToggleFavorite: (productId: string) => void;
  bookings: BookingRecord[];
  orders: OrderRecord[];
  customOrders: CustomFactoryOrder[];
  transactions: PaymentTransaction[];
  onSubmitCustomOrder: (order: CustomFactoryOrder) => void;
  onOpenBookingForShowroom: (showroom: ShowroomItem) => void;
  onOpenShowroomReviews: (showroom: ShowroomItem) => void;
  onOpenPaymentCheckout: (target: CheckoutTarget) => void;
  session: AuthSession | null;
  onOpenLogin: () => void;
}

type BottomTab = 'home' | 'showrooms' | 'custom' | 'saved' | 'activity';

export const HomeScreen: React.FC<HomeScreenProps> = ({
  products,
  showrooms,
  reviews,
  selectedProductId,
  onSelectProduct,
  favorites,
  onToggleFavorite,
  bookings,
  orders,
  customOrders,
  transactions,
  onSubmitCustomOrder,
  onOpenBookingForShowroom,
  onOpenShowroomReviews,
  onOpenPaymentCheckout,
  session,
  onOpenLogin,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [activeShowroomId, setActiveShowroomId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<BottomTab>('home');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const rankedShowrooms = sortShowroomsByRating(showrooms, reviews);
  const recentReviews = reviews.slice(0, 3);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = products.filter((item) => {
    const matchesCategory =
      activeCategory === 'all' || item.category === activeCategory;
    const matchesShowroom =
      !activeShowroomId || item.showroomId === activeShowroomId;
    const matchesSearch =
      !normalizedQuery ||
      item.titleAr.toLowerCase().includes(normalizedQuery) ||
      item.subtitleEn.toLowerCase().includes(normalizedQuery) ||
      item.showroomTag.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesShowroom && matchesSearch;
  });

  const savedProducts = products.filter((p) => favorites.includes(p.id));

  const handleCategoryClick = (catId: Exclude<CategoryId, 'all'>) => {
    setActiveTab('home');
    setActiveCategory((prev) => (prev === catId ? 'all' : catId));
  };

  const handleShowroomClick = (showroomId: string) => {
    setActiveShowroomId((prev) => (prev === showroomId ? null : showroomId));
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#FAF6F0] text-[#2C1D13]">
      {/* Top Bar: Sophisticated Serif Logo + Golden Armchair Icon */}
      <header className="px-4 pt-2 pb-2.5 flex items-center justify-between border-b border-[#E8DBC7] bg-[#FAF6F0]/95 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-2">
          <GoldenArmchairIcon className="w-6 h-6 shrink-0" />
          <h1 className="font-brand-serif text-[19px] font-semibold tracking-tight text-[#2C1D13] whitespace-nowrap">
            Damietta Furniture
          </h1>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            aria-label="المفضلة"
            className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-[#EFE5D6] transition-colors"
          >
            <Heart
              className={`w-4.5 h-4.5 transition-colors ${
                favorites.length > 0
                  ? 'fill-[#B88B3A] text-[#B88B3A]'
                  : 'text-[#5C3B24]'
              }`}
            />
            {favorites.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#3A2214] text-[#F5DFA7] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {favorites.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenLogin}
            aria-label="تسجيل الدخول"
            title={session ? session.displayName : 'تسجيل الدخول بالتليفون'}
            className={`min-h-[38px] min-w-[38px] px-2 flex items-center justify-center gap-1 rounded-full transition-colors ${
              session
                ? 'bg-[#3B2314] text-[#F5DFA7]'
                : 'hover:bg-[#EFE5D6] text-[#5C3B24]'
            }`}
          >
            <User className="w-4 h-4 shrink-0" />
            {session && (
              <span className="text-[10px] font-bold max-w-[56px] truncate">
                {session.displayName.split(' ')[0]}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Scrollable Feed */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-3 pb-20 space-y-4">
        {activeTab === 'home' && (
          <>
            {/* Search Bar in Arabic */}
            <div dir="rtl" className="relative">
              <Search className="w-4 h-4 text-[#8C6D4E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن غرف نوم، صالونات، سفرة..."
                aria-label="ابحث عن غرف نوم، صالونات، سفرة"
                className="w-full h-11 pr-10 pl-9 rounded-2xl bg-[#F2E9DB] border border-[#E2D2BA] text-[12.5px] font-medium text-[#2C1D13] placeholder:text-[#8E7358] focus:outline-none focus:border-[#B88B3A] focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full text-[#7C5F44] hover:bg-[#E7D8C1]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Interactive Round Category Icons + العمولة (Direct Factory) */}
            <section dir="rtl" aria-label="التصنيفات والعمولة">
              <div className="flex items-start gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.id)}
                      className="flex flex-col items-center gap-1.5 w-[54px] shrink-0 group focus:outline-none"
                    >
                      <span
                        className={`w-[48px] h-[48px] rounded-full flex items-center justify-center transition-all duration-200 border ${
                          isActive
                            ? 'bg-[#3B2314] border-[#C99B44] shadow-[0_8px_16px_-6px_rgba(59,35,20,0.55)] scale-[1.03]'
                            : cat.id === 'white_wood'
                              ? 'bg-[#FAF2E1] border-[#CFA55B] group-hover:bg-[#F3E4C8]'
                              : 'bg-[#F3EADF] border-[#DFCEB5] group-hover:border-[#C59B50] group-hover:bg-[#ECE0CE]'
                        }`}
                      >
                        <CategoryVectorIcon category={cat.id} active={isActive} />
                      </span>
                      <span
                        className={`text-[10px] leading-tight text-center whitespace-nowrap transition-colors ${
                          isActive
                            ? 'font-bold text-[#3B2314]'
                            : 'font-semibold text-[#694A32]'
                        }`}
                      >
                        {cat.labelAr}
                      </span>
                    </button>
                  );
                })}

                {/* Direct Factory Custom Order Icon: العمولة */}
                <button
                  type="button"
                  onClick={() => setActiveTab('custom')}
                  className="flex flex-col items-center gap-1.5 w-[54px] shrink-0 group focus:outline-none"
                >
                  <span className="w-[48px] h-[48px] rounded-full flex items-center justify-center transition-all duration-200 border-[1.5px] border-[#C5963F] bg-gradient-to-br from-[#F9EDD4] to-[#E9D1A1] shadow-xs group-hover:scale-[1.04]">
                    <CustomFactoryIcon />
                  </span>
                  <span className="text-[10px] leading-tight text-center font-extrabold text-[#8C5E18] whitespace-nowrap">
                    العمولة
                  </span>
                </button>
              </div>
            </section>

            {/* Unfinished Furniture (موبليات الخشب الأبيض) Highlight Bar */}
            <button
              type="button"
              dir="rtl"
              onClick={() => handleCategoryClick('white_wood')}
              className={`w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 border text-right transition-all ${
                activeCategory === 'white_wood'
                  ? 'bg-[#3B2314] text-[#FAF6F0] border-[#C99B44]'
                  : 'bg-[#F5EBDA] text-[#2C1D13] border-[#DEC496] hover:border-[#B88B3A]'
              }`}
            >
              <div className="min-w-0">
                <p
                  className={`text-[12px] font-extrabold truncate ${
                    activeCategory === 'white_wood'
                      ? 'text-[#F5DFA7]'
                      : 'text-[#3B2314]'
                  }`}
                >
                  قسم موبليات الخشب الأبيض (أثاث غير متشطب)
                </p>
                <p
                  className={`text-[10.5px] truncate ${
                    activeCategory === 'white_wood'
                      ? 'text-[#EBD6AE]'
                      : 'text-[#7A593E]'
                  }`}
                >
                  نجارة زان مبخر خام مباشرة من محلات الخشب الأبيض بدمياط
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold shrink-0 whitespace-nowrap ${
                  activeCategory === 'white_wood'
                    ? 'bg-[#D8B263] text-[#261409]'
                    : 'bg-[#3B2314] text-[#F5DFA7]'
                }`}
              >
                {activeCategory === 'white_wood' ? 'عرض الكل' : 'تصفح القسم'}
              </span>
            </button>

            {/* Featured Showrooms in Damietta (Sorted Highest Rated First) */}
            <section dir="rtl" aria-label="معارض دمياط المميزة" className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h2 className="text-[14px] font-bold text-[#2C1D13] truncate">
                    معارض دمياط المميزة
                  </h2>
                  <span className="text-[10px] font-bold text-[#9A6E24] whitespace-nowrap">
                    (الأعلى تقييماً أولاً)
                  </span>
                </div>
                {activeShowroomId ? (
                  <button
                    type="button"
                    onClick={() => setActiveShowroomId(null)}
                    className="text-[11px] font-semibold text-[#9A6E24] hover:underline whitespace-nowrap"
                  >
                    عرض كل المعارض
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTab('showrooms')}
                    className="text-[11px] font-semibold text-[#8A6743] hover:text-[#3B2314] flex items-center gap-0.5 whitespace-nowrap"
                  >
                    <span>الكل</span>
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {rankedShowrooms.map((showroom, index) => {
                  const isSelected = activeShowroomId === showroom.id;
                  const imgFailed = failedImages[`sr-${showroom.id}`];
                  const stats = getShowroomRatingStats(showroom, reviews);
                  return (
                    <div
                      key={showroom.id}
                      className={`relative shrink-0 w-[210px] rounded-2xl overflow-hidden text-right transition-all duration-200 border ${
                        isSelected
                          ? 'border-[#C5963F] ring-2 ring-[#C5963F]/35 shadow-md'
                          : 'border-[#E2D3BC] hover:border-[#C5963F]/70'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleShowroomClick(showroom.id)}
                        className="relative h-[98px] w-full bg-[#3C2314] overflow-hidden block text-right focus:outline-none"
                      >
                        {showroom.image && !imgFailed ? (
                          <img
                            src={showroom.image}
                            alt={showroom.nameAr}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [`sr-${showroom.id}`]: true,
                              }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <BespokeFurnitureIllustration
                            type="showroom"
                            titleAr={showroom.nameAr}
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1F120A]/92 via-[#1F120A]/30 to-transparent" />
                        <div className="absolute bottom-2 right-2.5 left-2.5 text-white">
                          <p className="text-[12px] font-bold leading-snug truncate">
                            {showroom.nameAr}
                          </p>
                          <div className="flex items-center gap-1 text-[10px] text-[#F1D8A0] mt-0.5">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">{showroom.locationAr}</span>
                          </div>
                        </div>
                      </button>

                      {/* Top Rating & Rank Trigger */}
                      <button
                        type="button"
                        onClick={() => onOpenShowroomReviews(showroom)}
                        aria-label={`تقييم وتجارب عملاء ${showroom.nameAr}`}
                        className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#261409]/85 backdrop-blur-sm border border-[#D8B263]/65 text-[#F6E1AE] text-[10px] font-extrabold flex items-center gap-1 tabular-nums hover:bg-[#3B2314]"
                      >
                        <span>#{index + 1}</span>
                        <Star className="w-2.5 h-2.5 fill-[#E8C574] text-[#E8C574]" />
                        <span>{stats.formatted}</span>
                        {stats.count > 0 && (
                          <span className="text-[#DEC48C]">({stats.count})</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Customer Experiences Preview Strip */}
            {recentReviews.length > 0 && (
              <section
                dir="rtl"
                aria-label="تجارب العملاء وتقييم المعارض"
                className="space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-[13.5px] font-bold text-[#2C1D13] flex items-center gap-1.5">
                    <MessageSquareQuote className="w-4 h-4 text-[#9B6E24]" />
                    <span>تجارب عملاء دمياط</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      if (rankedShowrooms[0]) {
                        onOpenShowroomReviews(rankedShowrooms[0]);
                      }
                    }}
                    className="text-[11px] font-bold text-[#9A6E24] hover:underline whitespace-nowrap"
                  >
                    قيّم معرضاً الآن
                  </button>
                </div>

                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1">
                  {recentReviews.map((rev) => {
                    const sr = showrooms.find((s) => s.id === rev.showroomId);
                    if (!sr) return null;
                    return (
                      <button
                        key={rev.id}
                        type="button"
                        onClick={() => onOpenShowroomReviews(sr)}
                        className="shrink-0 w-[228px] rounded-2xl bg-white border border-[#E5D7C3] hover:border-[#C5963F] p-2.5 text-right space-y-1.5 shadow-xs transition-colors"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[11px] font-extrabold text-[#3B2314] truncate">
                            {sr.nameAr}
                          </span>
                          <span className="flex items-center gap-0.5 text-[10.5px] font-extrabold text-[#9A6E24] tabular-nums shrink-0">
                            <Star className="w-3 h-3 fill-[#C5963F] text-[#C5963F]" />
                            <span>{rev.rating}.0</span>
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#5C3B24] line-clamp-2 leading-relaxed">
                          «{rev.commentAr}»
                        </p>
                        <p className="text-[9.5px] font-bold text-[#8A6D50] truncate">
                          {rev.customerName} · {rev.city}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Premium Furniture Listing Cards */}
            <section dir="rtl" aria-label="أثاث دمياط الموثق" className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-bold text-[#2C1D13]">
                  قطع مختارة من دمياط
                </h2>
                <span className="text-[11px] text-[#8A6D50] tabular-nums">
                  {filteredProducts.length} تصميم
                </span>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-[#E5D7C3] bg-[#F5EFE5] p-5 text-center space-y-2">
                  <p className="text-[13px] font-bold text-[#3B2314]">
                    لا توجد قطع مطابقة لبحثك
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('all');
                      setActiveShowroomId(null);
                    }}
                    className="px-4 py-1.5 rounded-xl bg-[#3B2314] text-[#F5DFA7] text-[11.5px] font-semibold"
                  >
                    إعادة ضبط الفلاتر
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredProducts.map((item) => {
                    const isSelected = item.id === selectedProductId;
                    const isSaved = favorites.includes(item.id);
                    const imgFailed = failedImages[`prod-${item.id}`];

                    return (
                      <div
                        key={item.id}
                        className={`group rounded-2xl overflow-hidden bg-white transition-all duration-200 border ${
                          isSelected
                            ? 'border-[#C2923A] ring-2 ring-[#C2923A]/25 shadow-[0_12px_26px_-12px_rgba(61,35,17,0.35)]'
                            : 'border-[#E6D9C6] hover:border-[#C59B50] shadow-[0_4px_14px_-6px_rgba(61,35,17,0.14)]'
                        }`}
                      >
                        {/* Card Media Container */}
                        <div className="relative h-[148px] w-full bg-[#EFE4D4] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(item)}
                            className="w-full h-full block text-right focus:outline-none"
                          >
                            {item.image && !imgFailed ? (
                              <img
                                src={item.image}
                                alt={`${item.titleAr} - ${item.subtitleEn}`}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [`prod-${item.id}`]: true,
                                  }))
                                }
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                              />
                            ) : (
                              <BespokeFurnitureIllustration
                                type={
                                  item.category === 'kids'
                                    ? 'kids'
                                    : item.category === 'white_wood'
                                      ? 'white_wood'
                                      : 'living'
                                }
                                titleAr={item.titleAr}
                              />
                            )}
                            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
                          </button>

                          {/* Golden Verified & Inspected Badge */}
                          <div className="pointer-events-none absolute top-2.5 right-2.5 gold-metallic-badge text-[#2A170B] px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md border border-[#FFF2CA]/60">
                            <span className="w-3.5 h-3.5 rounded-full bg-[#2A170B] text-[#F5DFA7] flex items-center justify-center shrink-0">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                            <span className="text-[10px] font-extrabold tracking-tight whitespace-nowrap">
                              تم الفحص والمعاينة
                            </span>
                          </div>

                          {/* Favorite Heart Button */}
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(item.id)}
                            aria-label={isSaved ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                            className="absolute top-2 left-2 w-9 h-9 rounded-full bg-white/88 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-colors"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                isSaved
                                  ? 'fill-[#B5822D] text-[#B5822D]'
                                  : 'text-[#4B2F1D]'
                              }`}
                            />
                          </button>
                        </div>

                        {/* Card Details */}
                        <button
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          className="w-full p-3 text-right flex items-end justify-between gap-2 focus:outline-none"
                        >
                          <div className="min-w-0">
                            <p className="text-[10.5px] font-semibold text-[#9B7233] uppercase tracking-wider">
                              {item.subtitleEn}
                            </p>
                            <h3 className="text-[13.5px] font-bold text-[#2C1D13] truncate mt-0.5">
                              {item.titleAr}
                            </h3>
                            <p className="text-[10.5px] text-[#7B5E43] truncate mt-0.5">
                              {item.showroomTag}
                            </p>
                          </div>
                          <div className="shrink-0 text-left">
                            <span className="text-[14px] font-extrabold text-[#3B2314] tabular-nums whitespace-nowrap">
                              {item.priceFormatted}
                            </span>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'showrooms' && (
          <div dir="rtl" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-bold text-[#2C1D13]">
                دليل معارض دمياط المعتمدة
              </h2>
              <span className="text-[10.5px] font-bold text-[#9A6E24] whitespace-nowrap">
                الأعلى تقييماً أولاً
              </span>
            </div>

            {rankedShowrooms.map((sr, idx) => {
              const imgFailed = failedImages[`sr-list-${sr.id}`];
              const stats = getShowroomRatingStats(sr, reviews);
              const srReviews = reviews.filter((r) => r.showroomId === sr.id);
              const latestRev = srReviews[0];

              return (
                <div
                  key={sr.id}
                  className={`rounded-2xl overflow-hidden bg-white border shadow-sm ${
                    idx === 0 ? 'border-[#C5963F]' : 'border-[#E5D7C3]'
                  }`}
                >
                  <div className="h-[115px] w-full relative bg-[#3C2314]">
                    {sr.image && !imgFailed ? (
                      <img
                        src={sr.image}
                        alt={sr.nameAr}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [`sr-list-${sr.id}`]: true,
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BespokeFurnitureIllustration
                        type="showroom"
                        titleAr={sr.nameAr}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    {/* Top Rank & Rating Pill-Free Badge */}
                    <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-[#261409]/88 border border-[#D8B263]/70 text-[#F5DFA7] text-[10.5px] font-extrabold flex items-center gap-1 tabular-nums">
                      <span>#{idx + 1}</span>
                      <Star className="w-3 h-3 fill-[#E8C574] text-[#E8C574]" />
                      <span>{stats.formatted}</span>
                      {stats.count > 0 && (
                        <span className="text-[#DFC48C]">
                          ({stats.count} تجربة)
                        </span>
                      )}
                    </div>

                    <span className="absolute bottom-2 right-3 text-[11px] font-semibold text-[#F4DA9B]">
                      تأسس عام {sr.establishedYear} ·{' '}
                      {idx === 0 ? 'الأعلى تقييماً في دمياط' : `المركز #${idx + 1}`}
                    </span>
                  </div>

                  <div className="p-3 space-y-2.5">
                    <div>
                      <h3 className="text-[13.5px] font-bold text-[#2C1D13]">
                        {sr.nameAr}
                      </h3>
                      <p className="text-[11px] text-[#7B5E43] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-[#B5822D] shrink-0" />
                        <span>{sr.locationAr}</span>
                      </p>
                      <p className="text-[11px] text-[#5C3D26] mt-1">
                        {sr.specialtyAr}
                      </p>
                    </div>

                    {latestRev && (
                      <div className="rounded-xl bg-[#FAF6F0] border border-[#E6D9C6] p-2 space-y-0.5">
                        <div className="flex items-center justify-between text-[10px] font-bold text-[#9A6E24]">
                          <span>آخر تجربة عميل: {latestRev.customerName}</span>
                          <span className="tabular-nums">
                            ★ {latestRev.rating}.0
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#5C3B24] line-clamp-2">
                          «{latestRev.commentAr}»
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveShowroomId(sr.id);
                          setActiveTab('home');
                        }}
                        className="py-2 px-1 rounded-xl border border-[#3B2314]/45 text-[#3B2314] text-[10.5px] font-bold hover:bg-[#F5EFE5] transition-colors whitespace-nowrap"
                      >
                        عرض القطع
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenShowroomReviews(sr)}
                        className="py-2 px-1 rounded-xl border border-[#C5963F] bg-[#F5EBDA] text-[#3B2314] text-[10.5px] font-extrabold hover:bg-[#EFE0C5] transition-colors whitespace-nowrap tabular-nums"
                      >
                        التجارب ({stats.count})
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenBookingForShowroom(sr)}
                        className="py-2 px-1 rounded-xl wood-brass-cta text-[#F6E1AE] text-[10.5px] font-bold whitespace-nowrap"
                      >
                        حجز معاينة
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'saved' && (
          <div dir="rtl" className="space-y-3">
            <h2 className="text-[15px] font-bold text-[#2C1D13]">
              القطع المحفوظة
            </h2>
            {savedProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#E5D7C3] bg-[#F5EFE5] p-6 text-center space-y-2">
                <p className="text-[13px] font-bold text-[#3B2314]">
                  لم تقم بحفظ أي قطع بعد
                </p>
                <p className="text-[11.5px] text-[#7D6147]">
                  اضغط على علامة القلب لحفظ الغرف المفضلة لديك ومقارنتها.
                </p>
              </div>
            ) : (
              savedProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="w-full rounded-2xl bg-white border border-[#E5D7C3] p-2.5 flex items-center gap-3 text-right hover:border-[#C2923A] transition-colors"
                >
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#EFE4D4] shrink-0">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.titleAr}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BespokeFurnitureIllustration
                        type={
                          item.category === 'kids'
                            ? 'kids'
                            : item.category === 'white_wood'
                              ? 'white_wood'
                              : 'living'
                        }
                        titleAr={item.titleAr}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[13px] font-bold text-[#2C1D13] truncate">
                      {item.titleAr}
                    </h3>
                    <p className="text-[11px] text-[#83664C] truncate">
                      {item.showroomTag}
                    </p>
                    <p className="text-[12.5px] font-extrabold text-[#3B2314] tabular-nums mt-0.5">
                      {item.priceFormatted}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {activeTab === 'custom' && (
          <CustomOrderView
            session={session}
            onSubmitCustomOrder={onSubmitCustomOrder}
            onBackHome={() => setActiveTab('home')}
            onViewInActivity={() => setActiveTab('activity')}
            onPayForOrder={(co) => {
              const rawBudget = Number(co.budgetEgp.replace(/\D/g, '')) || 0;
              const estTotal = rawBudget >= 2000 ? rawBudget : 25000;
              const fallbackSr = showrooms[0];
              onOpenPaymentCheckout({
                orderId: co.id,
                itemTitle: `${co.pieceType} (عمولة مصنع)`,
                showroomId: fallbackSr?.id ?? 'alqasr',
                showroomName: co.assignedFactory || 'مصنع دمياط المباشر',
                totalOrderEgp: estTotal,
                commissionRate: fallbackSr?.commissionRate ?? 5,
                customerName: co.customerName,
                customerPhone: co.customerPhone || session?.phone,
              });
            }}
          />
        )}

        {activeTab === 'activity' && (
          <div dir="rtl" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#2C1D13]">
                حجوزات المعاينة والمدفوعات
              </h2>
              <div className="flex items-center gap-1.5">
                <InstaPayLogo className="w-4 h-4" />
                <span className="text-[10px] font-bold text-[#7A593E]">
                  إنستا باي · محافظ
                </span>
              </div>
            </div>

            {bookings.length === 0 &&
            orders.length === 0 &&
            customOrders.length === 0 &&
            transactions.length === 0 ? (
              <div className="rounded-2xl border border-[#E5D7C3] bg-[#F5EFE5] p-6 text-center space-y-2">
                <p className="text-[13px] font-bold text-[#3B2314]">
                  لا توجد حجوزات أو طلبات حالية
                </p>
                <p className="text-[11.5px] text-[#7D6147]">
                  يمكنك طلب تصنيع قطعة مخصوصة من أيقونة "العمولة" أو حجز معاينة
                  أو الدفع عبر إنستا باي والمحافظ الإلكترونية.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {customOrders.map((co) => {
                  const matchedTx = transactions.find(
                    (t) => t.orderId === co.id
                  );
                  const rawBudget = Number(co.budgetEgp.replace(/\D/g, '')) || 0;
                  const estTotal = rawBudget >= 2000 ? rawBudget : 25000;
                  const fallbackSr = showrooms[0];

                  return (
                    <div
                      key={co.id}
                      className="rounded-2xl bg-white border border-[#C5963F] p-3 space-y-1.5 shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-[#9A6E24]">
                          طلب عمولة بالمصنع · {co.id}
                        </span>
                        <span className="text-[10.5px] font-bold text-[#3B2314] tabular-nums">
                          {co.budgetEgp}
                        </span>
                      </div>
                      <p className="text-[12.5px] font-bold text-[#2C1D13]">
                        {co.pieceType}
                      </p>
                      <p className="text-[11px] text-[#7B5E43]">
                        {co.dimensions} · {co.woodType}
                      </p>
                      <p className="text-[11px] font-bold text-[#5C3B24]">
                        {co.status === 'connected_to_factory' &&
                        co.assignedFactory
                          ? `تم التوصيل بمصنع: ${co.assignedFactory}`
                          : co.createdAt}
                      </p>

                      {matchedTx ? (
                        <div className="rounded-xl bg-[#F4EBD9] border border-[#DFC9A8] px-2.5 py-1.5 text-[10.5px] font-extrabold text-[#3B2314] flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#9B6E24] shrink-0" />
                            <span>مدفوع ({matchedTx.methodLabelAr})</span>
                          </span>
                          <span className="tabular-nums">
                            {matchedTx.amountPaidEgp.toLocaleString('en-US')} ج.م
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenPaymentCheckout({
                              orderId: co.id,
                              itemTitle: `${co.pieceType} (عمولة مصنع)`,
                              showroomId: fallbackSr?.id ?? 'alqasr',
                              showroomName:
                                co.assignedFactory || 'مصنع دمياط المباشر',
                              totalOrderEgp: estTotal,
                              commissionRate: fallbackSr?.commissionRate ?? 5,
                              customerName: co.customerName,
                              customerPhone:
                                co.customerPhone || session?.phone,
                            })
                          }
                          className="w-full h-8.5 rounded-xl wood-brass-cta text-[#F6E1AE] text-[10.5px] font-extrabold flex items-center justify-center gap-1.5"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>ادفع عربون التصنيع (إنستا باي / محفظة)</span>
                        </button>
                      )}
                    </div>
                  );
                })}

                {orders.map((ord) => {
                  const matchedTx = transactions.find(
                    (t) => t.orderId === ord.id
                  );
                  const isPaid = ord.paymentStatus === 'paid' || !!matchedTx;
                  const parsedNum =
                    ord.totalEgpNum ||
                    Number(ord.totalEgp.replace(/\D/g, '')) ||
                    50000;
                  const targetSr =
                    showrooms.find((s) => s.id === ord.showroomId) ??
                    showrooms[0];

                  return (
                    <div
                      key={ord.id}
                      className="rounded-2xl bg-white border border-[#D4B06A]/55 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#9A6E24]">
                          طلب تخصيص · {ord.id}
                        </span>
                        <span className="text-[12px] font-extrabold text-[#3B2314] tabular-nums">
                          {ord.totalEgp}
                        </span>
                      </div>
                      <p className="text-[12.5px] font-bold text-[#2C1D13]">
                        {ord.productTitle}
                      </p>
                      <p className="text-[11px] text-[#7B5E43]">
                        {ord.woodFinish} · {ord.fabricFinish}
                      </p>

                      {isPaid ? (
                        <div className="rounded-xl bg-[#F4EBD9] border border-[#DFC9A8] px-2.5 py-1.5 text-[10.5px] font-extrabold text-[#3B2314] flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#9B6E24] shrink-0" />
                            <span>
                              تم الدفع ·{' '}
                              {matchedTx?.methodLabelAr ||
                                ord.paymentMethodLabel ||
                                'دفع إلكتروني'}
                            </span>
                          </span>
                          <span className="tabular-nums">
                            {(
                              matchedTx?.amountPaidEgp ??
                              ord.paidAmountEgp ??
                              parsedNum
                            ).toLocaleString('en-US')}{' '}
                            ج.م
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenPaymentCheckout({
                              orderId: ord.id,
                              itemTitle: ord.productTitle,
                              showroomId: targetSr?.id ?? 'alqasr',
                              showroomName:
                                ord.showroomName ||
                                targetSr?.nameAr ||
                                'معرض دمياط',
                              totalOrderEgp: parsedNum,
                              commissionRate: targetSr?.commissionRate ?? 5,
                              customerName: session?.displayName,
                              customerPhone: session?.phone,
                            })
                          }
                          className="w-full h-8.5 rounded-xl wood-brass-cta text-[#F6E1AE] text-[10.5px] font-extrabold flex items-center justify-center gap-1.5"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>ادفع الآن (إنستا باي / محفظة إلكترونية)</span>
                        </button>
                      )}
                    </div>
                  );
                })}

                {bookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="rounded-2xl bg-white border border-[#E5D7C3] p-3 space-y-1"
                  >
                    <span className="text-[11px] font-bold text-[#5C3B24]">
                      موعد معاينة مؤكد · {bk.id}
                    </span>
                    <p className="text-[12.5px] font-bold text-[#2C1D13]">
                      {bk.productTitle}
                    </p>
                    <p className="text-[11px] text-[#7B5E43]">
                      {bk.showroomTag}
                    </p>
                    <p className="text-[11px] font-semibold text-[#9A6E24] tabular-nums">
                      {bk.date} · {bk.timeSlot}
                    </p>
                  </div>
                ))}

                {transactions.length > 0 && (
                  <div className="pt-1 space-y-2">
                    <h3 className="text-[12.5px] font-extrabold text-[#2C1D13]">
                      إيصالات التحويل المباشر
                    </h3>
                    {transactions.slice(0, 4).map((tx) => (
                      <div
                        key={tx.id}
                        className="rounded-2xl bg-[#F4ECE0] border border-[#DFC9A8] p-2.5 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10.5px]">
                          <span className="font-extrabold text-[#3B2314] tabular-nums">
                            {tx.id} · {tx.methodLabelAr}
                          </span>
                          <span className="font-extrabold text-[#2C1D13] tabular-nums">
                            {tx.amountPaidEgp.toLocaleString('en-US')} ج.م
                          </span>
                        </div>
                        <p className="text-[11.5px] font-bold text-[#2C1D13] truncate">
                          {tx.itemTitle}
                        </p>
                        <p className="text-[10px] text-[#6F4D32] tabular-nums">
                          {tx.maskedSource} · مرجع {tx.referenceCode} ·{' '}
                          {tx.createdAt}
                        </p>
                        {(tx.deliveryAddress || tx.locationLatLng) && (
                          <div className="pt-1 border-t border-[#DFCEB5]/70 flex items-center justify-between gap-2 text-[10px] text-[#5C3B24]">
                            <span className="truncate">
                              {tx.deliveryGovernorate
                                ? `${tx.deliveryGovernorate}: `
                                : ''}
                              {tx.deliveryAddress || tx.mapPlaceLabel}
                            </span>
                            {tx.locationLatLng && (
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${tx.locationLatLng.lat},${tx.locationLatLng.lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-extrabold text-[#9A6E24] underline shrink-0 whitespace-nowrap"
                              >
                                خرائط جوجل
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Tab Navigation inside Left Smartphone */}
      <nav
        dir="rtl"
        aria-label="التنقل السفلي"
        className="absolute bottom-0 inset-x-0 z-20 bg-[#FAF6F0]/95 backdrop-blur-md border-t border-[#E6D9C6] px-1.5 pt-1.5 pb-4 grid grid-cols-5"
      >
        {(
          [
            { id: 'home', label: 'الرئيسية', icon: Home },
            { id: 'showrooms', label: 'المعارض', icon: Store },
            { id: 'custom', label: 'العمولة', icon: Factory },
            { id: 'saved', label: 'المفضلة', icon: BookmarkCheck },
            { id: 'activity', label: 'حجوزاتي', icon: CalendarCheck },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] focus:outline-none"
            >
              <Icon
                className={`w-[18px] h-[18px] transition-colors ${
                  active ? 'text-[#3B2314] stroke-[2.3]' : 'text-[#9A7E62]'
                }`}
              />
              <span
                className={`text-[10px] whitespace-nowrap ${
                  active
                    ? 'font-bold text-[#3B2314]'
                    : 'font-medium text-[#9A7E62]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

import React, { useState } from 'react';
import {
  X,
  Star,
  CheckCircle2,
  MapPin,
  MessageSquareQuote,
  Award,
  Sparkles,
} from 'lucide-react';
import {
  ShowroomItem,
  ShowroomReview,
  EXPERIENCE_TAG_OPTIONS,
  getShowroomRatingStats,
} from '../data/damiettaData';
import type { AuthSession } from './PhoneLoginScreen';

interface ShowroomReviewsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  showroom: ShowroomItem | null;
  rankIndex?: number;
  reviews: ShowroomReview[];
  onSubmitReview: (review: ShowroomReview) => void;
  session: AuthSession | null;
  defaultItemTitle?: string;
}

export const ShowroomReviewsSheet: React.FC<ShowroomReviewsSheetProps> = ({
  isOpen,
  onClose,
  showroom,
  rankIndex,
  reviews,
  onSubmitReview,
  session,
  defaultItemTitle,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'write'>('list');
  const [rating, setRating] = useState<number>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    EXPERIENCE_TAG_OPTIONS[0],
    EXPERIENCE_TAG_OPTIONS[1],
  ]);
  const [customerName, setCustomerName] = useState(
    session?.displayName || ''
  );
  const [city, setCity] = useState('القاهرة');
  const [purchasedItemAr, setPurchasedItemAr] = useState(
    defaultItemTitle || ''
  );
  const [commentAr, setCommentAr] = useState('');
  const [justSubmitted, setJustSubmitted] = useState(false);

  if (!isOpen || !showroom) return null;

  const showroomReviews = reviews.filter((r) => r.showroomId === showroom.id);
  const stats = getShowroomRatingStats(showroom, reviews);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentAr.trim()) return;

    const newReview: ShowroomReview = {
      id: `rev-${Date.now()}`,
      showroomId: showroom.id,
      customerName: customerName.trim() || session?.displayName || 'عميل دمياط',
      city: city.trim() || 'مصر',
      rating,
      experienceTags:
        selectedTags.length > 0 ? selectedTags : ['تجربة معاينة وشراء'],
      commentAr: commentAr.trim(),
      purchasedItemAr:
        purchasedItemAr.trim() || defaultItemTitle || 'أثاث دمياطي معتمد',
      createdAt: 'الآن',
      verifiedPurchase: true,
    };

    onSubmitReview(newReview);
    setCommentAr('');
    setJustSubmitted(true);
    setViewMode('list');
  };

  const handleClose = () => {
    setJustSubmitted(false);
    setViewMode('list');
    onClose();
  };

  return (
    <div
      dir="rtl"
      className="absolute inset-0 z-50 bg-[#1B1009]/65 backdrop-blur-[2px] flex items-end justify-center"
    >
      <div className="w-full max-h-[92%] rounded-t-3xl bg-[#FAF6F0] border-t border-[#D8B263]/55 shadow-2xl flex flex-col overflow-hidden">
        <div className="pt-2.5 px-4 pb-3 border-b border-[#E6D9C6] shrink-0 space-y-2.5 bg-[#FAF6F0]">
          <div className="w-10 h-1 rounded-full bg-[#D7C6AE] mx-auto" />

          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                {typeof rankIndex === 'number' && (
                  <span className="px-2 py-0.5 rounded-md bg-[#3B2314] text-[#F5DFA7] text-[10px] font-extrabold tabular-nums">
                    الترتيب #{rankIndex + 1}
                  </span>
                )}
                <span className="text-[10.5px] font-bold text-[#9A6E24]">
                  تجربة العميل وتقييم المعرض
                </span>
              </div>
              <h3 className="text-[14.5px] font-extrabold text-[#2C1D13] truncate mt-0.5">
                {showroom.nameAr}
              </h3>
              <p className="text-[11px] text-[#7A593E] flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-[#B5822D] shrink-0" />
                <span>{showroom.locationAr}</span>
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

          {/* Rating Summary Strip */}
          <div className="rounded-2xl bg-[#F2E9DB] border border-[#DFC9A8] px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-[#3B2314] text-[#F5DFA7] flex flex-col items-center justify-center shrink-0">
                <span className="text-[13px] font-extrabold leading-none tabular-nums">
                  {stats.formatted}
                </span>
                <span className="text-[8.5px] text-[#DFC48C] mt-0.5">من 5</span>
              </div>
              <div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3.5 h-3.5 ${
                        star <= Math.round(stats.average)
                          ? 'fill-[#C5963F] text-[#C5963F]'
                          : 'text-[#CBB89D]'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[10.5px] font-bold text-[#5C3B24] mt-0.5 tabular-nums">
                  {stats.count > 0
                    ? `بناءً على ${stats.count} تجربة عميل موثقة`
                    : 'تقييم مبدئي · بانتظار أول تجربة'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setJustSubmitted(false);
                setViewMode((prev) => (prev === 'list' ? 'write' : 'list'));
              }}
              className="px-3 py-1.5 rounded-xl wood-brass-cta border border-[#D8B263]/60 text-[#F6E1AE] text-[10.5px] font-extrabold whitespace-nowrap shrink-0"
            >
              {viewMode === 'list' ? 'أضف تقييمك' : 'عرض التجارب'}
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-4 pb-6 space-y-3">
          {justSubmitted && (
            <div className="rounded-2xl bg-[#F4EBD9] border border-[#C5963F] p-3 flex items-center gap-2 text-[11.5px] font-bold text-[#2C1D13]">
              <CheckCircle2 className="w-4.5 h-4.5 text-[#9B6E24] shrink-0" />
              <span>
                شكراً لمشاركة تجربتك! تم تحديث تقييم المعرض وإعادة ترتيب المعارض
                تلقائياً.
              </span>
            </div>
          )}

          {viewMode === 'write' ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Interactive Star Rating */}
              <div className="rounded-2xl bg-white border border-[#E2D2BA] p-3 space-y-2 text-center">
                <p className="text-[12px] font-extrabold text-[#2C1D13]">
                  كيف كانت تجربتك مع {showroom.nameAr}؟
                </p>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`تقييم ${star} من 5`}
                      className="p-1 transition-transform active:scale-90"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          star <= rating
                            ? 'fill-[#C5963F] text-[#C5963F]'
                            : 'text-[#D6C6B0]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <p className="text-[11px] font-bold text-[#9A6E24]">
                  {rating === 5
                    ? 'تجربة ممتازة جداً'
                    : rating === 4
                      ? 'تجربة جيدة جداً'
                      : rating === 3
                        ? 'تجربة متوسطة'
                        : rating === 2
                          ? 'تحتاج لتحسين'
                          : 'تجربة غير مرضية'}
                </p>
              </div>

              {/* Experience Aspect Tags */}
              <div className="space-y-1.5">
                <p className="text-[11.5px] font-bold text-[#3B2314]">
                  أبرز نقاط تجربتك بالمعرض
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {EXPERIENCE_TAG_OPTIONS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold border transition-colors ${
                          active
                            ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                            : 'bg-white text-[#5C3B24] border-[#DFCEB5]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="الاسم"
                  className="h-9.5 px-3 rounded-xl bg-white border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B88B3A]"
                />
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="المحافظة / المدينة"
                  className="h-9.5 px-3 rounded-xl bg-white border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B88B3A]"
                />
              </div>

              <input
                type="text"
                value={purchasedItemAr}
                onChange={(e) => setPurchasedItemAr(e.target.value)}
                placeholder="القطعة التي عاينتها أو اشتريتها (اختياري)"
                className="w-full h-9.5 px-3 rounded-xl bg-white border border-[#DFCEB5] text-[11.5px] font-semibold text-[#2C1D13] focus:outline-none focus:border-[#B88B3A]"
              />

              <textarea
                rows={3}
                required
                value={commentAr}
                onChange={(e) => setCommentAr(e.target.value)}
                placeholder="احكِ لنا عن تجربتك: جودة الخشب، التشطيب، المواعيد، والتعامل..."
                className="w-full p-3 rounded-xl bg-white border border-[#DFCEB5] text-[11.5px] text-[#2C1D13] focus:outline-none focus:border-[#B88B3A] resize-none"
              />

              <button
                type="submit"
                className="w-full h-11 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12.5px] font-extrabold flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>نشر التجربة وتحديث التقييم</span>
              </button>
            </form>
          ) : showroomReviews.length === 0 ? (
            <div className="rounded-2xl bg-[#F3EADF] border border-[#DFCEB5] p-5 text-center space-y-2">
              <MessageSquareQuote className="w-8 h-8 text-[#9B6E24] mx-auto" />
              <p className="text-[13px] font-extrabold text-[#2C1D13]">
                لا توجد تجارب عملاء مسجلة لهذا المعرض بعد
              </p>
              <button
                type="button"
                onClick={() => setViewMode('write')}
                className="px-4 py-2 rounded-xl wood-brass-cta text-[#F6E1AE] text-[11.5px] font-bold"
              >
                كن أول من يشارك تجربته
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {showroomReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl bg-white border border-[#E5D7C3] p-3 space-y-2 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-[12.5px] font-extrabold text-[#2C1D13] truncate">
                          {rev.customerName}
                        </h4>
                        {rev.verifiedPurchase && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#9A6E24]">
                            <Award className="w-3 h-3" />
                            <span>تجربة موثقة</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[10.5px] text-[#7D6147]">
                        {rev.city} · {rev.createdAt}
                      </p>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating
                              ? 'fill-[#C5963F] text-[#C5963F]'
                              : 'text-[#DFCEB5]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-[11.5px] leading-relaxed text-[#3D2719]">
                    {rev.commentAr}
                  </p>

                  {rev.purchasedItemAr && (
                    <p className="text-[10.5px] font-bold text-[#7A593E]">
                      القطعة: {rev.purchasedItemAr}
                    </p>
                  )}

                  {rev.experienceTags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {rev.experienceTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-lg bg-[#F5EBDA] border border-[#E2CFAF] text-[9.5px] font-bold text-[#5C3B24]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

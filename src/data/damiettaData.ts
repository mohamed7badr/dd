export type CategoryId =
  | 'all'
  | 'bedrooms'
  | 'salons'
  | 'dining'
  | 'living'
  | 'kids'
  | 'white_wood';

export type ShopType = 'finished' | 'white_wood';

export interface CategoryItem {
  id: Exclude<CategoryId, 'all'>;
  labelAr: string;
  labelEn: string;
}

export interface ShowroomItem {
  id: string;
  nameAr: string;
  locationAr: string;
  establishedYear: string;
  specialtyAr: string;
  image: string | null;
  rating: string;
  ratingOverride?: number;
  commissionRate?: number;
}

export interface ShowroomReview {
  id: string;
  showroomId: string;
  customerName: string;
  city: string;
  rating: number;
  experienceTags: string[];
  commentAr: string;
  purchasedItemAr: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface ApprovedShowroomAccount {
  id: string;
  showroomId: string;
  ownerName: string;
  showroomName: string;
  locationAr: string;
  phoneNormalized: string; // digits like 01005551001
  phoneDisplay: string;
  commissionRate: number; // percentage e.g. 5 for 5%
  active: boolean;
  approvedAt: string;
  shopType?: ShopType;
}

export interface ShowroomJoinRequest {
  id: string;
  ownerName: string;
  showroomName: string;
  locationAr: string;
  specialtyAr: string;
  phoneNormalized: string;
  phoneDisplay: string;
  requestedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  assignedCommission?: number;
  shopType?: ShopType;
}

export interface CustomFactoryOrder {
  id: string;
  pieceType: string;
  dimensions: string;
  woodType: string;
  finishType: string;
  budgetEgp: string;
  city: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  referenceImage: string | null;
  createdAt: string;
  assignedFactory?: string;
  status: 'new' | 'connected_to_factory';
}

export interface ProductSpec {
  labelAr: string;
  valueAr: string;
}

export interface FurnitureProduct {
  id: string;
  titleAr: string;
  subtitleEn: string;
  category: Exclude<CategoryId, 'all'>;
  priceEgp: number;
  priceFormatted: string;
  showroomId: string;
  showroomTag: string;
  image: string | null;
  verifiedLabel: string;
  craftsmanNoteAr: string;
  specs: ProductSpec[];
}

export const BACKDROP_IMAGE =
  '/src/assets/images/damietta_workshop_backdrop_1796574333867.jpg';

export const CATEGORIES: CategoryItem[] = [
  { id: 'bedrooms', labelAr: 'غرف نوم', labelEn: 'Bedrooms' },
  { id: 'salons', labelAr: 'صالونات', labelEn: 'Salons' },
  { id: 'dining', labelAr: 'سفرة', labelEn: 'Dining' },
  { id: 'living', labelAr: 'أنتريهات', labelEn: 'Living Rooms' },
  { id: 'kids', labelAr: 'أثاث أطفال', labelEn: 'Kids Furniture' },
  { id: 'white_wood', labelAr: 'الخشب الأبيض', labelEn: 'White Wood' },
];

export const SHOWROOMS: ShowroomItem[] = [
  {
    id: 'alqasr',
    nameAr: 'معرض القصر للأثاث',
    locationAr: 'كورنيش النيل، دمياط',
    establishedYear: '1988',
    specialtyAr: 'غرف نوم مودرن وصالونات مدهبة',
    image: '/src/assets/images/showroom_alqasr_corniche_1796574337173.jpg',
    rating: '4.9',
  },
  {
    id: 'nile-atelier',
    nameAr: 'أتيليه النيل للأثاث',
    locationAr: 'دمياط الجديدة، المحور المركزي',
    establishedYear: '1996',
    specialtyAr: 'سفرة وأنتريهات خشب زان',
    image: '/src/assets/images/showroom_nile_atelier_1796574336757.jpg',
    rating: '4.6',
  },
  {
    id: 'whitewood-dar',
    nameAr: 'معرض الفتح لموبليات الخشب الأبيض',
    locationAr: 'طريق الشعراء، دمياط',
    establishedYear: '1992',
    specialtyAr: 'أثاث غير متشطب · نجارة زان على الأبيض',
    image: null,
    rating: '4.8',
    commissionRate: 4,
  },
  {
    id: 'craftsmen-house',
    nameAr: 'دار الحرفيين للخشب',
    locationAr: 'شارع الجلاء، دمياط',
    establishedYear: '1979',
    specialtyAr: 'تصنيع حسب الطلب وغرف أطفال',
    image: null,
    rating: '4.5',
  },
];

export const PRODUCTS: FurnitureProduct[] = [
  {
    id: 'elegant-bedroom',
    titleAr: 'غرفة نوم مودرن - أليجانت',
    subtitleEn: 'Modern Bedroom',
    category: 'bedrooms',
    priceEgp: 85000,
    priceFormatted: '85,000 ج.م',
    showroomId: 'alqasr',
    showroomTag: 'معرض القصر للأثاث - كورنيش النيل، دمياط',
    image: '/src/assets/images/product_modern_bedroom_elegant_1796574334588.jpg',
    verifiedLabel: 'تم الفحص والمعاينة في دمياط',
    craftsmanNoteAr:
      'مصنوعة يدوياً في ورش دمياط من أجود أخشاب الزان الأحمر المبخر مع تطعيمات نحاس مطفي ومفصلات سوفت كلوز.',
    specs: [
      { labelAr: 'نوع الخشب', valueAr: 'زان أحمر مبخر' },
      { labelAr: 'التشطيب', valueAr: 'دوكو أفران مقاوم للرطوبة' },
      { labelAr: 'أبعاد الدولاب', valueAr: '280 سم عرض × 220 سم ارتفاع' },
      { labelAr: 'الضمان', valueAr: '10 سنوات ضد عيوب التصنيع' },
    ],
  },
  {
    id: 'royal-salon',
    titleAr: 'صالون نيو كلاسيك - التاج الملكي',
    subtitleEn: 'Royal Neo-Classic Salon',
    category: 'salons',
    priceEgp: 72500,
    priceFormatted: '72,500 ج.م',
    showroomId: 'alqasr',
    showroomTag: 'معرض القصر للأثاث - كورنيش النيل، دمياط',
    image: '/src/assets/images/product_royal_salon_damietta_1796574335584.jpg',
    verifiedLabel: 'تم الفحص والمعاينة في دمياط',
    craftsmanNoteAr:
      'أويمة دمياطية يدوية دقيقة على خشب زان روماني معتق مع تذهيب نحاسي هادئ وقماش قطيفة إيطالي.',
    specs: [
      { labelAr: 'نوع الخشب', valueAr: 'زان أحمر روماني منقوش يدوياً' },
      { labelAr: 'التشطيب', valueAr: 'تذهيب أنتيك + دهان أفران' },
      { labelAr: 'مكونات الطقم', valueAr: 'كنبة ثلاثية + ٢ فوتيه + ترابيزة وسط' },
      { labelAr: 'الضمان', valueAr: '10 سنوات ضد عيوب التصنيع' },
    ],
  },
  {
    id: 'walnut-dining',
    titleAr: 'سفرة زان مودرن - لؤلؤة النيل',
    subtitleEn: 'Modern Walnut Dining',
    category: 'dining',
    priceEgp: 64000,
    priceFormatted: '64,000 ج.م',
    showroomId: 'nile-atelier',
    showroomTag: 'أتيليه النيل للأثاث - دمياط الجديدة',
    image: '/src/assets/images/product_dining_suite_walnut_1796574335891.jpg',
    verifiedLabel: 'تم الفحص والمعاينة في دمياط',
    craftsmanNoteAr:
      'طاولة سفرة بقاعدة نحاسية مصقولة وقرصة جوز تركي طبيعي مع بوفيه محفور وثمانية كراسي مبطنة.',
    specs: [
      { labelAr: 'نوع الخشب', valueAr: 'زان مبخر مع قشرة جوز طبيعي' },
      { labelAr: 'التشطيب', valueAr: 'بولي يوريثان مط مقاوم للخدش' },
      { labelAr: 'أبعاد الترابيزة', valueAr: '240 سم طول × 110 سم عرض' },
      { labelAr: 'الضمان', valueAr: '10 سنوات ضد عيوب التصنيع' },
    ],
  },
  {
    id: 'caramel-living',
    titleAr: 'أنتريه مودرن - كراميل لاين',
    subtitleEn: 'Caramel Living Suite',
    category: 'living',
    priceEgp: 48500,
    priceFormatted: '48,500 ج.م',
    showroomId: 'nile-atelier',
    showroomTag: 'أتيليه النيل للأثاث - دمياط الجديدة',
    image: null,
    verifiedLabel: 'تم الفحص والمعاينة في دمياط',
    craftsmanNoteAr:
      'تصميم معماري مريح بإسفنج سوبر سوفت عالي الكثافة وشاسيه خشب زان كامل مع أرجل كراميل مطعمة بالنحاس.',
    specs: [
      { labelAr: 'نوع الخشب', valueAr: 'زان أحمر مبخر بالكامل' },
      { labelAr: 'التشطيب', valueAr: 'قماش كتان معالج ضد البقع' },
      { labelAr: 'مكونات الطقم', valueAr: '٢ كنبة + ٢ فوتيه + بوف' },
      { labelAr: 'الضمان', valueAr: '8 سنوات ضد عيوب التصنيع' },
    ],
  },
  {
    id: 'kids-arabesque',
    titleAr: 'غرفة أطفال - سمارت وود',
    subtitleEn: 'Artisanal Kids Suite',
    category: 'kids',
    priceEgp: 39000,
    priceFormatted: '39,000 ج.م',
    showroomId: 'craftsmen-house',
    showroomTag: 'دار الحرفيين للخشب - شارع الجلاء، دمياط',
    image: null,
    verifiedLabel: 'تم الفحص والمعاينة في دمياط',
    craftsmanNoteAr:
      'دهانات مائية آمنة للأطفال وزوايا دائرية مصقولة مع دولاب جرار وتخزين ذكي تحت السريرين.',
    specs: [
      { labelAr: 'نوع الخشب', valueAr: 'زان أبيض وكونتر أرو طبيعي' },
      { labelAr: 'التشطيب', valueAr: 'دوكو أفران صحي غير سام' },
      { labelAr: 'أبعاد الدولاب', valueAr: '180 سم عرض × 210 سم ارتفاع' },
      { labelAr: 'الضمان', valueAr: '10 سنوات ضد عيوب التصنيع' },
    ],
  },
  {
    id: 'whitewood-bedroom',
    titleAr: 'موبليات الخشب الأبيض - غرفة نوم زان',
    subtitleEn: 'Unfinished White Wood Bedroom',
    category: 'white_wood',
    priceEgp: 42000,
    priceFormatted: '42,000 ج.م',
    showroomId: 'whitewood-dar',
    showroomTag: 'معرض الفتح لموبليات الخشب الأبيض - طريق الشعراء، دمياط',
    image: null,
    verifiedLabel: 'موبليات الخشب الأبيض · تم الفحص في دمياط',
    craftsmanNoteAr:
      'نجارة دمياطية صافية غير متشطبة (بدون دهان أو تنجيد) من خشب الزان الأحمر المبخر والكونتر الجود وود، مصنفرة وجاهزة للتشطيب حسب ذوقك.',
    specs: [
      { labelAr: 'الحالة', valueAr: 'أثاث غير متشطب (على الأبيض)' },
      { labelAr: 'نوع الخشب', valueAr: 'زان أحمر مبخر بدون معجون' },
      { labelAr: 'أبعاد الدولاب', valueAr: '260 سم عرض × 220 سم ارتفاع' },
      { labelAr: 'الجاهزية', valueAr: 'مصنفر وجاهز للدهان والتنجيد' },
    ],
  },
  {
    id: 'whitewood-salon',
    titleAr: 'موبليات الخشب الأبيض - صالون أويمة',
    subtitleEn: 'Unfinished Carved White Wood Salon',
    category: 'white_wood',
    priceEgp: 31500,
    priceFormatted: '31,500 ج.م',
    showroomId: 'whitewood-dar',
    showroomTag: 'معرض الفتح لموبليات الخشب الأبيض - طريق الشعراء، دمياط',
    image: null,
    verifiedLabel: 'موبليات الخشب الأبيض · تم الفحص في دمياط',
    craftsmanNoteAr:
      'شاسيه صالون أويمة يدوية متكامل على الأبيض بدون دهان، تعشيق نقر ولسان متين لسهولة اختيار لون الدوكو والقماش.',
    specs: [
      { labelAr: 'الحالة', valueAr: 'أثاث غير متشطب (شاسيه خام)' },
      { labelAr: 'نوع الخشب', valueAr: 'زان أحمر روماني نخب أول' },
      { labelAr: 'مكونات الطقم', valueAr: 'كنبة ثلاثية + ٢ فوتيه + ترابيزة' },
      { labelAr: 'الجاهزية', valueAr: 'جاهز للمعاينة والتسليم الفوري' },
    ],
  },
];

export const WOOD_FINISH_OPTIONS = [
  { id: 'dark-walnut', labelAr: 'جوزي داكن', swatch: '#3C2314', extraPrice: 0 },
  { id: 'warm-caramel', labelAr: 'كراميل دافئ', swatch: '#9E6235', extraPrice: 0 },
  { id: 'natural-beech', labelAr: 'زان طبيعي مط', swatch: '#C99E6B', extraPrice: 1500 },
];

export const FABRIC_OPTIONS = [
  { id: 'cream-linen', labelAr: 'كتان بيج دافئ', swatch: '#EAE0D2', extraPrice: 0 },
  { id: 'velvet-sand', labelAr: 'قطيفة رملي', swatch: '#D6C2A5', extraPrice: 2500 },
  { id: 'espresso-boucle', labelAr: 'بوكليه بني داكن', swatch: '#5E4433', extraPrice: 3000 },
];

export interface CountryCodeOption {
  iso: string;
  nameAr: string;
  nameEn: string;
  dialCode: string;
  flag: string;
  example: string;
  minDigits: number;
  maxDigits: number;
}

export const COUNTRY_CODES: CountryCodeOption[] = [
  { iso: 'EG', nameAr: 'مصر', nameEn: 'Egypt', dialCode: '+20', flag: '🇪🇬', example: '01012345678', minDigits: 10, maxDigits: 11 },
  { iso: 'SA', nameAr: 'السعودية', nameEn: 'Saudi Arabia', dialCode: '+966', flag: '🇸🇦', example: '501234567', minDigits: 9, maxDigits: 10 },
  { iso: 'AE', nameAr: 'الإمارات', nameEn: 'UAE', dialCode: '+971', flag: '🇦🇪', example: '501234567', minDigits: 9, maxDigits: 10 },
  { iso: 'KW', nameAr: 'الكويت', nameEn: 'Kuwait', dialCode: '+965', flag: '🇰🇼', example: '50123456', minDigits: 8, maxDigits: 8 },
  { iso: 'QA', nameAr: 'قطر', nameEn: 'Qatar', dialCode: '+974', flag: '🇶🇦', example: '50123456', minDigits: 8, maxDigits: 8 },
  { iso: 'BH', nameAr: 'البحرين', nameEn: 'Bahrain', dialCode: '+973', flag: '🇧🇭', example: '36123456', minDigits: 8, maxDigits: 8 },
  { iso: 'OM', nameAr: 'عُمان', nameEn: 'Oman', dialCode: '+968', flag: '🇴🇲', example: '91234567', minDigits: 8, maxDigits: 8 },
  { iso: 'JO', nameAr: 'الأردن', nameEn: 'Jordan', dialCode: '+962', flag: '🇯🇴', example: '791234567', minDigits: 9, maxDigits: 10 },
  { iso: 'LB', nameAr: 'لبنان', nameEn: 'Lebanon', dialCode: '+961', flag: '🇱🇧', example: '71123456', minDigits: 7, maxDigits: 8 },
  { iso: 'IQ', nameAr: 'العراق', nameEn: 'Iraq', dialCode: '+964', flag: '🇮🇶', example: '7701234567', minDigits: 10, maxDigits: 11 },
  { iso: 'LY', nameAr: 'ليبيا', nameEn: 'Libya', dialCode: '+218', flag: '🇱🇾', example: '911234567', minDigits: 9, maxDigits: 10 },
  { iso: 'TN', nameAr: 'تونس', nameEn: 'Tunisia', dialCode: '+216', flag: '🇹🇳', example: '20123456', minDigits: 8, maxDigits: 8 },
  { iso: 'DZ', nameAr: 'الجزائر', nameEn: 'Algeria', dialCode: '+213', flag: '🇩🇿', example: '551234567', minDigits: 9, maxDigits: 10 },
  { iso: 'MA', nameAr: 'المغرب', nameEn: 'Morocco', dialCode: '+212', flag: '🇲🇦', example: '612345678', minDigits: 9, maxDigits: 10 },
  { iso: 'SD', nameAr: 'السودان', nameEn: 'Sudan', dialCode: '+249', flag: '🇸🇩', example: '911234567', minDigits: 9, maxDigits: 10 },
  { iso: 'PS', nameAr: 'فلسطين', nameEn: 'Palestine', dialCode: '+970', flag: '🇵🇸', example: '591234567', minDigits: 9, maxDigits: 10 },
  { iso: 'YE', nameAr: 'اليمن', nameEn: 'Yemen', dialCode: '+967', flag: '🇾🇪', example: '711234567', minDigits: 9, maxDigits: 10 },
  { iso: 'SY', nameAr: 'سوريا', nameEn: 'Syria', dialCode: '+963', flag: '🇸🇾', example: '931234567', minDigits: 9, maxDigits: 10 },
  { iso: 'US', nameAr: 'أمريكا وكندا', nameEn: 'USA & Canada', dialCode: '+1', flag: '🇺🇸', example: '2025550143', minDigits: 10, maxDigits: 10 },
  { iso: 'GB', nameAr: 'المملكة المتحدة', nameEn: 'United Kingdom', dialCode: '+44', flag: '🇬🇧', example: '7911123456', minDigits: 9, maxDigits: 11 },
  { iso: 'FR', nameAr: 'فرنسا', nameEn: 'France', dialCode: '+33', flag: '🇫🇷', example: '612345678', minDigits: 9, maxDigits: 10 },
  { iso: 'DE', nameAr: 'ألمانيا', nameEn: 'Germany', dialCode: '+49', flag: '🇩🇪', example: '15123456789', minDigits: 9, maxDigits: 12 },
  { iso: 'IT', nameAr: 'إيطاليا', nameEn: 'Italy', dialCode: '+39', flag: '🇮🇹', example: '3123456789', minDigits: 9, maxDigits: 11 },
  { iso: 'ES', nameAr: 'إسبانيا', nameEn: 'Spain', dialCode: '+34', flag: '🇪🇸', example: '612345678', minDigits: 9, maxDigits: 9 },
  { iso: 'NL', nameAr: 'هولندا', nameEn: 'Netherlands', dialCode: '+31', flag: '🇳🇱', example: '612345678', minDigits: 9, maxDigits: 10 },
  { iso: 'CH', nameAr: 'سويسرا', nameEn: 'Switzerland', dialCode: '+41', flag: '🇨🇭', example: '781234567', minDigits: 9, maxDigits: 10 },
  { iso: 'SE', nameAr: 'السويد', nameEn: 'Sweden', dialCode: '+46', flag: '🇸🇪', example: '701234567', minDigits: 7, maxDigits: 10 },
  { iso: 'TR', nameAr: 'تركيا', nameEn: 'Turkey', dialCode: '+90', flag: '🇹🇷', example: '5012345678', minDigits: 10, maxDigits: 11 },
  { iso: 'RU', nameAr: 'روسيا', nameEn: 'Russia', dialCode: '+7', flag: '🇷🇺', example: '9123456789', minDigits: 10, maxDigits: 10 },
  { iso: 'CN', nameAr: 'الصين', nameEn: 'China', dialCode: '+86', flag: '🇨🇳', example: '13800138000', minDigits: 10, maxDigits: 11 },
  { iso: 'IN', nameAr: 'الهند', nameEn: 'India', dialCode: '+91', flag: '🇮🇳', example: '9812345678', minDigits: 10, maxDigits: 10 },
  { iso: 'PK', nameAr: 'باكستان', nameEn: 'Pakistan', dialCode: '+92', flag: '🇵🇰', example: '3012345678', minDigits: 10, maxDigits: 11 },
  { iso: 'MY', nameAr: 'ماليزيا', nameEn: 'Malaysia', dialCode: '+60', flag: '🇲🇾', example: '123456789', minDigits: 9, maxDigits: 11 },
  { iso: 'ID', nameAr: 'إندونيسيا', nameEn: 'Indonesia', dialCode: '+62', flag: '🇮🇩', example: '8123456789', minDigits: 9, maxDigits: 12 },
  { iso: 'JP', nameAr: 'اليابان', nameEn: 'Japan', dialCode: '+81', flag: '🇯🇵', example: '9012345678', minDigits: 9, maxDigits: 11 },
  { iso: 'KR', nameAr: 'كوريا الجنوبية', nameEn: 'South Korea', dialCode: '+82', flag: '🇰🇷', example: '1012345678', minDigits: 9, maxDigits: 11 },
  { iso: 'AU', nameAr: 'أستراليا', nameEn: 'Australia', dialCode: '+61', flag: '🇦🇺', example: '412345678', minDigits: 9, maxDigits: 10 },
  { iso: 'BR', nameAr: 'البرازيل', nameEn: 'Brazil', dialCode: '+55', flag: '🇧🇷', example: '11912345678', minDigits: 10, maxDigits: 11 },
  { iso: 'ZA', nameAr: 'جنوب أفريقيا', nameEn: 'South Africa', dialCode: '+27', flag: '🇿🇦', example: '821234567', minDigits: 9, maxDigits: 10 },
  { iso: 'NG', nameAr: 'نيجيريا', nameEn: 'Nigeria', dialCode: '+234', flag: '🇳🇬', example: '8021234567', minDigits: 10, maxDigits: 11 },
];

export function normalizeEgyptianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('20') && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  if (digits.length === 10 && digits.startsWith('1')) {
    return `0${digits}`;
  }
  return digits;
}

export function formatEgyptianPhoneDisplay(normalized: string): string {
  const withoutZero = normalized.startsWith('0')
    ? normalized.slice(1)
    : normalized;
  return `+20 ${withoutZero.slice(0, 3)} ${withoutZero.slice(3, 6)} ${withoutZero.slice(6)}`;
}

export function normalizePhoneForCountry(
  raw: string,
  dialCode: string
): string {
  if (dialCode === '+20') {
    return normalizeEgyptianPhone(raw);
  }
  const digits = raw.replace(/\D/g, '');
  const codeDigits = dialCode.replace(/\D/g, '');
  const stripped =
    codeDigits && digits.startsWith(codeDigits) && digits.length > codeDigits.length + 5
      ? digits.slice(codeDigits.length)
      : digits;
  const national = stripped.startsWith('0') ? stripped.slice(1) : stripped;
  return `${dialCode}-${national}`;
}

export function validatePhoneForCountry(
  raw: string,
  country: CountryCodeOption
): boolean {
  if (country.dialCode === '+20') {
    const eg = normalizeEgyptianPhone(raw);
    return /^01[0125]\d{8}$/.test(eg);
  }
  const digits = raw.replace(/\D/g, '');
  const national = digits.startsWith('0') ? digits.slice(1) : digits;
  return (
    national.length >= country.minDigits &&
    national.length <= country.maxDigits
  );
}

export function formatInternationalPhoneDisplay(
  raw: string,
  dialCode: string
): string {
  if (dialCode === '+20') {
    return formatEgyptianPhoneDisplay(normalizeEgyptianPhone(raw));
  }
  const digits = raw.replace(/\D/g, '');
  const national = digits.startsWith('0') ? digits.slice(1) : digits;
  const grouped = national.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
  return `${dialCode} ${grouped || national}`;
}

export const APP_OWNER_ACCOUNT = {
  id: 'app-owner-primary',
  ownerName: 'محمد بدر',
  titleAr: 'مالك التطبيق والمنصة',
  phoneNormalized: '01016419408',
  phoneDisplay: '+20 101 641 9408',
  email: 'mohamedbadr111131@gmail.com',
} as const;

export const INITIAL_APPROVED_SHOWROOMS: ApprovedShowroomAccount[] = [
  {
    id: 'acc-alqasr',
    showroomId: 'alqasr',
    ownerName: 'الحاج محمود الشناوي',
    showroomName: 'معرض القصر للأثاث',
    locationAr: 'كورنيش النيل، دمياط',
    phoneNormalized: '01005551001',
    phoneDisplay: '+20 100 555 1001',
    commissionRate: 5,
    active: true,
    approvedAt: 'عضو معتمد · دخول مباشر',
    shopType: 'finished',
  },
  {
    id: 'acc-nile',
    showroomId: 'nile-atelier',
    ownerName: 'م. طارق البلتاجي',
    showroomName: 'أتيليه النيل للأثاث',
    locationAr: 'دمياط الجديدة، المحور المركزي',
    phoneNormalized: '01024442002',
    phoneDisplay: '+20 102 444 2002',
    commissionRate: 6,
    active: true,
    approvedAt: 'عضو معتمد · دخول مباشر',
    shopType: 'finished',
  },
  {
    id: 'acc-whitewood',
    showroomId: 'whitewood-dar',
    ownerName: 'الأسطى عادل الفتح',
    showroomName: 'معرض الفتح لموبليات الخشب الأبيض',
    locationAr: 'طريق الشعراء، دمياط',
    phoneNormalized: '01055553333',
    phoneDisplay: '+20 105 555 3333',
    commissionRate: 4,
    active: true,
    approvedAt: 'محل خشب أبيض معتمد · دخول مباشر',
    shopType: 'white_wood',
  },
];

export const INITIAL_PENDING_REQUESTS: ShowroomJoinRequest[] = [
  {
    id: 'REQ-401',
    ownerName: 'أ. كريم العدل',
    showroomName: 'معرض الأندلس للأثاث الراقي',
    locationAr: 'شارع الجلاء، دمياط',
    specialtyAr: 'غرف نوم مودرن وسفرة زان مبخر',
    phoneNormalized: '01123456789',
    phoneDisplay: '+20 112 345 6789',
    requestedAt: 'منذ 15 دقيقة',
    status: 'pending',
  },
];

export const EXPERIENCE_TAG_OPTIONS = [
  'جودة الخشب الزان',
  'دقة التشطيب',
  'الالتزام بالميعاد',
  'تعامل راقٍ بالمعرض',
  'سعر عادل ومباشر',
];

export const INITIAL_SHOWROOM_REVIEWS: ShowroomReview[] = [
  {
    id: 'rev-1',
    showroomId: 'alqasr',
    customerName: 'م. شريف عبد الرحمن',
    city: 'القاهرة الجديدة',
    rating: 5,
    experienceTags: ['جودة الخشب الزان', 'دقة التشطيب', 'الالتزام بالميعاد'],
    commentAr:
      'استلمت غرفة النوم أليجانت في المعاد المحدد، الخشب الزان المبخر تقيل والتشطيب الدوكو ممتاز جداً بدون أي ملاحظة.',
    purchasedItemAr: 'غرفة نوم مودرن - أليجانت',
    createdAt: 'منذ يومين',
    verifiedPurchase: true,
  },
  {
    id: 'rev-2',
    showroomId: 'alqasr',
    customerName: 'د. هبة السعيد',
    city: 'الإسكندرية',
    rating: 5,
    experienceTags: ['دقة التشطيب', 'تعامل راقٍ بالمعرض'],
    commentAr:
      'المعاينة في كورنيش دمياط كانت مريحة جداً والفني شرح كل تفاصيل النجارة والضمان. صالون التاج الملكي تحفة.',
    purchasedItemAr: 'صالون نيو كلاسيك - التاج الملكي',
    createdAt: 'منذ 5 أيام',
    verifiedPurchase: true,
  },
  {
    id: 'rev-3',
    showroomId: 'alqasr',
    customerName: 'أ. طارق منصور',
    city: 'المنصورة',
    rating: 5,
    experienceTags: ['جودة الخشب الزان', 'سعر عادل ومباشر'],
    commentAr: 'جودة ممتازة وأفضل بكتير من معارض القاهرة وبنفس المواصفات المكتوبة.',
    purchasedItemAr: 'غرفة نوم مودرن - أليجانت',
    createdAt: 'منذ أسبوع',
    verifiedPurchase: true,
  },
  {
    id: 'rev-4',
    showroomId: 'whitewood-dar',
    customerName: 'أ. محمود سلامة',
    city: 'الزقازيق',
    rating: 5,
    experienceTags: ['جودة الخشب الزان', 'سعر عادل ومباشر'],
    commentAr:
      'اشتريت غرفة نوم على الأبيض والنجارة صافية ونقر ولسان بدون أي سوس أو عيوب في الكونتر. وفر معايا كتير.',
    purchasedItemAr: 'موبليات الخشب الأبيض - غرفة نوم زان',
    createdAt: 'منذ 3 أيام',
    verifiedPurchase: true,
  },
  {
    id: 'rev-5',
    showroomId: 'whitewood-dar',
    customerName: 'م. وليد إبراهيم',
    city: 'طنطا',
    rating: 5,
    experienceTags: ['جودة الخشب الزان', 'تعامل راقٍ بالمعرض'],
    commentAr:
      'ممتازين في الخشب الأبيض، عاينت الشاسيه قبل الدهان واتأكدت إن كله زان أحمر مبخر.',
    purchasedItemAr: 'موبليات الخشب الأبيض - صالون أويمة',
    createdAt: 'منذ 6 أيام',
    verifiedPurchase: true,
  },
  {
    id: 'rev-6',
    showroomId: 'whitewood-dar',
    customerName: 'أ. إيهاب جاد',
    city: 'دمياط',
    rating: 4,
    experienceTags: ['سعر عادل ومباشر'],
    commentAr: 'تشكيلة كبيرة على الأبيض وأسعار مباشرة من المحل.',
    purchasedItemAr: 'موبليات الخشب الأبيض - غرفة نوم زان',
    createdAt: 'منذ أسبوعين',
    verifiedPurchase: true,
  },
  {
    id: 'rev-7',
    showroomId: 'nile-atelier',
    customerName: 'أ. نادر شوقي',
    city: 'المعادي، القاهرة',
    rating: 5,
    experienceTags: ['دقة التشطيب', 'الالتزام بالميعاد'],
    commentAr:
      'السفرة وصلت متغلفة كويس جداً والدهان المط مقاوم للخدش فعلاً.',
    purchasedItemAr: 'سفرة زان مودرن - لؤلؤة النيل',
    createdAt: 'منذ 4 أيام',
    verifiedPurchase: true,
  },
  {
    id: 'rev-8',
    showroomId: 'nile-atelier',
    customerName: 'أ. سارة فوزي',
    city: 'بورسعيد',
    rating: 4,
    experienceTags: ['تعامل راقٍ بالمعرض'],
    commentAr:
      'الأنتريه مريح جداً وقماش الكتان ممتاز، التأخير كان يوم واحد بس للشحن.',
    purchasedItemAr: 'أنتريه مودرن - كراميل لاين',
    createdAt: 'منذ 9 أيام',
    verifiedPurchase: true,
  },
  {
    id: 'rev-9',
    showroomId: 'craftsmen-house',
    customerName: 'أ. خالد عبد الله',
    city: 'الإسماعيلية',
    rating: 4,
    experienceTags: ['جودة الخشب الزان', 'سعر عادل ومباشر'],
    commentAr:
      'غرفة الأطفال عملية جداً ودهانها صحي بدون ريحة.',
    purchasedItemAr: 'غرفة أطفال - سمارت وود',
    createdAt: 'منذ أسبوع',
    verifiedPurchase: true,
  },
];

export interface ShowroomRatingStats {
  average: number;
  formatted: string;
  count: number;
}

export function getShowroomRatingStats(
  showroom: ShowroomItem,
  reviews: ShowroomReview[]
): ShowroomRatingStats {
  const srReviews = reviews.filter((r) => r.showroomId === showroom.id);
  if (typeof showroom.ratingOverride === 'number') {
    const clamped = Math.max(1, Math.min(5, showroom.ratingOverride));
    return {
      average: clamped,
      formatted: clamped.toFixed(1),
      count: srReviews.length,
    };
  }
  if (srReviews.length === 0) {
    const parsed = parseFloat(showroom.rating);
    const fallback = Number.isFinite(parsed) ? parsed : 4.5;
    return {
      average: fallback,
      formatted: fallback.toFixed(1),
      count: 0,
    };
  }
  const sum = srReviews.reduce((acc, r) => acc + r.rating, 0);
  const avg = sum / srReviews.length;
  return {
    average: avg,
    formatted: avg.toFixed(1),
    count: srReviews.length,
  };
}

export function sortShowroomsByRating(
  showrooms: ShowroomItem[],
  reviews: ShowroomReview[]
): ShowroomItem[] {
  return [...showrooms].sort((a, b) => {
    const statsA = getShowroomRatingStats(a, reviews);
    const statsB = getShowroomRatingStats(b, reviews);
    if (Math.abs(statsB.average - statsA.average) > 0.001) {
      return statsB.average - statsA.average;
    }
    return statsB.count - statsA.count;
  });
}

export type PaymentMethodType = 'instapay' | 'wallet';

export type WalletProviderId =
  | 'vodafone_cash'
  | 'orange_cash'
  | 'etisalat_cash'
  | 'we_pay'
  | 'meeza_wallet';

export interface WalletProviderOption {
  id: WalletProviderId;
  nameAr: string;
  nameEn: string;
  shortLabel: string;
  accentBg: string;
  accentText: string;
}

export const WALLET_PROVIDERS: WalletProviderOption[] = [
  {
    id: 'vodafone_cash',
    nameAr: 'فودافون كاش',
    nameEn: 'Vodafone Cash',
    shortLabel: 'VF Cash',
    accentBg: '#C62828',
    accentText: '#FFFFFF',
  },
  {
    id: 'orange_cash',
    nameAr: 'أورنج كاش',
    nameEn: 'Orange Cash',
    shortLabel: 'Orange',
    accentBg: '#E65100',
    accentText: '#FFFFFF',
  },
  {
    id: 'etisalat_cash',
    nameAr: 'اتصالات كاش',
    nameEn: 'e& Money',
    shortLabel: 'e& Cash',
    accentBg: '#2E7D32',
    accentText: '#FFFFFF',
  },
  {
    id: 'we_pay',
    nameAr: 'وي باي',
    nameEn: 'WE Pay',
    shortLabel: 'WE Pay',
    accentBg: '#6A1B9A',
    accentText: '#FFFFFF',
  },
  {
    id: 'meeza_wallet',
    nameAr: 'محفظة بنكية (ميزة)',
    nameEn: 'Bank Meeza Wallet',
    shortLabel: 'Meeza',
    accentBg: '#1D4E89',
    accentText: '#FFFFFF',
  },
];

export interface PlatformPaymentSettings {
  instapayHandle: string;
  instapayHolderName: string;
  walletNumber: string;
  walletHolderName: string;
  depositPercent: number;
}

export const INITIAL_PAYMENT_SETTINGS: PlatformPaymentSettings = {
  instapayHandle: 'damietta.furniture@instapay',
  instapayHolderName: 'محمد بدر · Damietta Furniture',
  walletNumber: '01016419408',
  walletHolderName: 'محمد بدر',
  depositPercent: 20,
};

export interface DeliveryLocationData {
  lat: number;
  lng: number;
  placeId?: string;
  formattedAddress?: string;
  displayName?: string;
}

export interface PaymentTransaction {
  id: string;
  orderId: string;
  itemTitle: string;
  showroomId: string;
  showroomName: string;
  totalOrderEgp: number;
  amountPaidEgp: number;
  remainingEgp: number;
  paymentMode: 'full' | 'deposit';
  method: PaymentMethodType;
  methodLabelAr: string;
  maskedSource: string;
  referenceCode: string;
  commissionRate: number;
  commissionAmountEgp: number;
  showroomNetEgp: number;
  customerName: string;
  customerPhone?: string;
  deliveryGovernorate?: string;
  deliveryAddress?: string;
  deliveryNotes?: string;
  locationLatLng?: { lat: number; lng: number };
  placeId?: string;
  mapPlaceLabel?: string;
  createdAt: string;
  status: 'paid';
}

export const INITIAL_PAYMENT_TRANSACTIONS: PaymentTransaction[] = [
  {
    id: 'PAY-8421',
    orderId: '#DM-1940',
    itemTitle: 'غرفة نوم مودرن - أليجانت',
    showroomId: 'alqasr',
    showroomName: 'معرض القصر للأثاث',
    totalOrderEgp: 85000,
    amountPaidEgp: 17000,
    remainingEgp: 68000,
    paymentMode: 'deposit',
    method: 'instapay',
    methodLabelAr: 'إنستا باي (InstaPay)',
    maskedSource: 'sherif.abdelrahman@instapay',
    referenceCode: 'IPN-7492018',
    commissionRate: 5,
    commissionAmountEgp: 850,
    showroomNetEgp: 16150,
    customerName: 'م. شريف عبد الرحمن',
    createdAt: 'اليوم · 2:15 م',
    status: 'paid',
  },
  {
    id: 'PAY-8415',
    orderId: '#DM-1912',
    itemTitle: 'سفرة زان مودرن - لؤلؤة النيل',
    showroomId: 'nile-atelier',
    showroomName: 'أتيليه النيل للأثاث',
    totalOrderEgp: 64000,
    amountPaidEgp: 12800,
    remainingEgp: 51200,
    paymentMode: 'deposit',
    method: 'wallet',
    methodLabelAr: 'فودافون كاش',
    maskedSource: '010••••4821',
    referenceCode: 'WLT-903412',
    commissionRate: 6,
    commissionAmountEgp: 768,
    showroomNetEgp: 12032,
    customerName: 'أ. نادر شوقي',
    createdAt: 'أمس · 7:40 م',
    status: 'paid',
  },
];





import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  UserCheck,
  Camera,
  Sparkles,
  Clock,
  Store,
  XCircle,
  KeyRound,
  X,
  Mail,
  Crown,
  ChevronDown,
  Search,
  Globe,
} from 'lucide-react';
import {
  ApprovedShowroomAccount,
  ShowroomJoinRequest,
  ShopType,
  APP_OWNER_ACCOUNT,
  COUNTRY_CODES,
  CountryCodeOption,
  normalizePhoneForCountry,
  validatePhoneForCountry,
  formatInternationalPhoneDisplay,
} from '../data/damiettaData';
import { GoldenArmchairIcon } from './DamiettaIcons';

export type UserRole = 'customer' | 'field_admin' | 'platform_owner';
export type AuthProvider = 'phone' | 'google' | 'apple';

export interface AuthSession {
  phone: string;
  phoneNormalized: string;
  role: UserRole;
  displayName: string;
  provider?: AuthProvider;
  email?: string;
  showroomAccount?: ApprovedShowroomAccount;
}

interface PhoneLoginScreenProps {
  currentSession: AuthSession | null;
  approvedShowrooms: ApprovedShowroomAccount[];
  joinRequests: ShowroomJoinRequest[];
  onLoginSuccess: (session: AuthSession) => void;
  onSubmitShowroomRequest: (request: ShowroomJoinRequest) => void;
  onLogout: () => void;
  onContinueToApp: (role: UserRole) => void;
  onOpenPlatformAdmin?: () => void;
}

export const PhoneLoginScreen: React.FC<PhoneLoginScreenProps> = ({
  currentSession,
  approvedShowrooms,
  joinRequests,
  onLoginSuccess,
  onSubmitShowroomRequest,
  onLogout,
  onContinueToApp,
  onOpenPlatformAdmin,
}) => {
  const [step, setStep] = useState<'phone' | 'otp' | 'pending_review'>('phone');
  const [role, setRole] = useState<UserRole>('field_admin');
  const [selectedCountry, setSelectedCountry] = useState<CountryCodeOption>(
    COUNTRY_CODES[0]
  );
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [phoneInput, setPhoneInput] = useState('01005551001');
  const [fullName, setFullName] = useState('');
  const [showroomName, setShowroomName] = useState('');
  const [showroomLocation, setShowroomLocation] = useState('كورنيش النيل، دمياط');
  const [specialtyAr, setSpecialtyAr] = useState('غرف نوم وصالونات زان');
  const [shopType, setShopType] = useState<ShopType>('finished');
  const [errorMsg, setErrorMsg] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const [submittedPhoneNorm, setSubmittedPhoneNorm] = useState<string>('');
  const [socialModal, setSocialModal] = useState<'google' | 'apple' | null>(
    null
  );
  const [socialName, setSocialName] = useState('أحمد محمود');
  const [socialEmail, setSocialEmail] = useState('ahmed.visitor@gmail.com');
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const normalizedInput = normalizePhoneForCountry(
    phoneInput,
    selectedCountry.dialCode
  );
  const isPhoneValid = validatePhoneForCountry(phoneInput, selectedCountry);
  const isAppOwnerPhone =
    selectedCountry.dialCode === '+20' &&
    normalizedInput === APP_OWNER_ACCOUNT.phoneNormalized;
  const matchedApproved = approvedShowrooms.find(
    (acc) => acc.phoneNormalized === normalizedInput
  );
  const matchedPendingOrRejected = joinRequests.find(
    (req) => req.phoneNormalized === normalizedInput
  );

  // Watch if a pending showroom request gets approved in real time!
  const watchedApproved = submittedPhoneNorm
    ? approvedShowrooms.find(
        (acc) => acc.phoneNormalized === submittedPhoneNorm
      )
    : undefined;
  const watchedRequest = submittedPhoneNorm
    ? joinRequests.find((req) => req.phoneNormalized === submittedPhoneNorm)
    : undefined;

  useEffect(() => {
    if (step !== 'otp' || resendTimer <= 0) return;
    const timer = window.setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, resendTimer]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPhoneValid) {
      setErrorMsg(
        `يرجى إدخال رقم موبايل صحيح لدولة ${selectedCountry.nameAr} (مثال: ${selectedCountry.example})`
      );
      return;
    }

    if (
      !isAppOwnerPhone &&
      role === 'field_admin' &&
      !matchedApproved &&
      !matchedPendingOrRejected &&
      !showroomName.trim()
    ) {
      setErrorMsg('يرجى إدخال اسم المعرض لإرسال طلب المعاينة والموافقة.');
      return;
    }

    setErrorMsg('');
    setOtpDigits(['', '', '', '']);
    setResendTimer(30);
    setStep('otp');
    window.setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 60);
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    setErrorMsg('');

    if (digit && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleAutoFillDemoOtp = () => {
    setOtpDigits(['4', '8', '2', '0']);
    setErrorMsg('');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < 4) {
      setErrorMsg('يرجى إدخال كود التحقق المكون من 4 أرقام');
      return;
    }

    const displayPhone = formatInternationalPhoneDisplay(
      phoneInput,
      selectedCountry.dialCode
    );

    // 0. Designated App Owner Account -> Direct login to Platform Owner page
    if (isAppOwnerPhone) {
      onLoginSuccess({
        phone: APP_OWNER_ACCOUNT.phoneDisplay,
        phoneNormalized: APP_OWNER_ACCOUNT.phoneNormalized,
        role: 'platform_owner',
        displayName: APP_OWNER_ACCOUNT.ownerName,
        email: APP_OWNER_ACCOUNT.email,
        provider: 'phone',
      });
      return;
    }

    // 1. Customer direct login
    if (role === 'customer') {
      onLoginSuccess({
        phone: displayPhone,
        phoneNormalized: normalizedInput,
        role: 'customer',
        displayName: fullName.trim() || 'عميل دمياط',
      });
      return;
    }

    // 2. Approved Showroom Owner -> Direct Login without needing approval again!
    if (matchedApproved) {
      if (!matchedApproved.active) {
        setErrorMsg(
          'تم إيقاف حساب المعرض مؤقتاً من إدارة المنصة. تواصل مع الإدارة.'
        );
        return;
      }
      onLoginSuccess({
        phone: displayPhone,
        phoneNormalized: normalizedInput,
        role: 'field_admin',
        displayName: matchedApproved.ownerName,
        showroomAccount: matchedApproved,
      });
      return;
    }

    // 3. New or Existing Pending/Rejected Showroom Owner -> Inspection & Approval Gate
    setSubmittedPhoneNorm(normalizedInput);

    if (!matchedPendingOrRejected) {
      const newReq: ShowroomJoinRequest = {
        id: `REQ-${Math.floor(402 + Math.random() * 590)}`,
        ownerName: fullName.trim() || 'صاحب معرض جديد',
        showroomName: showroomName.trim() || 'معرض أثاث دمياطي',
        locationAr: showroomLocation.trim() || 'دمياط',
        specialtyAr:
          specialtyAr.trim() ||
          (shopType === 'white_wood'
            ? 'موبليات الخشب الأبيض (غير متشطب)'
            : 'غرف نوم وصالونات'),
        shopType,
        phoneNormalized: normalizedInput,
        phoneDisplay: displayPhone,
        requestedAt: 'الآن',
        status: 'pending',
      };
      onSubmitShowroomRequest(newReq);
    }

    setStep('pending_review');
  };

  // Logged-in Session View
  if (currentSession) {
    return (
      <div
        dir="rtl"
        className="flex-1 flex flex-col justify-between bg-[#FAF6F0] text-[#2C1D13] p-5 pb-8"
      >
        <div className="space-y-4 pt-3">
          <div className="flex items-center justify-center gap-2">
            <GoldenArmchairIcon className="w-7 h-7" />
            <h1 className="font-brand-serif text-[21px] font-bold text-[#2C1D13]">
              Damietta Furniture
            </h1>
          </div>

          <div className="rounded-3xl bg-white border border-[#D4B06A]/65 p-4.5 text-center space-y-2.5 shadow-[0_12px_28px_-14px_rgba(59,35,20,0.28)]">
            <div className="w-13 h-13 rounded-full bg-[#3B2314] text-[#F5DFA7] flex items-center justify-center mx-auto border-2 border-[#D8B263]">
              <CheckCircle2 className="w-6.5 h-6.5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-[#9A6E24]">
                {currentSession.role === 'platform_owner'
                  ? 'حساب مالك التطبيق المعتمد · صلاحية إدارة كاملة'
                  : currentSession.role === 'field_admin'
                    ? 'حساب معرض معتمد · دخول مباشر'
                    : currentSession.provider === 'google'
                      ? 'دخول موثق عبر حساب Google'
                      : currentSession.provider === 'apple'
                        ? 'دخول موثق عبر حساب Apple'
                        : 'تم تسجيل الدخول بنجاح'}
              </p>
              <h2 className="text-[16px] font-extrabold text-[#2C1D13] mt-0.5">
                {currentSession.displayName}
              </h2>
              <p
                dir="ltr"
                className="text-[12.5px] font-bold text-[#6F4D32] tabular-nums mt-0.5"
              >
                {currentSession.email || currentSession.phone}
              </p>
            </div>

            {currentSession.role === 'platform_owner' ? (
              <div className="rounded-2xl bg-[#3B2314] border border-[#D8B263] p-3 text-right space-y-1 text-[11.5px] text-[#FAF6F0]">
                <p className="font-extrabold text-[#F5DFA7] flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-[#E8C574] shrink-0" />
                  <span>{APP_OWNER_ACCOUNT.titleAr}</span>
                </p>
                <p className="text-[#EBD6AE] text-[11px]">
                  تحكم كامل في معاينات المعارض، تحديد نسب العمولات، وربط طلبات
                  العمولة بالمصانع.
                </p>
              </div>
            ) : currentSession.showroomAccount ? (
              <div className="rounded-2xl bg-[#F4ECE0] border border-[#E2D2BA] p-3 text-right space-y-1 text-[11.5px]">
                <p className="font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#9B6E24] shrink-0" />
                  <span>{currentSession.showroomAccount.showroomName}</span>
                </p>
                <p className="text-[#6F4D32]">
                  {currentSession.showroomAccount.locationAr}
                </p>
                {currentSession.showroomAccount.shopType === 'white_wood' && (
                  <p className="text-[11px] font-extrabold text-[#9A6E24]">
                    قسم: موبليات الخشب الأبيض (أثاث غير متشطب)
                  </p>
                )}
                <div className="pt-1 border-t border-[#E3D1B6] flex items-center justify-between">
                  <span className="font-semibold text-[#5C3B24]">
                    عمولة المنصة المتفق عليها:
                  </span>
                  <span className="font-extrabold text-[#9A6E24] tabular-nums">
                    {currentSession.showroomAccount.commissionRate}%
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#F4ECE0] border border-[#E2D2BA] px-3 py-2 text-[11.5px] font-bold text-[#4B2F1D]">
                الصلاحية: عميل / زائر · تصفح وحجز معاينات المعارض
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => onContinueToApp(currentSession.role)}
            className="w-full h-12 rounded-2xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[13px] font-extrabold flex items-center justify-center gap-2"
          >
            {currentSession.role === 'platform_owner' ? (
              <>
                <Crown className="w-4 h-4" />
                <span>الدخول المباشر لصفحة مالك التطبيق</span>
              </>
            ) : currentSession.role === 'field_admin' ? (
              <>
                <Camera className="w-4 h-4" />
                <span>فتح لوحة صاحب المعرض</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>الدخول إلى سوق دمياط للأثاث</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onLogout();
              setStep('phone');
              setSubmittedPhoneNorm('');
            }}
            className="w-full h-11 rounded-2xl border border-[#3B2314]/35 text-[#4B2F1D] text-[12px] font-bold hover:bg-[#EFE5D6] transition-colors"
          >
            تسجيل الخروج وتبديل الحساب
          </button>
        </div>
      </div>
    );
  }

  // Pending / Approved / Rejected Showroom Review Screen
  if (step === 'pending_review') {
    if (watchedApproved) {
      return (
        <div
          dir="rtl"
          className="flex-1 flex flex-col justify-between bg-[#FAF6F0] text-[#2C1D13] p-5 pb-8"
        >
          <div className="space-y-4 pt-6 text-center">
            <div className="w-15 h-15 rounded-full gold-metallic-badge text-[#281509] flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-[11.5px] font-extrabold text-[#9A6E24]">
                تمت الموافقة وتفعيل حسابك!
              </p>
              <h2 className="text-[17px] font-extrabold text-[#2C1D13]">
                {watchedApproved.showroomName}
              </h2>
              <p className="text-[12px] text-[#6F4D32]">
                أصبح بإمكانك الدخول المباشر ورفع منتجاتك دون انتظار موافقة
                مستقبلاً.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#D4B06A]/65 p-3.5 text-right space-y-1.5 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#7A593E]">رقم الحساب المعتمد:</span>
                <span dir="ltr" className="font-bold tabular-nums">
                  {watchedApproved.phoneDisplay}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A593E]">عمولة البيع بالتطبيق:</span>
                <span className="font-extrabold text-[#9A6E24] tabular-nums">
                  {watchedApproved.commissionRate}%
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onLoginSuccess({
                phone: watchedApproved.phoneDisplay,
                phoneNormalized: watchedApproved.phoneNormalized,
                role: 'field_admin',
                displayName: watchedApproved.ownerName,
                showroomAccount: watchedApproved,
              })
            }
            className="w-full h-12 rounded-2xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[13px] font-extrabold flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4" />
            <span>دخول مباشر لحساب المعرض</span>
          </button>
        </div>
      );
    }

    const isRejected = watchedRequest?.status === 'rejected';

    return (
      <div
        dir="rtl"
        className="flex-1 flex flex-col justify-between bg-[#FAF6F0] text-[#2C1D13] p-5 pb-7"
      >
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-center gap-2">
            <GoldenArmchairIcon className="w-6 h-6" />
            <h1 className="font-brand-serif text-[19px] font-bold text-[#2C1D13]">
              Damietta Furniture
            </h1>
          </div>

          <div className="rounded-3xl bg-white border border-[#DFCEB5] p-5 text-center space-y-3 shadow-sm">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto ${
                isRejected
                  ? 'bg-[#FCECEC] text-[#9E2A2B]'
                  : 'bg-[#F4EBD9] text-[#9B6E24]'
              }`}
            >
              {isRejected ? (
                <XCircle className="w-7 h-7" />
              ) : (
                <Clock className="w-7 h-7" />
              )}
            </div>

            <div className="space-y-1">
              <h2 className="text-[15.5px] font-extrabold text-[#2C1D13]">
                {isRejected
                  ? 'لم تتم الموافقة على الطلب'
                  : 'طلبك قيد المعاينة والمراجعة'}
              </h2>
              <p className="text-[11.5px] leading-relaxed text-[#6F4D32]">
                {isRejected
                  ? 'نعتذر، لم يتم اعتماد المعرض في الوقت الحالي. يمكنك تعديل البيانات أو التواصل مع إدارة المنصة.'
                  : 'تم إرسال طلب انضمام معرضك إلى إدارة المنصة لمعاينة المعرض وتحديد نسبة العمولة وإنشاء حسابك الدائم.'}
              </p>
            </div>

            {watchedRequest && (
              <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-3 text-right text-[11.5px] space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#7D5E42]">كود الطلب:</span>
                  <span className="font-bold tabular-nums">
                    {watchedRequest.id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7D5E42]">المعرض:</span>
                  <span className="font-bold">{watchedRequest.showroomName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7D5E42]">الموبايل:</span>
                  <span dir="ltr" className="font-bold tabular-nums">
                    {watchedRequest.phoneDisplay}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {onOpenPlatformAdmin && !isRejected && (
            <button
              type="button"
              onClick={onOpenPlatformAdmin}
              className="w-full h-11 rounded-2xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12px] font-bold"
            >
              مراجعة الطلب من لوحة الإدارة والعمولات
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setStep('phone');
              setSubmittedPhoneNorm('');
            }}
            className="w-full h-10 rounded-2xl border border-[#3B2314]/35 text-[#4B2F1D] text-[12px] font-bold hover:bg-[#EFE5D6] transition-colors"
          >
            العودة لتسجيل الدخول برقم آخر
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="relative flex-1 flex flex-col justify-between bg-[#FAF6F0] text-[#2C1D13] overflow-y-auto no-scrollbar p-5 pb-7"
    >
      {/* Brand Header */}
      <div className="space-y-3.5 pt-1">
        <div className="flex flex-col items-center text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-[#3B2314] border border-[#D8B263]/60 flex items-center justify-center shadow-md">
            <GoldenArmchairIcon className="w-6.5 h-6.5" />
          </div>
          <div>
            <h1 className="font-brand-serif text-[20px] font-bold tracking-tight text-[#2C1D13]">
              Damietta Furniture
            </h1>
            <p className="text-[11.5px] font-semibold text-[#7D5E42]">
              تسجيل الدخول بالتليفون · متاح لجميع دول العالم
            </p>
          </div>
        </div>

        {/* Account Role Switcher */}
        <div className="p-1 rounded-2xl bg-[#EFE5D6] border border-[#DFCEB5] grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => {
              setRole('field_admin');
              setErrorMsg('');
            }}
            className={`py-2 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
              role === 'field_admin'
                ? 'bg-[#3B2314] text-[#F5DFA7] shadow-sm'
                : 'text-[#6B4D35] hover:text-[#2C1D13]'
            }`}
          >
            <Camera className="w-3.5 h-3.5 shrink-0" />
            <span>صاحب معرض</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('customer');
              setErrorMsg('');
            }}
            className={`py-2 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
              role === 'customer'
                ? 'bg-[#3B2314] text-[#F5DFA7] shadow-sm'
                : 'text-[#6B4D35] hover:text-[#2C1D13]'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 shrink-0" />
            <span>عميل / زائر</span>
          </button>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-3">
            {/* Quick-Test Helper Strip */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedCountry(COUNTRY_CODES[0]);
                  setPhoneInput(APP_OWNER_ACCOUNT.phoneNormalized);
                  setErrorMsg('');
                }}
                className="px-2.5 py-1 rounded-lg bg-[#3B2314] border border-[#D8B263] text-[10px] font-extrabold text-[#F5DFA7] flex items-center gap-1 whitespace-nowrap"
              >
                <Crown className="w-3 h-3 text-[#E8C574]" />
                <span>مالك التطبيق ({APP_OWNER_ACCOUNT.phoneNormalized})</span>
              </button>

              {role === 'field_admin' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCountry(COUNTRY_CODES[0]);
                      setPhoneInput('01005551001');
                      setErrorMsg('');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#EFE5D6] border border-[#DEC9A8] text-[10px] font-bold text-[#3B2314] whitespace-nowrap"
                  >
                    حساب معتمد (01005551001)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCountry(COUNTRY_CODES[0]);
                      setPhoneInput('01055553333');
                      setErrorMsg('');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#F4EBD9] border border-[#C5963F] text-[10px] font-bold text-[#3B2314] whitespace-nowrap"
                  >
                    محل خشب أبيض (01055553333)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCountry(COUNTRY_CODES[0]);
                      setPhoneInput('01288994455');
                      setFullName('م. حسام المنزلاوي');
                      setShowroomName('معرض الروضة للأثاث');
                      setShowroomLocation('طريق بورسعيد، دمياط');
                      setShopType('finished');
                      setSpecialtyAr('غرف نوم وصالونات زان');
                      setErrorMsg('');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#EFE5D6] border border-[#DEC9A8] text-[10px] font-bold text-[#3B2314] whitespace-nowrap"
                  >
                    معرض جديد للمعاينة (01288994455)
                  </button>
                </>
              ) : (
                <>
                  {COUNTRY_CODES.slice(1, 5).map((c) => (
                    <button
                      key={c.iso}
                      type="button"
                      onClick={() => {
                        setSelectedCountry(c);
                        setPhoneInput(c.example);
                        setErrorMsg('');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#EFE5D6] border border-[#DEC9A8] text-[10px] font-bold text-[#3B2314] whitespace-nowrap tabular-nums"
                    >
                      {c.flag} {c.nameAr} ({c.dialCode})
                    </button>
                  ))}
                </>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11.5px] font-bold text-[#3B2314]">
                  رقم الموبايل ({selectedCountry.nameAr})
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCountrySearch('');
                    setCountryPickerOpen(true);
                  }}
                  className="text-[10.5px] font-extrabold text-[#9A6E24] hover:underline flex items-center gap-1 whitespace-nowrap"
                >
                  <Globe className="w-3 h-3" />
                  <span>تغيير الدولة ({COUNTRY_CODES.length}+ دولة)</span>
                </button>
              </div>
              <div
                dir="ltr"
                className="flex items-center h-11 rounded-2xl bg-white border border-[#DFCEB5] focus-within:border-[#B88B3A] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCountrySearch('');
                    setCountryPickerOpen(true);
                  }}
                  aria-label="اختيار كود الدولة"
                  className="h-full px-2.5 bg-[#F3EADF] hover:bg-[#EAE0D0] border-r border-[#E4D5BF] flex items-center gap-1 shrink-0 transition-colors"
                >
                  <span className="text-[13px]" aria-hidden="true">
                    {selectedCountry.flag}
                  </span>
                  <span className="text-[12px] font-extrabold text-[#3B2314] tabular-nums">
                    {selectedCountry.dialCode}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#7A593E]" />
                </button>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder={selectedCountry.example}
                  aria-label="رقم الموبايل"
                  className="flex-1 h-full px-3 text-[13.5px] font-bold text-[#2C1D13] tabular-nums tracking-wide focus:outline-none"
                />
                <Phone className="w-4 h-4 text-[#9A7B56] mr-3 shrink-0" />
              </div>

              {/* Instant Recognition Banner */}
              {isAppOwnerPhone ? (
                <div className="rounded-xl bg-[#3B2314] border border-[#D8B263] px-3 py-2 flex items-center justify-between gap-2 text-[11px] text-[#F5DFA7]">
                  <span className="font-extrabold flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-[#E8C574] shrink-0" />
                    <span>
                      حساب مالك التطبيق: {APP_OWNER_ACCOUNT.ownerName}
                    </span>
                  </span>
                  <span className="font-bold text-[#E8C574] whitespace-nowrap">
                    دخول مباشر للإدارة
                  </span>
                </div>
              ) : (
                role === 'field_admin' &&
                isPhoneValid && (
                  <>
                    {matchedApproved ? (
                      <div className="rounded-xl bg-[#F4EBD9] border border-[#C5963F] px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#9B6E24] shrink-0" />
                          <span>حساب معتمد: {matchedApproved.showroomName}</span>
                        </span>
                        <span className="font-bold text-[#9A6E24] whitespace-nowrap">
                          دخول مباشر
                        </span>
                      </div>
                    ) : matchedPendingOrRejected ? (
                      <div className="rounded-xl bg-[#F2E9DB] border border-[#DFCEB5] px-3 py-2 text-[11px] font-bold text-[#6F4D32]">
                        {matchedPendingOrRejected.status === 'pending'
                          ? `طلب ${matchedPendingOrRejected.showroomName} قيد المعاينة حالياً`
                          : 'سبق رفض الطلب لهذا الرقم'}
                      </div>
                    ) : (
                      <div className="rounded-xl bg-[#F6EFE3] border border-[#E2D2BA] px-3 py-1.5 text-[10.5px] font-semibold text-[#6F4D32]">
                        رقم جديد: سيتم إرسال طلب معاينة وموافقة للإدارة وتحديد
                        العمولة
                      </div>
                    )}
                  </>
                )
              )}
            </div>

            {/* New Showroom Details (only shown when registering a new unapproved showroom) */}
            {!isAppOwnerPhone &&
              role === 'field_admin' &&
              !matchedApproved &&
              !matchedPendingOrRejected && (
                <div className="rounded-2xl bg-white border border-[#E2D2BA] p-3 space-y-2">
                  <p className="text-[11px] font-extrabold text-[#3B2314]">
                    بيانات المعرض / المحل لطلب المعاينة الأولية
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShopType('finished');
                        if (specialtyAr === 'أثاث غير متشطب (خشب أبيض)') {
                          setSpecialtyAr('غرف نوم وصالونات زان');
                        }
                      }}
                      className={`h-8.5 px-2 rounded-xl text-[10.5px] font-bold border transition-colors ${
                        shopType === 'finished'
                          ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                          : 'bg-[#FAF6F0] text-[#5C3B24] border-[#DFCEB5]'
                      }`}
                    >
                      معرض أثاث متشطب
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShopType('white_wood');
                        if (specialtyAr === 'غرف نوم وصالونات زان') {
                          setSpecialtyAr('أثاث غير متشطب (خشب أبيض)');
                        }
                      }}
                      className={`h-8.5 px-2 rounded-xl text-[10.5px] font-bold border transition-colors ${
                        shopType === 'white_wood'
                          ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                          : 'bg-[#FAF6F0] text-[#5C3B24] border-[#DFCEB5]'
                      }`}
                    >
                      موبليات الخشب الأبيض
                    </button>
                  </div>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="اسم صاحب المعرض / المحل"
                    className="w-full h-9.5 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B88B3A]"
                  />
                  <input
                    type="text"
                    value={showroomName}
                    onChange={(e) => setShowroomName(e.target.value)}
                    placeholder={
                      shopType === 'white_wood'
                        ? 'اسم المحل (مثال: ورشة وموبليات الخشب الأبيض)'
                        : 'اسم المعرض (مثال: معرض النور للأثاث)'
                    }
                    className="w-full h-9.5 px-3 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11.5px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B88B3A]"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={showroomLocation}
                      onChange={(e) => setShowroomLocation(e.target.value)}
                      placeholder="العنوان في دمياط"
                      className="h-9.5 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11px] font-semibold text-[#2C1D13] focus:outline-none focus:border-[#B88B3A]"
                    />
                    <input
                      type="text"
                      value={specialtyAr}
                      onChange={(e) => setSpecialtyAr(e.target.value)}
                      placeholder="التخصص (نوم/سفرة)"
                      className="h-9.5 px-2.5 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11px] font-semibold text-[#2C1D13] focus:outline-none focus:border-[#B88B3A]"
                    />
                  </div>
                </div>
              )}

            {role === 'customer' && !isAppOwnerPhone && (
              <div className="space-y-1">
                <label className="text-[11.5px] font-bold text-[#3B2314] block">
                  الاسم (اختياري)
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: أحمد محمد"
                  className="w-full h-10 px-3.5 rounded-2xl bg-white border border-[#DFCEB5] text-[12px] font-medium text-[#2C1D13] focus:outline-none focus:border-[#B88B3A]"
                />
              </div>
            )}

            {errorMsg && (
              <p className="text-[11px] font-bold text-[#9E2A2B] bg-[#FCECEC] border border-[#F2C6C6] rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-11.5 rounded-2xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12.5px] font-extrabold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all"
            >
              <span>
                {isAppOwnerPhone
                  ? 'إرسال كود دخول مالك التطبيق'
                  : role === 'field_admin' && matchedApproved
                    ? 'إرسال كود الدخول المباشر'
                    : role === 'field_admin' && !matchedPendingOrRejected
                      ? 'إرسال كود التحقق وطلب المعاينة'
                      : 'إرسال كود التحقق'}
              </span>
              <ArrowRight className="w-4 h-4 rotate-180" />
            </button>

            {/* Google & Apple Sign-In Options for Visitor (عميل / زائر) */}
            {role === 'customer' && (
              <div className="pt-1.5 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex-1 h-px bg-[#E3D3BC]" />
                  <span className="text-[11px] font-bold text-[#8A6D50] whitespace-nowrap">
                    أو تسجيل الدخول السريع للزائر
                  </span>
                  <span className="flex-1 h-px bg-[#E3D3BC]" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {/* Google Sign-In */}
                  <button
                    type="button"
                    onClick={() => {
                      setSocialName(fullName.trim() || 'أحمد محمود');
                      setSocialEmail('ahmed.visitor@gmail.com');
                      setSocialModal('google');
                    }}
                    className="h-11 px-3 rounded-2xl bg-white border border-[#DFCEB5] hover:border-[#B88B3A] text-[#2C1D13] text-[12px] font-bold flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.05 1.15-3.11 0-5.75-2.1-6.7-4.93H1.3v3.1A12 12 0 0 0 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.6l4 3.1c.95-2.83 3.59-4.93 6.7-4.93Z"
                      />
                    </svg>
                    <span>حساب Google</span>
                  </button>

                  {/* Apple Sign-In */}
                  <button
                    type="button"
                    onClick={() => {
                      setSocialName(fullName.trim() || 'زائر Apple');
                      setSocialEmail('visitor.id@privaterelay.appleid.com');
                      setSocialModal('apple');
                    }}
                    className="h-11 px-3 rounded-2xl bg-[#1A110B] border border-[#3B2314] hover:brightness-110 text-[#FAF6F0] text-[12px] font-bold flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-4 h-4 shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
                    </svg>
                    <span>حساب Apple</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4 pt-1">
            <div className="rounded-2xl bg-[#F2E9DB] border border-[#E2D2BA] p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] text-[#7D6147]">
                  تم إرسال كود التحقق إلى
                </p>
                <p
                  dir="ltr"
                  className="text-[13px] font-extrabold text-[#2C1D13] tabular-nums text-right"
                >
                  {formatInternationalPhoneDisplay(
                    phoneInput,
                    selectedCountry.dialCode
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="text-[11px] font-bold text-[#9A6E24] hover:underline shrink-0"
              >
                تعديل الرقم
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[12px] font-bold text-[#3B2314]">
                  أدخل كود التحقق (4 أرقام)
                </label>
                <button
                  type="button"
                  onClick={handleAutoFillDemoOtp}
                  className="text-[11px] font-bold text-[#9A6E24] hover:underline"
                >
                  تعبئة الكود (4820)
                </button>
              </div>

              <div dir="ltr" className="grid grid-cols-4 gap-2.5">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    aria-label={`رقم التحقق ${idx + 1}`}
                    className="h-12 rounded-2xl bg-white border-[1.5px] border-[#DFCEB5] text-center text-[20px] font-extrabold text-[#2C1D13] tabular-nums focus:outline-none focus:border-[#B88B3A] focus:ring-2 focus:ring-[#D8B263]/30"
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#7D6147] pt-0.5">
                <span>
                  {resendTimer > 0
                    ? `إعادة الإرسال خلال ${resendTimer} ثانية`
                    : 'لم يصلك الكود؟'}
                </span>
                <button
                  type="button"
                  disabled={resendTimer > 0}
                  onClick={() => setResendTimer(30)}
                  className={`font-bold ${
                    resendTimer > 0
                      ? 'text-[#B5A087] cursor-not-allowed'
                      : 'text-[#9A6E24] hover:underline'
                  }`}
                >
                  إعادة إرسال SMS
                </button>
              </div>
            </div>

            {errorMsg && (
              <p className="text-[11.5px] font-bold text-[#9E2A2B] bg-[#FCECEC] border border-[#F2C6C6] rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-11.5 rounded-2xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[13px] font-extrabold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isAppOwnerPhone
                  ? 'تأكيد والدخول المباشر لصفحة مالك التطبيق'
                  : role === 'field_admin' && matchedApproved
                    ? 'تأكيد والدخول المباشر'
                    : role === 'field_admin'
                      ? 'تأكيد وإرسال للمعاينة'
                      : 'تأكيد والدخول'}
              </span>
            </button>
          </form>
        )}
      </div>

      {/* Footer Trust Assurance */}
      <div className="pt-3 border-t border-[#E6D9C6] flex items-center justify-center gap-1.5 text-[10.5px] font-semibold text-[#7A5D41]">
        <ShieldCheck className="w-3.5 h-3.5 text-[#B5822D]" />
        <span>حسابات المعارض المعتمدة تدخل مباشرة بدون إعادة موافقة</span>
      </div>

      {/* Google / Apple Visitor & Owner Account Confirmation Sheet */}
      {socialModal && (
        <div
          dir="rtl"
          className="absolute inset-0 z-50 bg-[#1B1009]/60 backdrop-blur-[2px] flex items-end justify-center"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const normalizedEmail = socialEmail.trim().toLowerCase();
              const isOwnerEmail =
                socialModal === 'google' &&
                normalizedEmail === APP_OWNER_ACCOUNT.email.toLowerCase();
              onLoginSuccess({
                phone: isOwnerEmail ? APP_OWNER_ACCOUNT.phoneDisplay : '',
                phoneNormalized: isOwnerEmail
                  ? APP_OWNER_ACCOUNT.phoneNormalized
                  : '',
                role: isOwnerEmail ? 'platform_owner' : 'customer',
                provider: socialModal,
                email:
                  socialEmail.trim() || 'visitor@damietta.eg',
                displayName: isOwnerEmail
                  ? APP_OWNER_ACCOUNT.ownerName
                  : socialName.trim() ||
                    (socialModal === 'google' ? 'زائر Google' : 'زائر Apple'),
              });
              setSocialModal(null);
            }}
            className="w-full rounded-t-3xl bg-[#FAF6F0] border-t border-[#D8B263]/60 p-4 pb-6 space-y-3 shadow-2xl"
          >
            <div className="w-10 h-1 rounded-full bg-[#D7C6AE] mx-auto" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {socialModal === 'google' ? (
                  <span className="w-7 h-7 rounded-full bg-white border border-[#DFCEB5] flex items-center justify-center text-[13px] font-extrabold text-[#4285F4]">
                    G
                  </span>
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#1A110B] text-white flex items-center justify-center">
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-3.5 h-3.5"
                      aria-hidden="true"
                    >
                      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
                    </svg>
                  </span>
                )}
                <h3 className="text-[14px] font-extrabold text-[#2C1D13]">
                  {socialModal === 'google'
                    ? 'تسجيل الدخول بحساب Google'
                    : 'تسجيل الدخول بحساب Apple'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSocialModal(null)}
                aria-label="إغلاق"
                className="w-8 h-8 rounded-full bg-[#EFE5D6] flex items-center justify-center text-[#4B2F1D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {socialModal === 'google' && (
                <button
                  type="button"
                  onClick={() => {
                    setSocialName(APP_OWNER_ACCOUNT.ownerName);
                    setSocialEmail(APP_OWNER_ACCOUNT.email);
                  }}
                  className="w-full py-1.5 px-3 rounded-xl bg-[#3B2314] border border-[#D8B263] text-[#F5DFA7] text-[10.5px] font-bold flex items-center justify-center gap-1.5"
                >
                  <Crown className="w-3.5 h-3.5 text-[#E8C574]" />
                  <span>
                    الدخول بحساب مالك التطبيق ({APP_OWNER_ACCOUNT.email})
                  </span>
                </button>
              )}
              <input
                type="text"
                required
                value={socialName}
                onChange={(e) => setSocialName(e.target.value)}
                placeholder="الاسم الكامل"
                className="w-full h-10 px-3 rounded-xl bg-white border border-[#DFCEB5] text-[12px] font-bold text-[#2C1D13] focus:outline-none focus:border-[#B88B3A]"
              />
              <div className="relative">
                <Mail className="w-4 h-4 text-[#9A7B56] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={socialEmail}
                  onChange={(e) => setSocialEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-10 pr-9 pl-3 rounded-xl bg-white border border-[#DFCEB5] text-[12px] font-bold text-[#2C1D13] text-left focus:outline-none focus:border-[#B88B3A]"
                />
              </div>
              {socialModal === 'google' &&
                socialEmail.trim().toLowerCase() ===
                  APP_OWNER_ACCOUNT.email.toLowerCase() && (
                  <p className="text-[10.5px] font-extrabold text-[#9A6E24] flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      تم التعرف على بريد مالك التطبيق · دخول مباشر لصفحة الإدارة
                    </span>
                  </p>
                )}
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl wood-brass-cta border border-[#D8B263]/65 text-[#F6E1AE] text-[12.5px] font-extrabold"
            >
              {socialModal === 'google'
                ? 'المتابعة باستخدام Google'
                : 'المتابعة باستخدام Apple ID'}
            </button>
          </form>
        </div>
      )}

      {/* International Country Code Picker Sheet */}
      {countryPickerOpen && (
        <div
          dir="rtl"
          className="absolute inset-0 z-50 bg-[#1B1009]/65 backdrop-blur-[2px] flex items-end justify-center"
        >
          <div className="w-full max-h-[88%] rounded-t-3xl bg-[#FAF6F0] border-t border-[#D8B263]/60 shadow-2xl flex flex-col overflow-hidden">
            <div className="p-4 pb-3 border-b border-[#E6D9C6] space-y-2.5 shrink-0">
              <div className="w-10 h-1 rounded-full bg-[#D7C6AE] mx-auto" />
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-extrabold text-[#2C1D13] flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[#9B6E24]" />
                  <span>اختر كود الدولة</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setCountryPickerOpen(false)}
                  aria-label="إغلاق"
                  className="w-8 h-8 rounded-full bg-[#EFE5D6] flex items-center justify-center text-[#4B2F1D]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#8C6D4E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder="ابحث باسم الدولة أو الكود (مثل +966 أو السعودية)..."
                  className="w-full h-10 pr-9 pl-3 rounded-xl bg-white border border-[#DFCEB5] text-[12px] font-semibold text-[#2C1D13] focus:outline-none focus:border-[#B88B3A]"
                />
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-3 space-y-1.5">
              {(() => {
                const q = countrySearch.trim().toLowerCase();
                const filtered = COUNTRY_CODES.filter(
                  (c) =>
                    !q ||
                    c.nameAr.toLowerCase().includes(q) ||
                    c.nameEn.toLowerCase().includes(q) ||
                    c.dialCode.includes(q) ||
                    c.iso.toLowerCase().includes(q)
                );

                const customDigits = q.replace(/\D/g, '');
                const customDial = customDigits ? `+${customDigits}` : '';
                const hasExactDial = filtered.some(
                  (c) => c.dialCode === customDial
                );

                return (
                  <>
                    {customDigits.length >= 1 &&
                      customDigits.length <= 4 &&
                      !hasExactDial && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCountry({
                              iso: 'INTL',
                              nameAr: `دولي (${customDial})`,
                              nameEn: `International (${customDial})`,
                              dialCode: customDial,
                              flag: '🌍',
                              example: '501234567',
                              minDigits: 6,
                              maxDigits: 15,
                            });
                            setPhoneInput('');
                            setErrorMsg('');
                            setCountryPickerOpen(false);
                          }}
                          className="w-full p-2.5 rounded-xl bg-[#F4EBD9] border border-[#C5963F] flex items-center justify-between text-right"
                        >
                          <span className="flex items-center gap-2 text-[12px] font-extrabold text-[#2C1D13]">
                            <span>🌍</span>
                            <span>استخدام الكود المخصص {customDial}</span>
                          </span>
                          <span
                            dir="ltr"
                            className="text-[12px] font-extrabold text-[#9A6E24] tabular-nums"
                          >
                            {customDial}
                          </span>
                        </button>
                      )}

                    {filtered.map((country) => {
                      const isActive =
                        selectedCountry.iso === country.iso &&
                        selectedCountry.dialCode === country.dialCode;
                      return (
                        <button
                          key={`${country.iso}-${country.dialCode}`}
                          type="button"
                          onClick={() => {
                            setSelectedCountry(country);
                            if (
                              country.dialCode !== '+20' &&
                              (phoneInput === '01005551001' ||
                                phoneInput === '01016419408' ||
                                phoneInput === '01055553333')
                            ) {
                              setPhoneInput('');
                            }
                            setErrorMsg('');
                            setCountryPickerOpen(false);
                          }}
                          className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between text-right transition-colors ${
                            isActive
                              ? 'bg-[#3B2314] text-[#F5DFA7] border-[#C99B44]'
                              : 'bg-white text-[#2C1D13] border-[#E6D9C6] hover:border-[#C5963F]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[17px] shrink-0">
                              {country.flag}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-bold truncate">
                                {country.nameAr}
                              </p>
                              <p
                                className={`text-[10px] truncate ${
                                  isActive
                                    ? 'text-[#DFC48C]'
                                    : 'text-[#8A6D50]'
                                }`}
                              >
                                {country.nameEn}
                              </p>
                            </div>
                          </div>
                          <span
                            dir="ltr"
                            className={`text-[12.5px] font-extrabold tabular-nums shrink-0 ${
                              isActive ? 'text-[#F5DFA7]' : 'text-[#9A6E24]'
                            }`}
                          >
                            {country.dialCode}
                          </span>
                        </button>
                      );
                    })}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


import { useState, useEffect } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import {
  BACKDROP_IMAGE,
  PRODUCTS,
  SHOWROOMS,
  INITIAL_APPROVED_SHOWROOMS,
  INITIAL_PENDING_REQUESTS,
  INITIAL_SHOWROOM_REVIEWS,
  INITIAL_PAYMENT_SETTINGS,
  INITIAL_PAYMENT_TRANSACTIONS,
  FurnitureProduct,
  ShowroomItem,
  ShowroomReview,
  ApprovedShowroomAccount,
  ShowroomJoinRequest,
  CustomFactoryOrder,
  PaymentTransaction,
  PlatformPaymentSettings,
  getShowroomRatingStats,
  sortShowroomsByRating,
} from './data/damiettaData';
import { PhoneFrame } from './components/PhoneFrame';
import {
  HomeScreen,
  BookingRecord,
  OrderRecord,
} from './components/HomeScreen';
import { ProductDetailScreen } from './components/ProductDetailScreen';
import { BookingSheet, OrderCustomizeSheet } from './components/ActionModals';
import { ShowroomReviewsSheet } from './components/ShowroomReviewsSheet';
import {
  PaymentCheckoutSheet,
  CheckoutTarget,
} from './components/PaymentCheckoutSheet';
import {
  PhoneLoginScreen,
  AuthSession,
  UserRole,
} from './components/PhoneLoginScreen';
import {
  FieldAdminScreen,
  UploadedFieldRecord,
} from './components/FieldAdminScreen';
import { PlatformAdminScreen } from './components/PlatformAdminScreen';

type AppWorkspaceMode = 'marketplace' | 'login' | 'admin' | 'platform_admin';

const STORAGE_APPROVED_KEY = 'damietta_approved_showrooms_v1';
const STORAGE_REQUESTS_KEY = 'damietta_join_requests_v1';
const STORAGE_SHOWROOMS_KEY = 'damietta_showrooms_v1';
const STORAGE_PRODUCTS_KEY = 'damietta_products_v1';
const STORAGE_DELETED_SHOWROOMS_KEY = 'damietta_deleted_showrooms_v1';
const STORAGE_CUSTOM_ORDERS_KEY = 'damietta_custom_orders_v1';
const STORAGE_REVIEWS_KEY = 'damietta_showroom_reviews_v1';
const STORAGE_SESSION_KEY = 'damietta_auth_session_v1';
const STORAGE_TRANSACTIONS_KEY = 'damietta_payment_transactions_v1';
const STORAGE_PAYMENT_SETTINGS_KEY = 'damietta_payment_settings_v1';

function loadStoredState<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadMergedById<T extends { id: string }>(
  key: string,
  initialItems: T[]
): T[] {
  const stored = loadStoredState<T[] | null>(key, null);
  if (!stored) return initialItems;
  const storedIds = new Set(stored.map((item) => item.id));
  const missing = initialItems.filter((item) => !storedIds.has(item.id));
  return missing.length > 0 ? [...stored, ...missing] : stored;
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() =>
    loadStoredState<AuthSession | null>(STORAGE_SESSION_KEY, null)
  );
  const [workspaceMode, setWorkspaceMode] = useState<AppWorkspaceMode>(() =>
    session?.role === 'platform_owner' ? 'platform_admin' : 'marketplace'
  );
  const [deletedShowroomIds, setDeletedShowroomIds] = useState<string[]>(() =>
    loadStoredState<string[]>(STORAGE_DELETED_SHOWROOMS_KEY, [])
  );
  const [products, setProducts] = useState<FurnitureProduct[]>(() => {
    const deleted = new Set(
      loadStoredState<string[]>(STORAGE_DELETED_SHOWROOMS_KEY, [])
    );
    return loadMergedById(STORAGE_PRODUCTS_KEY, PRODUCTS).filter(
      (p) => !deleted.has(p.showroomId)
    );
  });
  const [showrooms, setShowrooms] = useState<ShowroomItem[]>(() => {
    const deleted = new Set(
      loadStoredState<string[]>(STORAGE_DELETED_SHOWROOMS_KEY, [])
    );
    return loadMergedById(STORAGE_SHOWROOMS_KEY, SHOWROOMS).filter(
      (sr) => !deleted.has(sr.id)
    );
  });
  const [approvedShowrooms, setApprovedShowrooms] = useState<
    ApprovedShowroomAccount[]
  >(() => {
    const deleted = new Set(
      loadStoredState<string[]>(STORAGE_DELETED_SHOWROOMS_KEY, [])
    );
    return loadMergedById(
      STORAGE_APPROVED_KEY,
      INITIAL_APPROVED_SHOWROOMS
    ).filter((acc) => !deleted.has(acc.showroomId));
  });
  const [joinRequests, setJoinRequests] = useState<ShowroomJoinRequest[]>(() =>
    loadStoredState(STORAGE_REQUESTS_KEY, INITIAL_PENDING_REQUESTS)
  );

  const [selectedProduct, setSelectedProduct] = useState<FurnitureProduct>(
    () => products[0] ?? PRODUCTS[0]
  );
  const [fieldDraftProduct, setFieldDraftProduct] =
    useState<FurnitureProduct>(PRODUCTS[2]);
  const [uploadedHistory, setUploadedHistory] = useState<UploadedFieldRecord[]>(
    []
  );

  const [favorites, setFavorites] = useState<string[]>(['elegant-bedroom']);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomFactoryOrder[]>(() =>
    loadStoredState(STORAGE_CUSTOM_ORDERS_KEY, [])
  );
  const [reviews, setReviews] = useState<ShowroomReview[]>(() =>
    loadMergedById(STORAGE_REVIEWS_KEY, INITIAL_SHOWROOM_REVIEWS)
  );
  const [transactions, setTransactions] = useState<PaymentTransaction[]>(() =>
    loadMergedById(STORAGE_TRANSACTIONS_KEY, INITIAL_PAYMENT_TRANSACTIONS).filter(
      (t) => t.method === 'instapay' || t.method === 'wallet'
    )
  );
  const [paymentSettings, setPaymentSettings] =
    useState<PlatformPaymentSettings>(() =>
      loadStoredState(STORAGE_PAYMENT_SETTINGS_KEY, INITIAL_PAYMENT_SETTINGS)
    );
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [paymentModalState, setPaymentModalState] = useState<{
    target: CheckoutTarget;
    pane: 'left' | 'right';
  } | null>(null);
  const [reviewsModalState, setReviewsModalState] = useState<{
    showroomId: string;
    pane: 'left' | 'right';
  } | null>(null);
  const [bookingOverrideShowroom, setBookingOverrideShowroom] =
    useState<ShowroomItem | null>(null);
  const [mobileView, setMobileView] = useState<'left' | 'right'>('left');
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Persist approved showroom accounts, requests, showrooms, products, deleted IDs, custom orders, reviews, payments, and session locally
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_APPROVED_KEY,
        JSON.stringify(approvedShowrooms)
      );
      window.localStorage.setItem(
        STORAGE_REQUESTS_KEY,
        JSON.stringify(joinRequests)
      );
      window.localStorage.setItem(
        STORAGE_SHOWROOMS_KEY,
        JSON.stringify(showrooms)
      );
      window.localStorage.setItem(
        STORAGE_PRODUCTS_KEY,
        JSON.stringify(products)
      );
      window.localStorage.setItem(
        STORAGE_DELETED_SHOWROOMS_KEY,
        JSON.stringify(deletedShowroomIds)
      );
      window.localStorage.setItem(
        STORAGE_CUSTOM_ORDERS_KEY,
        JSON.stringify(customOrders)
      );
      window.localStorage.setItem(
        STORAGE_REVIEWS_KEY,
        JSON.stringify(reviews)
      );
      window.localStorage.setItem(
        STORAGE_TRANSACTIONS_KEY,
        JSON.stringify(transactions)
      );
      window.localStorage.setItem(
        STORAGE_PAYMENT_SETTINGS_KEY,
        JSON.stringify(paymentSettings)
      );
      if (session) {
        window.localStorage.setItem(
          STORAGE_SESSION_KEY,
          JSON.stringify(session)
        );
      } else {
        window.localStorage.removeItem(STORAGE_SESSION_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [
    approvedShowrooms,
    joinRequests,
    showrooms,
    products,
    deletedShowroomIds,
    customOrders,
    reviews,
    transactions,
    paymentSettings,
    session,
  ]);

  const handleSelectProduct = (product: FurnitureProduct) => {
    setSelectedProduct(product);
    setBookingOverrideShowroom(null);
    setMobileView('right');
  };

  const handleToggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleConfirmBooking = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
  };

  const handleConfirmOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
  };

  const handlePaymentSuccess = (tx: PaymentTransaction) => {
    setTransactions((prev) => [tx, ...prev]);
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === tx.orderId
          ? {
              ...ord,
              paymentStatus: 'paid',
              paidAmountEgp: tx.amountPaidEgp,
              paymentMethodLabel: tx.methodLabelAr,
              paymentRef: tx.referenceCode,
            }
          : ord
      )
    );
  };

  const handleOpenBookingForShowroom = (showroom: ShowroomItem) => {
    setBookingOverrideShowroom(showroom);
    setBookingModalOpen(true);
    setMobileView('right');
  };

  const handleLoginSuccess = (newSession: AuthSession) => {
    setSession(newSession);
    if (newSession.role === 'platform_owner') {
      setWorkspaceMode('platform_admin');
    } else if (newSession.role === 'field_admin') {
      setWorkspaceMode('admin');
    } else {
      setWorkspaceMode('marketplace');
    }
    setMobileView('left');
  };

  const handleSubmitShowroomRequest = (req: ShowroomJoinRequest) => {
    setJoinRequests((prev) => {
      const exists = prev.some(
        (item) => item.phoneNormalized === req.phoneNormalized
      );
      if (exists) return prev;
      return [req, ...prev];
    });
  };

  const handleApproveRequest = (requestId: string, commissionRate: number) => {
    const target = joinRequests.find((r) => r.id === requestId);
    if (!target) return;

    const newShowroomId = `sr-${Date.now()}`;
    const newShowroomItem: ShowroomItem = {
      id: newShowroomId,
      nameAr: target.showroomName,
      locationAr: target.locationAr,
      establishedYear: '2026',
      specialtyAr: target.specialtyAr,
      image: null,
      rating: '4.5',
      commissionRate,
    };

    const newAccount: ApprovedShowroomAccount = {
      id: `acc-${Date.now()}`,
      showroomId: newShowroomId,
      ownerName: target.ownerName,
      showroomName: target.showroomName,
      locationAr: target.locationAr,
      phoneNormalized: target.phoneNormalized,
      phoneDisplay: target.phoneDisplay,
      commissionRate,
      shopType: target.shopType ?? 'finished',
      active: true,
      approvedAt: 'عضو معتمد · دخول مباشر',
    };

    setApprovedShowrooms((prev) => [newAccount, ...prev]);
    setShowrooms((prev) => [newShowroomItem, ...prev]);
    setJoinRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'approved', assignedCommission: commissionRate }
          : r
      )
    );
  };

  const handleRejectRequest = (requestId: string) => {
    setJoinRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'rejected' } : r))
    );
  };

  const handleUpdateShowroomCommission = (
    accountId: string,
    newRate: number
  ) => {
    setApprovedShowrooms((prev) =>
      prev.map((acc) =>
        acc.id === accountId ? { ...acc, commissionRate: newRate } : acc
      )
    );
    setSession((prev) =>
      prev?.showroomAccount?.id === accountId
        ? {
            ...prev,
            showroomAccount: {
              ...prev.showroomAccount,
              commissionRate: newRate,
            },
          }
        : prev
    );
  };

  const handleToggleShowroomActive = (accountId: string) => {
    setApprovedShowrooms((prev) =>
      prev.map((acc) =>
        acc.id === accountId ? { ...acc, active: !acc.active } : acc
      )
    );
  };

  const handleContinueFromLogin = (role: UserRole) => {
    setWorkspaceMode(
      role === 'platform_owner'
        ? 'platform_admin'
        : role === 'field_admin'
          ? 'admin'
          : 'marketplace'
    );
    setMobileView('left');
  };

  const handleLogout = () => {
    setSession(null);
    if (workspaceMode === 'platform_admin' || workspaceMode === 'admin') {
      setWorkspaceMode('login');
      setMobileView('left');
    }
  };

  const handlePublishFieldProduct = (
    newProduct: FurnitureProduct,
    record: UploadedFieldRecord
  ) => {
    setProducts((prev) => [newProduct, ...prev]);
    setUploadedHistory((prev) => [record, ...prev]);
    setSelectedProduct(newProduct);
  };

  const handleGoToMarketplace = (productId: string) => {
    const found = products.find((p) => p.id === productId);
    if (found) {
      setSelectedProduct(found);
    }
    setWorkspaceMode('marketplace');
    setMobileView('left');
  };

  const handleSubmitCustomOrder = (order: CustomFactoryOrder) => {
    setCustomOrders((prev) => [order, ...prev]);
  };

  const handleAssignFactoryToCustomOrder = (
    orderId: string,
    factoryName: string
  ) => {
    setCustomOrders((prev) =>
      prev.map((co) =>
        co.id === orderId
          ? {
              ...co,
              assignedFactory: factoryName,
              status: 'connected_to_factory',
            }
          : co
      )
    );
  };

  const handleSubmitShowroomReview = (newReview: ShowroomReview) => {
    const nextReviews = [newReview, ...reviews];
    setReviews(nextReviews);
    setShowrooms((prev) =>
      prev.map((sr) => {
        if (sr.id !== newReview.showroomId) return sr;
        const stats = getShowroomRatingStats(sr, nextReviews);
        return { ...sr, rating: stats.formatted };
      })
    );
  };

  const handleBoostShowroomRating = (
    showroomId: string,
    newRating: number | null
  ) => {
    setShowrooms((prev) =>
      prev.map((sr) => {
        if (sr.id !== showroomId) return sr;
        if (newRating === null) {
          const resetSr = { ...sr, ratingOverride: undefined };
          const stats = getShowroomRatingStats(resetSr, reviews);
          return { ...resetSr, rating: stats.formatted };
        }
        const clamped = Math.max(1, Math.min(5, newRating));
        return {
          ...sr,
          ratingOverride: clamped,
          rating: clamped.toFixed(1),
        };
      })
    );
  };

  const handleDeleteShowroom = (showroomId: string) => {
    setDeletedShowroomIds((prev) =>
      prev.includes(showroomId) ? prev : [...prev, showroomId]
    );
    setShowrooms((prev) => prev.filter((sr) => sr.id !== showroomId));
    setApprovedShowrooms((prev) =>
      prev.filter((acc) => acc.showroomId !== showroomId)
    );
    setReviews((prev) => prev.filter((r) => r.showroomId !== showroomId));

    const remainingProducts = products.filter(
      (p) => p.showroomId !== showroomId
    );
    setProducts(remainingProducts);
    if (selectedProduct.showroomId === showroomId && remainingProducts[0]) {
      setSelectedProduct(remainingProducts[0]);
    }
    if (session?.showroomAccount?.showroomId === showroomId) {
      setSession(null);
    }
  };

  const handleOwnerPublishProduct = (newProduct: FurnitureProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    setSelectedProduct(newProduct);
  };

  const sortedShowrooms = sortShowroomsByRating(showrooms, reviews);

  const activeReviewsShowroom = reviewsModalState
    ? sortedShowrooms.find((sr) => sr.id === reviewsModalState.showroomId) ??
      null
    : null;
  const activeReviewsRankIndex = activeReviewsShowroom
    ? sortedShowrooms.findIndex((sr) => sr.id === activeReviewsShowroom.id)
    : undefined;

  const pendingCount =
    joinRequests.filter((r) => r.status === 'pending').length +
    customOrders.filter((c) => c.status === 'new').length;

  const rightScreenProduct =
    workspaceMode === 'admin' ? fieldDraftProduct : selectedProduct;

  const rightProductShowroom =
    sortedShowrooms.find((sr) => sr.id === rightScreenProduct.showroomId) ??
    sortedShowrooms[0];

  const activeBookingShowroomTag = bookingOverrideShowroom
    ? `${bookingOverrideShowroom.nameAr} - ${bookingOverrideShowroom.locationAr}`
    : rightScreenProduct.showroomTag;

  const leftMobileLabel =
    workspaceMode === 'login'
      ? 'تسجيل الدخول'
      : workspaceMode === 'admin'
        ? 'صاحب معرض'
        : workspaceMode === 'platform_admin'
          ? 'الموافقات والعمولات'
          : 'الشاشة الرئيسية';

  const rightMobileLabel =
    workspaceMode === 'admin'
      ? 'معاينة العميل'
      : workspaceMode === 'platform_admin'
        ? 'بوابة دخول المعرض'
        : 'تفاصيل المنتج';

  const mapsApiKey =
    (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ??
    '';

  const appShell = (
    <>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <main className="relative min-h-screen w-full overflow-x-hidden flex flex-col items-center justify-center bg-[#23140B] py-5 px-4 lg:py-6 lg:px-8">
      {/* Soft-focus, warm-toned blurred background of upscale Damietta workshop & showroom */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
        {!backdropFailed && (
          <img
            src={BACKDROP_IMAGE}
            alt="Damietta luxury furniture workshop and showroom"
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="w-full h-full object-cover scale-105 blur-[5px] brightness-[0.82] saturate-[1.06]"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(74, 43, 21, 0.25) 0%, rgba(34, 19, 10, 0.62) 68%, rgba(20, 10, 5, 0.84) 100%)',
          }}
        />
      </div>

      {/* Mode Switcher Bar */}
      <div
        dir="rtl"
        className="relative z-20 mb-4 flex flex-wrap items-center justify-center gap-2"
      >
        <div className="inline-flex flex-wrap items-center justify-center p-1 rounded-2xl bg-[#2A190E]/90 backdrop-blur-md border border-[#D8B263]/40 shadow-xl gap-1">
          {(
            [
              { id: 'marketplace', label: 'السوق الرئيسي' },
              { id: 'login', label: 'تسجيل الدخول بالتليفون' },
              { id: 'admin', label: 'صاحب معرض (تصوير ورفع)' },
              { id: 'platform_admin', label: 'إدارة المنصة والعمولات' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => {
                setWorkspaceMode(mode.id);
                setMobileView('left');
              }}
              className={`px-3 py-2 rounded-xl text-[11.5px] font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                workspaceMode === mode.id
                  ? 'bg-[#FAF6F0] text-[#2C1D13] shadow-sm'
                  : 'text-[#EBD6AE] hover:text-white'
              }`}
            >
              <span>{mode.label}</span>
              {mode.id === 'platform_admin' && pendingCount > 0 && (
                <span className="w-4.5 h-4.5 rounded-full bg-[#C5963F] text-[#261409] text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Mobile Left/Right Screen Switcher */}
        <div className="lg:hidden inline-flex items-center p-1 rounded-2xl bg-[#2A190E]/85 backdrop-blur-md border border-[#D8B263]/35 shadow-lg">
          <button
            type="button"
            onClick={() => setMobileView('left')}
            className={`px-3.5 py-2 rounded-xl text-[11.5px] font-bold transition-colors whitespace-nowrap ${
              mobileView === 'left'
                ? 'bg-[#D8B263] text-[#261409]'
                : 'text-[#EBD6AE]'
            }`}
          >
            {leftMobileLabel}
          </button>
          <button
            type="button"
            onClick={() => setMobileView('right')}
            className={`px-3.5 py-2 rounded-xl text-[11.5px] font-bold transition-colors whitespace-nowrap ${
              mobileView === 'right'
                ? 'bg-[#D8B263] text-[#261409]'
                : 'text-[#EBD6AE]'
            }`}
          >
            {rightMobileLabel}
          </button>
        </div>
      </div>

      {/* Dual Modern Smartphone Stage */}
      <section
        aria-label="Damietta Furniture Mobile App Screens"
        className="relative z-10 w-full max-w-[1040px] flex flex-col lg:flex-row items-center justify-center gap-8 xl:gap-14"
      >
        {/* Left Phone */}
        <div
          className={`w-full lg:w-auto flex justify-center ${
            mobileView === 'left' ? 'block' : 'hidden lg:flex'
          }`}
        >
          <PhoneFrame variant="left">
            {workspaceMode === 'login' && (
              <PhoneLoginScreen
                currentSession={session}
                approvedShowrooms={approvedShowrooms}
                joinRequests={joinRequests}
                onLoginSuccess={handleLoginSuccess}
                onSubmitShowroomRequest={handleSubmitShowroomRequest}
                onLogout={handleLogout}
                onContinueToApp={handleContinueFromLogin}
                onOpenPlatformAdmin={() => {
                  setWorkspaceMode('platform_admin');
                  setMobileView('left');
                }}
              />
            )}

            {workspaceMode === 'admin' && (
              <FieldAdminScreen
                key={session?.showroomAccount?.id ?? 'guest-admin'}
                session={session}
                showrooms={sortedShowrooms}
                approvedShowrooms={approvedShowrooms}
                onDraftChange={setFieldDraftProduct}
                onPublishProduct={handlePublishFieldProduct}
                uploadedHistory={uploadedHistory}
                onGoToMarketplace={handleGoToMarketplace}
                onOpenLogin={() => {
                  setWorkspaceMode('login');
                  setMobileView('left');
                }}
              />
            )}

            {workspaceMode === 'platform_admin' && (
              <PlatformAdminScreen
                ownerSession={session}
                pendingRequests={joinRequests}
                approvedShowrooms={approvedShowrooms}
                showrooms={sortedShowrooms}
                products={products}
                reviews={reviews}
                customOrders={customOrders}
                transactions={transactions}
                paymentSettings={paymentSettings}
                onApproveRequest={handleApproveRequest}
                onRejectRequest={handleRejectRequest}
                onUpdateShowroomCommission={handleUpdateShowroomCommission}
                onToggleShowroomActive={handleToggleShowroomActive}
                onBoostShowroomRating={handleBoostShowroomRating}
                onDeleteShowroom={handleDeleteShowroom}
                onOwnerPublishProduct={handleOwnerPublishProduct}
                onGoToMarketplaceProduct={handleGoToMarketplace}
                onAssignFactoryToCustomOrder={handleAssignFactoryToCustomOrder}
                onUpdatePaymentSettings={setPaymentSettings}
              />
            )}

            {workspaceMode === 'marketplace' && (
              <>
                <HomeScreen
                  products={products}
                  showrooms={sortedShowrooms}
                  reviews={reviews}
                  selectedProductId={selectedProduct.id}
                  onSelectProduct={handleSelectProduct}
                  favorites={favorites}
                  onToggleFavorite={handleToggleFavorite}
                  bookings={bookings}
                  orders={orders}
                  customOrders={customOrders}
                  transactions={transactions}
                  onSubmitCustomOrder={handleSubmitCustomOrder}
                  onOpenBookingForShowroom={handleOpenBookingForShowroom}
                  onOpenShowroomReviews={(sr) =>
                    setReviewsModalState({ showroomId: sr.id, pane: 'left' })
                  }
                  onOpenPaymentCheckout={(target) =>
                    setPaymentModalState({ target, pane: 'left' })
                  }
                  session={session}
                  onOpenLogin={() => {
                    setWorkspaceMode('login');
                    setMobileView('left');
                  }}
                />

                <ShowroomReviewsSheet
                  key={`left-${activeReviewsShowroom?.id ?? 'none'}`}
                  isOpen={reviewsModalState?.pane === 'left'}
                  onClose={() => setReviewsModalState(null)}
                  showroom={activeReviewsShowroom}
                  rankIndex={activeReviewsRankIndex}
                  reviews={reviews}
                  onSubmitReview={handleSubmitShowroomReview}
                  session={session}
                />

                <PaymentCheckoutSheet
                  key={`pay-left-${paymentModalState?.target.orderId ?? 'none'}`}
                  isOpen={paymentModalState?.pane === 'left'}
                  onClose={() => setPaymentModalState(null)}
                  target={paymentModalState?.target ?? null}
                  paymentSettings={paymentSettings}
                  onPaymentSuccess={handlePaymentSuccess}
                  mapsQuotaExceeded={mapsQuotaExceeded}
                />
              </>
            )}
          </PhoneFrame>
        </div>

        {/* Right Phone */}
        <div
          className={`w-full lg:w-auto flex justify-center ${
            mobileView === 'right' ? 'block' : 'hidden lg:flex'
          }`}
        >
          <PhoneFrame variant="right">
            {workspaceMode === 'platform_admin' ? (
              <PhoneLoginScreen
                currentSession={session}
                approvedShowrooms={approvedShowrooms}
                joinRequests={joinRequests}
                onLoginSuccess={handleLoginSuccess}
                onSubmitShowroomRequest={handleSubmitShowroomRequest}
                onLogout={handleLogout}
                onContinueToApp={handleContinueFromLogin}
              />
            ) : (
              <>
                <ProductDetailScreen
                  key={rightScreenProduct.id}
                  product={rightScreenProduct}
                  showroom={rightProductShowroom}
                  reviews={reviews}
                  isFavorite={favorites.includes(rightScreenProduct.id)}
                  onToggleFavorite={handleToggleFavorite}
                  onOpenBookingModal={() => {
                    setBookingOverrideShowroom(null);
                    setBookingModalOpen(true);
                  }}
                  onOpenOrderModal={() => setOrderModalOpen(true)}
                  onOpenPaymentModal={() => {
                    const newOrderId = `#DM-${Math.floor(2000 + Math.random() * 7999)}`;
                    setOrders((prev) => [
                      {
                        id: newOrderId,
                        productTitle: rightScreenProduct.titleAr,
                        woodFinish: 'المواصفات القياسية',
                        fabricFinish: 'الخامة المعتمدة',
                        totalEgp: rightScreenProduct.priceFormatted,
                        totalEgpNum: rightScreenProduct.priceEgp,
                        showroomId: rightScreenProduct.showroomId,
                        showroomName:
                          rightProductShowroom?.nameAr ??
                          rightScreenProduct.showroomTag.split(' - ')[0],
                        paymentStatus: 'unpaid',
                      },
                      ...prev,
                    ]);
                    setPaymentModalState({
                      pane: 'right',
                      target: {
                        orderId: newOrderId,
                        itemTitle: rightScreenProduct.titleAr,
                        showroomId: rightScreenProduct.showroomId,
                        showroomName:
                          rightProductShowroom?.nameAr ??
                          rightScreenProduct.showroomTag.split(' - ')[0],
                        totalOrderEgp: rightScreenProduct.priceEgp,
                        commissionRate:
                          rightProductShowroom?.commissionRate ?? 5,
                        customerName: session?.displayName,
                        customerPhone: session?.phone,
                      },
                    });
                  }}
                  onOpenShowroomReviews={(sr) =>
                    setReviewsModalState({ showroomId: sr.id, pane: 'right' })
                  }
                  onBackMobile={() => setMobileView('left')}
                  showBackOnMobile={mobileView === 'right'}
                />

                <BookingSheet
                  isOpen={bookingModalOpen}
                  onClose={() => setBookingModalOpen(false)}
                  productTitle={rightScreenProduct.titleAr}
                  showroomTag={activeBookingShowroomTag}
                  onConfirmBooking={handleConfirmBooking}
                />

                <OrderCustomizeSheet
                  isOpen={orderModalOpen}
                  onClose={() => setOrderModalOpen(false)}
                  product={rightScreenProduct}
                  showroomName={rightProductShowroom?.nameAr}
                  commissionRate={rightProductShowroom?.commissionRate ?? 5}
                  onConfirmOrder={handleConfirmOrder}
                  onProceedToPay={(ord, totalNum) =>
                    setPaymentModalState({
                      pane: 'right',
                      target: {
                        orderId: ord.id,
                        itemTitle: ord.productTitle,
                        showroomId: rightScreenProduct.showroomId,
                        showroomName:
                          rightProductShowroom?.nameAr ??
                          rightScreenProduct.showroomTag.split(' - ')[0],
                        totalOrderEgp: totalNum,
                        commissionRate:
                          rightProductShowroom?.commissionRate ?? 5,
                        customerName: session?.displayName,
                        customerPhone: session?.phone,
                      },
                    })
                  }
                />

                <ShowroomReviewsSheet
                  key={`right-${activeReviewsShowroom?.id ?? 'none'}`}
                  isOpen={reviewsModalState?.pane === 'right'}
                  onClose={() => setReviewsModalState(null)}
                  showroom={activeReviewsShowroom}
                  rankIndex={activeReviewsRankIndex}
                  reviews={reviews}
                  onSubmitReview={handleSubmitShowroomReview}
                  session={session}
                  defaultItemTitle={rightScreenProduct.titleAr}
                />

                <PaymentCheckoutSheet
                  key={`pay-right-${paymentModalState?.target.orderId ?? 'none'}`}
                  isOpen={paymentModalState?.pane === 'right'}
                  onClose={() => setPaymentModalState(null)}
                  target={paymentModalState?.target ?? null}
                  paymentSettings={paymentSettings}
                  onPaymentSuccess={handlePaymentSuccess}
                  mapsQuotaExceeded={mapsQuotaExceeded}
                />
              </>
            )}
          </PhoneFrame>
        </div>
      </section>
    </main>
    </>
  );

  return mapsApiKey ? (
    <APIProvider
      apiKey={mapsApiKey}
      language="ar"
      region="EG"
      libraries={['places', 'marker']}
    >
      {appShell}
    </APIProvider>
  ) : (
    appShell
  );
}

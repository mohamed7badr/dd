import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  useMap,
  useMapsLibrary,
  useApiLoadingStatus,
  APILoadingStatus,
  MapMouseEvent,
} from '@vis.gl/react-google-maps';
import {
  Search,
  LocateFixed,
  MapPin,
  CheckCircle2,
  Loader2,
  X,
  AlertTriangle,
} from 'lucide-react';
import type { DeliveryLocationData } from '../data/damiettaData';

const DEFAULT_EGYPT_CENTER: google.maps.LatLngLiteral = {
  lat: 30.0444,
  lng: 31.2357,
};

function isQuotaError(err: unknown): boolean {
  const text =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'object' && err !== null
        ? JSON.stringify(err)
        : String(err);
  const upper = text.toUpperCase();
  return (
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('OVER_QUERY_LIMIT') ||
    upper.includes('QUOTA') ||
    upper.includes('429')
  );
}

interface GoogleMapLocationPickerProps {
  value: DeliveryLocationData | null;
  onChange: (loc: DeliveryLocationData) => void;
  quotaExceeded?: boolean;
}

const PickerCanvas: React.FC<{
  value: DeliveryLocationData | null;
  onChange: (loc: DeliveryLocationData) => void;
  quotaExceeded?: boolean;
}> = ({ value, onChange, quotaExceeded }) => {
  const map = useMap('checkout-delivery-map');
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();

  const [searchText, setSearchText] = useState('');
  const [suggestions, setSuggestions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const trimmedQuery = searchText.trim();

  // Debounced Places API (New) AutocompleteSuggestion with session token + error latching
  useEffect(() => {
    if (!placesLib || quotaExceeded) return;

    if (trimmedQuery.length < 2) {
      lastFetchedKeyRef.current = null;
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const requestKey = `${trimmedQuery}::${retryCount}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastFetchedKeyRef.current = requestKey;

      const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new AutocompleteSessionToken();
      }

      setIsSearching(true);
      setSearchError(null);

      AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: trimmedQuery,
        sessionToken: sessionTokenRef.current,
        language: 'ar',
      })
        .then((res) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(res?.suggestions ?? []);
          setIsSearching(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          // Latch request key so identical failed inputs never auto-retry
          completed = true;
          setSuggestions([]);
          setIsSearching(false);
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            setSearchError('تم الوصول للحد اليومي لخدمة الخرائط، يمكنك التحديد بالضغط على الخريطة أو يدوياً.');
          } else {
            setSearchError('تعذر جلب اقتراحات العناوين، اضغط إعادة المحاولة.');
          }
        });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed) {
        if (lastFetchedKeyRef.current === requestKey) {
          lastFetchedKeyRef.current = null;
        }
        setIsSearching(false);
      }
    };
  }, [placesLib, trimmedQuery, retryCount, quotaExceeded]);

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      const place = suggestion.placePrediction.toPlace();

      try {
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'viewport', 'id'],
        });

        sessionTokenRef.current = null;
        lastFetchedKeyRef.current = null;
        setSuggestions([]);
        setSearchError(null);

        if (place.location) {
          const lat = place.location.lat();
          const lng = place.location.lng();
          const label =
            place.formattedAddress ||
            place.displayName ||
            suggestion.placePrediction.text.text;

          setSearchText(label);
          onChange({
            lat,
            lng,
            placeId: place.id ?? undefined,
            formattedAddress: place.formattedAddress ?? undefined,
            displayName: place.displayName ?? undefined,
          });

          if (map) {
            if (place.viewport) {
              map.fitBounds(place.viewport);
            } else {
              map.panTo({ lat, lng });
              map.setZoom(16);
            }
          }
        }
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setSearchError('تعذر تحميل إحداثيات هذا المكان، اضغط مباشرة على الخريطة.');
      }
    },
    [placesLib, map, onChange]
  );

  const handleMapClick = useCallback(
    (ev: MapMouseEvent) => {
      const latLng = ev.detail.latLng;
      if (!latLng) return;
      setGpsError(null);
      onChange({
        lat: latLng.lat,
        lng: latLng.lng,
        placeId: ev.detail.placeId ?? undefined,
      });
      if (map) {
        map.panTo(latLng);
      }
    },
    [map, onChange]
  );

  const handleMarkerDragEnd = useCallback(
    (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      setGpsError(null);
      onChange({
        lat,
        lng,
      });
      if (map) {
        map.panTo({ lat, lng });
      }
    },
    [map, onChange]
  );

  const handleUseCurrentGps = useCallback(() => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('متصفحك لا يدعم تحديد الموقع التلقائي، حدد موقعك بالضغط على الخريطة.');
      return;
    }

    setIsLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setIsLocatingGps(false);
        onChange({
          lat,
          lng,
          displayName: 'موقعي الحالي (GPS)',
        });
        if (map) {
          map.panTo({ lat, lng });
          map.setZoom(16);
        }
      },
      () => {
        setIsLocatingGps(false);
        setGpsError('لم يتم السماح بالوصول للموقع، اضغط على الخريطة أو ابحث عن شارعك.');
      },
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 30000 }
    );
  }, [map, onChange]);

  const mapLoadFailed =
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="space-y-2">
      {/* Search + GPS Controls */}
      <div className="flex gap-1.5 items-stretch">
        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-[#8A6743] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="ابحث عن منطقتك أو شارعك على جوجل ماب..."
            aria-label="ابحث عن عنوان التوصيل على خرائط جوجل"
            className="w-full h-9.5 pr-8 pl-7 rounded-xl bg-[#FAF6F0] border border-[#DFCEB5] text-[11px] font-bold text-[#2C1D13] placeholder:text-[#8E7358] focus:outline-none focus:border-[#B5822D]"
          />
          {isSearching ? (
            <Loader2 className="w-3.5 h-3.5 text-[#9B6E24] animate-spin absolute left-2 top-1/2 -translate-y-1/2" />
          ) : (
            searchText && (
              <button
                type="button"
                onClick={() => {
                  setSearchText('');
                  setSuggestions([]);
                  setSearchError(null);
                }}
                aria-label="مسح البحث"
                className="w-6 h-6 rounded-full flex items-center justify-center text-[#7A593E] hover:bg-[#EFE5D6] absolute left-1 top-1/2 -translate-y-1/2"
              >
                <X className="w-3 h-3" />
              </button>
            )
          )}
        </div>

        <button
          type="button"
          onClick={handleUseCurrentGps}
          disabled={isLocatingGps}
          className="px-2.5 h-9.5 rounded-xl bg-[#3B2314] text-[#F5DFA7] border border-[#C99B44] text-[10.5px] font-extrabold flex items-center gap-1 shrink-0 whitespace-nowrap hover:brightness-110 disabled:opacity-60"
        >
          {isLocatingGps ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          ) : (
            <LocateFixed className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>موقعي GPS</span>
        </button>
      </div>

      {/* Autocomplete Suggestions Dropdown */}
      {suggestions.length > 0 && (
        <ul className="rounded-xl bg-white border border-[#C5963F]/65 shadow-md divide-y divide-[#EFE5D6] max-h-36 overflow-y-auto no-scrollbar">
          {suggestions.map((s) => {
            const pred = s.placePrediction;
            if (!pred) return null;
            return (
              <li key={pred.placeId || pred.text.text}>
                <button
                  type="button"
                  onClick={() => {
                    void handleSelectSuggestion(s);
                  }}
                  className="w-full px-3 py-2 text-right hover:bg-[#FAF6F0] flex items-start gap-2 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#9B6E24] shrink-0 mt-0.5" />
                  <span className="text-[11px] font-bold text-[#2C1D13] leading-snug">
                    {pred.text.text}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {searchError && (
        <div className="rounded-xl bg-[#FFF7E6] border border-[#E5C17B] px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10.5px] text-[#7A4E10] font-semibold">
          <span>{searchError}</span>
          {!quotaExceeded && (
            <button
              type="button"
              onClick={() => {
                lastFetchedKeyRef.current = null;
                setSearchError(null);
                setRetryCount((c) => c + 1);
              }}
              className="underline font-extrabold shrink-0"
            >
              إعادة
            </button>
          )}
        </div>
      )}

      {gpsError && (
        <p className="text-[10.5px] font-semibold text-[#9E2A2B] bg-[#FCECEC] border border-[#F2C6C6] rounded-xl px-2.5 py-1.5">
          {gpsError}
        </p>
      )}

      {/* Interactive Google Map Container with Explicit Height (CF2) */}
      <div className="relative w-full h-[205px] rounded-2xl overflow-hidden border border-[#C5963F]/60 bg-[#EFE5D6]">
        {mapLoadFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center space-y-1.5 bg-[#F4ECE0]">
            <AlertTriangle className="w-6 h-6 text-[#9B6E24]" />
            <p className="text-[11.5px] font-extrabold text-[#2C1D13]">
              تعذر تحميل خريطة جوجل حالياً
            </p>
            <p className="text-[10px] text-[#6F4D32]">
              تحقق من اتصال الإنترنت أو حصة استخدام خرائط جوجل، ويمكنك متابعة كتابة عنوانك التفصيلي.
            </p>
          </div>
        ) : (
          <GoogleMap
            id="checkout-delivery-map"
            mapId="DEMO_MAP_ID"
            defaultCenter={
              value ? { lat: value.lat, lng: value.lng } : DEFAULT_EGYPT_CENTER
            }
            defaultZoom={value ? 15 : 11}
            gestureHandling="greedy"
            streetViewControl={false}
            mapTypeControl={false}
            fullscreenControl={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            onClick={handleMapClick}
            style={{ width: '100%', height: '100%' }}
          >
            {value && (
              <AdvancedMarker
                position={{ lat: value.lat, lng: value.lng }}
                draggable
                onDragEnd={handleMarkerDragEnd}
                title="اسحب الدبوس لتعديل موقع التوصيل"
              >
                <Pin
                  background="#3B2314"
                  borderColor="#D8B263"
                  glyphColor="#F5DFA7"
                  scale={1.15}
                />
              </AdvancedMarker>
            )}
          </GoogleMap>
        )}

        {/* Helper Overlay Badge */}
        {!mapLoadFailed && (
          <div className="pointer-events-none absolute top-2 right-2 left-2 flex justify-between items-start gap-2">
            <span className="px-2.5 py-1 rounded-full bg-[#261409]/82 backdrop-blur-xs border border-[#D8B263]/55 text-[#F6E1AE] text-[9.5px] font-bold shadow-sm">
              {value
                ? 'اسحب الدبوس أو اضغط لتعديل الموقع'
                : 'اضغط على الخريطة لتثبيت موقع التوصيل'}
            </span>
          </div>
        )}
      </div>

      {/* Confirmed Coordinates & Place Readout */}
      {value ? (
        <div className="rounded-xl bg-[#F4EBD9] border border-[#C5963F] px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-[#9B6E24] shrink-0" />
            <div className="min-w-0">
              <p className="text-[10.5px] font-extrabold text-[#2C1D13] truncate">
                {value.formattedAddress ||
                  value.displayName ||
                  'تم تثبيت موقع التوصيل على خرائط جوجل'}
              </p>
              <p
                dir="ltr"
                className="text-[9.5px] font-bold text-[#6F4D32] tabular-nums text-right"
              >
                {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
              </p>
            </div>
          </div>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${value.lat},${value.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-extrabold text-[#3B2314] underline shrink-0 whitespace-nowrap"
          >
            فتح الخريطة
          </a>
        </div>
      ) : (
        <p className="text-[10px] font-semibold text-[#7A593E] flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-[#9B6E24] shrink-0" />
          <span>
            مطلوب تثبيت نقطة التوصيل على الخريطة (بالبحث أو GPS أو الضغط على الخريطة)
          </span>
        </p>
      )}
    </div>
  );
};

export const GoogleMapLocationPicker: React.FC<GoogleMapLocationPickerProps> = ({
  value,
  onChange,
  quotaExceeded,
}) => {
  const hasApiKey = Boolean(
    (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim()
  );

  if (!hasApiKey) {
    return (
      <div className="rounded-2xl bg-[#FFF7E6] border border-[#E5C17B] p-3 space-y-1 text-right">
        <p className="text-[11px] font-extrabold text-[#7A4E10] flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>مفتاح خرائط جوجل غير مضاف في البيئة الحالية</span>
        </p>
        <p className="text-[10px] text-[#6F4D32] leading-relaxed">
          يرجى تفعيل إعداد خرائط جوجل لتحديد الموقع التفاعلي، أو كتابة العنوان التفصيلي أدناه.
        </p>
      </div>
    );
  }

  return (
    <PickerCanvas
      value={value}
      onChange={onChange}
      quotaExceeded={quotaExceeded}
    />
  );
};

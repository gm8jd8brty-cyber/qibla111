import { Inbox, MapPin, MapPinOff, AlertCircle, WifiOff, RefreshCw } from "lucide-react";

// الحالات الموحّدة المعروضة للمستخدم مع رسالة التحقق الخاصة بكل حالة
export const STATES = {
  no_data: {
    icon: Inbox,
    tone: "bg-qibla-gold/10 text-qibla-gold",
    message: "لا توجد بيانات متاحة حالياً",
  },
  location_denied: {
    icon: MapPin,
    tone: "bg-qibla-gold/10 text-qibla-gold",
    message: "يرجى السماح بالوصول إلى الموقع",
  },
  map_error: {
    icon: MapPinOff,
    tone: "bg-red-50 text-red-500",
    message: "تعذر تحميل الخريطة، حاول مرة أخرى",
  },
  incomplete_data: {
    icon: AlertCircle,
    tone: "bg-amber-50 text-amber-600",
    message: "يرجى استكمال البيانات المطلوبة",
  },
  offline: {
    icon: WifiOff,
    tone: "bg-red-50 text-red-500",
    message: "تحقق من اتصال الإنترنت",
  },
};

export default function StateNotice({
  state,
  onRetry,
  retryLabel = "إعادة المحاولة",
  compact = false,
  className = "",
}) {
  const config = STATES[state];
  if (!config) return null;
  const Icon = config.icon;

  if (compact) {
    return (
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-2xl bg-qibla-surface border border-gray-100 ${className}`}
      >
        <span className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${config.tone}`}>
          <Icon size={16} />
        </span>
        <p className="flex-1 text-xs font-medium text-qibla-primary">{config.message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="shrink-0 flex items-center gap-1 h-9 px-3 rounded-full bg-qibla-primary text-white text-xs font-bold"
          >
            <RefreshCw size={13} />
            {retryLabel}
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center text-center gap-2 px-5 py-8 rounded-2xl bg-qibla-surface border border-gray-100 ${className}`}
    >
      <span className={`w-12 h-12 rounded-full flex items-center justify-center ${config.tone}`}>
        <Icon size={24} />
      </span>
      <p className="text-sm font-medium text-qibla-primary select-text">{config.message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 flex items-center gap-1.5 h-10 px-4 rounded-full bg-qibla-primary text-white text-sm font-bold"
        >
          <RefreshCw size={15} />
          {retryLabel}
        </button>
      )}
    </div>
  );
}
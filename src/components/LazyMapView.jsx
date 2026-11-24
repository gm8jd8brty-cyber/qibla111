import { lazy, Suspense } from "react";
import PageLoader from "@/components/PageLoader";

// تحميل مكوّن الخريطة وأنماط Leaflet فقط عند رسم الخريطة فعلياً
const MapView = lazy(() => import("@/components/MapView"));

export default function LazyMapView(props) {
  return (
    <Suspense fallback={<PageLoader />}>
      <MapView {...props} />
    </Suspense>
  );
}
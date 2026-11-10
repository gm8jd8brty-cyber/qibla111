import { MOSQUE_TYPE_MARKERS, TYPE_MARKER_ORDER } from "@/lib/mapIcons";

export default function MapLegend() {
  return (
    <div className="flex items-center justify-center gap-4 px-4 py-2 bg-qibla-surface border-b border-gray-100">
      {TYPE_MARKER_ORDER.map((key) => {
        const marker = MOSQUE_TYPE_MARKERS[key];
        return (
          <div key={key} className="flex items-center gap-1.5">
            <span
              className="flex items-center justify-center rounded-full border-[3px] shadow-md"
              style={{
                width: marker.size,
                height: marker.size,
                backgroundColor: marker.bg,
                borderColor: marker.border,
              }}
              dangerouslySetInnerHTML={{ __html: marker.svg }}
            />
            <span className="text-xs font-medium text-qibla-primary whitespace-nowrap">
              {marker.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
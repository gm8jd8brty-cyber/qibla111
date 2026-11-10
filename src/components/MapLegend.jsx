import { JAMI_SVG, SMALL_SVG } from "@/lib/mapIcons";

const ITEMS = [
  { key: "jami", label: "جامع", svg: JAMI_SVG, size: 28 },
  { key: "small", label: "مسجد صغير", svg: SMALL_SVG, size: 24 },
];

export default function MapLegend() {
  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-white border-b border-gray-100">
      <span className="text-[11px] text-qibla-muted shrink-0">دليل الرموز</span>
      {ITEMS.map((item) => (
        <div key={item.key} className="flex items-center gap-1.5">
          <span
            className="flex items-center justify-center rounded-full border-2 border-white shadow-sm"
            style={{
              width: item.size,
              height: item.size,
              backgroundColor: "#0D3B2E",
            }}
            dangerouslySetInnerHTML={{ __html: item.svg }}
          />
          <span className="text-xs font-medium text-qibla-primary">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
import { JAMI_SVG, SMALL_SVG, GRAND_SVG } from "@/lib/mapIcons";

// نفس شكل العلامات على الخريطة، بحسب التصنيف
const ITEMS = [
  { key: "small", label: "مسجد", svg: SMALL_SVG, size: 24 },
  { key: "jami", label: "جامع", svg: JAMI_SVG, size: 30 },
  { key: "grand", label: "جامع كبير", svg: GRAND_SVG, size: 36 },
];

export default function MapLegend() {
  return (
    <div className="flex items-center justify-center gap-4 px-4 py-2 bg-white border-b border-gray-100">
      {ITEMS.map((item) => (
        <div key={item.key} className="flex items-center gap-1.5">
          <span
            className="flex items-center justify-center rounded-full border-[3px] border-white shadow-md"
            style={{ width: item.size, height: item.size, backgroundColor: "#2E7D32" }}
            dangerouslySetInnerHTML={{ __html: item.svg }}
          />
          <span className="text-xs font-medium text-qibla-primary whitespace-nowrap">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
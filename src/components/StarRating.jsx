import { Star } from "lucide-react";

export default function StarRating({ value = 0, size = 18, interactive = false, onChange }) {
  return (
    <div className="flex items-center gap-0.5" dir="ltr">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onChange?.(i)}
          className={interactive ? "cursor-pointer p-0.5" : "cursor-default"}
          aria-label={`${i} نجوم`}
        >
          <Star
            size={size}
            className={
              i <= Math.round(value)
                ? "fill-qibla-gold text-qibla-gold"
                : "text-gray-300"
            }
          />
        </button>
      ))}
    </div>
  );
}
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import usePullToRefresh from "@/hooks/usePullToRefresh";

export default function PullToRefresh({ onRefresh, className, children }) {
  const { scrollRef, pull, dragging, refreshing, progress, handlers } =
    usePullToRefresh(onRefresh);

  return (
    <div
      ref={scrollRef}
      {...handlers}
      className={cn("relative h-full overflow-y-auto", className)}
    >
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 z-20 flex justify-center"
        style={{
          opacity: refreshing ? 1 : progress,
          transform: `translateY(${refreshing ? 10 : Math.max(0, pull - 34)}px)`,
          transition: dragging ? "none" : "transform 220ms ease, opacity 220ms ease",
        }}
      >
        <span className="mt-1 w-9 h-9 rounded-full bg-qibla-surface border border-gray-100 shadow-md flex items-center justify-center">
          <RefreshCw
            size={18}
            className={cn("text-qibla-gold", refreshing && "animate-spin")}
            style={refreshing ? undefined : { transform: `rotate(${progress * 180}deg)` }}
          />
        </span>
      </div>

      <div
        style={{
          transform: `translateY(${pull}px)`,
          transition: dragging ? "none" : "transform 220ms ease",
        }}
      >
        {children}
      </div>
    </div>
  );
}
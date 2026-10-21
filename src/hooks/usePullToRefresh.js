import { useCallback, useRef, useState } from "react";

const THRESHOLD = 64;
const MAX_PULL = 110;
const RESISTANCE = 0.55;

/**
 * سحب للأسفل لتحديث البيانات (متوافق مع WebView على iOS).
 * يعمل فقط عندما يكون الحاوي في أعلى موضعه، ولا يعطّل التمرير الأصلي.
 */
export default function usePullToRefresh(onRefresh) {
  const scrollRef = useRef(null);
  const startYRef = useRef(null);
  const pullRef = useRef(0);
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const updatePull = (value) => {
    pullRef.current = value;
    setPull(value);
  };

  const onTouchStart = (e) => {
    if (refreshing) return;
    const el = scrollRef.current;
    if (!el || el.scrollTop > 0) {
      startYRef.current = null;
      return;
    }
    startYRef.current = e.touches[0].clientY;
  };

  const onTouchMove = (e) => {
    if (startYRef.current === null || refreshing) return;
    const el = scrollRef.current;
    if (!el || el.scrollTop > 0) {
      startYRef.current = null;
      updatePull(0);
      return;
    }
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta <= 0) {
      updatePull(0);
      return;
    }
    if (!dragging) setDragging(true);
    updatePull(Math.min(MAX_PULL, delta * RESISTANCE));
  };

  const onTouchEnd = useCallback(async () => {
    startYRef.current = null;
    setDragging(false);
    const reached = pullRef.current >= THRESHOLD;
    updatePull(0);
    if (!reached || refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh?.();
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh, refreshing]);

  return {
    scrollRef,
    pull,
    dragging,
    refreshing,
    progress: Math.min(1, pull / THRESHOLD),
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: onTouchEnd,
    },
  };
}
import { useCallback, useRef, useState } from 'react';
import type { TouchEvent } from 'react';

interface UsePullToRefreshOptions {
  isDisabled: boolean;
  onRefresh: () => void;
  thresholdPx?: number;
  maxPullPx?: number;
}

export function usePullToRefresh({
  isDisabled,
  onRefresh,
  thresholdPx = 72,
  maxPullPx = 110,
}: UsePullToRefreshOptions) {
  const [pullDistance, setPullDistance] = useState(0);
  const startYRef = useRef<number | null>(null);
  const isPullingRef = useRef(false);

  const onTouchStart = useCallback(
    (event: TouchEvent) => {
      if (isDisabled || window.scrollY > 4 || event.touches.length !== 1) {
        startYRef.current = null;
        isPullingRef.current = false;
        return;
      }
      startYRef.current = event.touches[0].clientY;
      isPullingRef.current = true;
    },
    [isDisabled],
  );

  const onTouchMove = useCallback(
    (event: TouchEvent) => {
      if (!isPullingRef.current || startYRef.current === null || isDisabled) {
        return;
      }
      if (window.scrollY > 4) {
        isPullingRef.current = false;
        setPullDistance(0);
        return;
      }

      const delta = event.touches[0].clientY - startYRef.current;
      if (delta > 0) {
        // Apply resistance curve so overscroll feels natural on Android.
        const damped = Math.min(maxPullPx, Math.round(delta * 0.55));
        setPullDistance(damped);
      } else {
        setPullDistance(0);
      }
    },
    [isDisabled, maxPullPx],
  );

  const onTouchEnd = useCallback(() => {
    if (!isPullingRef.current) {
      return;
    }
    const shouldRefresh = pullDistance >= thresholdPx && !isDisabled;
    startYRef.current = null;
    isPullingRef.current = false;
    setPullDistance(0);

    if (shouldRefresh) {
      onRefresh();
    }
  }, [isDisabled, onRefresh, pullDistance, thresholdPx]);

  return {
    pullDistance,
    isReadyToRefresh: pullDistance >= thresholdPx,
    touchHandlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: onTouchEnd,
    },
  };
}

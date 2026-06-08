import { useEffect, useRef } from "react";

/**
 * Runs callback immediately, then on an interval.
 * Uses a ref so the latest callback runs without resetting the interval every render.
 * Pass `deps` so the interval resets when e.g. route `id` changes.
 */
const useLiveRefresh = (callback, delay = 30000, deps = []) => {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    const tick = () => cbRef.current();
    tick();
    const interval = setInterval(tick, delay);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [delay, ...deps]);
};

export default useLiveRefresh;

import { useEffect, useState } from 'react';

export interface MediaFlags {
  reduced: boolean;
  mobile: boolean;
}

function matches(query: string): boolean {
  return typeof window !== 'undefined' && window.matchMedia(query).matches;
}

/** Reactive `prefers-reduced-motion: reduce` and `max-width: 900px` flags. */
export function useMediaFlags(): MediaFlags {
  const [reduced, setReduced] = useState(() =>
    matches('(prefers-reduced-motion: reduce)')
  );
  const [mobile, setMobile] = useState(() => matches('(max-width: 900px)'));

  useEffect(() => {
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 900px)');
    const onReduce = (): void => setReduced(reduceQuery.matches);
    const onMobile = (): void => setMobile(mobileQuery.matches);
    reduceQuery.addEventListener('change', onReduce);
    mobileQuery.addEventListener('change', onMobile);
    return () => {
      reduceQuery.removeEventListener('change', onReduce);
      mobileQuery.removeEventListener('change', onMobile);
    };
  }, []);

  return { reduced, mobile };
}

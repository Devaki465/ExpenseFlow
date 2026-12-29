import { useCallback, useState } from 'react';
import { getCurrentMonthKey, shiftMonthKey } from '../utils/format';

export function useMonthFilter(initialMonth?: string) {
  const [month, setMonthState] = useState<string>(initialMonth ?? getCurrentMonthKey());

  const setMonth = useCallback((value: string) => {
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
      setMonthState(value);
    }
  }, []);

  const goToPreviousMonth = useCallback(() => {
    setMonthState((current) => shiftMonthKey(current, -1));
  }, []);

  const goToNextMonth = useCallback(() => {
    setMonthState((current) => shiftMonthKey(current, 1));
  }, []);

  return {
    month,
    setMonth,
    goToPreviousMonth,
    goToNextMonth,
  };
}

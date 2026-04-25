import { useState, useEffect } from 'react';
import { getItem, setItem } from '../services/localStorage';
import type { StorageKey } from '../types';

export function useLocalStorage<T>(key: StorageKey, defaultValue: T) {
  const [value, setValue] = useState<T>(() => {
    const stored = getItem<T>(key);
    return stored !== null ? stored : defaultValue;
  });

  useEffect(() => {
    setItem(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}

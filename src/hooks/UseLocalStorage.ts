import { useEffect, useState } from "react";

/** useState sauvegardé dans le navigateur (localStorage), avec repli silencieux si indisponible */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? (JSON.parse(stored) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // navigation privée ou stockage plein : la progression ne sera pas sauvegardée
    }
  }, [key, value]);

  return [value, setValue] as const;
}
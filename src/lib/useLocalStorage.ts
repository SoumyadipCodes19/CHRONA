"use client";
import { useState, useEffect } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  // Sync with initial local storage on mount
  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (_error) {
      // ignore
    }
  }, [key]);

  // Listen for changes from other components in the same tab, AND other tabs
  useEffect(() => {
    const handleStorageChange = (e: CustomEvent | StorageEvent) => {
      if ("key" in e && e.key !== key && e.type === "storage") return;
      
      try {
        const item = window.localStorage.getItem(key);
        if (item) {
          setStoredValue(JSON.parse(item));
        } else {
          setStoredValue(initialValue);
        }
      } catch (error) {
        // ignore
      }
    };

    window.addEventListener("local-storage", handleStorageChange as EventListener);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("local-storage", handleStorageChange as EventListener);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [key, initialValue]);

  const setValue = (value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
      
      // Dispatch custom event to notify other useLocalStorage hooks in the same tab
      window.dispatchEvent(new CustomEvent("local-storage"));
    } catch (_error) {
      // ignore
    }
  };

  return [storedValue, setValue] as const;
}

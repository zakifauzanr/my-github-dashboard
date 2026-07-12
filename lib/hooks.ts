'use client';

import { useState, useCallback } from 'react';
import { CommitData } from '@/lib/github';

const CACHE_PREFIX = 'gh-dashboard-';
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

interface CacheEntry {
  data: CommitData[];
  timestamp: number;
}

export function getCachedCommits(month: number, year: number): CacheEntry | null {
  if (typeof window === 'undefined') return null;
  try {
    const key = `${CACHE_PREFIX}${year}-${month}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const entry: CacheEntry = JSON.parse(raw);
    if (Date.now() - entry.timestamp > CACHE_DURATION) {
      localStorage.removeItem(key);
      return null;
    }
    return entry;
  } catch {
    return null;
  }
}

export function setCachedCommits(month: number, year: number, data: CommitData[]): void {
  if (typeof window === 'undefined') return;
  try {
    const key = `${CACHE_PREFIX}${year}-${month}`;
    const entry: CacheEntry = { data, timestamp: Date.now() };
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // localStorage full or disabled
  }
}

export function getTimeSince(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function useUrlParams() {
  const getParamsFromUrl = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return {
      month: params.get('month') ? parseInt(params.get('month')!) : null,
      year: params.get('year') ? parseInt(params.get('year')!) : null,
      type: params.get('type') || null,
      repo: params.get('repo') || null,
      q: params.get('q') || null,
      tab: params.get('tab') || null,
    };
  }, []);

  const setParamsToUrl = useCallback((params: {
    month?: number;
    year?: number;
    type?: string;
    repo?: string;
    q?: string;
    tab?: string;
  }) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        url.searchParams.set(key, String(value));
      } else {
        url.searchParams.delete(key);
      }
    });
    window.history.replaceState({}, '', url.toString());
  }, []);

  return { getParamsFromUrl, setParamsToUrl };
}

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    setStoredValue(prev => {
      const newValue = value instanceof Function ? value(prev) : value;
      try {
        window.localStorage.setItem(key, JSON.stringify(newValue));
      } catch { /* ignore */ }
      return newValue;
    });
  }, [key]);

  return [storedValue, setValue];
}

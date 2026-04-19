import { useState, useEffect, useCallback } from 'react'
import { getItem, setItem } from '../lib/localStorage'

/**
 * Generic typed hook that reads from and writes to localStorage,
 * re-rendering whenever the stored value changes.
 */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => getItem<T>(key, fallback))

  // Keep state in sync if the key changes (e.g. switching user)
  useEffect(() => {
    setState(getItem<T>(key, fallback))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value
        setItem<T>(key, next)
        return next
      })
    },
    [key],
  )

  return [state, setValue]
}

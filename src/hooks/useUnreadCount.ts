'use client'

import { useState, useEffect, useCallback } from 'react'

interface UseUnreadCountOptions {
  pollInterval?: number // in ms, default 60000 (1 minute)
  enabled?: boolean
}

export function useUnreadCount(options: UseUnreadCountOptions = {}) {
  const { pollInterval = 60000, enabled = true } = options
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCount = useCallback(async () => {
    if (!enabled) return

    try {
      const res = await fetch('/api/admin/notifications?unread_only=true&limit=1')
      const { count: totalCount } = await res.json()
      setCount(totalCount ?? 0)
      setError(null)
    } catch (err) {
      console.error('Failed to fetch unread count:', err)
      setError('Failed to fetch notifications')
    } finally {
      setLoading(false)
    }
  }, [enabled])

  // Initial fetch
  useEffect(() => {
    fetchCount()
  }, [fetchCount])

  // Poll for updates
  useEffect(() => {
    if (!enabled || pollInterval <= 0) return

    const interval = setInterval(fetchCount, pollInterval)
    return () => clearInterval(interval)
  }, [fetchCount, pollInterval, enabled])

  const refresh = useCallback(() => {
    setLoading(true)
    return fetchCount()
  }, [fetchCount])

  return {
    count,
    loading,
    error,
    refresh,
  }
}

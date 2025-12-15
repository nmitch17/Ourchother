'use client'

import { useUnreadCount } from '@/hooks/useUnreadCount'

interface NotificationBadgeProps {
  className?: string
}

export function NotificationBadge({ className = '' }: NotificationBadgeProps) {
  const { count, loading } = useUnreadCount()

  if (loading || count === 0) {
    return null
  }

  return (
    <span
      className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-xs font-medium text-white bg-[var(--accent)] rounded-full ${className}`}
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}

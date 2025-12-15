'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Cormorant_Garamond } from 'next/font/google'
import { Card, CardContent, Badge, Button, Select, Icon } from '@/components/ui'
import { formatRelativeTime, cn } from '@/lib/utils'
import type { AdminNotification, NotificationType } from '@/types'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

const notificationTypeLabels: Record<NotificationType, string> = {
  task_completed: 'Task Completed',
  discovery_submitted: 'Discovery Submitted',
  onboarding_submitted: 'Onboarding Submitted',
  task_blocked: 'Task Blocked',
}

const notificationTypeIcons: Record<NotificationType, string> = {
  task_completed: 'check',
  discovery_submitted: 'clipboard',
  onboarding_submitted: 'clipboard',
  task_blocked: 'close',
}

const filterOptions = [
  { value: '', label: 'All Types' },
  { value: 'task_completed', label: 'Task Completed' },
  { value: 'discovery_submitted', label: 'Discovery Submitted' },
  { value: 'task_blocked', label: 'Task Blocked' },
]

const readFilterOptions = [
  { value: '', label: 'All' },
  { value: 'unread', label: 'Unread Only' },
  { value: 'read', label: 'Read Only' },
]

export default function InboxPage() {
  const [notifications, setNotifications] = useState<AdminNotification[]>([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('')
  const [readFilter, setReadFilter] = useState('')
  const [totalCount, setTotalCount] = useState(0)

  useEffect(() => {
    fetchNotifications()
  }, [typeFilter, readFilter])

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (typeFilter) params.set('type', typeFilter)
      if (readFilter === 'unread') params.set('unread_only', 'true')
      if (readFilter === 'read') params.set('read_only', 'true')
      params.set('limit', '50')

      const res = await fetch(`/api/admin/notifications?${params.toString()}`)
      const { data, count } = await res.json()
      setNotifications(data || [])
      setTotalCount(count || 0)
    } catch (err) {
      console.error('Failed to fetch notifications:', err)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/admin/notifications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_read: true }),
      })
      // Update local state
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, is_read: true } : n)
      )
    } catch (err) {
      console.error('Failed to mark as read:', err)
    }
  }

  const markAllAsRead = async () => {
    try {
      await fetch('/api/admin/notifications/mark-all-read', {
        method: 'POST',
      })
      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
    } catch (err) {
      console.error('Failed to mark all as read:', err)
    }
  }

  const getNotificationLink = (notification: AdminNotification): string => {
    switch (notification.type) {
      case 'task_completed':
      case 'task_blocked':
        return notification.project_id
          ? `/projects/${notification.project_id}?tab=client-tasks`
          : '/projects'
      case 'discovery_submitted':
        return `/discovery/submissions/${notification.source_id}`
      default:
        return notification.project_id
          ? `/projects/${notification.project_id}`
          : '/projects'
    }
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  return (
    <div className="animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-sm font-medium text-[var(--accent)] uppercase tracking-wide mb-1">Notifications</p>
          <h1 className={`${serif.className} text-3xl font-medium text-[var(--foreground)]`}>Inbox</h1>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" onClick={markAllAsRead}>
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-4">
          <div className="w-48">
            <Select
              options={filterOptions}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            />
          </div>
          <div className="w-40">
            <Select
              options={readFilterOptions}
              value={readFilter}
              onChange={(e) => setReadFilter(e.target.value)}
            />
          </div>
        </div>
        <p className="text-sm text-[var(--muted)]">
          {totalCount} notification{totalCount !== 1 ? 's' : ''}
          {unreadCount > 0 && ` (${unreadCount} unread)`}
        </p>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent)]"></div>
        </div>
      ) : notifications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-[var(--accent-light)] flex items-center justify-center mx-auto mb-3">
              <Icon name="mail" className="w-6 h-6 text-[var(--accent)]" />
            </div>
            <p className="text-[var(--muted)] mb-1">No notifications</p>
            <p className="text-sm text-[var(--muted)]">You're all caught up!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <Link
              key={notification.id}
              href={getNotificationLink(notification)}
              onClick={() => !notification.is_read && markAsRead(notification.id)}
            >
              <Card
                className={cn(
                  'transition-all hover:border-[var(--accent)] cursor-pointer',
                  !notification.is_read && 'border-l-4 border-l-[var(--accent)]'
                )}
              >
                <CardContent className="py-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                        notification.type === 'task_completed'
                          ? 'bg-green-100 text-green-600'
                          : notification.type === 'task_blocked'
                          ? 'bg-red-100 text-red-600'
                          : 'bg-[var(--accent-light)] text-[var(--accent)]'
                      )}
                    >
                      <Icon name={notificationTypeIcons[notification.type]} className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={cn(
                          'font-medium text-[var(--foreground)]',
                          !notification.is_read && 'font-semibold'
                        )}>
                          {notification.title}
                        </h3>
                        <Badge variant="default" className="text-xs">
                          {notificationTypeLabels[notification.type]}
                        </Badge>
                        {!notification.is_read && (
                          <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                        )}
                      </div>
                      {notification.description && (
                        <p className="text-sm text-[var(--muted)] mb-1">{notification.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-[var(--muted)]">
                        {notification.project?.name && (
                          <span>Project: {notification.project.name}</span>
                        )}
                        <span>{formatRelativeTime(notification.created_at)}</span>
                      </div>
                    </div>
                    <Icon name="chevron-right" className="w-5 h-5 text-[var(--muted)] flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

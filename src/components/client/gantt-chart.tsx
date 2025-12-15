'use client'

import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import type { Milestone } from '@/types'

interface GanttChartProps {
  milestones: Milestone[]
  startDate: string
  endDate: string
  className?: string
}

export function GanttChart({ milestones, startDate, endDate, className }: GanttChartProps) {
  const { totalDays, todayPosition, sortedMilestones } = useMemo(() => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const now = new Date()

    const total = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    const daysSinceStart = Math.ceil((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    const position = Math.max(0, Math.min(100, (daysSinceStart / total) * 100))

    // Sort milestones by start date, then by due date
    const sorted = [...milestones].sort((a, b) => {
      const aStart = a.start_date || a.due_date
      const bStart = b.start_date || b.due_date
      if (!aStart) return 1
      if (!bStart) return -1
      return new Date(aStart).getTime() - new Date(bStart).getTime()
    })

    return {
      totalDays: total,
      todayPosition: position,
      sortedMilestones: sorted
    }
  }, [milestones, startDate, endDate])

  const getDatePosition = (date: string | null) => {
    if (!date) return null
    const start = new Date(startDate)
    const end = new Date(endDate)
    const target = new Date(date)
    const total = end.getTime() - start.getTime()
    const elapsed = target.getTime() - start.getTime()
    return Math.max(0, Math.min(100, (elapsed / total) * 100))
  }

  const getStatusColor = (status: Milestone['status']) => {
    switch (status) {
      case 'complete': return 'bg-[#3d6b4f]'
      case 'in_progress': return 'bg-[var(--accent)]'
      case 'blocked': return 'bg-[#b54a3c]'
      default: return 'bg-[var(--accent-light)] border border-[var(--accent)]/30'
    }
  }

  const getStatusTextColor = (status: Milestone['status']) => {
    switch (status) {
      case 'complete': return 'text-[#3d6b4f]'
      case 'in_progress': return 'text-[var(--accent)]'
      case 'blocked': return 'text-[#b54a3c]'
      default: return 'text-[var(--accent)]/70'
    }
  }

  const formatMonth = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short' })
  }

  // Generate month markers
  const monthMarkers = useMemo(() => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const markers: { label: string; position: number }[] = []

    const current = new Date(start.getFullYear(), start.getMonth(), 1)
    while (current <= end) {
      const daysSinceStart = Math.ceil((current.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
      const position = (daysSinceStart / totalDays) * 100
      if (position >= 0 && position <= 100) {
        markers.push({
          label: formatMonth(current),
          position
        })
      }
      current.setMonth(current.getMonth() + 1)
    }

    return markers
  }, [startDate, endDate, totalDays])

  return (
    <div className={cn('relative', className)}>
      {/* Month labels at top */}
      <div className="relative h-6 mb-2">
        {monthMarkers.map((marker, idx) => (
          <span
            key={idx}
            className="absolute text-[10px] text-[var(--muted)] font-medium uppercase tracking-wide"
            style={{ left: `${marker.position}%`, transform: 'translateX(-50%)' }}
          >
            {marker.label}
          </span>
        ))}
      </div>

      {/* Work stream bars */}
      <div className="space-y-3">
        {sortedMilestones.map((milestone, index) => {
          const startPos = getDatePosition(milestone.start_date)
          const endPos = getDatePosition(milestone.due_date)
          const hasSpan = startPos !== null && endPos !== null
          const markerPosition = endPos ?? startPos ?? 50
          const isComplete = milestone.status === 'complete'
          const isInProgress = milestone.status === 'in_progress'

          return (
            <div
              key={milestone.id}
              className="relative animate-fade-in-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Work stream name */}
              <div className="flex items-center gap-2 mb-1">
                <div className={cn(
                  'w-2 h-2 rounded-full flex-shrink-0',
                  getStatusColor(milestone.status),
                  isInProgress && 'animate-pulse'
                )} />
                <span className={cn(
                  'text-sm font-medium',
                  isComplete ? 'text-[var(--muted)] line-through' : 'text-[var(--foreground)]'
                )}>
                  {milestone.name}
                </span>
              </div>

              {/* Timeline bar */}
              <div className="relative h-6 ml-4">
                {/* Background track */}
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 bg-[var(--border)] rounded-full" />

                {/* Today marker (vertical line) */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-[var(--accent)] z-10"
                  style={{ left: `${todayPosition}%` }}
                >
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[var(--accent)] rounded-full" />
                </div>

                {hasSpan ? (
                  // Span bar
                  <div
                    className={cn(
                      'absolute top-1/2 -translate-y-1/2 h-4 rounded-full transition-all duration-500',
                      getStatusColor(milestone.status),
                      isInProgress && 'ring-2 ring-[var(--accent-light)]'
                    )}
                    style={{
                      left: `${startPos}%`,
                      width: `${Math.max(2, endPos - startPos)}%`,
                    }}
                  >
                    {/* Checkmark for complete */}
                    {isComplete && (
                      <svg className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                ) : (
                  // Single marker (fallback if only one date)
                  <div
                    className={cn(
                      'absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 bg-[var(--surface)] transition-all duration-300',
                      `border-[${isComplete ? '#3d6b4f' : milestone.status === 'in_progress' ? 'var(--accent)' : 'var(--muted)'}]`,
                      isComplete && 'bg-[#3d6b4f] border-[#3d6b4f]'
                    )}
                    style={{ left: `${markerPosition}%`, transform: 'translateX(-50%) translateY(-50%)' }}
                  >
                    {isComplete && (
                      <svg className="w-full h-full text-white p-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                )}

                {/* Date labels below - only show end date if far enough from start to avoid overlap */}
                <div className="absolute -bottom-4 left-0 right-0 flex justify-between text-[10px] text-[var(--muted)]">
                  {milestone.start_date && (
                    <span style={{ position: 'absolute', left: `${startPos}%`, transform: 'translateX(-50%)' }}>
                      {new Date(milestone.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                  {milestone.due_date && startPos !== null && endPos !== null && (endPos - startPos) > 15 && (
                    <span style={{ position: 'absolute', left: `${endPos}%`, transform: 'translateX(-50%)' }}>
                      {new Date(milestone.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-8 pt-4 border-t border-[var(--border)]">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[var(--accent)]" />
          <span className="text-xs text-[var(--muted)]">In Progress</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#3d6b4f]" />
          <span className="text-xs text-[var(--muted)]">Complete</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[var(--accent-light)] border border-[var(--accent)]/30" />
          <span className="text-xs text-[var(--muted)]">Upcoming</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-0.5 h-3 bg-[var(--accent)]" />
          <span className="text-xs text-[var(--muted)]">Today</span>
        </div>
      </div>
    </div>
  )
}

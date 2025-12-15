'use client'

import { Cormorant_Garamond } from 'next/font/google'
import { ProgressRing } from './progress-ring'
import { formatDate } from '@/lib/utils'
import type { Project, Milestone } from '@/types'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

interface ClientHeaderProps {
  project: Project
  progress: number
  currentMilestone?: Milestone
}

const statusLabels: Record<string, string> = {
  pending: 'Getting Started',
  active: 'In Progress',
  on_hold: 'On Hold',
  completed: 'Complete',
  cancelled: 'Cancelled',
}

export function ClientHeader({ project, progress, currentMilestone }: ClientHeaderProps) {
  return (
    <header className="pt-8 pb-8 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
        {/* Left: Title and Status */}
        <div className="flex-1">
          <p className="text-sm font-medium text-[var(--accent)] uppercase tracking-wide mb-3">
            {statusLabels[project.status]}
          </p>
          <h1 className={`${serif.className} text-3xl sm:text-4xl font-medium tracking-tight leading-tight`}>
            {project.name}
          </h1>

          {/* Timeline inline below title */}
          {(project.start_date || project.target_end_date) && (
            <div className="flex items-center gap-4 mt-3 text-sm text-[var(--muted)]">
              {project.start_date && (
                <span>Started: {formatDate(project.start_date)}</span>
              )}
              {project.start_date && project.target_end_date && (
                <span className="text-[var(--border)]">•</span>
              )}
              {project.target_end_date && (
                <span>Target: {formatDate(project.target_end_date)}</span>
              )}
            </div>
          )}
        </div>

        {/* Right: Progress Ring and Focus - Only show when there's meaningful data */}
        {/* {((project.milestones && project.milestones.length > 0) || (project.start_date && project.target_end_date)) && (
          <div className="flex items-center gap-4 sm:flex-shrink-0">
            <div className="text-right hidden sm:block">
              {currentMilestone && (
                <>
                  <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
                    Current Focus
                  </p>
                  <p className={`${serif.className} text-sm font-medium mt-0.5`}>
                    {currentMilestone.name}
                  </p>
                </>
              )}
            </div>
            <ProgressRing
              progress={progress}
              size={64}
              strokeWidth={5}
              showLabel={false}
            />
          </div>
        )} */}
      </div>

      {/* Description below on larger screens */}
      {project.description && (
        <p className="mt-4 text-sm text-[var(--muted)] leading-relaxed italic">
          {project.description}
        </p>
      )}
    </header>
  )
}

'use client'

import { useState, useMemo, useRef } from 'react'
import { Cormorant_Garamond } from 'next/font/google'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, Badge, Button } from '@/components/ui'
import { ClientHeader } from './client-header'
import { ProjectOverview, BrandInspirationSection } from './project-overview'
import { TaskBlockCard } from '@/components/task-blocks'
import { GanttChart } from './gantt-chart'
import { cn } from '@/lib/utils'
import type { Project, ClientTask, Milestone, TaskResponseData } from '@/types'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

/**
 * Extract first name from full name
 */
function getFirstName(fullName: string | undefined): string {
  if (!fullName) return 'Your'
  const parts = fullName.trim().split(/\s+/)
  return parts[0] || 'Your'
}

interface Props {
  project: Project
  onUpdate: () => void
}

export function ClientDashboard({ project, onUpdate }: Props) {
  const [expandedDeliverables, setExpandedDeliverables] = useState(false)
  const [completedExpanded, setCompletedExpanded] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)
  // Track how many pending tasks there were before the last submission
  const previousPendingCountRef = useRef<number | null>(null)

  // Sort tasks by sort_order, then split by status
  const sortedTasks = useMemo(() => {
    return [...(project.client_tasks || [])].sort((a, b) =>
      (a.sort_order || 0) - (b.sort_order || 0)
    )
  }, [project.client_tasks])

  const pendingTasks = sortedTasks.filter(t => t.status === 'pending')
  const completedTasks = sortedTasks.filter(t => t.status === 'completed')
  const blockedTasks = sortedTasks.filter(t => t.status === 'blocked')
  const allIncompleteTasks = [...blockedTasks, ...pendingTasks]
  const hasPendingTasks = pendingTasks.length > 0 || blockedTasks.length > 0
  const allTasksComplete = pendingTasks.length === 0 && blockedTasks.length === 0 && completedTasks.length > 0

  // Initialize ref on first render only (not after data refresh)
  if (previousPendingCountRef.current === null) {
    previousPendingCountRef.current = pendingTasks.length + blockedTasks.length
  }

  // Calculate project progress - Priority: milestones > task completion > date-based
  const progress = useMemo(() => {
    const milestones = project.milestones || []
    const clientTasks = project.client_tasks || []

    // Priority 1: If milestones exist, use milestone completion
    if (milestones.length > 0) {
      const completed = milestones.filter(m => m.status === 'complete').length
      return Math.round((completed / milestones.length) * 100)
    }

    // Priority 2: If tasks exist, use task completion percentage
    if (clientTasks.length > 0) {
      const completedCount = clientTasks.filter(t => t.status === 'completed').length
      return Math.round((completedCount / clientTasks.length) * 100)
    }

    // Priority 3: Estimate from dates if available
    if (project.start_date && project.target_end_date) {
      const start = new Date(project.start_date).getTime()
      const end = new Date(project.target_end_date).getTime()
      const now = Date.now()
      const total = end - start
      const elapsed = now - start
      return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)))
    }

    return 0
  }, [project])

  // Get current milestone
  const currentMilestone = useMemo(() => {
    const milestones = project.milestones || []
    return milestones.find(m => m.status === 'in_progress') || milestones.find(m => m.status === 'upcoming')
  }, [project.milestones])

  const handleTaskSubmit = async (taskId: string, data: TaskResponseData) => {
    try {
      // Calculate how many incomplete tasks remain BEFORE this submission
      const currentIncomplete = pendingTasks.length + blockedTasks.length

      await fetch(`/api/client-dashboard/${project.slug}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ response_data: data }),
      })

      // If this was the last task (1 remaining -> 0), show celebration
      if (currentIncomplete === 1) {
        setShowCelebration(true)
      }

      // Update the ref to track current state
      previousPendingCountRef.current = currentIncomplete - 1

      onUpdate()
    } catch (err) {
      console.error('Failed to submit task:', err)
    }
  }

  return (
    <div className="client-dashboard-gradient min-h-screen">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto animate-fade-in-up">
        <span className="text-lg font-semibold tracking-tight text-[var(--muted)]">
          Ourchother
        </span>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pb-24">
        {/* 1. HEADER - Project name, status, dates, progress ring */}
        <ClientHeader
          project={project}
          progress={progress}
          currentMilestone={currentMilestone}
        />

        {/* Celebration Message - Only shown when last task was just completed */}
        {showCelebration && (
          <div className="mb-6 animate-fade-in-up animation-delay-100">
            <Card variant="sketch" className="border-green-200 bg-green-50 relative">
              <button
                onClick={() => setShowCelebration(false)}
                className="absolute top-3 right-3 text-green-600 hover:text-green-800 transition-colors"
                aria-label="Dismiss"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <CardContent className="py-8 text-center">
                <div className="text-4xl mb-3">🎉</div>
                <h3 className={`${serif.className} text-lg font-semibold text-green-800 mb-2`}>Complete!</h3>
                <p className="text-sm text-green-700 max-w-md mx-auto">
                  Thanks for your submission. We will reach out soon to let you know the next steps.
                  If you have any questions or requests, reach out at{' '}
                  <a href="mailto:ourchother@gmail.com" className="underline hover:no-underline">
                    ourchother@gmail.com
                  </a>
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Single Column Layout */}
        <div className="space-y-8">
          {/* 2. TASK CARDS - [Client]'s Tasks section header with inline count */}
          {hasPendingTasks && (
            <section className="space-y-4 animate-fade-in-up animation-delay-100">
              {/* Section header with client name and inline task count */}
              <div className="flex items-baseline gap-3 flex-wrap">
                <h2 className={`${serif.className} text-xl font-medium`}>
                  {getFirstName(project.client?.name)}'s Tasks
                </h2>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-light)] border border-[var(--accent)]/20">
                  <span className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-pulse" />
                  <span className="text-sm font-medium text-[var(--accent-text)]">
                    {allIncompleteTasks.length} need{allIncompleteTasks.length === 1 ? 's' : ''} attention
                  </span>
                </span>
              </div>

              <AnimatePresence mode="popLayout">
                {allIncompleteTasks.map((task, index) => (
                  <TaskBlockCard
                    key={task.id}
                    task={task}
                    onSubmit={handleTaskSubmit}
                    animationDelay={index * 50}
                  />
                ))}
              </AnimatePresence>
            </section>
          )}

          {/* 3. PROJECT ROADMAP - Gantt chart */}
          {project.milestones && project.milestones.length > 0 && project.start_date && project.target_end_date && (
            <section className="animate-fade-in-up animation-delay-300">
              <Card variant="sketch" className="overflow-hidden hover-lift">
                <div className="p-6 border-b border-[var(--border)]">
                  <h2 className={`${serif.className} text-lg font-medium`}>Project Roadmap</h2>
                  <p className="text-sm text-[var(--muted)] mt-1">
                    Key phases and progress
                  </p>
                </div>
                <CardContent className="pt-8 pb-12">
                  <GanttChart
                    milestones={project.milestones}
                    startDate={project.start_date}
                    endDate={project.target_end_date}
                  />
                </CardContent>
              </Card>
            </section>
          )}

          {/* Simple milestone list if no dates for Gantt */}
          {project.milestones && project.milestones.length > 0 && (!project.start_date || !project.target_end_date) && (
            <section className="animate-fade-in-up animation-delay-300">
              <Card variant="sketch" className="overflow-hidden hover-lift">
                <div className="p-6">
                  <h2 className={`${serif.className} text-lg font-medium mb-4`}>Project Timeline</h2>
                  <div className="space-y-3">
                    {project.milestones.map((milestone, index) => (
                      <MilestoneItem key={milestone.id} milestone={milestone} index={index} />
                    ))}
                  </div>
                </div>
              </Card>
            </section>
          )}

          {/* 4. PROJECT DETAILS - Consolidated info cards (Client Info, Budget, Links, Social) */}
          {completedTasks.length > 0 && (
            <section className="pt-6 border-t border-[var(--border)] animate-fade-in-up animation-delay-400">
              <ProjectOverview completedTasks={completedTasks} />
            </section>
          )}

          {/* Deliverables */}
          {project.deliverables && project.deliverables.length > 0 && (
            <section className="animate-fade-in-up animation-delay-400">
              <Card variant="sketch" className="p-6 hover-lift">
                <h3 className={`${serif.className} text-lg font-medium mb-4`}>
                  What You'll Receive
                </h3>
                <ul className="space-y-2">
                  {(expandedDeliverables ? project.deliverables : project.deliverables.slice(0, 4)).map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <svg className="w-4 h-4 text-[var(--accent)] mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
                      </svg>
                      <span className="text-[var(--foreground)]">{item}</span>
                    </li>
                  ))}
                </ul>
                {project.deliverables.length > 4 && (
                  <button
                    onClick={() => setExpandedDeliverables(!expandedDeliverables)}
                    className="mt-3 text-sm text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
                  >
                    {expandedDeliverables ? 'Show less' : `+${project.deliverables.length - 4} more`}
                  </button>
                )}
              </Card>
            </section>
          )}

          {/* 5. BRAND & INSPIRATION - Visual assets section */}
          {completedTasks.length > 0 && (
            <section className="animate-fade-in-up animation-delay-500">
              <BrandInspirationSection completedTasks={completedTasks} />
            </section>
          )}

          {/* 6. COMPLETED ARCHIVE - Collapsed by default */}
          {completedTasks.length > 0 && (
            <section className="animate-fade-in-up animation-delay-600">
              <button
                onClick={() => setCompletedExpanded(!completedExpanded)}
                className="w-full flex items-center justify-between py-3 px-1 text-left group"
              >
                <div className="flex items-center gap-2">
                  <svg
                    className={cn(
                      'w-4 h-4 text-[var(--muted)] transition-transform',
                      completedExpanded ? 'rotate-90' : ''
                    )}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                  <h2 className={`${serif.className} text-lg font-medium text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors`}>
                    Completed ({completedTasks.length})
                  </h2>
                </div>
                <span className="text-xs text-[var(--muted)]">
                  {completedExpanded ? 'Hide' : 'Show'}
                </span>
              </button>

              <AnimatePresence>
                {completedExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2 mt-2 overflow-hidden"
                  >
                    {completedTasks.map((task, index) => (
                      <TaskBlockCard
                        key={task.id}
                        task={task}
                        onSubmit={handleTaskSubmit}
                        isCompleted
                        animationDelay={index * 30}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] py-6 animate-fade-in-up animation-delay-600">
        <div className="max-w-4xl mx-auto px-6 text-center text-sm text-[var(--muted)]">
          <span>Questions? Just reach out.</span>
        </div>
      </footer>
    </div>
  )
}

function MilestoneItem({ milestone, index }: { milestone: Milestone; index: number }) {
  const statusConfig = {
    upcoming: { icon: '○', color: 'text-[var(--accent)]/70', bg: '' },
    in_progress: { icon: '◉', color: 'text-[var(--accent)]', bg: 'bg-[var(--accent-light)]' },
    complete: { icon: '✓', color: 'text-[#3d6b4f]', bg: '' },
    blocked: { icon: '!', color: 'text-[#b54a3c]', bg: 'bg-red-50' },
  }

  const config = statusConfig[milestone.status]

  return (
    <div
      className={cn(
        'flex items-start gap-4 p-3 rounded-lg transition-colors animate-fade-in-up',
        config.bg
      )}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <span className={cn('text-lg font-medium', config.color)}>
        {config.icon}
      </span>
      <div className="flex-1 min-w-0">
        <h4 className={cn(
          'font-medium',
          milestone.status === 'complete' && 'text-[var(--muted)]'
        )}>
          {milestone.name}
        </h4>
        {milestone.description && (
          <p className="text-sm text-[var(--muted)] mt-0.5">{milestone.description}</p>
        )}
      </div>
    </div>
  )
}

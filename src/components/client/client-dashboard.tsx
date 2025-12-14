'use client'

import { useState, useMemo } from 'react'
import { Cormorant_Garamond } from 'next/font/google'
import { Card, CardContent, Badge, Button } from '@/components/ui'
import { ClientHeader } from './client-header'
import { ProjectOverview } from './project-overview'
import { TaskBlockCard } from '@/components/task-blocks'
import { GanttChart } from './gantt-chart'
import { cn } from '@/lib/utils'
import type { Project, ClientTask, Milestone, TaskResponseData } from '@/types'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

interface Props {
  project: Project
  onUpdate: () => void
}

export function ClientDashboard({ project, onUpdate }: Props) {
  const [expandedDeliverables, setExpandedDeliverables] = useState(false)

  // Sort tasks by sort_order, then split by status
  const sortedTasks = useMemo(() => {
    return [...(project.client_tasks || [])].sort((a, b) =>
      (a.sort_order || 0) - (b.sort_order || 0)
    )
  }, [project.client_tasks])

  const pendingTasks = sortedTasks.filter(t => t.status === 'pending')
  const completedTasks = sortedTasks.filter(t => t.status === 'completed')
  const blockedTasks = sortedTasks.filter(t => t.status === 'blocked')
  const hasPendingTasks = pendingTasks.length > 0

  // Calculate project progress
  const progress = useMemo(() => {
    const milestones = project.milestones || []
    if (milestones.length === 0) {
      // Estimate from dates if no milestones
      if (project.start_date && project.target_end_date) {
        const start = new Date(project.start_date).getTime()
        const end = new Date(project.target_end_date).getTime()
        const now = Date.now()
        const total = end - start
        const elapsed = now - start
        return Math.max(0, Math.min(100, (elapsed / total) * 100))
      }
      return 0
    }

    const completed = milestones.filter(m => m.status === 'complete').length
    return Math.round((completed / milestones.length) * 100)
  }, [project])

  // Get current milestone
  const currentMilestone = useMemo(() => {
    const milestones = project.milestones || []
    return milestones.find(m => m.status === 'in_progress') || milestones.find(m => m.status === 'upcoming')
  }, [project.milestones])

  const handleTaskSubmit = async (taskId: string, data: TaskResponseData) => {
    try {
      await fetch(`/api/client-dashboard/${project.slug}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ response_data: data }),
      })
      onUpdate()
    } catch (err) {
      console.error('Failed to submit task:', err)
    }
  }

  return (
    <div className="client-dashboard-gradient min-h-screen">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-3xl mx-auto animate-fade-in-up">
        <span className="text-lg font-semibold tracking-tight text-[var(--muted)]">
          Ourchother
        </span>
      </nav>

      <main className="max-w-3xl mx-auto px-6 pb-24">
        {/* Header */}
        <ClientHeader
          project={project}
          progress={progress}
          currentMilestone={currentMilestone}
        />

        {/* Action Required Banner */}
        {hasPendingTasks && (
          <div className="mb-6 animate-fade-in-up animation-delay-100">
            <Card variant="sketch" className="border-[var(--accent)] bg-[var(--accent-light)]">
              <CardContent className="py-4 px-5">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-[var(--accent)] rounded-full animate-pulse" />
                  <span className="font-medium text-[var(--accent-text)]">
                    {pendingTasks.length} item{pendingTasks.length !== 1 ? 's' : ''} need{pendingTasks.length === 1 ? 's' : ''} your attention
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Single Column Layout */}
        <div className="space-y-8">
          {/* Task Blocks Section */}
          {(pendingTasks.length > 0 || blockedTasks.length > 0) && (
            <section className="space-y-4 animate-fade-in-up animation-delay-200">
              <div>
                <h2 className={`${serif.className} text-xl font-medium`}>Your Tasks</h2>
                <p className="text-sm text-[var(--muted)] mt-1">
                  Complete these to keep your project moving forward
                </p>
              </div>

              <div className="space-y-4">
                {blockedTasks.map((task, index) => (
                  <TaskBlockCard
                    key={task.id}
                    task={task}
                    onSubmit={handleTaskSubmit}
                    animationDelay={index * 50}
                  />
                ))}
                {pendingTasks.map((task, index) => (
                  <TaskBlockCard
                    key={task.id}
                    task={task}
                    onSubmit={handleTaskSubmit}
                    animationDelay={(blockedTasks.length + index) * 50}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Completed Tasks Section */}
          {completedTasks.length > 0 && (
            <section className="space-y-4 animate-fade-in-up animation-delay-300">
              <div className="flex items-center justify-between">
                <h2 className={`${serif.className} text-lg font-medium text-[var(--muted)]`}>
                  Completed ({completedTasks.length})
                </h2>
              </div>

              <div className="space-y-3">
                {completedTasks.map((task, index) => (
                  <TaskBlockCard
                    key={task.id}
                    task={task}
                    onSubmit={handleTaskSubmit}
                    isCompleted
                    animationDelay={index * 30}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Project Overview Section */}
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

          {/* Project Roadmap */}
          {project.milestones && project.milestones.length > 0 && project.start_date && project.target_end_date && (
            <section className="animate-fade-in-up animation-delay-500">
              <Card variant="sketch" className="overflow-hidden hover-lift">
                <div className="p-6 border-b border-[var(--border)]">
                  <h2 className={`${serif.className} text-lg font-medium`}>Project Roadmap</h2>
                  <p className="text-sm text-[var(--muted)] mt-1">
                    Key milestones and progress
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
            <section className="animate-fade-in-up animation-delay-500">
              <Card variant="sketch" className="overflow-hidden hover-lift">
                <div className="p-6">
                  <h2 className={`${serif.className} text-lg font-medium mb-4`}>Project Milestones</h2>
                  <div className="space-y-3">
                    {project.milestones.map((milestone, index) => (
                      <MilestoneItem key={milestone.id} milestone={milestone} index={index} />
                    ))}
                  </div>
                </div>
              </Card>
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] py-6 animate-fade-in-up animation-delay-600">
        <div className="max-w-3xl mx-auto px-6 text-center text-sm text-[var(--muted)]">
          <span>Questions? Just reach out.</span>
        </div>
      </footer>
    </div>
  )
}

function MilestoneItem({ milestone, index }: { milestone: Milestone; index: number }) {
  const statusConfig = {
    upcoming: { icon: '○', color: 'text-[var(--muted)]', bg: '' },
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

'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, Badge, Icon } from '@/components/ui'
import { cn, formatDate } from '@/lib/utils'
import { TaskBlockRenderer } from './task-block-renderer'
import type { ClientTask, TaskResponseData, ClientTaskType } from '@/types'
import { TASK_TYPE_METADATA } from '@/types'

// Map task type icons to css.gg icon names
const taskTypeIconMap: Record<string, string> = {
  FileText: 'file-document',
  Link: 'link',
  DollarSign: 'dollar',
  User: 'user',
  Briefcase: 'briefcase',
  Lightbulb: 'bulb',
  Image: 'image',
  LinkIcon: 'link',
  Key: 'key-hole',
  FileCheck: 'file-document',
  Share2: 'share',
  Users: 'user-list',
  FileSearch: 'file-document',
}

const priorityConfig = {
  high: { color: 'error' as const, label: 'Priority' },
  medium: { color: 'warning' as const, label: 'Action Needed' },
  low: { color: 'info' as const, label: 'When You Can' },
}

interface TaskBlockCardProps {
  task: ClientTask
  onSubmit: (taskId: string, data: TaskResponseData) => Promise<void>
  isCompleted?: boolean
  animationDelay?: number
}

export function TaskBlockCard({ task, onSubmit, isCompleted, animationDelay = 0 }: TaskBlockCardProps) {
  const [isExpanded, setIsExpanded] = useState(!isCompleted)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const taskType = task.task_type || 'blank'
  const metadata = TASK_TYPE_METADATA.find((m) => m.type === taskType)
  const iconName = metadata?.icon ? taskTypeIconMap[metadata.icon] || 'file-document' : 'file-document'
  const config = priorityConfig[task.priority]

  const handleSubmit = async (data: TaskResponseData) => {
    setIsSubmitting(true)
    try {
      await onSubmit(task.id, data)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 0.3, delay: animationDelay / 1000 }}
    >
      <Card
        variant="sketch"
        className={cn(
          'overflow-hidden transition-all duration-300',
          isCompleted ? 'opacity-70' : 'hover:shadow-md'
        )}
      >
      {/* Header - Always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          'w-full p-4 sm:p-6 flex items-start gap-4 text-left transition-colors',
          !isCompleted && 'hover:bg-[var(--accent-light)]/30'
        )}
      >
        {/* Icon */}
        <div
          className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
            isCompleted ? 'bg-[var(--accent-light)]' : 'bg-[var(--accent-light)]'
          )}
        >
          {isCompleted ? (
            <Icon name="check" className="w-5 h-5 text-[var(--accent)]" />
          ) : (
            <Icon name={iconName} className="w-5 h-5 text-[var(--accent)]" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {!isCompleted && (
              <Badge variant={config.color} className="text-[10px]">
                {config.label}
              </Badge>
            )}
            {isCompleted && (
              <Badge variant="success" className="text-[10px]">
                Completed
              </Badge>
            )}
            <span className="text-xs text-[var(--muted)]">
              {metadata?.label || 'Task'}
            </span>
          </div>

          <h3
            className={cn(
              'font-medium text-base',
              isCompleted && 'text-[var(--muted)]'
            )}
          >
            {task.title}
          </h3>

          {task.description && !isExpanded && (
            <p className="text-sm text-[var(--muted)] mt-1 line-clamp-1">
              {task.description}
            </p>
          )}

          {task.due_date && !isCompleted && (
            <p className="text-xs text-[var(--muted)] mt-2">
              Due {formatDate(task.due_date)}
            </p>
          )}
        </div>

        {/* Expand/Collapse */}
        <div className="flex-shrink-0 text-[var(--muted)]">
          <Icon name={isExpanded ? 'chevron-up' : 'chevron-down'} className="w-5 h-5" />
        </div>
      </button>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <CardContent className="pt-0 pb-6 px-4 sm:px-6 border-t border-[var(--border)]">
              <div className="pt-4">
                {task.description && (
                  <p className="text-sm text-[var(--muted)] mb-4 whitespace-pre-wrap">
                    {task.description}
                  </p>
                )}

                {task.status_note && !isCompleted && (
                  <div className="mb-4 p-3 bg-[var(--accent-light)] rounded-lg border border-[var(--accent)]/20">
                    <p className="text-sm text-[var(--accent-text)] flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full" />
                      {task.status_note}
                    </p>
                  </div>
                )}

                {!isCompleted ? (
                  <TaskBlockRenderer
                    task={task}
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                  />
                ) : (
                  <div className="text-sm text-[var(--muted)]">
                    {task.completed_at && (
                      <p>Completed on {formatDate(task.completed_at)}</p>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
      </Card>
    </motion.div>
  )
}

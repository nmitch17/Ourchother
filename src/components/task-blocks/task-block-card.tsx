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
  EditText: 'edit-markup',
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
  onCompleteAnimation?: () => void
}

export function TaskBlockCard({ task, onSubmit, isCompleted, animationDelay = 0, onCompleteAnimation }: TaskBlockCardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isExiting, setIsExiting] = useState(false)

  const taskType = task.task_type || 'blank'
  const metadata = TASK_TYPE_METADATA.find((m) => m.type === taskType)
  const iconName = metadata?.icon ? taskTypeIconMap[metadata.icon] || 'file-document' : 'file-document'
  const config = priorityConfig[task.priority]

  const handleSubmit = async (data: TaskResponseData) => {
    setIsSubmitting(true)
    try {
      // Trigger exit animation before calling onSubmit
      setIsExiting(true)
      // Small delay to let animation start
      await new Promise(resolve => setTimeout(resolve, 100))
      await onSubmit(task.id, data)
      onCompleteAnimation?.()
    } finally {
      setIsSubmitting(false)
    }
  }

  // Completed task - show minimal collapsed version
  if (isCompleted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: animationDelay / 1000 }}
      >
        <div className="flex items-center gap-3 py-2 px-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] opacity-60">
          <Icon name="check" className="w-4 h-4 text-[#3d6b4f]" />
          <span className="text-sm text-[var(--muted)] line-through">{task.title}</span>
          {task.completed_at && (
            <span className="text-xs text-[var(--muted)] ml-auto">{formatDate(task.completed_at)}</span>
          )}
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={isExiting
        ? { opacity: 0, scale: 0.95, y: -10 }
        : { opacity: 1, y: 0 }
      }
      exit={{ opacity: 0, scale: 0.9, y: 50 }}
      transition={{ duration: isExiting ? 0.3 : 0.3, delay: isExiting ? 0 : animationDelay / 1000 }}
      layout
    >
      <Card
        variant="sketch"
        className="overflow-hidden hover:shadow-md transition-shadow duration-300"
      >
        <div className="p-4 sm:p-6">
          {/* Horizontal layout: Left = task info, Right = action area */}
          <div className="flex flex-col lg:flex-row lg:items-start gap-4 lg:gap-8">
            {/* Left side - Task info */}
            <div className="flex items-start gap-4 lg:w-[45%] lg:flex-shrink-0">
              {/* Icon */}
              <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 bg-[var(--accent-light)]">
                <Icon name={iconName} className="w-6 h-6 text-[var(--accent)]" />
              </div>

              {/* Title and meta */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <Badge variant={config.color} className="text-[10px]">
                    {config.label}
                  </Badge>
                  <span className="text-xs text-[var(--muted)]">
                    {metadata?.label || 'Task'}
                  </span>
                </div>

                <h3 className="font-semibold text-lg">
                  {task.title}
                </h3>

                {task.description && (
                  <p className="text-sm text-[var(--muted)] mt-1">
                    {task.description}
                  </p>
                )}

                {task.due_date && (
                  <p className="text-xs text-[var(--muted)] mt-2">
                    Due {formatDate(task.due_date)}
                  </p>
                )}
              </div>
            </div>

            {/* Right side - Action area */}
            <div className="flex-1 min-w-0">
              {/* Status Note if present */}
              {task.status_note && (
                <div className="mb-3 p-3 bg-[var(--accent-light)] rounded-lg border border-[var(--accent)]/20">
                  <p className="text-sm text-[var(--accent-text)] flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full" />
                    {task.status_note}
                  </p>
                </div>
              )}

              <TaskBlockRenderer
                task={task}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                inlineLayout={true}
              />
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

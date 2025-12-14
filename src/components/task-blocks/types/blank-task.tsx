'use client'

import { Button, Icon } from '@/components/ui'
import type { ClientTask, BlankTaskResponse, TaskConfig } from '@/types'

interface BlankTaskProps {
  task: ClientTask
  onSubmit: (data: BlankTaskResponse) => Promise<void>
  isSubmitting?: boolean
}

export function BlankTask({ task, onSubmit, isSubmitting }: BlankTaskProps) {
  const config = (task.task_config || {}) as TaskConfig

  const handleSubmit = async () => {
    await onSubmit({ acknowledged: true })
  }

  return (
    <div className="space-y-4">
      {config.instructions && (
        <p className="text-sm text-[var(--muted)] whitespace-pre-wrap">
          {config.instructions}
        </p>
      )}

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full sm:w-auto"
      >
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <Icon name="spinner" className="w-4 h-4 animate-spin" />
            Saving...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Icon name="check" className="w-4 h-4" />
            Mark Complete
          </span>
        )}
      </Button>
    </div>
  )
}

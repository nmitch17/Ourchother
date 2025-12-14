'use client'

import { useState } from 'react'
import { Button, Icon } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { ClientTask, BudgetTaskResponse, TaskConfig } from '@/types'
import { BUDGET_OPTIONS } from '@/types'

interface BudgetTaskProps {
  task: ClientTask
  onSubmit: (data: BudgetTaskResponse) => Promise<void>
  isSubmitting?: boolean
}

export function BudgetTask({ task, onSubmit, isSubmitting }: BudgetTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const options = config.budget_options || BUDGET_OPTIONS
  const [selected, setSelected] = useState<string | null>(null)

  const handleSubmit = async () => {
    if (!selected) return
    await onSubmit({ selected_budget: selected })
  }

  return (
    <div className="space-y-4">
      {config.instructions && (
        <p className="text-sm text-[var(--muted)] whitespace-pre-wrap">
          {config.instructions}
        </p>
      )}

      <div className="space-y-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setSelected(option)}
            className={cn(
              'w-full flex items-center gap-3 p-4 rounded-lg border transition-all text-left',
              selected === option
                ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent-text)]'
                : 'border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-light)]/30'
            )}
          >
            <div
              className={cn(
                'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors',
                selected === option
                  ? 'border-[var(--accent)] bg-[var(--accent)]'
                  : 'border-[var(--border)]'
              )}
            >
              {selected === option && (
                <Icon name="check" className="w-3 h-3 text-white" />
              )}
            </div>
            <Icon name="dollar" className="w-4 h-4 text-[var(--muted)]" />
            <span className="font-medium">{option}</span>
          </button>
        ))}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting || !selected}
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
            Submit
          </span>
        )}
      </Button>
    </div>
  )
}

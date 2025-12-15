'use client'

import { useState } from 'react'
import { Button, Icon } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { ClientTask, TextFieldTaskResponse, TaskConfig } from '@/types'

interface TextFieldTaskProps {
  task: ClientTask
  onSubmit: (data: TextFieldTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function TextFieldTask({ task, onSubmit, isSubmitting, inlineLayout }: TextFieldTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    setError(null)

    if (!text.trim()) {
      setError('Please enter your response')
      return
    }

    await onSubmit({ text: text.trim() })
  }

  if (inlineLayout) {
    return (
      <div className="space-y-3">
        {/* Text area with accent border */}
        <div className="space-y-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={config.instructions || 'Type your response here...'}
            rows={4}
            className={cn(
              'w-full px-4 py-3 rounded-lg border-2 bg-white text-[var(--foreground)] placeholder:text-[var(--muted)]',
              'focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent',
              'resize-y min-h-[100px]',
              error ? 'border-[var(--error)]' : 'border-[var(--accent)]'
            )}
          />
          {error && (
            <p className="text-xs text-[var(--error)]">{error}</p>
          )}
        </div>

        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !text.trim()}
            size="sm"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-1.5">
                <Icon name="spinner" className="w-3.5 h-3.5 animate-spin" />
                Saving...
              </span>
            ) : (
              'submit & mark complete'
            )}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {config.instructions && (
        <p className="text-sm text-[var(--muted)] whitespace-pre-wrap">
          {config.instructions}
        </p>
      )}

      <div className="space-y-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your response here..."
          rows={4}
          className={cn(
            'w-full px-4 py-3 rounded-lg border bg-[var(--surface)] text-[var(--foreground)] placeholder:text-[var(--muted)]',
            'focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent',
            'resize-y min-h-[100px]',
            error ? 'border-[var(--error)]' : 'border-[var(--border)]'
          )}
        />
        {error && (
          <p className="text-sm text-[var(--error)]">{error}</p>
        )}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting || !text.trim()}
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
            Submit & Complete
          </span>
        )}
      </Button>
    </div>
  )
}

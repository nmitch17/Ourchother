'use client'

import { useState } from 'react'
import { Button, Input, Icon } from '@/components/ui'
import type { ClientTask, UrlTaskResponse, TaskConfig } from '@/types'

interface UrlTaskProps {
  task: ClientTask
  onSubmit: (data: UrlTaskResponse) => Promise<void>
  isSubmitting?: boolean
}

export function UrlTask({ task, onSubmit, isSubmitting }: UrlTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [url, setUrl] = useState('')
  const [error, setError] = useState<string | null>(null)

  const validateUrl = (value: string): boolean => {
    try {
      new URL(value)
      return true
    } catch {
      return false
    }
  }

  const handleSubmit = async () => {
    setError(null)

    if (!url.trim()) {
      setError('Please enter a URL')
      return
    }

    if (!validateUrl(url)) {
      setError('Please enter a valid URL')
      return
    }

    await onSubmit({ url: url.trim() })
  }

  return (
    <div className="space-y-4">
      {config.instructions && (
        <p className="text-sm text-[var(--muted)] whitespace-pre-wrap">
          {config.instructions}
        </p>
      )}

      <div className="space-y-2">
        <div className="relative">
          <Icon name="link" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
          <Input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={config.url_placeholder || 'https://example.com'}
            className="pl-10"
          />
        </div>
        {error && (
          <p className="text-sm text-[var(--error)]">{error}</p>
        )}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting || !url.trim()}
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

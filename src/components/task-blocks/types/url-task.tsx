'use client'

import { useState } from 'react'
import { Button, Input, Label, Icon } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { ClientTask, UrlTaskResponse, TaskConfig } from '@/types'

interface UrlTaskProps {
  task: ClientTask
  onSubmit: (data: UrlTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function UrlTask({ task, onSubmit, isSubmitting, inlineLayout }: UrlTaskProps) {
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

  if (inlineLayout) {
    return (
      <div className="space-y-4">
        {config.instructions && (
          <p className="text-sm text-[var(--muted)] whitespace-pre-wrap pb-4 border-b border-[var(--border)]">
            {config.instructions}
          </p>
        )}

        {/* Inline URL field - all on one row on desktop */}
        <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
          <Label
            htmlFor="url-input"
            className="flex items-center gap-2 sm:w-20 flex-shrink-0 text-sm font-medium sm:pt-2.5"
          >
            <Icon name="link" className="w-4 h-4 text-[var(--muted)]" />
            URL<span className="text-[var(--accent)]">*</span>
          </Label>
          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                id="url-input"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={config.url_placeholder || 'https://example.com'}
                className={cn(error && 'border-[var(--error)]')}
              />
              {error && (
                <p className="text-xs text-[var(--error)] mt-1">{error}</p>
              )}
            </div>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !url.trim()}
              className="w-full sm:w-auto flex-shrink-0"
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

'use client'

import { useState } from 'react'
import { Button, Label, Icon } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { ClientTask, DocumentReviewTaskResponse, TaskConfig } from '@/types'

interface DocumentReviewTaskProps {
  task: ClientTask
  onSubmit: (data: DocumentReviewTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function DocumentReviewTask({ task, onSubmit, isSubmitting }: DocumentReviewTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [acknowledged, setAcknowledged] = useState(false)

  const handleSubmit = async () => {
    if (!acknowledged) return
    await onSubmit({
      acknowledged: true,
      acknowledged_at: new Date().toISOString(),
    })
  }

  return (
    <div className="space-y-4">
      {config.instructions && (
        <p className="text-sm text-[var(--muted)] whitespace-pre-wrap mb-4">
          {config.instructions}
        </p>
      )}

      {/* Document Viewer Link */}
      {config.document_viewer_url && (
        <a
          href={config.document_viewer_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 p-4 border border-[var(--border)] rounded-lg hover:border-[var(--accent)] hover:bg-[var(--accent-light)]/30 transition-colors"
        >
          <Icon name="file-document" className="w-6 h-6 text-[var(--accent)]" />
          <div className="flex-1">
            <p className="font-medium">View Document</p>
            <p className="text-xs text-[var(--muted)]">Click to open and review the document</p>
          </div>
          <Icon name="external" className="w-4 h-4 text-[var(--muted)]" />
        </a>
      )}

      {/* Acknowledgment Checkbox */}
      <button
        type="button"
        onClick={() => setAcknowledged(!acknowledged)}
        className={cn(
          'flex items-start gap-3 p-4 w-full border rounded-lg transition-all text-left',
          acknowledged
            ? 'border-[var(--accent)] bg-[var(--accent-light)]'
            : 'border-[var(--border)] hover:border-[var(--accent)]'
        )}
      >
        <div className={cn(
          'w-5 h-5 rounded border-2 flex items-center justify-center transition-colors mt-0.5',
          acknowledged
            ? 'border-[var(--accent)] bg-[var(--accent)]'
            : 'border-[var(--border)]'
        )}>
          {acknowledged && <Icon name="check" className="w-3 h-3 text-white" />}
        </div>
        <div>
          <p className="font-medium">I have reviewed this document</p>
          <p className="text-xs text-[var(--muted)] mt-1">
            By checking this box, you confirm that you have reviewed and understood the document.
          </p>
        </div>
      </button>

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting || !acknowledged}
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
            Confirm Review
          </span>
        )}
      </Button>
    </div>
  )
}

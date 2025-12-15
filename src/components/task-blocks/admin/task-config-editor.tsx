'use client'

import { Input, Label } from '@/components/ui'
import type { ClientTaskType, TaskConfig } from '@/types'
import { BUDGET_OPTIONS } from '@/types'

interface TaskConfigEditorProps {
  taskType: ClientTaskType
  config: TaskConfig
  onChange: (config: TaskConfig) => void
}

export function TaskConfigEditor({ taskType, config, onChange }: TaskConfigEditorProps) {
  const updateConfig = (key: keyof TaskConfig, value: any) => {
    onChange({ ...config, [key]: value })
  }

  return (
    <div className="space-y-4">
      {/* Instructions - available for all types */}
      <div className="space-y-2">
        <Label htmlFor="instructions">Instructions (Optional)</Label>
        <textarea
          id="instructions"
          value={config.instructions || ''}
          onChange={(e) => updateConfig('instructions', e.target.value)}
          placeholder="Additional instructions or context for the client..."
          rows={3}
          className="flex w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2"
        />
      </div>

      {/* Type-specific config */}
      {taskType === 'url' && (
        <div className="space-y-2">
          <Label htmlFor="url-placeholder">URL Placeholder</Label>
          <Input
            id="url-placeholder"
            value={config.url_placeholder || ''}
            onChange={(e) => updateConfig('url_placeholder', e.target.value)}
            placeholder="https://example.com"
          />
        </div>
      )}

      {taskType === 'budget' && (
        <div className="space-y-2">
          <Label>Budget Options</Label>
          <p className="text-xs text-[var(--muted)] mb-2">
            Default options will be used. Custom options coming soon.
          </p>
          <div className="space-y-1">
            {BUDGET_OPTIONS.map((option) => (
              <div key={option} className="text-sm text-[var(--muted)] px-3 py-1.5 bg-[var(--background)] rounded">
                {option}
              </div>
            ))}
          </div>
        </div>
      )}

      {taskType === 'contract' && (
        <>
          <div className="space-y-2">
            <Label htmlFor="document-url">Contract Document URL</Label>
            <Input
              id="document-url"
              value={config.document_url || ''}
              onChange={(e) => updateConfig('document_url', e.target.value)}
              placeholder="https://docs.google.com/..."
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="document-title">Document Title</Label>
            <Input
              id="document-title"
              value={config.document_title || ''}
              onChange={(e) => updateConfig('document_title', e.target.value)}
              placeholder="Project Agreement"
            />
          </div>
        </>
      )}

      {taskType === 'document_review' && (
        <div className="space-y-2">
          <Label htmlFor="viewer-url">Document URL</Label>
          <Input
            id="viewer-url"
            value={config.document_viewer_url || ''}
            onChange={(e) => updateConfig('document_viewer_url', e.target.value)}
            placeholder="https://docs.google.com/..."
          />
        </div>
      )}
    </div>
  )
}

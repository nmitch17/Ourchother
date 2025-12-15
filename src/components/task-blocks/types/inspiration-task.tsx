'use client'

import { useState } from 'react'
import { Button, Input, Label, Icon } from '@/components/ui'
import { FileUploadZone } from '../shared/file-upload-zone'
import type { ClientTask, InspirationTaskResponse, InspirationItem, TaskConfig } from '@/types'
import { MAX_REPEATER_ITEMS } from '@/types'

interface InspirationTaskProps {
  task: ClientTask
  onSubmit: (data: InspirationTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function InspirationTask({ task, onSubmit, isSubmitting }: InspirationTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [links, setLinks] = useState<{ label: string; url: string }[]>([{ label: '', url: '' }])
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<string | null>(null)

  const addLink = () => {
    if (links.length < MAX_REPEATER_ITEMS) {
      setLinks([...links, { label: '', url: '' }])
    }
  }

  const removeLink = (index: number) => {
    if (links.length > 1) {
      setLinks(links.filter((_, i) => i !== index))
    }
  }

  const updateLink = (index: number, field: 'label' | 'url', value: string) => {
    const updated = [...links]
    updated[index][field] = value
    setLinks(updated)
  }

  const validateUrl = (url: string): boolean => {
    if (!url.trim()) return true // Empty is ok
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  const handleSubmit = async () => {
    setErrors(null)

    // Validate URLs
    const invalidUrls = links.filter((l) => l.url.trim() && !validateUrl(l.url))
    if (invalidUrls.length > 0) {
      setErrors('Please enter valid URLs')
      return
    }

    // Check we have at least some content
    const validLinks = links.filter((l) => l.url.trim())
    if (validLinks.length === 0 && files.length === 0) {
      setErrors('Please add at least one link or image')
      return
    }

    // Build items array
    const items: InspirationItem[] = [
      ...validLinks.map((l) => ({
        type: 'link' as const,
        value: l.url.trim(),
        label: l.label.trim() || undefined,
      })),
      // Note: In a real implementation, files would be uploaded to storage first
      // For now, we'll convert to object URLs as placeholders
      ...files.map((f) => ({
        type: 'image' as const,
        value: URL.createObjectURL(f),
        label: f.name,
      })),
    ]

    await onSubmit({ items })
  }

  return (
    <div className="space-y-6">
      {config.instructions && (
        <p className="text-sm text-[var(--muted)] whitespace-pre-wrap">
          {config.instructions}
        </p>
      )}

      {/* Links Section */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2">
          <Icon name="link" className="w-4 h-4" />
          Inspiration Links
        </Label>

        {links.map((link, index) => (
          <div key={index} className="flex gap-2 items-start">
            <div className="flex-1 grid grid-cols-2 gap-2">
              <Input
                placeholder="Label (optional)"
                value={link.label}
                onChange={(e) => updateLink(index, 'label', e.target.value)}
              />
              <Input
                placeholder="https://example.com"
                value={link.url}
                onChange={(e) => updateLink(index, 'url', e.target.value)}
              />
            </div>
            {links.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeLink(index)}
                className="flex-shrink-0 text-[var(--muted)] hover:text-[var(--error)]"
              >
                <Icon name="close" className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}

        {links.length < MAX_REPEATER_ITEMS && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={addLink}
          >
            <Icon name="math-plus" className="w-4 h-4 mr-1" />
            Add Link
          </Button>
        )}
      </div>

      {/* Images Section */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2">
          <Icon name="image" className="w-4 h-4" />
          Inspiration Images
        </Label>

        <FileUploadZone
          files={files}
          onFilesChange={setFiles}
          accept="image/*"
          multiple
          maxFiles={10}
        />
      </div>

      {errors && (
        <p className="text-sm text-[var(--error)]">{errors}</p>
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
            Submit
          </span>
        )}
      </Button>
    </div>
  )
}

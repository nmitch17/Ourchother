'use client'

import { useState } from 'react'
import { Button, Input, Label, Icon } from '@/components/ui'
import type { ClientTask, LinksTaskResponse, LinkItem, TaskConfig } from '@/types'
import { MAX_REPEATER_ITEMS } from '@/types'

interface LinksTaskProps {
  task: ClientTask
  onSubmit: (data: LinksTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function LinksTask({ task, onSubmit, isSubmitting }: LinksTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [links, setLinks] = useState<LinkItem[]>([{ label: '', url: '' }])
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

  const updateLink = (index: number, field: keyof LinkItem, value: string) => {
    const updated = [...links]
    updated[index][field] = value
    setLinks(updated)
  }

  const validateUrl = (url: string): boolean => {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  const handleSubmit = async () => {
    setErrors(null)

    // Filter to valid entries
    const validLinks = links.filter((l) => l.url.trim())

    if (validLinks.length === 0) {
      setErrors('Please add at least one link')
      return
    }

    // Validate URLs
    const invalidUrls = validLinks.filter((l) => !validateUrl(l.url))
    if (invalidUrls.length > 0) {
      setErrors('Please enter valid URLs')
      return
    }

    await onSubmit({
      links: validLinks.map((l) => ({
        label: l.label.trim() || l.url,
        url: l.url.trim(),
      })),
    })
  }

  return (
    <div className="space-y-4">
      {config.instructions && (
        <p className="text-sm text-[var(--muted)] whitespace-pre-wrap mb-4">
          {config.instructions}
        </p>
      )}

      <div className="space-y-3">
        <Label className="flex items-center gap-2">
          <Icon name="link" className="w-4 h-4" />
          Links
        </Label>

        {links.map((link, index) => (
          <div key={index} className="flex gap-2 items-start">
            <div className="flex-1 grid grid-cols-2 gap-2">
              <Input
                placeholder="Label"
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

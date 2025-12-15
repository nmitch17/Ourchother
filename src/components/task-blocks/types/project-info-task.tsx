'use client'

import { useState } from 'react'
import { Button, Input, Label, Icon } from '@/components/ui'
import type { ClientTask, ProjectInfoTaskResponse, TaskConfig } from '@/types'

interface ProjectInfoTaskProps {
  task: ClientTask
  onSubmit: (data: ProjectInfoTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function ProjectInfoTask({ task, onSubmit, isSubmitting }: ProjectInfoTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [formData, setFormData] = useState<ProjectInfoTaskResponse>({
    name: '',
    description: '',
    start_date: '',
    end_date: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof ProjectInfoTaskResponse, string>>>({})

  const handleSubmit = async () => {
    const newErrors: Partial<Record<keyof ProjectInfoTaskResponse, string>> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Project name is required'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setErrors({})
    await onSubmit({
      name: formData.name.trim(),
      description: formData.description?.trim() || undefined,
      start_date: formData.start_date || undefined,
      end_date: formData.end_date || undefined,
    })
  }

  const updateField = (field: keyof ProjectInfoTaskResponse, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <div className="space-y-4">
      {config.instructions && (
        <p className="text-sm text-[var(--muted)] whitespace-pre-wrap mb-4">
          {config.instructions}
        </p>
      )}

      <div className="grid gap-4">
        {/* Project Name */}
        <div className="space-y-2">
          <Label htmlFor="project-name" className="flex items-center gap-2">
            <Icon name="briefcase" className="w-4 h-4" />
            Project Name *
          </Label>
          <Input
            id="project-name"
            value={formData.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="Website Redesign"
          />
          {errors.name && (
            <p className="text-sm text-[var(--error)]">{errors.name}</p>
          )}
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="project-description" className="flex items-center gap-2">
            <Icon name="file-document" className="w-4 h-4" />
            Description
          </Label>
          <textarea
            id="project-description"
            value={formData.description || ''}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Tell us about your project..."
            rows={4}
            className="flex w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="project-start-date" className="flex items-center gap-2">
              <Icon name="calendar" className="w-4 h-4" />
              Ideal Start Date
            </Label>
            <Input
              id="project-start-date"
              type="date"
              value={formData.start_date || ''}
              onChange={(e) => updateField('start_date', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-end-date" className="flex items-center gap-2">
              <Icon name="calendar" className="w-4 h-4" />
              Target End Date
            </Label>
            <Input
              id="project-end-date"
              type="date"
              value={formData.end_date || ''}
              onChange={(e) => updateField('end_date', e.target.value)}
            />
          </div>
        </div>
      </div>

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

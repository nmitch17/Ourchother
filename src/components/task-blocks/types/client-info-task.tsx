'use client'

import { useState } from 'react'
import { Button, Input, Label, Icon } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { ClientTask, ClientInfoTaskResponse, TaskConfig } from '@/types'

interface ClientInfoTaskProps {
  task: ClientTask
  onSubmit: (data: ClientInfoTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function ClientInfoTask({ task, onSubmit, isSubmitting, inlineLayout }: ClientInfoTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [formData, setFormData] = useState<ClientInfoTaskResponse>({
    name: '',
    company: '',
    email: '',
    phone: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof ClientInfoTaskResponse, string>>>({})

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleSubmit = async () => {
    const newErrors: Partial<Record<keyof ClientInfoTaskResponse, string>> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setErrors({})
    await onSubmit({
      name: formData.name.trim(),
      company: formData.company?.trim() || undefined,
      email: formData.email.trim(),
      phone: formData.phone?.trim() || undefined,
    })
  }

  const updateField = (field: keyof ClientInfoTaskResponse, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  // Inline field row component - label left, input right on desktop; stacked on mobile
  const InlineField = ({
    id,
    label,
    icon,
    required,
    type = 'text',
    placeholder,
    value,
    onChange,
    error,
  }: {
    id: string
    label: string
    icon: string
    required?: boolean
    type?: string
    placeholder: string
    value: string
    onChange: (value: string) => void
    error?: string
  }) => (
    <div className={cn(
      'flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4',
      'py-3 border-b border-[var(--border)] last:border-b-0'
    )}>
      <Label
        htmlFor={id}
        className="flex items-center gap-2 sm:w-32 flex-shrink-0 text-sm font-medium"
      >
        <Icon name={icon} className="w-4 h-4 text-[var(--muted)]" />
        {label}{required && <span className="text-[var(--accent)]">*</span>}
      </Label>
      <div className="flex-1">
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(error && 'border-[var(--error)]')}
        />
        {error && (
          <p className="text-xs text-[var(--error)] mt-1">{error}</p>
        )}
      </div>
    </div>
  )

  if (inlineLayout) {
    return (
      <div className="space-y-0">
        {config.instructions && (
          <p className="text-sm text-[var(--muted)] whitespace-pre-wrap mb-4 pb-4 border-b border-[var(--border)]">
            {config.instructions}
          </p>
        )}

        <InlineField
          id="client-name"
          label="Your Name"
          icon="user"
          required
          placeholder="John Smith"
          value={formData.name}
          onChange={(value) => updateField('name', value)}
          error={errors.name}
        />

        <InlineField
          id="client-company"
          label="Company"
          icon="home"
          placeholder="Acme Corp"
          value={formData.company || ''}
          onChange={(value) => updateField('company', value)}
        />

        <InlineField
          id="client-email"
          label="Email"
          icon="mail"
          required
          type="email"
          placeholder="john@example.com"
          value={formData.email}
          onChange={(value) => updateField('email', value)}
          error={errors.email}
        />

        <InlineField
          id="client-phone"
          label="Phone"
          icon="phone"
          type="tel"
          placeholder="(555) 123-4567"
          value={formData.phone || ''}
          onChange={(value) => updateField('phone', value)}
        />

        <div className="pt-4 flex justify-end">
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
      </div>
    )
  }

  // Original stacked layout (for non-inline contexts)
  return (
    <div className="space-y-4">
      {config.instructions && (
        <p className="text-sm text-[var(--muted)] whitespace-pre-wrap mb-4">
          {config.instructions}
        </p>
      )}

      <div className="grid gap-4">
        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="client-name" className="flex items-center gap-2">
            <Icon name="user" className="w-4 h-4" />
            Your Name *
          </Label>
          <Input
            id="client-name"
            value={formData.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="John Smith"
          />
          {errors.name && (
            <p className="text-sm text-[var(--error)]">{errors.name}</p>
          )}
        </div>

        {/* Company */}
        <div className="space-y-2">
          <Label htmlFor="client-company" className="flex items-center gap-2">
            <Icon name="home" className="w-4 h-4" />
            Company
          </Label>
          <Input
            id="client-company"
            value={formData.company || ''}
            onChange={(e) => updateField('company', e.target.value)}
            placeholder="Acme Corp"
          />
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="client-email" className="flex items-center gap-2">
            <Icon name="mail" className="w-4 h-4" />
            Email *
          </Label>
          <Input
            id="client-email"
            type="email"
            value={formData.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="john@example.com"
          />
          {errors.email && (
            <p className="text-sm text-[var(--error)]">{errors.email}</p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <Label htmlFor="client-phone" className="flex items-center gap-2">
            <Icon name="phone" className="w-4 h-4" />
            Phone
          </Label>
          <Input
            id="client-phone"
            type="tel"
            value={formData.phone || ''}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="(555) 123-4567"
          />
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

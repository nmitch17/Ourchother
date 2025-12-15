'use client'

import { useState } from 'react'
import { Button, Input, Label, Icon, Card } from '@/components/ui'
import type { ClientTask, TeamContactsTaskResponse, TeamContactItem, TaskConfig } from '@/types'
import { MAX_REPEATER_ITEMS } from '@/types'

interface TeamContactsTaskProps {
  task: ClientTask
  onSubmit: (data: TeamContactsTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function TeamContactsTask({ task, onSubmit, isSubmitting }: TeamContactsTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [contacts, setContacts] = useState<TeamContactItem[]>([
    { name: '', role: '', email: '', phone: '' },
  ])
  const [errors, setErrors] = useState<string | null>(null)

  const addContact = () => {
    if (contacts.length < MAX_REPEATER_ITEMS) {
      setContacts([...contacts, { name: '', role: '', email: '', phone: '' }])
    }
  }

  const removeContact = (index: number) => {
    if (contacts.length > 1) {
      setContacts(contacts.filter((_, i) => i !== index))
    }
  }

  const updateContact = (index: number, field: keyof TeamContactItem, value: string) => {
    const updated = [...contacts]
    updated[index] = { ...updated[index], [field]: value }
    setContacts(updated)
  }

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  const handleSubmit = async () => {
    setErrors(null)

    // Filter to valid entries (must have at least name and email)
    const validContacts = contacts.filter((c) => c.name.trim() && c.email.trim())

    if (validContacts.length === 0) {
      setErrors('Please add at least one contact with a name and email')
      return
    }

    // Validate emails
    const invalidEmails = validContacts.filter((c) => !validateEmail(c.email))
    if (invalidEmails.length > 0) {
      setErrors('Please enter valid email addresses')
      return
    }

    await onSubmit({
      contacts: validContacts.map((c) => ({
        name: c.name.trim(),
        role: c.role?.trim() || undefined,
        email: c.email.trim(),
        phone: c.phone?.trim() || undefined,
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

      <div className="space-y-4">
        <Label className="flex items-center gap-2">
          <Icon name="user-list" className="w-4 h-4" />
          Team Contacts
        </Label>

        {contacts.map((contact, index) => (
          <Card
            key={index}
            variant="sketch"
            className="p-4 space-y-3 bg-[var(--background)]"
          >
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Contact {index + 1}</span>
              {contacts.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeContact(index)}
                  className="text-[var(--muted)] hover:text-[var(--error)]"
                >
                  <Icon name="close" className="w-4 h-4" />
                </Button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                placeholder="Name *"
                value={contact.name}
                onChange={(e) => updateContact(index, 'name', e.target.value)}
              />
              <Input
                placeholder="Role (optional)"
                value={contact.role || ''}
                onChange={(e) => updateContact(index, 'role', e.target.value)}
              />
              <Input
                type="email"
                placeholder="Email *"
                value={contact.email}
                onChange={(e) => updateContact(index, 'email', e.target.value)}
              />
              <Input
                type="tel"
                placeholder="Phone (optional)"
                value={contact.phone || ''}
                onChange={(e) => updateContact(index, 'phone', e.target.value)}
              />
            </div>
          </Card>
        ))}

        {contacts.length < MAX_REPEATER_ITEMS && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={addContact}
          >
            <Icon name="math-plus" className="w-4 h-4 mr-1" />
            Add Contact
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

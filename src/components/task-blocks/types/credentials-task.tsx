'use client'

import { useState } from 'react'
import { Button, Input, Label, Icon, Card } from '@/components/ui'
import type { ClientTask, CredentialsTaskResponse, CredentialItem, TaskConfig } from '@/types'
import { MAX_REPEATER_ITEMS } from '@/types'

interface CredentialsTaskProps {
  task: ClientTask
  onSubmit: (data: CredentialsTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function CredentialsTask({ task, onSubmit, isSubmitting }: CredentialsTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [credentials, setCredentials] = useState<CredentialItem[]>([
    { name: '', url: '', username: '', password: '' },
  ])
  const [showPasswords, setShowPasswords] = useState<boolean[]>([false])
  const [errors, setErrors] = useState<string | null>(null)

  const addCredential = () => {
    if (credentials.length < MAX_REPEATER_ITEMS) {
      setCredentials([...credentials, { name: '', url: '', username: '', password: '' }])
      setShowPasswords([...showPasswords, false])
    }
  }

  const removeCredential = (index: number) => {
    if (credentials.length > 1) {
      setCredentials(credentials.filter((_, i) => i !== index))
      setShowPasswords(showPasswords.filter((_, i) => i !== index))
    }
  }

  const updateCredential = (index: number, field: keyof CredentialItem, value: string) => {
    const updated = [...credentials]
    updated[index] = { ...updated[index], [field]: value }
    setCredentials(updated)
  }

  const togglePassword = (index: number) => {
    const updated = [...showPasswords]
    updated[index] = !updated[index]
    setShowPasswords(updated)
  }

  const handleSubmit = async () => {
    setErrors(null)

    // Filter to valid entries (must have at least name and username)
    const validCredentials = credentials.filter((c) => c.name.trim() && c.username.trim())

    if (validCredentials.length === 0) {
      setErrors('Please add at least one credential with a name and username')
      return
    }

    await onSubmit({
      credentials: validCredentials.map((c) => ({
        name: c.name.trim(),
        url: c.url?.trim() || undefined,
        username: c.username.trim(),
        password: c.password,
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
          <Icon name="key-hole" className="w-4 h-4" />
          Login Credentials
        </Label>
        <p className="text-xs text-[var(--muted)]">
          Credentials are stored securely and only visible to the project team.
        </p>

        {credentials.map((cred, index) => (
          <Card
            key={index}
            variant="sketch"
            className="p-4 space-y-3 bg-[var(--background)]"
          >
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Credential {index + 1}</span>
              {credentials.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeCredential(index)}
                  className="text-[var(--muted)] hover:text-[var(--error)]"
                >
                  <Icon name="close" className="w-4 h-4" />
                </Button>
              )}
            </div>

            <div className="grid gap-3">
              <Input
                placeholder="Service Name (e.g., WordPress Admin)"
                value={cred.name}
                onChange={(e) => updateCredential(index, 'name', e.target.value)}
              />
              <Input
                placeholder="Login URL (optional)"
                value={cred.url || ''}
                onChange={(e) => updateCredential(index, 'url', e.target.value)}
              />
              <Input
                placeholder="Username or Email"
                value={cred.username}
                onChange={(e) => updateCredential(index, 'username', e.target.value)}
              />
              <div className="relative">
                <Input
                  type={showPasswords[index] ? 'text' : 'password'}
                  placeholder="Password"
                  value={cred.password}
                  onChange={(e) => updateCredential(index, 'password', e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => togglePassword(index)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  <Icon name={showPasswords[index] ? 'eye-alt' : 'eye'} className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}

        {credentials.length < MAX_REPEATER_ITEMS && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={addCredential}
          >
            <Icon name="math-plus" className="w-4 h-4 mr-1" />
            Add Credential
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
            Submit Securely
          </span>
        )}
      </Button>
    </div>
  )
}

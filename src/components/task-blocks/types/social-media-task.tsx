'use client'

import { useState } from 'react'
import { Button, Input, Label, Icon } from '@/components/ui'
import type { ClientTask, SocialMediaTaskResponse, SocialMediaItem, TaskConfig } from '@/types'
import { MAX_REPEATER_ITEMS } from '@/types'

const PLATFORM_OPTIONS = [
  'Instagram',
  'Facebook',
  'Twitter/X',
  'LinkedIn',
  'TikTok',
  'YouTube',
  'Pinterest',
  'Threads',
  'Other',
]

interface SocialMediaTaskProps {
  task: ClientTask
  onSubmit: (data: SocialMediaTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function SocialMediaTask({ task, onSubmit, isSubmitting }: SocialMediaTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [accounts, setAccounts] = useState<SocialMediaItem[]>([{ platform: '', handle: '' }])
  const [errors, setErrors] = useState<string | null>(null)

  const addAccount = () => {
    if (accounts.length < MAX_REPEATER_ITEMS) {
      setAccounts([...accounts, { platform: '', handle: '' }])
    }
  }

  const removeAccount = (index: number) => {
    if (accounts.length > 1) {
      setAccounts(accounts.filter((_, i) => i !== index))
    }
  }

  const updateAccount = (index: number, field: keyof SocialMediaItem, value: string) => {
    const updated = [...accounts]
    updated[index] = { ...updated[index], [field]: value }
    setAccounts(updated)
  }

  const handleSubmit = async () => {
    setErrors(null)

    // Filter to valid entries
    const validAccounts = accounts.filter((a) => a.platform.trim() && a.handle.trim())

    if (validAccounts.length === 0) {
      setErrors('Please add at least one social media account')
      return
    }

    await onSubmit({
      accounts: validAccounts.map((a) => ({
        platform: a.platform.trim(),
        handle: a.handle.trim(),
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
          <Icon name="share" className="w-4 h-4" />
          Social Media Accounts
        </Label>

        {accounts.map((account, index) => (
          <div key={index} className="flex gap-2 items-start">
            <div className="flex-1 grid grid-cols-2 gap-2">
              <select
                value={account.platform}
                onChange={(e) => updateAccount(index, 'platform', e.target.value)}
                className="flex h-10 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2"
              >
                <option value="">Select Platform</option>
                {PLATFORM_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <Input
                placeholder="@username or URL"
                value={account.handle}
                onChange={(e) => updateAccount(index, 'handle', e.target.value)}
              />
            </div>
            {accounts.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeAccount(index)}
                className="flex-shrink-0 text-[var(--muted)] hover:text-[var(--error)]"
              >
                <Icon name="close" className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}

        {accounts.length < MAX_REPEATER_ITEMS && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={addAccount}
          >
            <Icon name="math-plus" className="w-4 h-4 mr-1" />
            Add Account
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

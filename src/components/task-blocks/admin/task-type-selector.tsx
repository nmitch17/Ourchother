'use client'

import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui'
import { TASK_TYPE_METADATA, ClientTaskType } from '@/types'

// Map task type icons to css.gg icon names
// Reference: https://css.gg/ - all icons use gg-{name} class
const taskTypeIconMap: Record<string, string> = {
  FileText: 'file-document',
  Link: 'link',
  DollarSign: 'dollar',
  User: 'user',
  Briefcase: 'briefcase',
  Lightbulb: 'bulb',
  Image: 'image',
  LinkIcon: 'link',
  Key: 'keyhole',  // Note: no hyphen in css.gg
  FileCheck: 'file-document',
  Share2: 'share',
  Users: 'user-list',
  FileSearch: 'file-document',
}

interface TaskTypeSelectorProps {
  value: ClientTaskType
  onChange: (type: ClientTaskType) => void
}

export function TaskTypeSelector({ value, onChange }: TaskTypeSelectorProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {TASK_TYPE_METADATA.map((meta) => {
        const iconName = taskTypeIconMap[meta.icon] || 'file-document'
        const isSelected = value === meta.type

        return (
          <button
            key={meta.type}
            type="button"
            onClick={() => onChange(meta.type)}
            className={cn(
              'flex flex-col items-center gap-2 p-4 rounded-lg border transition-all text-center',
              isSelected
                ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent-text)]'
                : 'border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-light)]/30'
            )}
          >
            <div
              className={cn(
                'w-10 h-10 rounded-lg flex items-center justify-center',
                isSelected ? 'bg-[var(--accent)]' : 'bg-[var(--background)]'
              )}
            >
              <Icon name={iconName} className={cn('w-5 h-5', isSelected ? 'text-white' : 'text-[var(--muted)]')} />
            </div>
            <div>
              <p className="text-sm font-medium">{meta.label}</p>
              {meta.syncsTo && (
                <p className="text-[10px] text-[var(--muted)] mt-0.5">
                  Syncs to {meta.syncsTo}
                </p>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}

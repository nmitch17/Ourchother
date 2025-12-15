'use client'

import { Button, Icon } from '@/components/ui'
import { MAX_REPEATER_ITEMS } from '@/types'

interface RepeaterFieldProps<T> {
  items: T[]
  onAdd: () => void
  onRemove: (index: number) => void
  renderItem: (item: T, index: number, onChange: (value: T) => void) => React.ReactNode
  defaultItem: T
  maxItems?: number
  addLabel?: string
}

export function RepeaterField<T>({
  items,
  onAdd,
  onRemove,
  renderItem,
  maxItems = MAX_REPEATER_ITEMS,
  addLabel = 'Add Item',
}: RepeaterFieldProps<T>) {
  const canAddMore = items.length < maxItems

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="flex gap-3 items-start">
          <div className="flex-1">
            {renderItem(item, index, (newValue) => {
              // This is handled by the parent
            })}
          </div>
          {items.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onRemove(index)}
              className="flex-shrink-0 text-[var(--muted)] hover:text-[var(--error)]"
            >
              <Icon name="close" className="w-4 h-4" />
            </Button>
          )}
        </div>
      ))}

      {canAddMore && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onAdd}
          className="mt-2"
        >
          <Icon name="math-plus" className="w-4 h-4 mr-1" />
          {addLabel}
        </Button>
      )}

      {!canAddMore && (
        <p className="text-xs text-[var(--muted)]">
          Maximum of {maxItems} items reached
        </p>
      )}
    </div>
  )
}

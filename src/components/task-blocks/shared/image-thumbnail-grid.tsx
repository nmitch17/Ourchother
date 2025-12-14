'use client'

import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui'

interface ImageThumbnailGridProps {
  images: string[] // URLs or storage paths
  className?: string
  onClick?: (index: number) => void
}

export function ImageThumbnailGrid({
  images,
  className,
  onClick,
}: ImageThumbnailGridProps) {
  if (images.length === 0) {
    return (
      <div className="flex items-center justify-center p-8 border border-dashed border-[var(--border)] rounded-lg">
        <div className="text-center text-[var(--muted)]">
          <Icon name="image" className="w-8 h-8 mx-auto mb-2" />
          <p className="text-sm">No images uploaded</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3', className)}>
      {images.map((src, index) => (
        <div
          key={index}
          className={cn(
            'aspect-square rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--background)]',
            onClick && 'cursor-pointer hover:border-[var(--accent)] transition-colors'
          )}
          onClick={() => onClick?.(index)}
        >
          <img
            src={src}
            alt={`Image ${index + 1}`}
            className="w-full h-full object-cover"
          />
        </div>
      ))}
    </div>
  )
}

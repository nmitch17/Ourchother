'use client'

import { useState, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui'

interface FileUploadZoneProps {
  files: File[]
  onFilesChange: (files: File[]) => void
  accept?: string
  multiple?: boolean
  maxFiles?: number
  maxSizeMB?: number
  className?: string
  accentBorder?: boolean
}

export function FileUploadZone({
  files,
  onFilesChange,
  accept = 'image/*',
  multiple = true,
  maxFiles = 10,
  maxSizeMB = 10,
  className,
  accentBorder = false,
}: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const validateAndAddFiles = useCallback(
    (newFiles: FileList | null) => {
      if (!newFiles) return

      setError(null)
      const fileArray = Array.from(newFiles)

      // Check max files
      if (files.length + fileArray.length > maxFiles) {
        setError(`Maximum ${maxFiles} files allowed`)
        return
      }

      // Check file sizes
      const maxBytes = maxSizeMB * 1024 * 1024
      const oversizedFiles = fileArray.filter((f) => f.size > maxBytes)
      if (oversizedFiles.length > 0) {
        setError(`Files must be under ${maxSizeMB}MB`)
        return
      }

      onFilesChange([...files, ...fileArray])
    },
    [files, onFilesChange, maxFiles, maxSizeMB]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      validateAndAddFiles(e.dataTransfer.files)
    },
    [validateAndAddFiles]
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      validateAndAddFiles(e.target.files)
      // Reset input so same file can be selected again
      e.target.value = ''
    },
    [validateAndAddFiles]
  )

  const removeFile = useCallback(
    (index: number) => {
      const newFiles = files.filter((_, i) => i !== index)
      onFilesChange(newFiles)
    },
    [files, onFilesChange]
  )

  const isImage = (file: File) => file.type.startsWith('image/')

  return (
    <div className={cn('space-y-3', className)}>
      {/* Drop Zone */}
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors',
          isDragging
            ? 'border-[var(--accent)] bg-[var(--accent-light)]'
            : accentBorder
              ? 'border-[var(--accent)] bg-[var(--accent-light)]/30 hover:bg-[var(--accent-light)]/50'
              : 'border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-light)]/30'
        )}
      >
        <Icon
          name="software-upload"
          className={cn(
            'w-8 h-8 mb-3 transition-colors',
            isDragging ? 'text-[var(--accent)]' : 'text-[var(--muted)]'
          )}
        />
        <p className="text-sm font-medium">
          Drop files here or click to upload
        </p>
        <p className="text-xs text-[var(--muted)] mt-1">
          {multiple ? `Up to ${maxFiles} files` : 'Single file'} ·{' '}
          {maxSizeMB}MB max
        </p>
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileInput}
          className="hidden"
        />
      </label>

      {/* Error */}
      {error && (
        <p className="text-sm text-[var(--error)]">{error}</p>
      )}

      {/* File List */}
      {files.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {files.map((file, index) => (
            <div
              key={index}
              className="relative group rounded-lg border border-[var(--border)] overflow-hidden"
            >
              {isImage(file) ? (
                <div className="aspect-square bg-[var(--background)]">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-square bg-[var(--background)] flex flex-col items-center justify-center p-4">
                  <Icon name="file" className="w-8 h-8 text-[var(--muted)]" />
                  <p className="text-xs text-center text-[var(--muted)] mt-2 truncate max-w-full px-2">
                    {file.name}
                  </p>
                </div>
              )}

              {/* Remove Button */}
              <button
                type="button"
                onClick={() => removeFile(index)}
                className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Icon name="close" className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

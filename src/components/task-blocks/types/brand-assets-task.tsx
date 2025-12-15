'use client'

import { useState } from 'react'
import { Button, Label, Icon } from '@/components/ui'
import { FileUploadZone } from '../shared/file-upload-zone'
import type { ClientTask, BrandAssetsTaskResponse, TaskConfig } from '@/types'

interface BrandAssetsTaskProps {
  task: ClientTask
  onSubmit: (data: BrandAssetsTaskResponse) => Promise<void>
  isSubmitting?: boolean
  inlineLayout?: boolean
}

export function BrandAssetsTask({ task, onSubmit, isSubmitting, inlineLayout }: BrandAssetsTaskProps) {
  const config = (task.task_config || {}) as TaskConfig
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<string | null>(null)

  const handleSubmit = async () => {
    setErrors(null)

    if (files.length === 0) {
      setErrors('Please upload at least one file')
      return
    }

    // Note: In a real implementation, files would be uploaded to storage first
    // For now, we'll convert to object URLs as placeholders
    const filePaths = files.map((f) => URL.createObjectURL(f))

    await onSubmit({ files: filePaths })
  }

  if (inlineLayout) {
    return (
      <div className="space-y-3">
        <FileUploadZone
          files={files}
          onFilesChange={setFiles}
          accept="image/*,.pdf,.ai,.eps,.svg,.psd"
          multiple
          maxFiles={10}
          maxSizeMB={25}
          accentBorder
        />

        {errors && (
          <p className="text-sm text-[var(--error)]">{errors}</p>
        )}

        {files.length > 0 && (
          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              size="sm"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-1.5">
                  <Icon name="spinner" className="w-3.5 h-3.5 animate-spin" />
                  Uploading...
                </span>
              ) : (
                `Upload (${files.length})`
              )}
            </Button>
          </div>
        )}
      </div>
    )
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
          <Icon name="image" className="w-4 h-4" />
          Brand Assets
        </Label>
        <p className="text-xs text-[var(--muted)]">
          Upload your logo, brand guidelines, fonts, or any other brand assets.
        </p>

        <FileUploadZone
          files={files}
          onFilesChange={setFiles}
          accept="image/*,.pdf,.ai,.eps,.svg,.psd"
          multiple
          maxFiles={10}
          maxSizeMB={25}
        />
      </div>

      {errors && (
        <p className="text-sm text-[var(--error)]">{errors}</p>
      )}

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting || files.length === 0}
        className="w-full sm:w-auto"
      >
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <Icon name="spinner" className="w-4 h-4 animate-spin" />
            Uploading...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Icon name="check" className="w-4 h-4" />
            Upload {files.length > 0 ? `(${files.length})` : ''}
          </span>
        )}
      </Button>
    </div>
  )
}

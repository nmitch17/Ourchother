'use client'

import { useState } from 'react'
import { Button, Card, CardHeader, CardContent, Input } from '@/components/ui'

interface DeleteConfirmModalProps {
  projectName: string
  onConfirm: () => Promise<void>
  onClose: () => void
}

export function DeleteConfirmModal({ projectName, onConfirm, onClose }: DeleteConfirmModalProps) {
  const [confirmText, setConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)

  const isConfirmed = confirmText.toLowerCase() === projectName.toLowerCase()

  const handleDelete = async () => {
    if (!isConfirmed) return
    setDeleting(true)
    try {
      await onConfirm()
      // Note: onClose is not called here since we'll be redirecting
    } catch (err) {
      alert('Failed to delete project')
      setDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="font-semibold text-red-600">Delete Project</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            &times;
          </button>
        </CardHeader>
        <CardContent>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-red-800 font-medium">
              This action cannot be undone.
            </p>
            <p className="text-sm text-red-700 mt-1">
              This will permanently delete <strong>{projectName}</strong> and all associated data
              including milestones, tasks, client tasks, and files.
            </p>
          </div>

          <p className="text-sm text-gray-600 mb-2">
            To confirm, type <strong>{projectName}</strong> below:
          </p>

          <Input
            placeholder={projectName}
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            className="mb-6"
          />

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={deleting}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={!isConfirmed || deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Project'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

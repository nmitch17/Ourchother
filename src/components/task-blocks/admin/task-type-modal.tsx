'use client'

import { useState, useEffect } from 'react'
import { Button, Card, CardHeader, CardContent, Input, Select, Icon } from '@/components/ui'
import { TaskTypeSelector } from './task-type-selector'
import { TaskConfigEditor } from './task-config-editor'
import { TaskResponseViewer } from './task-response-viewer'
import type { ClientTask, ClientTaskType, TaskConfig, ClientTaskPriority, ClientTaskStatus } from '@/types'

interface TaskTypeModalProps {
  projectId: string
  task: ClientTask | null
  onClose: () => void
  onSaved: () => void
  existingTaskTypes?: ClientTaskType[]
}

type Step = 'type' | 'config' | 'details'

export function TaskTypeModal({ projectId, task, onClose, onSaved, existingTaskTypes = [] }: TaskTypeModalProps) {
  const isEditing = !!task

  // Step state - skip type selection when editing
  const [step, setStep] = useState<Step>(isEditing ? 'details' : 'type')

  // Form state
  const [taskType, setTaskType] = useState<ClientTaskType>(task?.task_type || 'blank')
  const [taskConfig, setTaskConfig] = useState<TaskConfig>(task?.task_config || {})
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium' as ClientTaskPriority,
    status: task?.status || 'pending' as ClientTaskStatus,
    status_note: task?.status_note || '',
    due_date: task?.due_date || '',
  })

  const [saving, setSaving] = useState(false)

  // Generate default title based on task type
  useEffect(() => {
    if (!isEditing && !formData.title && taskType !== 'blank') {
      const typeLabels: Record<ClientTaskType, string> = {
        blank: 'New Task',
        text_field: 'Provide Information',
        url: 'Provide URL',
        budget: 'Select Budget Range',
        client_info: 'Provide Contact Information',
        project_info: 'Provide Project Details',
        inspiration: 'Share Inspiration',
        brand_assets: 'Upload Brand Assets',
        links: 'Share Relevant Links',
        credentials: 'Provide Login Credentials',
        contract: 'Review & Sign Contract',
        social_media: 'Share Social Media Accounts',
        team_contacts: 'Provide Team Contacts',
        document_review: 'Review Document',
      }
      setFormData(prev => ({ ...prev, title: typeLabels[taskType] }))
    }
  }, [taskType, isEditing])

  const handleTypeSelect = (type: ClientTaskType) => {
    setTaskType(type)
    setTaskConfig({}) // Reset config when type changes
    setStep('config')
  }

  const handleSubmit = async () => {
    setSaving(true)

    try {
      const url = task ? `/api/client-tasks/${task.id}` : '/api/client-tasks'
      const method = task ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          // Convert empty string to null for date fields to avoid DB errors
          due_date: formData.due_date || null,
          project_id: projectId,
          task_type: taskType,
          task_config: taskConfig,
        }),
      })

      const { error } = await res.json()

      if (error) {
        alert(error.message)
        return
      }

      onSaved()
      onClose()
    } catch (err) {
      alert('Failed to save client task')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!task || !confirm('Delete this client task?')) return

    try {
      const res = await fetch(`/api/client-tasks/${task.id}`, { method: 'DELETE' })
      const { error } = await res.json()

      if (error) {
        alert(error.message)
        return
      }

      onSaved()
      onClose()
    } catch (err) {
      alert('Failed to delete client task')
    }
  }

  const renderStepIndicator = () => {
    if (isEditing) return null

    const steps = [
      { key: 'type', label: 'Type' },
      { key: 'config', label: 'Configure' },
      { key: 'details', label: 'Details' },
    ]

    return (
      <div className="flex items-center justify-center gap-2 mb-6">
        {steps.map((s, i) => (
          <div key={s.key} className="flex items-center">
            <button
              onClick={() => {
                if (s.key === 'type') setStep('type')
                else if (s.key === 'config' && step !== 'type') setStep('config')
                else if (s.key === 'details' && step === 'details') return
              }}
              disabled={s.key === 'config' && step === 'type'}
              className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm transition-colors ${
                step === s.key
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--background)] text-[var(--muted)] hover:bg-[var(--accent-light)]'
              }`}
            >
              <span className="w-5 h-5 rounded-full border flex items-center justify-center text-xs">
                {i + 1}
              </span>
              {s.label}
            </button>
            {i < steps.length - 1 && (
              <div className="w-8 h-px bg-[var(--border)] mx-1" />
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto p-4">
      <Card className="w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between sticky top-0 bg-[var(--surface)] z-10 border-b border-[var(--border)]">
          <h2 className="font-semibold text-lg">
            {isEditing ? 'Edit Client Task' : 'New Client Task'}
          </h2>
          <button
            onClick={onClose}
            className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            <Icon name="close" className="w-5 h-5" />
          </button>
        </CardHeader>

        <CardContent className="p-6">
          {renderStepIndicator()}

          {/* Step 1: Choose Task Type */}
          {step === 'type' && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <h3 className="font-medium text-lg">What type of task is this?</h3>
                <p className="text-sm text-[var(--muted)]">
                  Select a task type to customize the form your client will complete
                </p>
              </div>
              <TaskTypeSelector value={taskType} onChange={handleTypeSelect} existingTaskTypes={existingTaskTypes} />
            </div>
          )}

          {/* Step 2: Configure Task */}
          {step === 'config' && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <h3 className="font-medium text-lg">Configure Task</h3>
                <p className="text-sm text-[var(--muted)]">
                  Add any additional instructions or configuration
                </p>
              </div>

              <TaskConfigEditor
                taskType={taskType}
                config={taskConfig}
                onChange={setTaskConfig}
              />

              <div className="flex justify-between pt-4">
                <Button variant="secondary" onClick={() => setStep('type')}>
                  <Icon name="chevron-left" className="w-4 h-4 mr-1" />
                  Back
                </Button>
                <Button onClick={() => setStep('details')}>
                  Continue
                  <Icon name="chevron-right" className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Task Details */}
          {step === 'details' && (
            <div className="space-y-4">
              {!isEditing && (
                <div className="text-center mb-6">
                  <h3 className="font-medium text-lg">Task Details</h3>
                  <p className="text-sm text-[var(--muted)]">
                    Set the title, priority, and due date
                  </p>
                </div>
              )}

              {/* Show response data if task has been completed */}
              {isEditing && task?.response_data && (
                <div className="mb-6 p-4 bg-[var(--accent-light)] rounded-lg border border-[var(--accent)]/20">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Icon name="check" className="w-4 h-4 text-[var(--accent)]" />
                    Client Response
                  </h4>
                  <TaskResponseViewer task={task} />
                </div>
              )}

              <Input
                label="Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="flex w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2"
                  placeholder="Additional context for the client..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="Priority"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as ClientTaskPriority })}
                  options={[
                    { value: 'high', label: 'High' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'low', label: 'Low' },
                  ]}
                />
                <Select
                  label="Status"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as ClientTaskStatus })}
                  options={[
                    { value: 'pending', label: 'Pending' },
                    { value: 'completed', label: 'Completed' },
                    { value: 'blocked', label: 'Blocked' },
                  ]}
                />
              </div>

              <Input
                label="Status Note (shown to client)"
                value={formData.status_note}
                onChange={(e) => setFormData({ ...formData, status_note: e.target.value })}
                placeholder="e.g., Waiting for content from you"
              />

              <Input
                label="Due Date"
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              />

              <div className="flex justify-between pt-4 border-t border-[var(--border)]">
                {isEditing ? (
                  <Button variant="danger" onClick={handleDelete}>
                    <Icon name="trash" className="w-4 h-4 mr-1" />
                    Delete
                  </Button>
                ) : (
                  <Button variant="secondary" onClick={() => setStep('config')}>
                    <Icon name="chevron-left" className="w-4 h-4 mr-1" />
                    Back
                  </Button>
                )}
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button onClick={handleSubmit} disabled={saving || !formData.title}>
                    {saving ? (
                      <>
                        <Icon name="spinner" className="w-4 h-4 mr-1 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Icon name="check" className="w-4 h-4 mr-1" />
                        {isEditing ? 'Save Changes' : 'Create Task'}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

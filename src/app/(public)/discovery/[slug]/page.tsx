'use client'

import { useState, useEffect, use } from 'react'
import { Cormorant_Garamond } from 'next/font/google'
import { Card, CardContent, Button, Icon } from '@/components/ui'
import { TaskBlockRenderer } from '@/components/task-blocks'
import { cn } from '@/lib/utils'
import type { DiscoveryForm, DiscoveryFormTask, TaskResponseData, ClientTask } from '@/types'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

interface Props {
  params: Promise<{ slug: string }>
}

export default function DiscoveryFormPage({ params }: Props) {
  const { slug } = use(params)
  const [form, setForm] = useState<DiscoveryForm | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [responses, setResponses] = useState<Record<string, TaskResponseData>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const res = await fetch(`/api/discovery/forms/${slug}`)
        const data = await res.json()

        if (data.error) {
          setError(data.error.message)
        } else {
          setForm(data.data)
        }
      } catch (err) {
        setError('Failed to load form')
      } finally {
        setLoading(false)
      }
    }

    fetchForm()
  }, [slug])

  const handleTaskSubmit = async (taskId: string, data: TaskResponseData) => {
    setResponses((prev) => ({ ...prev, [taskId]: data }))

    // Auto-advance to next step
    if (form && currentStep < form.tasks.length - 1) {
      setTimeout(() => setCurrentStep((prev) => prev + 1), 300)
    }
  }

  const handleFinalSubmit = async () => {
    if (!form) return

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/discovery/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form_id: form.id,
          responses,
        }),
      })

      const data = await res.json()

      if (data.error) {
        setError(data.error.message)
      } else {
        setIsSubmitted(true)
      }
    } catch (err) {
      setError('Failed to submit form')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Convert DiscoveryFormTask to ClientTask for renderer
  const taskToClientTask = (task: DiscoveryFormTask): ClientTask => ({
    id: task.id,
    project_id: '',
    title: task.title,
    description: task.description || null,
    priority: 'medium',
    status: 'pending',
    status_note: null,
    due_date: null,
    links: [],
    files: [],
    completed_at: null,
    acknowledged_at: null,
    created_at: '',
    updated_at: '',
    task_type: task.task_type,
    task_config: task.task_config,
    response_data: null,
    synced_at: null,
    sort_order: 0,
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Icon name="spinner" className="w-8 h-8 animate-spin text-[var(--accent)]" />
      </div>
    )
  }

  if (error || !form) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <Card variant="sketch" className="max-w-md w-full p-8 text-center">
          <h1 className={`${serif.className} text-2xl font-medium mb-4`}>
            Form Not Found
          </h1>
          <p className="text-[var(--muted)]">
            {error || 'This discovery form is no longer available.'}
          </p>
        </Card>
      </div>
    )
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <Card variant="sketch" className="max-w-md w-full p-8 text-center animate-fade-in-up">
          <div className="w-16 h-16 bg-[var(--accent-light)] rounded-full flex items-center justify-center mx-auto mb-6">
            <Icon name="check" className="w-8 h-8 text-[var(--accent)]" />
          </div>
          <h1 className={`${serif.className} text-2xl font-medium mb-4`}>
            Thank You!
          </h1>
          <p className="text-[var(--muted)]">
            Your responses have been submitted. We'll be in touch soon.
          </p>
        </Card>
      </div>
    )
  }

  const currentTask = form.tasks[currentStep]
  const isLastStep = currentStep === form.tasks.length - 1
  const allRequiredComplete = form.tasks
    .filter((t) => t.required)
    .every((t) => responses[t.id])

  return (
    <div className="min-h-screen bg-gradient-to-b from-[var(--background)] to-[var(--accent-light)]/20">
      {/* Header */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-2xl mx-auto">
        <span className="text-lg font-semibold tracking-tight text-[var(--muted)]">
          Ourchother
        </span>
      </nav>

      <main className="max-w-2xl mx-auto px-6 pb-24">
        {/* Title */}
        <header className="pt-8 pb-8 text-center animate-fade-in-up">
          <h1 className={`${serif.className} text-3xl sm:text-4xl font-medium tracking-tight`}>
            {form.name}
          </h1>
          {form.description && (
            <p className="mt-3 text-[var(--muted)]">{form.description}</p>
          )}
        </header>

        {/* Progress */}
        <div className="mb-8 animate-fade-in-up animation-delay-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[var(--muted)]">
              Step {currentStep + 1} of {form.tasks.length}
            </span>
            <span className="text-sm font-medium">
              {Math.round(((currentStep + 1) / form.tasks.length) * 100)}%
            </span>
          </div>
          <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-500 rounded-full"
              style={{ width: `${((currentStep + 1) / form.tasks.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Current Task */}
        {currentTask && (
          <Card variant="sketch" className="p-6 sm:p-8 animate-fade-in-up animation-delay-200">
            <div className="mb-6">
              <h2 className={`${serif.className} text-xl font-medium`}>
                {currentTask.title}
              </h2>
              {currentTask.required && (
                <span className="text-xs text-[var(--error)]">* Required</span>
              )}
            </div>

            <TaskBlockRenderer
              task={taskToClientTask(currentTask)}
              onSubmit={(data) => handleTaskSubmit(currentTask.id, data)}
              isSubmitting={false}
            />

            {/* Already completed indicator */}
            {responses[currentTask.id] && (
              <div className="mt-4 flex items-center gap-2 text-sm text-[var(--accent)]">
                <Icon name="check" className="w-4 h-4" />
                <span>Response saved</span>
              </div>
            )}
          </Card>
        )}

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between animate-fade-in-up animation-delay-300">
          <Button
            variant="secondary"
            onClick={() => setCurrentStep((prev) => prev - 1)}
            disabled={currentStep === 0}
          >
            <Icon name="chevron-left" className="w-4 h-4 mr-1" />
            Previous
          </Button>

          {isLastStep ? (
            <Button
              onClick={handleFinalSubmit}
              disabled={!allRequiredComplete || isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Icon name="spinner" className="w-4 h-4 animate-spin" />
                  Submitting...
                </span>
              ) : (
                'Submit'
              )}
            </Button>
          ) : (
            <Button
              variant="secondary"
              onClick={() => setCurrentStep((prev) => prev + 1)}
              disabled={currentStep === form.tasks.length - 1}
            >
              Next
              <Icon name="chevron-right" className="w-4 h-4 ml-1" />
            </Button>
          )}
        </div>

        {/* Step indicators */}
        <div className="mt-8 flex justify-center gap-2 animate-fade-in-up animation-delay-400">
          {form.tasks.map((task, index) => (
            <button
              key={task.id}
              onClick={() => setCurrentStep(index)}
              className={cn(
                'w-2 h-2 rounded-full transition-all',
                index === currentStep
                  ? 'bg-[var(--accent)] w-6'
                  : responses[task.id]
                  ? 'bg-[var(--accent)]/50'
                  : 'bg-[var(--border)]'
              )}
            />
          ))}
        </div>
      </main>
    </div>
  )
}

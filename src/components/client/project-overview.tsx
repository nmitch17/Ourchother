'use client'

import { Cormorant_Garamond } from 'next/font/google'
import { Card, CardContent, Icon } from '@/components/ui'
import { ImageThumbnailGrid } from '@/components/task-blocks/shared/image-thumbnail-grid'
import { formatDate } from '@/lib/utils'
import type {
  ClientTask,
  TaskResponseData,
  ClientInfoTaskResponse,
  BudgetTaskResponse,
  BrandAssetsTaskResponse,
  SocialMediaTaskResponse,
  LinksTaskResponse,
  InspirationTaskResponse,
} from '@/types'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

interface ProjectOverviewProps {
  completedTasks: ClientTask[]
}

export function ProjectOverview({ completedTasks }: ProjectOverviewProps) {
  // Filter tasks that have response data and are synced task types
  const tasksWithData = completedTasks.filter(
    (t) => t.response_data && ['client_info', 'budget', 'brand_assets', 'social_media', 'links', 'inspiration'].includes(t.task_type)
  )

  if (tasksWithData.length === 0) {
    return null
  }

  return (
    <div className="space-y-4 animate-fade-in-up">
      <h2 className={`${serif.className} text-xl font-medium`}>
        Project Overview
      </h2>
      <p className="text-sm text-[var(--muted)]">
        Information you've provided for this project
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {tasksWithData.map((task) => (
          <OverviewCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  )
}

function OverviewCard({ task }: { task: ClientTask }) {
  const data = task.response_data

  switch (task.task_type) {
    case 'client_info':
      return <ClientInfoCard data={data as ClientInfoTaskResponse} />

    case 'budget':
      return <BudgetCard data={data as BudgetTaskResponse} />

    case 'brand_assets':
      return <BrandAssetsCard data={data as BrandAssetsTaskResponse} />

    case 'social_media':
      return <SocialMediaCard data={data as SocialMediaTaskResponse} />

    case 'links':
      return <LinksCard data={data as LinksTaskResponse} />

    case 'inspiration':
      return <InspirationCard data={data as InspirationTaskResponse} />

    default:
      return null
  }
}

function ClientInfoCard({ data }: { data: ClientInfoTaskResponse }) {
  return (
    <Card variant="sketch" className="p-4 hover-lift">
      <div className="flex items-center gap-2 mb-3">
        <Icon name="user" className="w-4 h-4 text-[var(--accent)]" />
        <span className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
          Client Info
        </span>
      </div>
      <div className="space-y-2 text-sm">
        <p className="font-medium">{data.name}</p>
        {data.company && (
          <p className="flex items-center gap-2 text-[var(--muted)]">
            <Icon name="home" className="w-3.5 h-3.5" />
            {data.company}
          </p>
        )}
        <p className="flex items-center gap-2 text-[var(--muted)]">
          <Icon name="mail" className="w-3.5 h-3.5" />
          {data.email}
        </p>
        {data.phone && (
          <p className="flex items-center gap-2 text-[var(--muted)]">
            <Icon name="phone" className="w-3.5 h-3.5" />
            {data.phone}
          </p>
        )}
      </div>
    </Card>
  )
}

function BudgetCard({ data }: { data: BudgetTaskResponse }) {
  return (
    <Card variant="sketch" className="p-4 hover-lift">
      <div className="flex items-center gap-2 mb-3">
        <Icon name="dollar" className="w-4 h-4 text-[var(--accent)]" />
        <span className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
          Budget
        </span>
      </div>
      <p className={`${serif.className} text-xl font-medium`}>
        {data.selected_budget}
      </p>
    </Card>
  )
}

function BrandAssetsCard({ data }: { data: BrandAssetsTaskResponse }) {
  if (!data.files || data.files.length === 0) return null

  return (
    <Card variant="sketch" className="p-4 hover-lift sm:col-span-2">
      <div className="flex items-center gap-2 mb-3">
        <Icon name="image" className="w-4 h-4 text-[var(--accent)]" />
        <span className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
          Brand Assets
        </span>
      </div>
      <ImageThumbnailGrid images={data.files} />
    </Card>
  )
}

function SocialMediaCard({ data }: { data: SocialMediaTaskResponse }) {
  if (!data.accounts || data.accounts.length === 0) return null

  return (
    <Card variant="sketch" className="p-4 hover-lift">
      <div className="flex items-center gap-2 mb-3">
        <Icon name="share" className="w-4 h-4 text-[var(--accent)]" />
        <span className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
          Social Media
        </span>
      </div>
      <div className="space-y-2 text-sm">
        {data.accounts.map((account, i) => (
          <div key={i} className="flex justify-between">
            <span className="text-[var(--muted)]">{account.platform}</span>
            <span className="font-medium">{account.handle}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}

function LinksCard({ data }: { data: LinksTaskResponse }) {
  if (!data.links || data.links.length === 0) return null

  return (
    <Card variant="sketch" className="p-4 hover-lift">
      <div className="flex items-center gap-2 mb-3">
        <Icon name="link" className="w-4 h-4 text-[var(--accent)]" />
        <span className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
          Links
        </span>
      </div>
      <div className="space-y-2 text-sm">
        {data.links.map((link, i) => (
          <a
            key={i}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-[var(--accent)] hover:text-[var(--accent-hover)] truncate"
          >
            {link.label}
          </a>
        ))}
      </div>
    </Card>
  )
}

function InspirationCard({ data }: { data: InspirationTaskResponse }) {
  if (!data.items || data.items.length === 0) return null

  const links = data.items.filter((i) => i.type === 'link')
  const images = data.items.filter((i) => i.type === 'image')

  return (
    <Card variant="sketch" className="p-4 hover-lift sm:col-span-2">
      <div className="flex items-center gap-2 mb-3">
        <Icon name="bulb" className="w-4 h-4 text-[var(--accent)]" />
        <span className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
          Inspiration
        </span>
      </div>

      {links.length > 0 && (
        <div className="space-y-2 text-sm mb-4">
          {links.map((item, i) => (
            <a
              key={i}
              href={item.value}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-[var(--accent)] hover:text-[var(--accent-hover)] truncate"
            >
              {item.label || item.value}
            </a>
          ))}
        </div>
      )}

      {images.length > 0 && (
        <ImageThumbnailGrid images={images.map((i) => i.value)} />
      )}
    </Card>
  )
}

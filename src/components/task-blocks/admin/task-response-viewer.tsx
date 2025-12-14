'use client'

import { Card, Icon } from '@/components/ui'
import { ImageThumbnailGrid } from '../shared/image-thumbnail-grid'
import type {
  ClientTask,
  TaskResponseData,
  ClientInfoTaskResponse,
  ProjectInfoTaskResponse,
  BudgetTaskResponse,
  UrlTaskResponse,
  LinksTaskResponse,
  CredentialsTaskResponse,
  SocialMediaTaskResponse,
  TeamContactsTaskResponse,
  InspirationTaskResponse,
  BrandAssetsTaskResponse,
  ContractTaskResponse,
  DocumentReviewTaskResponse,
  BlankTaskResponse,
} from '@/types'
import { useState } from 'react'
import { formatDate } from '@/lib/utils'

interface TaskResponseViewerProps {
  task: ClientTask
}

export function TaskResponseViewer({ task }: TaskResponseViewerProps) {
  const data = task.response_data

  if (!data) {
    return (
      <div className="text-sm text-[var(--muted)] italic">
        No response submitted yet
      </div>
    )
  }

  switch (task.task_type) {
    case 'blank':
      return <BlankResponseView data={data as BlankTaskResponse} />

    case 'url':
      return <UrlResponseView data={data as UrlTaskResponse} />

    case 'budget':
      return <BudgetResponseView data={data as BudgetTaskResponse} />

    case 'client_info':
      return <ClientInfoResponseView data={data as ClientInfoTaskResponse} />

    case 'project_info':
      return <ProjectInfoResponseView data={data as ProjectInfoTaskResponse} />

    case 'links':
      return <LinksResponseView data={data as LinksTaskResponse} />

    case 'credentials':
      return <CredentialsResponseView data={data as CredentialsTaskResponse} />

    case 'social_media':
      return <SocialMediaResponseView data={data as SocialMediaTaskResponse} />

    case 'team_contacts':
      return <TeamContactsResponseView data={data as TeamContactsTaskResponse} />

    case 'inspiration':
      return <InspirationResponseView data={data as InspirationTaskResponse} />

    case 'brand_assets':
      return <BrandAssetsResponseView data={data as BrandAssetsTaskResponse} />

    case 'contract':
      return <ContractResponseView data={data as ContractTaskResponse} />

    case 'document_review':
      return <DocumentReviewResponseView data={data as DocumentReviewTaskResponse} />

    default:
      return (
        <pre className="text-xs bg-[var(--background)] p-3 rounded overflow-auto">
          {JSON.stringify(data, null, 2)}
        </pre>
      )
  }
}

function BlankResponseView({ data }: { data: BlankTaskResponse }) {
  return (
    <div className="flex items-center gap-2 text-sm text-[var(--accent)]">
      <Icon name="check" className="w-4 h-4" />
      <span>Task acknowledged</span>
    </div>
  )
}

function UrlResponseView({ data }: { data: UrlTaskResponse }) {
  return (
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 text-sm text-[var(--accent)] hover:underline"
    >
      <Icon name="link" className="w-4 h-4" />
      {data.url}
      <Icon name="external" className="w-3 h-3" />
    </a>
  )
}

function BudgetResponseView({ data }: { data: BudgetTaskResponse }) {
  return (
    <div className="flex items-center gap-2">
      <Icon name="dollar" className="w-4 h-4 text-[var(--accent)]" />
      <span className="font-medium">{data.selected_budget}</span>
    </div>
  )
}

function ClientInfoResponseView({ data }: { data: ClientInfoTaskResponse }) {
  return (
    <div className="space-y-2 text-sm">
      <div className="flex items-center gap-2">
        <Icon name="user" className="w-4 h-4 text-[var(--muted)]" />
        <span className="font-medium">{data.name}</span>
      </div>
      {data.company && (
        <div className="flex items-center gap-2">
          <Icon name="home" className="w-4 h-4 text-[var(--muted)]" />
          <span>{data.company}</span>
        </div>
      )}
      <div className="flex items-center gap-2">
        <Icon name="mail" className="w-4 h-4 text-[var(--muted)]" />
        <span>{data.email}</span>
      </div>
      {data.phone && (
        <div className="flex items-center gap-2">
          <Icon name="phone" className="w-4 h-4 text-[var(--muted)]" />
          <span>{data.phone}</span>
        </div>
      )}
    </div>
  )
}

function ProjectInfoResponseView({ data }: { data: ProjectInfoTaskResponse }) {
  return (
    <div className="space-y-2 text-sm">
      <p className="font-medium">{data.name}</p>
      {data.description && (
        <p className="text-[var(--muted)]">{data.description}</p>
      )}
      {(data.start_date || data.end_date) && (
        <div className="flex items-center gap-4 text-[var(--muted)]">
          {data.start_date && (
            <div className="flex items-center gap-1">
              <Icon name="calendar" className="w-3 h-3" />
              <span>Start: {formatDate(data.start_date)}</span>
            </div>
          )}
          {data.end_date && (
            <div className="flex items-center gap-1">
              <Icon name="calendar" className="w-3 h-3" />
              <span>End: {formatDate(data.end_date)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function LinksResponseView({ data }: { data: LinksTaskResponse }) {
  return (
    <div className="space-y-2">
      {data.links.map((link, i) => (
        <a
          key={i}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-[var(--accent)] hover:underline"
        >
          <Icon name="link" className="w-3 h-3" />
          {link.label}
          <Icon name="external" className="w-3 h-3" />
        </a>
      ))}
    </div>
  )
}

function CredentialsResponseView({ data }: { data: CredentialsTaskResponse }) {
  const [visiblePasswords, setVisiblePasswords] = useState<boolean[]>(
    new Array(data.credentials.length).fill(false)
  )

  const togglePassword = (index: number) => {
    setVisiblePasswords((prev) => {
      const updated = [...prev]
      updated[index] = !updated[index]
      return updated
    })
  }

  return (
    <div className="space-y-3">
      {data.credentials.map((cred, i) => (
        <Card key={i} variant="sketch" className="p-3 space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Icon name="key-hole" className="w-4 h-4 text-[var(--muted)]" />
            <span className="font-medium">{cred.name}</span>
          </div>
          {cred.url && (
            <a
              href={cred.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:underline text-xs"
            >
              {cred.url}
            </a>
          )}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[var(--muted)]">Username:</span>
              <span className="ml-1 font-mono">{cred.username}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[var(--muted)]">Password:</span>
              <span className="font-mono">
                {visiblePasswords[i] ? cred.password : '••••••••'}
              </span>
              <button
                onClick={() => togglePassword(i)}
                className="ml-1 text-[var(--muted)] hover:text-[var(--foreground)]"
              >
                <Icon name={visiblePasswords[i] ? 'eye-alt' : 'eye'} className="w-3 h-3" />
              </button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}

function SocialMediaResponseView({ data }: { data: SocialMediaTaskResponse }) {
  return (
    <div className="space-y-2 text-sm">
      {data.accounts.map((account, i) => (
        <div key={i} className="flex items-center gap-2">
          <Icon name="share" className="w-3 h-3 text-[var(--muted)]" />
          <span className="text-[var(--muted)]">{account.platform}:</span>
          <span className="font-medium">{account.handle}</span>
        </div>
      ))}
    </div>
  )
}

function TeamContactsResponseView({ data }: { data: TeamContactsTaskResponse }) {
  return (
    <div className="space-y-3">
      {data.contacts.map((contact, i) => (
        <div key={i} className="text-sm space-y-1">
          <div className="flex items-center gap-2">
            <Icon name="user-list" className="w-4 h-4 text-[var(--muted)]" />
            <span className="font-medium">{contact.name}</span>
            {contact.role && (
              <span className="text-[var(--muted)]">({contact.role})</span>
            )}
          </div>
          <div className="pl-6 text-xs text-[var(--muted)] space-y-0.5">
            <p>{contact.email}</p>
            {contact.phone && <p>{contact.phone}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}

function InspirationResponseView({ data }: { data: InspirationTaskResponse }) {
  const links = data.items.filter((i) => i.type === 'link')
  const images = data.items.filter((i) => i.type === 'image')

  return (
    <div className="space-y-4">
      {links.length > 0 && (
        <div className="space-y-2">
          {links.map((item, i) => (
            <a
              key={i}
              href={item.value}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-[var(--accent)] hover:underline"
            >
              <Icon name="link" className="w-3 h-3" />
              {item.label || item.value}
              <Icon name="external" className="w-3 h-3" />
            </a>
          ))}
        </div>
      )}
      {images.length > 0 && (
        <ImageThumbnailGrid images={images.map((i) => i.value)} />
      )}
    </div>
  )
}

function BrandAssetsResponseView({ data }: { data: BrandAssetsTaskResponse }) {
  return <ImageThumbnailGrid images={data.files} />
}

function ContractResponseView({ data }: { data: ContractTaskResponse }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Icon name="check" className="w-4 h-4 text-[var(--accent)]" />
      <span>Agreed on {formatDate(data.agreed_at)}</span>
    </div>
  )
}

function DocumentReviewResponseView({ data }: { data: DocumentReviewTaskResponse }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Icon name="check" className="w-4 h-4 text-[var(--accent)]" />
      <span>Reviewed on {formatDate(data.acknowledged_at)}</span>
    </div>
  )
}

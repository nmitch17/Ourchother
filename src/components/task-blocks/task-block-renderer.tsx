'use client'

import type { ClientTask, TaskResponseData } from '@/types'
import { BlankTask } from './types/blank-task'
import { UrlTask } from './types/url-task'
import { BudgetTask } from './types/budget-task'
import { ClientInfoTask } from './types/client-info-task'
import { ProjectInfoTask } from './types/project-info-task'
import { InspirationTask } from './types/inspiration-task'
import { BrandAssetsTask } from './types/brand-assets-task'
import { LinksTask } from './types/links-task'
import { CredentialsTask } from './types/credentials-task'
import { ContractTask } from './types/contract-task'
import { SocialMediaTask } from './types/social-media-task'
import { TeamContactsTask } from './types/team-contacts-task'
import { DocumentReviewTask } from './types/document-review-task'

interface TaskBlockRendererProps {
  task: ClientTask
  onSubmit: (data: TaskResponseData) => Promise<void>
  isSubmitting?: boolean
}

export function TaskBlockRenderer({ task, onSubmit, isSubmitting }: TaskBlockRendererProps) {
  const taskType = task.task_type || 'blank'

  switch (taskType) {
    case 'blank':
      return <BlankTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'url':
      return <UrlTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'budget':
      return <BudgetTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'client_info':
      return <ClientInfoTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'project_info':
      return <ProjectInfoTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'inspiration':
      return <InspirationTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'brand_assets':
      return <BrandAssetsTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'links':
      return <LinksTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'credentials':
      return <CredentialsTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'contract':
      return <ContractTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'social_media':
      return <SocialMediaTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'team_contacts':
      return <TeamContactsTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    case 'document_review':
      return <DocumentReviewTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />

    default:
      return <BlankTask task={task} onSubmit={onSubmit} isSubmitting={isSubmitting} />
  }
}

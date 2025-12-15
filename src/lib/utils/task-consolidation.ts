import type {
  ClientTask,
  ClientInfoTaskResponse,
  BudgetTaskResponse,
  BrandAssetsTaskResponse,
  SocialMediaTaskResponse,
  LinksTaskResponse,
  InspirationTaskResponse,
} from '@/types'

// Task types that show information cards (vs brand/inspiration visual assets)
export const INFO_TASK_TYPES = ['client_info', 'budget', 'social_media', 'links'] as const
export const VISUAL_TASK_TYPES = ['brand_assets', 'inspiration'] as const
export const SYNCED_TASK_TYPES = [...INFO_TASK_TYPES, ...VISUAL_TASK_TYPES] as const

export type InfoTaskType = (typeof INFO_TASK_TYPES)[number]
export type VisualTaskType = (typeof VISUAL_TASK_TYPES)[number]
export type SyncedTaskType = (typeof SYNCED_TASK_TYPES)[number]

/**
 * Get the most recent task of a given type from a list of tasks
 * (most recent = sorted by updated_at or completed_at DESC)
 */
export function getMostRecentTask<T extends ClientTask>(
  tasks: T[],
  taskType: SyncedTaskType
): T | null {
  const filtered = tasks.filter(
    (t) => t.task_type === taskType && t.response_data && t.status === 'completed'
  )

  if (filtered.length === 0) return null

  // Sort by updated_at DESC (most recent first)
  const sorted = filtered.sort((a, b) => {
    const dateA = new Date(a.updated_at || a.created_at || 0).getTime()
    const dateB = new Date(b.updated_at || b.created_at || 0).getTime()
    return dateB - dateA
  })

  return sorted[0]
}

/**
 * Merge all links data from multiple tasks, de-duplicating by URL
 */
export function mergeLinksData(
  tasks: ClientTask[]
): { links: { url: string; label: string }[] } {
  const linkTasks = tasks.filter(
    (t) => t.task_type === 'links' && t.response_data && t.status === 'completed'
  )

  const seenUrls = new Set<string>()
  const mergedLinks: { url: string; label: string }[] = []

  for (const task of linkTasks) {
    const data = task.response_data as LinksTaskResponse
    if (!data.links) continue

    for (const link of data.links) {
      const normalizedUrl = link.url.toLowerCase().trim()
      if (!seenUrls.has(normalizedUrl)) {
        seenUrls.add(normalizedUrl)
        mergedLinks.push(link)
      }
    }
  }

  return { links: mergedLinks }
}

/**
 * Merge all social media accounts from multiple tasks, de-duplicating by platform + handle
 */
export function mergeSocialMediaData(
  tasks: ClientTask[]
): { accounts: { platform: string; handle: string }[] } {
  const socialTasks = tasks.filter(
    (t) => t.task_type === 'social_media' && t.response_data && t.status === 'completed'
  )

  const seenAccounts = new Set<string>()
  const mergedAccounts: { platform: string; handle: string }[] = []

  for (const task of socialTasks) {
    const data = task.response_data as SocialMediaTaskResponse
    if (!data.accounts) continue

    for (const account of data.accounts) {
      const key = `${account.platform.toLowerCase()}:${account.handle.toLowerCase()}`
      if (!seenAccounts.has(key)) {
        seenAccounts.add(key)
        mergedAccounts.push(account)
      }
    }
  }

  return { accounts: mergedAccounts }
}

/**
 * Merge all brand asset files from multiple tasks, de-duplicating by URL
 */
export function mergeBrandAssetsData(
  tasks: ClientTask[]
): { files: string[] } {
  const brandTasks = tasks.filter(
    (t) => t.task_type === 'brand_assets' && t.response_data && t.status === 'completed'
  )

  const seenUrls = new Set<string>()
  const mergedFiles: string[] = []

  for (const task of brandTasks) {
    const data = task.response_data as BrandAssetsTaskResponse
    if (!data.files) continue

    for (const file of data.files) {
      if (!seenUrls.has(file)) {
        seenUrls.add(file)
        mergedFiles.push(file)
      }
    }
  }

  return { files: mergedFiles }
}

/**
 * Merge all inspiration items from multiple tasks, de-duplicating by value
 */
export function mergeInspirationData(
  tasks: ClientTask[]
): { items: { type: 'link' | 'image'; value: string; label?: string }[] } {
  const inspirationTasks = tasks.filter(
    (t) => t.task_type === 'inspiration' && t.response_data && t.status === 'completed'
  )

  const seenValues = new Set<string>()
  const mergedItems: { type: 'link' | 'image'; value: string; label?: string }[] = []

  for (const task of inspirationTasks) {
    const data = task.response_data as InspirationTaskResponse
    if (!data.items) continue

    for (const item of data.items) {
      if (!seenValues.has(item.value)) {
        seenValues.add(item.value)
        mergedItems.push(item)
      }
    }
  }

  return { items: mergedItems }
}

/**
 * Get consolidated data for all synced task types from completed tasks.
 * Returns deduplicated data for each type.
 */
export function getConsolidatedTaskData(completedTasks: ClientTask[]) {
  // Get most recent for single-value types
  const clientInfoTask = getMostRecentTask(completedTasks, 'client_info')
  const budgetTask = getMostRecentTask(completedTasks, 'budget')

  // Merge data for collection types
  const links = mergeLinksData(completedTasks)
  const socialMedia = mergeSocialMediaData(completedTasks)
  const brandAssets = mergeBrandAssetsData(completedTasks)
  const inspiration = mergeInspirationData(completedTasks)

  return {
    clientInfo: clientInfoTask?.response_data as ClientInfoTaskResponse | null,
    budget: budgetTask?.response_data as BudgetTaskResponse | null,
    links: links.links.length > 0 ? links : null,
    socialMedia: socialMedia.accounts.length > 0 ? socialMedia : null,
    brandAssets: brandAssets.files.length > 0 ? brandAssets : null,
    inspiration: inspiration.items.length > 0 ? inspiration : null,
  }
}

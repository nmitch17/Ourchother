'use client'

import { Cormorant_Garamond } from 'next/font/google'
import { Card, CardContent, Icon } from '@/components/ui'
import { ImageThumbnailGrid } from '@/components/task-blocks/shared/image-thumbnail-grid'
import { getConsolidatedTaskData } from '@/lib/utils/task-consolidation'
import type {
  ClientTask,
  ClientInfoTaskResponse,
  BudgetTaskResponse,
  SocialMediaTaskResponse,
  LinksTaskResponse,
} from '@/types'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

interface ProjectOverviewProps {
  completedTasks: ClientTask[]
}

export function ProjectOverview({ completedTasks }: ProjectOverviewProps) {
  // Get consolidated (de-duplicated) data
  const consolidated = getConsolidatedTaskData(completedTasks)

  // Check if we have any data to show
  const hasInfoData = consolidated.clientInfo || consolidated.budget || consolidated.links || consolidated.socialMedia

  if (!hasInfoData) {
    return null
  }

  return (
    <div className="space-y-4 animate-fade-in-up">
      <h2 className={`${serif.className} text-xl font-medium`}>
        Project Details
      </h2>
      <p className="text-sm text-[var(--muted)]">
        Information you've provided for this project
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Client Info Card - single most recent */}
        {consolidated.clientInfo && (
          <ClientInfoCard data={consolidated.clientInfo} />
        )}

        {/* Budget Card - single most recent */}
        {consolidated.budget && (
          <BudgetCard data={consolidated.budget} />
        )}

        {/* Social Media Card - merged accounts */}
        {consolidated.socialMedia && (
          <SocialMediaCard data={consolidated.socialMedia} />
        )}

        {/* Links Card - merged links */}
        {consolidated.links && (
          <LinksCard data={consolidated.links} />
        )}
      </div>
    </div>
  )
}

/**
 * Brand & Inspiration section - visual assets separated from info cards
 */
interface BrandInspSectionProps {
  completedTasks: ClientTask[]
}

export function BrandInspirationSection({ completedTasks }: BrandInspSectionProps) {
  const consolidated = getConsolidatedTaskData(completedTasks)

  const hasBrandAssets = consolidated.brandAssets && consolidated.brandAssets.files.length > 0
  const hasInspiration = consolidated.inspiration && consolidated.inspiration.items.length > 0

  if (!hasBrandAssets && !hasInspiration) {
    return null
  }

  const inspirationLinks = consolidated.inspiration?.items.filter((i) => i.type === 'link') || []
  const inspirationImages = consolidated.inspiration?.items.filter((i) => i.type === 'image') || []

  return (
    <div className="space-y-4 animate-fade-in-up">
      <h2 className={`${serif.className} text-xl font-medium`}>
        Brand & Inspiration
      </h2>
      <p className="text-sm text-[var(--muted)]">
        Visual assets and references for your project
      </p>

      <div className="grid gap-4">
        {/* Brand Assets Card */}
        {hasBrandAssets && (
          <Card variant="sketch" className="p-4 hover-lift">
            <div className="flex items-center gap-2 mb-3">
              <Icon name="image" className="w-4 h-4 text-[var(--accent)]" />
              <span className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
                Brand Assets
              </span>
            </div>
            <ImageThumbnailGrid images={consolidated.brandAssets!.files} />
          </Card>
        )}

        {/* Inspiration Card */}
        {hasInspiration && (
          <Card variant="sketch" className="p-4 hover-lift">
            <div className="flex items-center gap-2 mb-3">
              <Icon name="bulb" className="w-4 h-4 text-[var(--accent)]" />
              <span className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
                Inspiration
              </span>
            </div>

            {inspirationLinks.length > 0 && (
              <div className="space-y-2 text-sm mb-4">
                {inspirationLinks.map((item, i) => (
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

            {inspirationImages.length > 0 && (
              <ImageThumbnailGrid images={inspirationImages.map((i) => i.value)} />
            )}
          </Card>
        )}
      </div>
    </div>
  )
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

function SocialMediaCard({ data }: { data: { accounts: { platform: string; handle: string }[] } }) {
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

function LinksCard({ data }: { data: { links: { url: string; label: string }[] } }) {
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

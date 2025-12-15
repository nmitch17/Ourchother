'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Cormorant_Garamond } from 'next/font/google'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { NotificationBadge } from './notification-badge'
import { useSidebar } from './sidebar-context'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: 'home' },
  { href: '/inbox', label: 'Inbox', icon: 'mail', showBadge: true },
  { href: '/projects', label: 'Projects', icon: 'folder' },
  { href: '/clients', label: 'Clients', icon: 'user' },
  { href: '/finances', label: 'Finances', icon: 'credit-card' },
  { href: '/docs', label: 'Docs', icon: 'file-document' },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const { isCollapsed, toggleCollapsed } = useSidebar()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside
      className={cn(
        'bg-[var(--surface)] border-r border-[var(--border)] min-h-screen flex flex-col transition-all duration-300 ease-in-out',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo & Collapse Button */}
      <div className={cn(
        'border-b border-[var(--border)] flex items-center',
        isCollapsed ? 'p-3 justify-center' : 'p-6 justify-between'
      )}>
        {!isCollapsed && (
          <Link href="/" className="block">
            <h1 className={`${serif.className} text-2xl font-semibold text-[var(--foreground)] tracking-tight`}>
              ourchother
            </h1>
          </Link>
        )}
        <button
          onClick={toggleCollapsed}
          className="p-2 rounded-lg text-[var(--muted)] hover:bg-[var(--accent-light)] hover:text-[var(--foreground)] transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Icon name={isCollapsed ? 'chevron-right' : 'chevron-left'} className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <li key={item.href} className="relative">
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200',
                    isCollapsed && 'justify-center px-2',
                    isActive
                      ? 'bg-[var(--accent-light)] text-[var(--accent-text)]'
                      : 'text-[var(--muted)] hover:bg-[var(--accent-light)] hover:text-[var(--foreground)]'
                  )}
                  title={isCollapsed ? item.label : undefined}
                >
                  <Icon
                    name={item.icon}
                    className={cn(
                      'w-5 h-5 flex-shrink-0',
                      isActive ? 'text-[var(--accent)]' : ''
                    )}
                  />
                  {!isCollapsed && (
                    <>
                      <span className="flex-1">{item.label}</span>
                      {item.showBadge && <NotificationBadge />}
                    </>
                  )}
                </Link>
                {isCollapsed && item.showBadge && (
                  <div className="absolute top-0 right-0">
                    <NotificationBadge />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Bottom section */}
      <div className={cn(
        'border-t border-[var(--border)] space-y-2',
        isCollapsed ? 'p-2' : 'p-4'
      )}>
        {!isCollapsed && (
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-sm font-semibold text-[var(--muted)]">Theme</span>
            <ThemeToggle />
          </div>
        )}
        {isCollapsed && (
          <div className="flex justify-center py-2">
            <ThemeToggle />
          </div>
        )}
        <button
          onClick={handleLogout}
          className={cn(
            'flex items-center gap-3 rounded-lg text-sm font-semibold text-[var(--muted)] hover:bg-[var(--accent-light)] hover:text-[var(--foreground)] w-full transition-all duration-200',
            isCollapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
          )}
          title={isCollapsed ? 'Logout' : undefined}
        >
          <Icon name="log-out" className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && 'Logout'}
        </button>
      </div>
    </aside>
  )
}

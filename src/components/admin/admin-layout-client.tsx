'use client'

import { ReactNode } from 'react'
import { Sidebar } from './sidebar'
import { SidebarProvider } from './sidebar-context'

interface AdminLayoutClientProps {
  children: ReactNode
}

export function AdminLayoutClient({ children }: AdminLayoutClientProps) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen admin-bg">
        <Sidebar />
        <main className="flex-1 p-8 transition-all duration-300 ease-in-out">
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}

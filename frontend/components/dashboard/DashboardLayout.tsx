'use client'

import Sidebar from './Sidebar'
import Header from './Header'

interface MenuItem {
  name: string
  href: string
  icon: React.ReactNode
  badge?: string
}

interface DashboardLayoutProps {
  children: React.ReactNode
  role: 'super-admin' | 'admin' | 'user'
  menuItems: MenuItem[]
  userName?: string
  userEmail?: string
}

export default function DashboardLayout({
  children,
  role,
  menuItems,
  userName,
  userEmail,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar role={role} menuItems={menuItems} />
      <div className="lg:pl-64">
        <Header userName={userName} userEmail={userEmail} userRole={role} />
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}


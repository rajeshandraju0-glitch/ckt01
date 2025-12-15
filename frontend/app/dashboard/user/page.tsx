'use client'

import DashboardLayout from '@/components/dashboard/DashboardLayout'

// Icons
const HomeIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
)

const TrophyIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
  </svg>
)

const CalendarIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
)

const ChartIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
)

const UserIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
)

const CreditCardIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </svg>
)

const menuItems = [
  { name: 'Dashboard', href: '/dashboard/user', icon: <HomeIcon /> },
  { name: 'Tournaments', href: '/dashboard/user/tournaments', icon: <TrophyIcon /> },
  { name: 'Matches', href: '/dashboard/user/matches', icon: <CalendarIcon /> },
  { name: 'Statistics', href: '/dashboard/user/statistics', icon: <ChartIcon /> },
  { name: 'Profile', href: '/dashboard/user/profile', icon: <UserIcon /> },
  { name: 'Subscription', href: '/dashboard/user/subscription', icon: <CreditCardIcon /> },
]

export default function UserDashboard() {
  return (
    <DashboardLayout
      role="user"
      menuItems={menuItems}
      userName="John Doe"
      userEmail="john@example.com"
    >
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
          <p className="mt-2 text-gray-600">Welcome back! Here's what's happening with your cricket activities.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Following</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">8</p>
                <p className="mt-1 text-sm text-gray-500">Tournaments</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <TrophyIcon />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Upcoming</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">12</p>
                <p className="mt-1 text-sm text-gray-500">Matches</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <CalendarIcon />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Favorites</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">5</p>
                <p className="mt-1 text-sm text-gray-500">Teams</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <UserIcon />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Subscription</p>
                <p className="mt-2 text-lg font-bold text-gray-900">Pro Plan</p>
                <p className="mt-1 text-sm text-gray-500">Active</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <CreditCardIcon />
              </div>
            </div>
          </div>
        </div>

        {/* Content Placeholder */}
        <div className="bg-white rounded-lg shadow border border-gray-200 p-12">
          <div className="text-center">
            <ChartIcon />
            <h3 className="mt-4 text-lg font-semibold text-gray-900">Dashboard Content</h3>
            <p className="mt-2 text-sm text-gray-500">
              Your followed tournaments, favorite teams, and match statistics will be displayed here.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}


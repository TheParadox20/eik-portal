'use client'
import Dashboard from './Dashboard'
import Home from './Home'
import Approvals from './approvals/page'
import useUser from '@/app/lib/hooks/useUser'

export default function Page() {
    const {user} = useUser()
    if (!user) return null
    if (user.permissions.includes('reports.view')) return <Dashboard />
    if (user.account_type === 'Admin' || !user.membership_approved_at) return <Approvals />
    return <Home />
}

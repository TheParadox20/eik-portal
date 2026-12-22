'use client'
import Dashboard from './Dashboard'
import Home from './Home'
import {redirect} from 'next/navigation'
import useUser from '@/app/lib/hooks/useUser'

export default function Page() {
    const {user} = useUser()
    if (!user) return null
    if (user.permissions.includes('reports.view')) return <Dashboard />
    if (user.membership_approved_at) return <Home />
    redirect(user.can_view_approvals ? '/approvals' : '/profile')
}

'use client'
import Home from '../Home'
import useUser from '@/app/lib/hooks/useUser'

export default function Membership() {
    const {user} = useUser()
    return user?.membership_approved_at ? <Home /> : <p>Membership approval is pending.</p>
}
